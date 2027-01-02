import http from "node:http";
import os from "node:os";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { randomBytes, randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import QRCode from "qrcode";
import { send, online, gameView } from "./jeux/salon.js";
import * as points from "./jeux/points.js";
import * as proche from "./jeux/proche.js";
import * as hotseat from "./jeux/hotseat.js";
import * as undercover from "./jeux/undercover.js";
import * as roulette from "./jeux/roulette.js";
import * as quiz from "./jeux/quiz.js";
import * as blindtest from "./jeux/blindtest.js";
import * as dessin from "./jeux/dessin.js";
import * as rapide from "./jeux/rapide.js";
import * as sondage from "./jeux/sondage.js";
import * as tissus from "./jeux/tissus.js";
import * as acteurs from "./jeux/acteurs.js";
import * as piege from "./jeux/piege.js";
import * as alibi from "./jeux/alibi.js";
import * as juges from "./jeux/juges.js";
import * as portes from "./jeux/portes.js";
import * as derriere from "./jeux/derriere.js";
import * as dilemmes from "./jeux/dilemmes.js";
import * as secrets from "./jeux/secrets.js";
import * as tout from "./jeux/tout.js";
import { BLIND_TEST, ACTEURS } from "./public/reglages.js";
import { report, MOTIFS } from "./admin/signalements.js";
import { admin } from "./admin/serveur.js";
import { boutique, nouveauSalon, ajouterDroits, acquis, refus, vueSalon } from "./boutique/serveur.js";

// Chaque jeu fournit : min, options, start, begin, view, changed (un joueur arrive ou part), play (un joueur agit), next (l'hôte avance).
const GAMES = { hotseat, undercover, roulette, proche, quiz, blindtest, dessin, rapide, sondage, tissus, acteurs, piege, alibi, juges, portes, derriere, dilemmes, secrets, tout };
if (!BLIND_TEST) delete GAMES.blindtest;
if (!ACTEURS) delete GAMES.acteurs;

const PORT = Number(process.env.PORT) || 3000;
const MAX_ROOMS = 500, MAX_PLAYERS = 100, AVATARS = 12;
const ROOM_IDLE_MS = 30 * 60_000; // un salon vide est effacé après 30 minutes
const HANDOVER_MS = 60_000; // hôte absent depuis une minute : quelqu'un d'autre prend la main
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".webmanifest": "application/manifest+json; charset=utf-8" };

const rooms = new Map();
const token = () => randomBytes(18).toString("base64url");

/* ---------- Photos des joueurs ---------- */
// Gardées en mémoire seulement, à une adresse impossible à deviner, et effacées quand la personne quitte le salon ou qu'il ferme.
const MAX_PHOTO = 80_000, MAX_PHOTOS = 60_000_000, PHOTO_CHANGES = 40;
const photos = new Map(); // adresse -> JPEG
let photoBytes = 0;
function dropPhoto(p) {
  photoBytes -= photos.get(p.avatar)?.length ?? 0;
  photos.delete(p.avatar);
}
// Le téléphone envoie sa photo déjà réduite, avec le code du salon et le jeton de sa place.
async function receivePhoto(req, res) {
  const refuse = (status) => { res.writeHead(status, { Connection: "close" }).end(); };
  const [code, key] = String(req.headers["x-place"] ?? "").split(" ");
  const room = rooms.get(code), p = room && [...room.players.values()].find((x) => x.token === key);
  if (!p || p.noPhoto) return refuse(403);
  if ((p.changes = (p.changes ?? 0) + 1) > PHOTO_CHANGES) return refuse(429);
  if (!(Number(req.headers["content-length"]) <= MAX_PHOTO)) return refuse(413);
  const chunks = [];
  try { for await (const c of req) chunks.push(c); } catch { return; }
  const body = Buffer.concat(chunks);
  if (body.length < 4 || body.readUIntBE(0, 3) !== 0xffd8ff) return refuse(415);
  if (rooms.get(code) !== room || room.players.get(p.id) !== p || p.noPhoto) return refuse(403); // parti pendant l'envoi
  if (photoBytes + body.length > MAX_PHOTOS) return refuse(507);
  dropPhoto(p);
  p.avatar = `/tete/${token()}`;
  photos.set(p.avatar, body);
  photoBytes += body.length;
  res.end(p.avatar);
  broadcast(room);
}

/* ---------- Fichiers du site ---------- */
const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
  if (pathname === "/sante") { res.end("ok"); return; }
  if (pathname === "/tete" && req.method === "POST") return receivePhoto(req, res);
  if (pathname.startsWith("/tete/")) {
    const photo = photos.get(pathname);
    if (!photo) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=86400, immutable", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" });
    res.end(photo);
    return;
  }
  if (await admin(req, res, pathname)) return;
  if (await boutique(req, res, pathname)) return;
  const file = path.join(PUBLIC, { "/": "index.html", "/admin": "admin.html", "/confidentialite": "confidentialite.html", "/conditions": "conditions.html" }[pathname] ?? pathname);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(404).end(); return; }
  try {
    const body = await readFile(file);
    const ext = path.extname(file);
    res.writeHead(200, {
      "Content-Type": TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": ext === ".woff2" ? "public, max-age=31536000" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(body);
  } catch { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Page introuvable"); }
});

/* ---------- Ce que chaque écran reçoit ---------- */
// Dans un salon créé depuis un téléphone, l'hôte est un joueur comme les autres ; s'il part, un autre le remplace.
function keepChief(room) {
  if (room.screen || room.players.has(room.chief)) return;
  room.chief = (online(room)[0] ?? [...room.players.values()].find((p) => !p.local))?.id ?? null;
}
function broadcast(room) {
  room.touched = Date.now();
  keepChief(room);
  const msg = {
    t: "state", code: room.code, url: room.url, locked: room.locked, screen: room.screen, chief: room.chief, pick: room.pick, opts: room.opts,
    teams: room.teams, count: room.count, teamTotals: room.teamTotals, teamNames: room.teamNames, shop: vueSalon(room.shop),
    hostOn: room.screen ? !!room.host : !!room.players.get(room.chief)?.ws,
    players: [...room.players.values()].map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, on: !!p.ws || p.local, local: p.local, team: p.team, total: p.total })),
  };
  send(room.host, msg);
  for (const p of room.players.values()) send(p.ws, msg);
  if (room.game) room.game.def.changed(room);
}
function stopGame(room) {
  if (!room.game) return;
  points.commit(room); // une partie arrêtée en route compte aussi
  clearTimeout(room.game.timer);
  room.game = null;
}

/* ---------- Salons ---------- */
function joinUrl(req, code) {
  let host = req.headers.host ?? `localhost:${PORT}`;
  if (/^(localhost|127\.)/.test(host)) {
    // Sur l'ordinateur de l'hôte, on donne l'adresse du réseau local pour que les téléphones puissent entrer.
    const lan = Object.values(os.networkInterfaces()).flat().find((i) => i.family === "IPv4" && !i.internal);
    if (lan) host = `${lan.address}:${PORT}`;
  }
  const proto = String(req.headers["x-forwarded-proto"] ?? "http").split(",")[0] === "https" ? "https" : "http";
  return `${proto}://${host}/?code=${code}`;
}
function replace(old, ws) {
  if (!old || old === ws) return;
  send(old, { t: "replaced" });
  old.ctx = null;
  old.close();
}
async function setLink(room, req) {
  room.url = joinUrl(req, room.code);
  room.qr = await QRCode.toString(room.url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#3a0b1e", light: "#ffffff" } });
}
async function attachHost(ws, room, req) {
  await setLink(room, req);
  replace(room.host, ws);
  room.host = ws;
  ws.ctx = { room };
  send(ws, { t: "hosting", code: room.code, token: room.hostToken, qr: room.qr });
  if (room.game) send(ws, gameView(room));
  broadcast(room);
}
function attachPlayer(ws, room, p) {
  replace(p.ws, ws);
  p.ws = ws;
  ws.ctx = { room, p };
  send(ws, { t: "joined", code: room.code, token: p.token, id: p.id, qr: room.qr });
  if (room.game) send(ws, gameView(room, p));
  broadcast(room);
}
function closeRoom(room) {
  stopGame(room);
  rooms.delete(room.code);
  room.players.forEach(dropPhoto);
  for (const ws of [room.host, ...[...room.players.values()].map((p) => p.ws)])
    if (ws) { send(ws, { t: "closed" }); ws.ctx = null; }
}
const findRoom = (code) => rooms.get(String(code ?? "").replace(/\D/g, ""));

const PHOTO_REPORTS = 2; // à partir de ce nombre de personnes, la photo signalée est retirée pour tout le monde
// Signaler quelqu'un. L'hôte peut en même temps l'exclure : son appareil ne peut plus revenir dans ce salon.
function reportPlayer(room, msg, from, lead) {
  const p = room.players.get(msg.id);
  if (!p || p.id === from || !MOTIFS.includes(msg.motif)) return;
  const photos = report(room, from, p, msg.motif);
  if (photos >= PHOTO_REPORTS && typeof p.avatar === "string") {
    dropPhoto(p);
    p.avatar = randomInt(AVATARS); p.noPhoto = true;
    broadcast(room);
  }
  if (lead && msg.ban === true) {
    if (p.device) room.banned.add(p.device);
    asHost.kick(room, { id: p.id });
  }
}
const cleanName = (name) => String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 16);
// Ajoute une personne au salon, ou renvoie la raison du refus.
function addPlayer(room, msg, local = false) {
  const device = typeof msg.device === "string" ? msg.device.slice(0, 40) : "";
  if (device && room.banned.has(device)) return "L'hôte vous a exclu de ce salon.";
  const name = cleanName(msg.name);
  if (!name) return "Choisissez un prénom ou un pseudo.";
  if ([...room.players.values()].some((p) => p.name.toLowerCase() === name.toLowerCase())) return "Ce nom est déjà pris dans ce salon.";
  if (room.players.size >= MAX_PLAYERS) return "Ce salon est complet.";
  const avatar = Number.isInteger(msg.avatar) && msg.avatar >= 0 && msg.avatar < AVATARS ? msg.avatar : randomInt(AVATARS);
  const p = { id: "p" + room.nextId++, token: token(), name, avatar, local, device, ws: null, left: Date.now(), points: 0, gained: 0, played: false, total: 0, team: null };
  points.joinTeam(room, p);
  room.players.set(p.id, p);
  return p;
}

// Messages acceptés avant d'être dans un salon.
const outside = {
  // Avec screen, cet appareil sert d'écran commun et ne joue pas. Sinon, la personne qui crée le salon joue aussi.
  async create(ws, msg, req) {
    if (rooms.size >= MAX_ROOMS) return "Trop de salons ouverts, réessayez dans quelques minutes.";
    if (!msg.screen && !cleanName(msg.name)) return "Choisissez un prénom ou un pseudo.";
    let code;
    do code = String(randomInt(10000, 100000)); while (rooms.has(code));
    const room = {
      code, url: "", qr: "", screen: !!msg.screen, hostToken: token(), host: null, chief: null, players: new Map(), locked: false, touched: Date.now(), nextId: 1, seen: {}, banned: new Set(), game: null, tour: null, // tour : la suite des jeux, dans le mode qui les enchaîne tous
      shop: nouveauSalon(msg), teams: 0, count: true, teamTotals: [], teamNames: [],
      pick: Object.hasOwn(GAMES, msg.game) ? msg.game : "hotseat",
      opts: Object.fromEntries(Object.entries(GAMES).map(([id, g]) => [id, Object.fromEntries(Object.entries(g.options).map(([k, values]) => [k, values[0]]))])),
    };
    rooms.set(code, room);
    if (room.screen) return attachHost(ws, room, req);
    await setLink(room, req);
    const p = addPlayer(room, msg);
    room.chief = p.id;
    attachPlayer(ws, room, p);
  },
  check(ws, msg) {
    const room = findRoom(msg.code);
    if (!room) return "Aucun salon avec ce code. Vérifiez les chiffres.";
    if (room.locked) return "L'hôte a fermé les entrées de ce salon.";
    send(ws, { t: "found", code: room.code });
  },
  join(ws, msg) {
    const room = findRoom(msg.code);
    if (!room) return "Aucun salon avec ce code. Vérifiez les chiffres.";
    if (room.locked) return "L'hôte a fermé les entrées de ce salon.";
    const p = addPlayer(room, msg);
    if (typeof p === "string") return p;
    attachPlayer(ws, room, p);
  },
  async resume(ws, msg, req) {
    const room = findRoom(msg.code);
    if (room && msg.role === "host" && msg.token === room.hostToken) return attachHost(ws, room, req);
    const p = room && msg.role === "player" && [...room.players.values()].find((x) => x.token === msg.token);
    if (p) return attachPlayer(ws, room, p);
    send(ws, { t: "gone" });
  },
};
// Lance un jeu, ou renvoie la raison du refus.
function launch(room, id, opts) {
  const def = GAMES[id], here = def.enough?.(room) ?? online(room).length;
  if (here < def.min) return def.min === 1 ? "Il faut au moins un joueur pour commencer." : `Il faut au moins ${def.min} joueurs pour ce jeu.`;
  const error = def.start(room, opts);
  if (error) return error;
  points.resetGame(room);
  Object.assign(room.game, { id, def });
  def.begin(room);
}
function nextGame(room) {
  const { tour } = room, { long } = room.opts.tout;
  stopGame(room);
  while (++tour.at < tour.ids.length) {
    const id = tour.ids[tour.at], opts = { ...room.opts[id], short: !long };
    if (id === "roulette") opts.turns = long ? 2 : 1;
    if (!launch(room, id, opts)) return;
  }
  launch(room, "tout", {});
}
function changeTeam(room, p, team) {
  if (room.game || !p || !Number.isInteger(team) || team < 0 || team >= room.teams) return;
  p.team = team;
  broadcast(room);
}
const sameStep = (room, msg) => room.game && msg.n === room.game.n && msg.phase === room.game.phase;
const asHost = {
  lock(room, msg) { room.locked = !!msg.on; broadcast(room); },
  kick(room, msg) {
    const p = room.players.get(msg.id);
    if (!p) return;
    room.players.delete(p.id);
    dropPhoto(p);
    if (p.ws) { send(p.ws, { t: "kicked" }); p.ws.ctx = null; }
    broadcast(room);
  },
  close: closeRoom,
  unlock(room, msg) { ajouterDroits(room.shop, msg.droits); broadcast(room); },
  report(room, msg, p) { reportPlayer(room, msg, p?.id ?? "ecran", true); },
  add(room, msg) {
    const p = addPlayer(room, msg, true);
    if (typeof p === "string") return p;
    broadcast(room);
  },
  // Choisir un jeu, ou changer un de ses réglages.
  pick(room, msg) {
    if (!Object.hasOwn(GAMES, msg.game)) return;
    room.pick = msg.game;
    const { options } = GAMES[msg.game];
    if (Object.hasOwn(options, msg.key) && options[msg.key].includes(msg.value)) room.opts[msg.game][msg.key] = msg.value;
    broadcast(room);
  },
  // Les règles du salon, communes à tous les jeux : équipes et comptage des points.
  rules(room, msg) {
    if (room.game) return;
    if (points.TEAM_COUNTS.includes(msg.teams) && msg.teams !== room.teams) points.setTeams(room, msg.teams);
    if (typeof msg.count === "boolean") room.count = msg.count;
    if (msg.deal && room.teams) points.deal(room);
    if (msg.names === true) points.rename(room);
    else if (Number.isInteger(msg.names)) points.rename(room, msg.names);
    if (msg.reset) points.resetEvening(room);
    broadcast(room);
  },
  team(room, msg, p) { changeTeam(room, room.players.get(msg.id) ?? p, msg.team); },
  start(room) {
    if (room.game && room.game.phase !== "end") return;
    if (room.pick !== "tout") {
      const id = room.pick, error = refus(room.shop, id) ?? launch(room, id, room.opts[id]);
      if (error) return error;
      if (acquis(room.shop, id)) return;
      // Un jeu payant se joue une fois gratuitement : le téléphone de l'hôte s'en souvient pour ses prochains salons.
      room.shop.essais.add(id);
      send(room.host ?? room.players.get(room.chief)?.ws, { t: "tried", game: id });
      return broadcast(room);
    }
    if (online(room).length < tout.min) return `Il faut au moins ${tout.min} joueurs pour ce jeu.`;
    const ids = tout.ORDERS[room.opts.tout.set].filter((id) => acquis(room.shop, id)); // les jeux payants non débloqués sont sautés
    if (!ids.length) return "Ces jeux font partie des extensions. Choisissez les classiques, ou débloquez-les.";
    room.tour = { ids, at: -1, points: new Map() };
    nextGame(room);
  },
  // Dans l'enchaînement : passer au jeu suivant. msg.game évite qu'un double appui en saute deux.
  advance(room, msg) { if (room.tour && room.game?.id === msg.game && msg.game !== "tout") nextGame(room); },
  // L'hôte dit ce qu'il voyait : un appui en retard ne saute pas une étape.
  next(room, msg) { if (sameStep(room, msg)) room.game.def.next(room); },
  play(room, msg, p) { if (sameStep(room, msg)) room.game.def.play(room, msg, p, true); },
  stop(room) {
    stopGame(room);
    room.tour = null;
    for (const ws of [room.host, ...online(room).map((p) => p.ws)]) send(ws, { t: "game", phase: null });
    broadcast(room);
  },
};
const asPlayer = {
  // Avec un écran commun, l'hôte n'a pas ses achats sous la main : n'importe quel joueur du salon peut apporter les siens.
  unlock(room, msg) { if (room.screen) asHost.unlock(room, msg); },
  report(room, msg, p) { reportPlayer(room, msg, p.id, false); },
  team(room, msg, p) { changeTeam(room, p, msg.team); },
  play(room, msg, p) { if (sameStep(room, msg)) room.game.def.play(room, msg, p, false); },
  // Retirer sa photo et reprendre une tête dessinée.
  face(room, msg, p) {
    if (!Number.isInteger(msg.avatar) || msg.avatar < 0 || msg.avatar >= AVATARS) return;
    dropPhoto(p);
    p.avatar = msg.avatar;
    broadcast(room);
  },
  leave(room, msg, p) {
    room.players.delete(p.id);
    dropPhoto(p);
    p.ws.ctx = null;
    broadcast(room);
  },
};

/* ---------- Connexions ---------- */
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 4096 });
const BUDGET = 40; // messages permis par connexion toutes les 5 secondes
wss.on("connection", (ws, req) => {
  ws.ctx = null; ws.alive = true; ws.budget = BUDGET; ws.beat = 0;
  ws.on("pong", () => { ws.alive = true; });
  ws.on("error", () => {});
  ws.on("message", async (raw) => {
    ws.alive = true;
    if (--ws.budget < 0) return ws.close();
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg !== "object") return;
    const { room, p } = ws.ctx ?? {};
    const tables = !room ? [outside] : !p ? [asHost] : room.chief === p.id ? [asHost, asPlayer] : [asPlayer];
    const table = tables.find((t) => Object.hasOwn(t, msg.t));
    if (!table) return;
    try {
      const error = room ? table[msg.t](room, msg, p) : await table[msg.t](ws, msg, req);
      if (typeof error === "string") send(ws, { t: "error", text: error });
    } catch (e) { console.error(e); }
  });
  ws.on("close", () => {
    const { room, p } = ws.ctx ?? {};
    if (!room) return;
    if (p) { if (p.ws === ws) { p.ws = null; p.left = Date.now(); } } else if (room.host === ws) room.host = null;
    broadcast(room);
  });
});
setInterval(() => {
  for (const ws of wss.clients) {
    ws.budget = BUDGET;
    if (++ws.beat % 3) continue;
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
  for (const room of rooms.values()) {
    const chief = room.players.get(room.chief), heir = online(room)[0];
    if (chief && !chief.ws && heir && Date.now() - chief.left > HANDOVER_MS) { room.chief = heir.id; broadcast(room); }
    if (!room.host && ![...room.players.values()].some((p) => p.ws) && Date.now() - room.touched > ROOM_IDLE_MS) closeRoom(room);
  }
}, 5000);

server.listen(PORT, () => console.log(`Site prêt : http://localhost:${PORT}`));
