// Jeu « Qui est l'imposteur ? » : trois personnes disent faire le même métier, l'une d'elles ment. Dans le public, quelqu'un est son complice.
import { online, face, draw, pick, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, ratio } from "./etapes.js";
import { METIERS, QUESTIONS_METIER } from "./textes-squeezie.js";

const TALK_MS = 150_000;
const crew = (room) => online(room).filter((p) => room.game.cast.some((c) => c.id === p.id));
const publicOf = (room) => online(room).filter((p) => !room.game.cast.some((c) => c.id === p.id));

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 4) return enter(room, "end");
  g.round++;
  // Ceux qui sont passés le moins souvent passent d'abord.
  const cast = shuffle([...here]).sort((a, b) => (g.turns.get(a.id) ?? 0) - (g.turns.get(b.id) ?? 0)).slice(0, 3);
  for (const p of cast) g.turns.set(p.id, (g.turns.get(p.id) ?? 0) + 1);
  const others = here.filter((p) => !cast.includes(p));
  Object.assign(g, {
    cast: shuffle(cast.map(face)), liar: pick(cast).id, job: draw(room, "metiers", METIERS, 1)[0], ideas: draw(room, "questionsMetier", QUESTIONS_METIER, 4),
    friend: others.length >= 3 ? pick(others).id : null, // à deux dans le public, le complice serait trop facile à trouver
  });
  enter(room, "role");
}
function count(room) {
  const g = room.game, honest = [...g.done].filter(([id]) => id !== g.friend && inRoom(room, id)), right = ratio(honest, ([, v]) => v === g.liar);
  g.votes = g.cast.map((c) => ({ ...c, votes: honest.filter(([, v]) => v === c.id).length }));
  const fooled = honest.length ? Math.round(2000 * (1 - right)) : 0;
  for (const p of room.players.values()) {
    p.gained = 0;
    if (p.id === g.liar || p.id === g.friend) award(p, fooled);
    else if (g.cast.some((c) => c.id === p.id)) award(p, Math.round(1000 * right));
    else if (g.done.has(p.id)) award(p, g.done.get(p.id) === g.liar ? 1000 : 0);
  }
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 4,
  options: { rounds: [3, 5] },
  start(room, { rounds, short }) { room.game = { n: 0, round: 0, total: short ? 2 : rounds, turns: new Map() }; },
  begin: newRound,
  who: { role: online, vote: publicOf },
  after: { role: (room) => enter(room, "talk", TALK_MS), talk: (room) => enter(room, "vote"), vote: count, result: newRound },
  put(room, msg, p) {
    const g = room.game;
    if (g.phase === "role") return true;
    if (g.phase === "vote" && g.cast.some((c) => c.id === msg.id)) return msg.id;
  },
  // Sans l'un des trois, la manche ne tient plus : on en relance une autre à sa place.
  left(room) {
    const g = room.game;
    if (g.phase === "result" || g.cast.every((c) => inRoom(room, c.id))) return false;
    g.round--;
    newRound(room);
    return true;
  },
  view(room, p) {
    const g = room.game, v = { cast: g.cast, job: g.job.metier, ideas: g.ideas };
    if (g.phase === "result") return { ...v, liar: g.liar, friend: g.friend && inRoom(room, g.friend) ? face(room.players.get(g.friend)) : null, votes: g.votes, gained: p?.gained };
    if (!p) return v;
    if (p.id === g.liar) return { ...v, role: "liar", friend: g.friend && inRoom(room, g.friend) ? room.players.get(g.friend).name : null };
    if (crew(room).includes(p)) return { ...v, role: "real", facts: g.job.infos };
    if (p.id === g.friend) return { ...v, role: "friend", liar: g.cast.find((c) => c.id === g.liar).name };
    return { ...v, role: "public" };
  },
});
