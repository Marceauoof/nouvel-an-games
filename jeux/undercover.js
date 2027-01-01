// Jeu « Le mot intrus » : tout le monde a le même mot, sauf les imposteurs. Les indices se donnent à voix haute.
import { online, face, draw, shuffle, sendGame, sendProgress, progress, plain } from "./salon.js";
import { award } from "./points.js";
import { PAIRES } from "./textes.js";

// Points de chaque rôle selon le camp qui gagne. Les imposteurs, moins nombreux, gagnent davantage.
const WIN = { civil: { civil: 2000 }, impostors: { undercover: 4000, white: 4000 }, white: { white: 4000 } };
export const min = 3;
export const options = { count: [1, 2, 3], white: [false, true], known: [false, true] };

export function start(room, { count, white, known }) {
  const players = shuffle(online(room)), impostors = count + (white ? 1 : 0), need = 2 * impostors + 1;
  if (players.length < need) return `Avec ces réglages, il faut au moins ${need} joueurs connectés.`;
  const [civil, under] = shuffle([...draw(room, "undercover", PAIRES, 1)[0]]);
  const roles = [...Array(count).fill("undercover"), ...(white ? ["white"] : []), ...Array(players.length - impostors).fill("civil")];
  const seats = new Map(players.map((p, i) => [p.id, { ...face(p), role: roles[i], word: { civil, undercover: under, white: null }[roles[i]], alive: true }]));
  room.game = { n: 1, phase: "role", round: 0, known, civil, under, seats, order: shuffle([...seats.keys()]), ready: new Set(), votes: new Map() };
}
export const begin = sendGame;

const alive = (g) => [...g.seats.values()].filter((s) => s.alive);
const step = (room, phase) => {
  const g = room.game;
  g.n++; g.phase = phase;
  if (phase === "end") for (const s of g.seats.values()) if (room.players.has(s.id)) award(room.players.get(s.id), WIN[g.winner][s.role] ?? 0);
  sendGame(room);
};
function winner(g) {
  const civils = alive(g).filter((s) => s.role === "civil").length;
  return civils === alive(g).length ? "civil" : civils <= 1 ? "impostors" : null;
}
function newRound(room) {
  const g = room.game;
  g.winner = winner(g);
  if (g.winner) return step(room, "end");
  g.round++;
  g.order = g.order.filter((id) => g.seats.get(id).alive);
  if (g.round > 1) g.order.push(g.order.shift());
  // Le fantôme n'a pas de mot : il ne parle jamais en premier.
  if (g.seats.get(g.order[0]).role === "white") g.order.push(g.order.shift());
  g.turn = 0;
  step(room, "clue");
}
function nextTurn(room) {
  const g = room.game;
  g.turn++;
  if (g.turn < g.order.length) return step(room, "clue");
  g.votes = new Map();
  step(room, "vote");
}
function count(room) {
  const g = room.game, votes = [...g.votes.values()];
  g.tally = alive(g).map((s) => ({ ...face(s), votes: votes.filter((id) => id === s.id).length })).filter((r) => r.votes).sort((a, b) => b.votes - a.votes);
  const tie = !g.tally.length || g.tally[0].votes === g.tally[1]?.votes;
  g.out = tie ? null : g.seats.get(g.tally[0].id);
  g.guess = null;
  if (g.out) g.out.alive = false;
  step(room, g.out?.role === "white" ? "guess" : "out");
}
const voters = (room) => alive(room.game).map((s) => room.players.get(s.id)).filter((p) => p?.ws);
const state = (room) => progress(voters(room), room.game.phase === "role" ? room.game.ready : room.game.votes);

export function view(room, p) {
  const g = room.game, me = p && g.seats.get(p.id);
  const v = { round: g.round, seats: [...g.seats.values()].map((s) => ({ ...face(s), alive: s.alive, role: s.alive && g.phase !== "end" ? undefined : s.role })) };
  // Sans l'option, civils et undercovers reçoivent la même chose : leur mot, sans leur rôle.
  if (me) v.me = { alive: me.alive, word: me.word, role: me.role === "white" || g.known || !me.alive ? me.role : null };
  if (g.phase === "role") { v.progress = state(room); v.done = !!p && g.ready.has(p.id); }
  if (g.phase === "clue") { v.turn = g.order[g.turn]; v.order = g.order; v.at = g.turn; }
  if (g.phase === "vote") { v.progress = state(room); v.mine = (p && g.votes.get(p.id)) ?? null; }
  if (g.phase === "out" || g.phase === "guess") { v.out = g.out && { ...face(g.out), role: g.out.role }; v.tally = g.tally; v.guess = g.guess; }
  if (g.phase === "end") { v.winner = g.winner; v.civil = g.civil; v.under = g.under; v.guess = g.winner === "white" ? g.guess : null; }
  return v;
}
export function changed(room) {
  const g = room.game;
  if (g.phase === "end") return;
  const gone = [...g.seats.values()].filter((s) => !s.gone && !room.players.has(s.id));
  if (gone.length) {
    const speaker = g.order[g.turn];
    for (const s of gone) { s.gone = true; s.alive = false; g.ready.delete(s.id); g.votes.delete(s.id); }
    for (const [id, target] of g.votes) if (!g.seats.get(target).alive) g.votes.delete(id);
    if (g.phase === "guess") { if (g.out.gone) return step(room, "out"); }
    else if (g.phase !== "out" && winner(g)) { g.winner = winner(g); return step(room, "end"); }
    if (g.phase === "clue") {
      const before = g.order.slice(0, g.turn).filter((id) => g.seats.get(id).alive).length;
      g.order = g.order.filter((id) => g.seats.get(id).alive);
      g.turn = before;
      if (!g.seats.get(speaker).alive) { g.turn--; return nextTurn(room); }
    }
    sendGame(room);
  }
  if (g.phase !== "role" && g.phase !== "vote") return;
  const done = g.phase === "role" ? g.ready : g.votes;
  if (done.size && voters(room).every((p) => done.has(p.id))) g.phase === "role" ? newRound(room) : count(room);
  else sendProgress(room, state(room));
}
export function play(room, msg, p) {
  const g = room.game, me = p && g.seats.get(p.id);
  if (!me) return;
  if (g.phase === "guess" && g.out.id === p.id) {
    g.guess = String(msg.text ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (!g.guess) return;
    if (plain(g.guess) !== plain(g.civil)) return step(room, "out");
    g.winner = "white";
    return step(room, "end");
  }
  if (!me.alive) return;
  if (g.phase === "clue" && g.order[g.turn] === p.id) return nextTurn(room);
  if (g.phase === "role") g.ready.add(p.id);
  else if (g.phase === "vote" && msg.id !== p.id && g.seats.get(msg.id)?.alive) g.votes.set(p.id, msg.id);
  else return;
  changed(room);
}
// L'hôte peut toujours débloquer la partie si quelqu'un ne répond plus.
export function next(room) {
  const g = room.game;
  if (g.phase === "role" || g.phase === "out") newRound(room);
  else if (g.phase === "clue") nextTurn(room);
  else if (g.phase === "vote") count(room);
  else if (g.phase === "guess") step(room, "out");
}
