// Jeu « Les pires dilemmes » : chacun choisit en secret, puis devine combien de personnes ont fait le premier choix.
import { online, draw } from "./salon.js";
import { award } from "./points.js";
import { staged, enter } from "./etapes.js";
import { DILEMMES } from "./textes-squeezie.js";

function newRound(room) {
  const g = room.game;
  if (g.round >= g.total) return enter(room, "end");
  g.round++;
  enter(room, "choose");
}
function guess(room) {
  const g = room.game, votes = [...g.done.values()];
  if (!votes.length) return newRound(room); // l'hôte passe la question
  g.voters = votes.length;
  g.first = votes.filter((i) => i === 0).length;
  enter(room, "guess");
}
function count(room) {
  const g = room.game;
  for (const p of room.players.values()) {
    p.gained = 0;
    const said = g.done.get(p.id);
    if (said !== undefined) award(p, Math.max(0, Math.round(1000 - (2000 * Math.abs(said - g.first)) / g.voters)));
  }
  g.said = g.done;
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { rounds: [8, 12] },
  start(room, { rounds, short }) { const total = short ? 4 : rounds; room.game = { n: 0, round: 0, total, list: draw(room, "dilemmes", DILEMMES, total) }; },
  begin: newRound,
  who: { choose: online, guess: online },
  after: { choose: guess, guess: count, result: newRound },
  put(room, msg) {
    const g = room.game;
    if (g.phase === "choose" && [0, 1].includes(msg.i)) return msg.i;
    if (g.phase === "guess" && Number.isInteger(msg.i) && msg.i >= 0 && msg.i <= g.voters) return msg.i;
  },
  // Les choix restent secrets : on ne montre que le total.
  view(room, p) {
    const g = room.game, v = { pair: g.list[g.round - 1] };
    if (g.phase === "guess") v.voters = g.voters;
    if (g.phase === "result") Object.assign(v, { voters: g.voters, first: g.first, said: (p && g.said.get(p.id)) ?? null, gained: p?.gained });
    return v;
  },
});
