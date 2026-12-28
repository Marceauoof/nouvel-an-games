// Jeu « Qui subira la pire épreuve ? » : trois portes, trois épreuves. Chacun son tour en ouvre une sans savoir ce qu'elle cache.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom } from "./etapes.js";
import { EPREUVES } from "./textes-squeezie.js";

const WORTH = { douce: 500, corsee: 1000, pire: 1500 };

function newTurn(room) {
  const g = room.game;
  do g.round++; while (g.round <= g.total && !room.players.get(g.order[g.round - 1])?.ws);
  if (g.round > g.total) return enter(room, "end");
  g.who = face(room.players.get(g.order[g.round - 1]));
  g.doors = shuffle(Object.keys(WORTH).map((level) => ({ level, worth: WORTH[level], text: draw(room, `epreuves-${level}`, EPREUVES[level], 1)[0] })));
  g.open = null;
  enter(room, "door");
}
function finish(room, won) {
  const p = room.players.get(room.game.who.id);
  if (p) award(p, won ? room.game.doors[room.game.open].worth : 0);
  newTurn(room);
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 2,
  options: { turns: [1, 2] },
  start(room, { turns }) {
    const order = Array(turns).fill(shuffle(online(room).map((p) => p.id))).flat();
    room.game = { n: 0, round: 0, order, total: order.length };
  },
  begin: newTurn,
  who: {},
  after: { door: newTurn, dare: (room) => finish(room, false) }, // l'hôte peut passer quelqu'un qui ne répond plus
  put(room, msg, p, lead) {
    const g = room.game;
    if (p?.id !== g.who.id && !lead) return;
    if (g.phase === "door" && p?.id === g.who.id && [0, 1, 2].includes(msg.i)) { g.open = msg.i; enter(room, "dare"); }
    else if (g.phase === "dare" && "win" in msg) finish(room, msg.win === g.who.id);
  },
  left(room) {
    if (inRoom(room, room.game.who.id)) return false;
    newTurn(room);
    return true;
  },
  view(room) {
    const g = room.game;
    return g.phase === "door" ? { who: g.who } : { who: g.who, open: g.open, doors: g.doors };
  },
});
