// Jeu « Des inconnus nous jugent », entre amis : chacun classe les mêmes personnes en secret, il faut tomber sur l'ordre du groupe.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter } from "./etapes.js";
import { CLASSEMENTS } from "./textes-squeezie.js";

const JUDGED = 5;

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 3) return enter(room, "end");
  g.round++;
  const judged = shuffle([...here]).sort((a, b) => (g.turns.get(a.id) ?? 0) - (g.turns.get(b.id) ?? 0)).slice(0, JUDGED);
  for (const p of judged) g.turns.set(p.id, (g.turns.get(p.id) ?? 0) + 1);
  g.judged = shuffle(judged.map(face));
  g.ask = g.list[g.round - 1];
  enter(room, "rank");
}
function count(room) {
  const g = room.game, orders = [...g.done.values()], size = g.judged.length;
  const place = (id) => orders.reduce((s, o) => s + o.indexOf(id), 0);
  g.group = orders.length ? [...g.judged].sort((a, b) => place(a.id) - place(b.id)) : [];
  const worst = Math.floor((size * size) / 2); // écart entre un ordre et l'ordre inverse
  for (const p of room.players.values()) {
    p.gained = 0;
    const mine = g.done.get(p.id);
    if (mine) award(p, Math.round(1000 * (1 - g.group.reduce((s, c, i) => s + Math.abs(i - mine.indexOf(c.id)), 0) / worst)));
  }
  g.orders = g.done;
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { rounds: [5, 8] },
  start(room, { rounds, short }) { const total = short ? 3 : rounds; room.game = { n: 0, round: 0, total, turns: new Map(), list: draw(room, "classements", CLASSEMENTS, total) }; },
  begin: newRound,
  who: { rank: online },
  after: { rank: count, result: newRound },
  put(room, msg) {
    const { phase, judged } = room.game;
    if (phase === "rank" && Array.isArray(msg.order) && msg.order.length === judged.length && judged.every((c) => msg.order.includes(c.id))) return msg.order;
  },
  view(room, p) {
    const g = room.game;
    if (g.phase === "rank") return { ask: g.ask, judged: g.judged };
    return { ask: g.ask, group: g.group, own: (p && g.orders.get(p.id)) ?? null, gained: p?.gained };
  },
});
