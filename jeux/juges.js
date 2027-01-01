// Jeu « Le grand classement » : chacun classe tout le groupe en secret, puis on affiche la moyenne de toutes les listes. Sans points.
import { online, face, draw, shuffle } from "./salon.js";
import { staged, enter } from "./etapes.js";
import { CLASSEMENTS } from "./textes-bluff.js";

const MOST = 12; // au-delà, on classe douze personnes tirées au sort : la liste serait trop longue à faire

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 3) return enter(room, "end");
  g.round++;
  g.choices = shuffle([...here]).slice(0, MOST).map(face);
  g.ask = g.list[g.round - 1];
  enter(room, "rank");
}
function count(room) {
  const g = room.game, lists = [...g.done.values()], last = g.choices.length - 1;
  // place : le rang moyen, à partir de 1. share : 100 pour qui est en tête de toutes les listes, 0 pour qui est toujours dernier.
  g.result = g.choices.map((c) => {
    const sum = lists.reduce((s, list) => s + list.indexOf(c.id), 0);
    return { ...c, sum, place: sum / lists.length + 1, share: Math.round(100 * (1 - sum / (lists.length * last))) };
  }).sort((a, b) => a.sum - b.sum);
  g.voters = lists.length;
  if (g.voters) g.recap.push({ ask: g.ask, top: g.result.filter((r) => r.sum === g.result[0].sum) });
  else g.result = [];
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { rounds: [5, 8] },
  start(room, { rounds, short }) { const total = short ? 3 : rounds; room.game = { n: 0, round: 0, total, recap: [], list: draw(room, "classements", CLASSEMENTS, total) }; },
  begin: newRound,
  who: { rank: online },
  after: { rank: count, result: newRound },
  put(room, msg) {
    const { phase, choices } = room.game;
    if (phase === "rank" && Array.isArray(msg.order) && msg.order.length === choices.length && choices.every((c) => msg.order.includes(c.id))) return msg.order;
  },
  // La liste de chacun reste secrète : seule la moyenne est envoyée.
  view(room) {
    const g = room.game;
    return g.phase === "rank" ? { ask: g.ask, choices: g.choices } : { ask: g.ask, result: g.result, voters: g.voters };
  },
  final: (room) => ({ recap: room.game.recap }),
});
