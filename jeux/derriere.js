// Jeu « Y'a quoi derrière la porte ? » : une personne connaît la vraie scène et en invente une fausse. Les autres cherchent la vraie.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, ratio, cleanText } from "./etapes.js";
import { SCENES } from "./textes-squeezie.js";

const WRITE_MS = 90_000, GUESS_MS = 60_000, MAX_TURNS = 16;
const guessers = (room) => online(room).filter((p) => p.id !== room.game.who.id);
const keeper = (room) => online(room).filter((p) => p.id === room.game.who.id);

function newTurn(room) {
  const g = room.game;
  do g.round++; while (g.round <= g.total && !room.players.get(g.order[g.round - 1])?.ws);
  if (g.round > g.total) return enter(room, "end");
  g.who = face(room.players.get(g.order[g.round - 1]));
  [g.truth, g.spare] = draw(room, "scenes", SCENES, 2);
  enter(room, "write", WRITE_MS);
}
function show(room) {
  const g = room.game, fake = g.done.get(g.who.id) || g.spare; // rien d'écrit : le site invente la fausse scène
  g.scenes = shuffle([g.truth, fake]);
  g.right = g.scenes.indexOf(g.truth);
  enter(room, "guess", GUESS_MS);
}
function count(room) {
  const g = room.game, votes = [...g.done.values()];
  for (const p of room.players.values()) {
    p.gained = 0;
    if (p.id === g.who.id) award(p, Math.round(1500 * ratio(votes, (i) => i !== g.right)));
    else if (g.done.has(p.id)) award(p, g.done.get(p.id) === g.right ? 1000 : 0);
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
  who: { write: keeper, guess: guessers },
  after: { write: show, guess: count, result: newTurn },
  put(room, msg) {
    const g = room.game;
    if (g.phase === "write") {
      const text = cleanText(msg.text, 90).replace(/[.…]+$/, "");
      return text && text[0].toUpperCase() + text.slice(1);
    }
    if (g.phase === "guess" && [0, 1].includes(msg.i)) return msg.i;
  },
  left(room) {
    if (room.game.phase === "result" || inRoom(room, room.game.who.id)) return false;
    newTurn(room);
    return true;
  },
  view(room, p) {
    const g = room.game, mine = p?.id === g.who.id;
    if (g.phase === "write") return { who: g.who, truth: mine ? g.truth : null };
    if (g.phase === "guess") return { who: g.who, scenes: g.scenes, right: mine ? g.right : null };
    return { who: g.who, scenes: g.scenes, right: g.right, picks: g.picks, own: (p && g.votes.get(p.id)) ?? null, gained: p?.gained };
  },
});
