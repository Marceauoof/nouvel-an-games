// Jeu « C'est tout toi » : « Qui est le plus susceptible de… », chacun vote pour une personne du salon.
import { online, present, face, draw, shuffle, sendGame, sendProgress, progress } from "./salon.js";
import { award } from "./points.js";
import { SUSCEPTIBLE } from "./textes.js";

const QUESTIONS = 10, SHORT = 5, MAX_CUSTOM = 30, WITH_MOST = 500; // points pour avoir voté comme la majorité
export const min = 2;
export const options = { questions: ["auto", "perso"] };

export function start(room, opts) {
  room.game = { n: 0, phase: opts.questions === "perso" ? "write" : "vote", written: new Map(), votes: new Map(), totals: new Map(), list: [], size: opts.short ? SHORT : QUESTIONS };
}
export function begin(room) {
  if (room.game.phase === "write") sendGame(room);
  else { room.game.list = draw(room, "hotseat", SUSCEPTIBLE, room.game.size); ask(room); }
}
function endWriting(room) {
  const g = room.game;
  g.list = shuffle([...g.written.values()].flat()).slice(0, g.size === SHORT ? SHORT : MAX_CUSTOM);
  if (!g.list.length) g.list = draw(room, "hotseat", SUSCEPTIBLE, room.game.size);
  ask(room);
}
const crowd = (room) => [...room.players.keys()].join();
function ask(room) {
  const g = room.game;
  g.n++; g.phase = "vote"; g.votes = new Map(); g.crowd = crowd(room);
  sendGame(room);
}
function count(room) {
  const g = room.game, votes = [...g.votes.values()];
  g.result = [...room.players.values()].map((p) => ({ ...face(p), votes: votes.filter((id) => id === p.id).length }))
    .filter((r) => r.votes).sort((a, b) => b.votes - a.votes);
  for (const r of g.result) g.totals.set(r.id, { ...r, votes: (g.totals.get(r.id)?.votes ?? 0) + r.votes });
  // Il faut au moins deux votes pour la même personne : sinon, personne n'a deviné l'avis du groupe.
  const most = g.result[0]?.votes >= 2 ? new Set(g.result.filter((r) => r.votes === g.result[0].votes).map((r) => r.id)) : new Set();
  for (const p of room.players.values()) {
    p.gained = 0;
    if (g.votes.has(p.id)) award(p, most.has(g.votes.get(p.id)) ? WITH_MOST : 0);
  }
  g.phase = "result";
  sendGame(room);
}
const state = (room) => progress(online(room), room.game.phase === "write" ? room.game.written : room.game.votes);

export function view(room, p) {
  const g = room.game, v = { total: g.list.length };
  if (g.phase === "write") return { ...v, progress: state(room), done: !!p && g.written.has(p.id) };
  if (g.phase === "end") return { ...v, board: [...g.totals.values()].sort((a, b) => b.votes - a.votes) };
  v.question = g.list[g.n - 1];
  if (g.phase === "result") return { ...v, result: g.result, gained: p && g.votes.has(p.id) ? p.gained : null };
  return { ...v, progress: state(room), choices: [...room.players.values()].map(face), mine: (p && g.votes.get(p.id)) ?? null };
}
export function changed(room) {
  const g = room.game;
  if (g.phase !== "write" && g.phase !== "vote") return;
  const done = g.phase === "write" ? g.written : g.votes;
  if (g.phase === "vote" && g.crowd !== crowd(room)) {
    g.crowd = crowd(room);
    for (const [id, target] of g.votes) if (!room.players.has(id) || !room.players.has(target)) g.votes.delete(id);
    sendGame(room);
  }
  if (done.size && online(room).every((p) => done.has(p.id))) g.phase === "write" ? endWriting(room) : count(room);
  else sendProgress(room, state(room));
}
export function play(room, msg, p) {
  const g = room.game;
  if (!p) return;
  if (g.phase === "write" && !g.written.has(p.id) && Array.isArray(msg.texts)) {
    g.written.set(p.id, msg.texts.slice(0, 3).map((t) => String(t ?? "").replace(/\s+/g, " ").replace(/^[\s.…]+|[\s?.…]+$/g, "").replace(/^(de |d['’])/i, "").slice(0, 100)).filter(Boolean));
  } else if (g.phase === "vote" && room.players.has(msg.id)) g.votes.set(p.id, msg.id);
  else return;
  changed(room);
}
export function next(room) {
  const g = room.game;
  if (g.phase === "write") endWriting(room);
  else if (g.phase === "vote") count(room);
  else if (g.phase === "result" && g.n < g.list.length) ask(room);
  else if (g.phase === "result") { g.phase = "end"; sendGame(room); }
}
export const enough = (room) => present(room).length;
