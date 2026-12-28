// Jeu « Sondage anonyme » : tout le monde vote en secret, sauf une personne qui doit deviner la réponse majoritaire.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom } from "./etapes.js";
import { SONDAGES } from "./textes.js";

const RIGHT = 1000;
const MIN_VOTES = 3; // en dessous, le résultat trahirait qui a voté quoi

function newRound(room) {
  const g = room.game;
  do g.round++; while (g.round <= g.total && !room.players.get(g.order[g.round - 1])?.ws);
  if (g.round > g.total) return enter(room, "end");
  g.who = face(room.players.get(g.order[g.round - 1]));
  g.said = g.votes = null;
  enter(room, "vote");
}
function close(room) {
  const g = room.game, votes = [...g.done.values()];
  if (votes.length < MIN_VOTES) return enter(room, "result"); // question annulée, sans rien montrer
  // On ne garde que les totaux : le détail des votes disparaît ici.
  g.votes = g.list[g.round - 1][1].map((_, i) => votes.filter((v) => v === i).length);
  enter(room, "guess");
}
function reveal(room) {
  const g = room.game, p = room.players.get(g.who.id);
  g.said = g.done.get(g.who.id) ?? null;
  // En cas d'égalité, chaque réponse en tête est bonne.
  g.right = g.said !== null && g.votes[g.said] === Math.max(...g.votes);
  if (p) award(p, g.right ? RIGHT : 0);
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: MIN_VOTES + 1,
  options: { turns: [1, 2] },
  start(room, { turns }) {
    const order = Array(turns).fill(shuffle(online(room).map((p) => p.id))).flat().slice(0, SONDAGES.length);
    room.game = { n: 0, round: 0, order, total: order.length, list: draw(room, "sondage", SONDAGES, order.length) };
  },
  begin: newRound,
  who: {
    vote: (room) => online(room).filter((p) => p.id !== room.game.who.id),
    guess: (room) => online(room).filter((p) => p.id === room.game.who.id),
  },
  after: { vote: close, guess: reveal, result: newRound },
  put(room, msg) {
    const g = room.game;
    if (Number.isInteger(msg.i) && msg.i >= 0 && msg.i < g.list[g.round - 1][1].length) return msg.i;
  },
  left(room) {
    const g = room.game;
    if (g.phase === "result" || inRoom(room, g.who.id)) return false;
    newRound(room);
    return true;
  },
  // Les totaux ne partent qu'au résultat, et jamais qui a voté quoi.
  view(room) {
    const g = room.game, [question, answers] = g.list[g.round - 1], v = { who: g.who, question, answers };
    if (g.phase === "result") Object.assign(v, { votes: g.votes, said: g.said, right: g.right, worth: RIGHT });
    return v;
  },
});
