// Jeu « On vous juge » : chacun désigne en secret une personne, puis on affiche le pourcentage de votes de tout le monde. Sans points.
import { online, face, draw } from "./salon.js";
import { staged, enter } from "./etapes.js";
import { CLASSEMENTS } from "./textes-squeezie.js";

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 3) return enter(room, "end");
  g.round++;
  g.choices = here.map(face);
  g.ask = g.list[g.round - 1];
  enter(room, "vote");
}
// Arrondit en gardant un total de 100 : les points manquants vont aux plus grands restes.
function percents(counts) {
  const sum = counts.reduce((a, b) => a + b, 0);
  if (!sum) return counts.map(() => 0);
  const exact = counts.map((c) => (100 * c) / sum), out = exact.map(Math.floor);
  const order = exact.map((x, i) => i).sort((a, b) => exact[b] - out[b] - (exact[a] - out[a]));
  for (let i = 0, left = 100 - out.reduce((a, b) => a + b, 0); i < left; i++) out[order[i]]++;
  return out;
}
function count(room) {
  const g = room.game, votes = [...g.done.values()];
  const shares = percents(g.choices.map((c) => votes.filter((id) => id === c.id).length));
  g.voters = votes.length;
  g.result = g.choices.map((c, i) => ({ ...c, share: shares[i], votes: votes.filter((id) => id === c.id).length })).sort((a, b) => b.votes - a.votes);
  if (g.voters) g.recap.push({ ask: g.ask, top: g.result.filter((r) => r.votes === g.result[0].votes) });
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { rounds: [5, 8] },
  start(room, { rounds, short }) { const total = short ? 3 : rounds; room.game = { n: 0, round: 0, total, recap: [], list: draw(room, "classements", CLASSEMENTS, total) }; },
  begin: newRound,
  who: { vote: online },
  after: { vote: count, result: newRound },
  put(room, msg) { if (room.game.choices.some((c) => c.id === msg.id)) return msg.id; },
  // Qui a voté pour qui n'est jamais envoyé.
  view(room) {
    const g = room.game;
    return g.phase === "vote" ? { ask: g.ask, choices: g.choices } : { ask: g.ask, result: g.result, voters: g.voters };
  },
  final: (room) => ({ recap: room.game.recap }),
});
