// Jeu « Y'a quoi derrière la porte ? » : une personne voit seule une scène en image et la raconte, en disant la vérité ou en mentant. Les autres votent.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, ratio } from "./etapes.js";
import { SCENES } from "./textes-squeezie.js";

const TALK_MS = 90_000, MAX_TURNS = 16;
const guessers = (room) => online(room).filter((p) => p.id !== room.game.who.id);
const keeper = (room) => online(room).filter((p) => p.id === room.game.who.id);

function newTurn(room) {
  const g = room.game;
  do g.round++; while (g.round <= g.total && !room.players.get(g.order[g.round - 1])?.ws);
  if (g.round > g.total) return enter(room, "end");
  g.who = face(room.players.get(g.order[g.round - 1]));
  g.scene = draw(room, "scenes", SCENES, 1)[0];
  enter(room, "choose");
}
// Dans les deux cas : 1 pour un mensonge, 0 pour la vérité.
function tell(room) {
  const g = room.game;
  if (!g.done.has(g.who.id)) return newTurn(room); // l'hôte passe quelqu'un qui ne répond plus
  g.lied = g.done.get(g.who.id);
  enter(room, "guess", TALK_MS);
}
function count(room) {
  const g = room.game, votes = [...g.done.values()];
  for (const p of room.players.values()) {
    p.gained = 0;
    if (p.id === g.who.id) award(p, Math.round(1500 * ratio(votes, (i) => i !== g.lied)));
    else if (g.done.has(p.id)) award(p, g.done.get(p.id) === g.lied ? 1000 : 0);
  }
  g.picks = [0, 1].map((i) => votes.filter((v) => v === i).length);
  g.votes = g.done;
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 2,
  options: { turns: [1, 2] },
  start(room, { turns, short }) {
    const order = Array(turns).fill(shuffle(online(room).map((p) => p.id))).flat().slice(0, short ? 6 : MAX_TURNS);
    room.game = { n: 0, round: 0, order, total: order.length };
  },
  begin: newTurn,
  who: { choose: keeper, guess: guessers },
  after: { choose: tell, guess: count, result: newTurn },
  put(room, msg) { if ([0, 1].includes(msg.i)) return msg.i; },
  left(room) {
    if (room.game.phase === "result" || inRoom(room, room.game.who.id)) return false;
    newTurn(room);
    return true;
  },
  // L'image et le choix ne partent que chez la personne qui garde la porte, jusqu'au résultat.
  view(room, p) {
    const g = room.game, mine = p?.id === g.who.id, [image, legend] = g.scene;
    if (g.phase === "choose") return { who: g.who, ...(mine ? { image, legend } : {}) };
    if (g.phase === "guess") return { who: g.who, ...(mine ? { image, legend, lied: g.lied } : {}) };
    return { who: g.who, image, legend, lied: g.lied, picks: g.picks, own: (p && g.votes.get(p.id)) ?? null, gained: p?.gained };
  },
});
