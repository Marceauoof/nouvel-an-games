// Outils partagés par tous les jeux : envoyer, compter, tirer au sort.
import { randomInt } from "node:crypto";
import { commit, counting, ranking, teamRanking } from "./points.js";

export const send = (ws, msg) => { if (ws?.readyState === 1) ws.send(JSON.stringify(msg)); };
export const online = (room) => [...room.players.values()].filter((p) => p.ws);
// Les joueurs sans téléphone sont présents aussi : on peut les désigner, mais ils ne votent pas.
export const present = (room) => [...room.players.values()].filter((p) => p.ws || p.local);
export const face = (p) => ({ id: p.id, name: p.name, avatar: p.avatar });

export const pick = (list) => list[randomInt(list.length)];
export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
// Tire n éléments en évitant ceux déjà sortis dans ce salon.
export function draw(room, key, list, n) {
  const seen = (room.seen[key] ??= new Set());
  let fresh = list.filter((x) => !seen.has(x));
  if (fresh.length < n) { seen.clear(); fresh = [...list]; }
  const out = shuffle(fresh).slice(0, n);
  out.forEach((x) => seen.add(x));
  return out;
}

// p absent : la vue de l'écran commun, qui ne doit jamais contenir de secret.
export const gameView = (room, p) => ({
  t: "game", game: room.game.id, phase: room.game.phase, n: room.game.n, count: counting(room),
  tour: room.tour && { at: room.tour.at + 1, total: room.tour.ids.length }, ...room.game.def.view(room, p),
  ...(room.game.phase === "end" ? { scores: { board: ranking(room), teams: teamRanking(room) } } : {}),
});
export function sendGame(room) {
  if (room.game.phase === "end") commit(room);
  room.touched = Date.now();
  send(room.host, gameView(room));
  for (const p of room.players.values()) send(p.ws, gameView(room, p));
}
// Pour comparer deux réponses sans tenir compte des accents, des articles ni des pluriels.
export const plain = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(le|la|les|l|un|une|des) /, "").replace(/[sx]\b/g, "");
// Où en sont les réponses : done contient les identifiants de ceux qui ont fini.
export function progress(expected, done) {
  const waiting = expected.filter((p) => !done.has(p.id));
  return { count: done.size, of: done.size + waiting.length, waiting: waiting.slice(0, 3).map((p) => p.name), more: Math.max(0, waiting.length - 3) };
}
export function sendProgress(room, value) {
  room.touched = Date.now();
  for (const ws of [room.host, ...online(room).map((p) => p.ws)]) send(ws, { t: "progress", ...value });
}
