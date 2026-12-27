import http from "node:http";
import os from "node:os";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { randomBytes, randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import QRCode from "qrcode";
import { MODES, makeQuestion, questionView, answerView } from "./jeux/proximite.js";

const PORT = Number(process.env.PORT) || 3000;
const MAX_ROOMS = 500, MAX_PLAYERS = 100, AVATARS = 12;
const ROOM_IDLE_MS = 30 * 60_000; // un salon vide est effacé après 30 minutes
const QUESTIONS = 10, ANSWER_MS = 20_000;
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".woff2": "font/woff2" };

const rooms = new Map();
const token = () => randomBytes(18).toString("base64url");

/* ---------- Fichiers du site ---------- */
const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
  if (pathname === "/sante") { res.end("ok"); return; }
  const file = path.join(PUBLIC, pathname === "/" ? "index.html" : pathname);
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
const send = (ws, msg) => { if (ws?.readyState === 1) ws.send(JSON.stringify(msg)); };

function broadcast(room) {
  room.touched = Date.now();
  const msg = {
    t: "state", code: room.code, url: room.url, locked: room.locked, hostOn: !!room.host,
    players: [...room.players.values()].map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, on: !!p.ws })),
  };
  send(room.host, msg);
  for (const p of room.players.values()) send(p.ws, msg);
  if (room.game?.phase === "question") {
    send(room.host, gameView(room)); // le nombre de réponses attendues a pu changer
    revealIfDone(room);
  }
}

/* ---------- Partie en cours ---------- */
const online = (room) => [...room.players.values()].filter((p) => p.ws);
function ranking(room) {
  const list = [...room.players.values()].map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, points: p.points, gained: p.gained })).sort((a, b) => b.points - a.points);
  for (const [i, r] of list.entries()) r.rank = i && list[i - 1].points === r.points ? list[i - 1].rank : i + 1;
  return list;
}
// p absent : la vue de l'hôte. La bonne réponse n'est envoyée qu'une fois la question terminée.
function gameView(room, p, board = room.game.phase === "question" ? null : ranking(room)) {
  const g = room.game, v = { t: "game", mode: g.mode, title: MODES[g.mode].title, phase: g.phase, n: g.n, total: QUESTIONS };
  if (g.phase !== "end") {
    Object.assign(v, questionView(g.q), { span: ANSWER_MS, ms: Math.max(0, g.deadline - Date.now()) });
    if (g.phase === "reveal") v.answer = answerView(g.q);
    if (p) v.mine = g.answers.get(p.id)?.i ?? null;
    else {
      v.count = g.answers.size;
      v.of = new Set([...g.answers.keys(), ...online(room).map((x) => x.id)]).size;
      if (v.answer) v.picks = g.q.options.map((_, i) => [...g.answers.values()].filter((a) => a.i === i).length);
    }
  }
  if (board) {
    if (p) v.me = board.find((r) => r.id === p.id);
    v.players = board.length;
    v.board = g.phase === "end" ? board : p ? [] : board.slice(0, 3);
  }
  return v;
}
function sendGame(room) {
  room.touched = Date.now();
  const board = room.game.phase === "question" ? null : ranking(room);
  send(room.host, gameView(room, null, board));
  for (const p of room.players.values()) send(p.ws, gameView(room, p, board));
}
function ask(room) {
  const g = room.game;
  g.n++; g.phase = "question"; g.answers = new Map();
  g.q = makeQuestion(g.mode, (g.n - 1) / (QUESTIONS - 1), g.used);
  g.deadline = Date.now() + ANSWER_MS;
  g.timer = setTimeout(reveal, ANSWER_MS + 400, room); // un peu de marge pour les connexions lentes
  sendGame(room);
}
function reveal(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.phase = "reveal";
  for (const p of room.players.values()) {
    const a = g.answers.get(p.id);
    p.gained = a?.i === g.q.correct ? 500 + Math.round((500 * a.left) / ANSWER_MS) : 0;
    p.points += p.gained;
  }
  sendGame(room);
}
function revealIfDone(room) {
  const g = room.game;
  if (g.phase === "question" && g.answers.size && online(room).every((p) => g.answers.has(p.id))) reveal(room);
}
function stopGame(room) {
  clearTimeout(room.game?.timer);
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
async function attachHost(ws, room, req) {
  room.url = joinUrl(req, room.code);
  const qr = await QRCode.toString(room.url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#3a0b1e", light: "#ffffff" } });
  replace(room.host, ws);
  room.host = ws;
  ws.ctx = { room };
  send(ws, { t: "hosting", code: room.code, token: room.hostToken, qr });
  if (room.game) send(ws, gameView(room));
  broadcast(room);
}
function attachPlayer(ws, room, p) {
  replace(p.ws, ws);
  p.ws = ws;
  ws.ctx = { room, p };
  send(ws, { t: "joined", code: room.code, token: p.token, id: p.id });
  if (room.game) send(ws, gameView(room, p));
  broadcast(room);
}
function closeRoom(room) {
  stopGame(room);
  rooms.delete(room.code);
  for (const ws of [room.host, ...[...room.players.values()].map((p) => p.ws)])
    if (ws) { send(ws, { t: "closed" }); ws.ctx = null; }
}
const findRoom = (code) => rooms.get(String(code ?? "").replace(/\D/g, ""));

// Messages acceptés avant d'être dans un salon.
const outside = {
  async create(ws, msg, req) {
    if (rooms.size >= MAX_ROOMS) return "Trop de salons ouverts, réessayez dans quelques minutes.";
    let code;
    do code = String(randomInt(10000, 100000)); while (rooms.has(code));
    const room = { code, url: "", hostToken: token(), host: null, players: new Map(), locked: false, touched: Date.now(), nextId: 1, game: null };
    rooms.set(code, room);
    await attachHost(ws, room, req);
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
    const name = String(msg.name ?? "").replace(/\s+/g, " ").trim().slice(0, 16);
    if (!name) return "Choisissez un prénom ou un pseudo.";
    if ([...room.players.values()].some((p) => p.name.toLowerCase() === name.toLowerCase())) return "Ce nom est déjà pris dans ce salon.";
    if (room.players.size >= MAX_PLAYERS) return "Ce salon est complet.";
    const avatar = Number.isInteger(msg.avatar) && msg.avatar >= 0 && msg.avatar < AVATARS ? msg.avatar : randomInt(AVATARS);
    const p = { id: "p" + room.nextId++, token: token(), name, avatar, ws: null, points: 0, gained: 0 };
    room.players.set(p.id, p);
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
const asHost = {
  lock(room, msg) { room.locked = !!msg.on; broadcast(room); },
  kick(room, msg) {
    const p = room.players.get(msg.id);
    if (!p) return;
    room.players.delete(p.id);
    if (p.ws) { send(p.ws, { t: "kicked" }); p.ws.ctx = null; }
    broadcast(room);
  },
  close: closeRoom,
  start(room, msg) {
    if (!Object.hasOwn(MODES, msg.mode) || (room.game && room.game.phase !== "end")) return;
    if (!online(room).length) return "Il faut au moins un joueur pour commencer.";
    for (const p of room.players.values()) p.points = p.gained = 0;
    room.game = { mode: msg.mode, n: 0, used: new Set() };
    ask(room);
  },
  // L'hôte dit ce qu'il voyait : un appui en retard ne saute pas une question.
  next(room, msg) {
    const g = room.game;
    if (!g || msg.n !== g.n || msg.phase !== g.phase) return;
    if (g.phase === "question") reveal(room);
    else if (g.phase === "reveal" && g.n < QUESTIONS) ask(room);
    else if (g.phase === "reveal") { g.phase = "end"; sendGame(room); }
  },
  stop(room) {
    stopGame(room);
    for (const ws of [room.host, ...online(room).map((p) => p.ws)]) send(ws, { t: "game", phase: null });
  },
};
const asPlayer = {
  answer(room, msg, p) {
    const g = room.game;
    if (g?.phase !== "question" || msg.n !== g.n || g.answers.has(p.id) || !Number.isInteger(msg.i) || !(msg.i in g.q.options)) return;
    g.answers.set(p.id, { i: msg.i, left: Math.max(0, g.deadline - Date.now()) });
    send(p.ws, gameView(room, p));
    send(room.host, gameView(room));
    revealIfDone(room);
  },
  leave(room, msg, p) {
    room.players.delete(p.id);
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
    const table = !room ? outside : p ? asPlayer : asHost;
    if (!Object.hasOwn(table, msg.t)) return;
    try {
      const error = room ? table[msg.t](room, msg, p) : await table[msg.t](ws, msg, req);
      if (typeof error === "string") send(ws, { t: "error", text: error });
    } catch (e) { console.error(e); }
  });
  ws.on("close", () => {
    const { room, p } = ws.ctx ?? {};
    if (!room) return;
    if (p) { if (p.ws === ws) p.ws = null; } else if (room.host === ws) room.host = null;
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
  for (const room of rooms.values())
    if (!room.host && ![...room.players.values()].some((p) => p.ws) && Date.now() - room.touched > ROOM_IDLE_MS) closeRoom(room);
}, 5000);

server.listen(PORT, () => console.log(`Site prêt : http://localhost:${PORT}`));
