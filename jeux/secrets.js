// Jeu « Qui nous cache quelque chose ? » : chacun écrit un secret sur soi, le groupe cherche à qui il appartient.
import { online, face, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, ratio, cleanText } from "./etapes.js";

const MAX_SECRETS = 16;

function deal(room) {
  const g = room.game;
  g.list = shuffle([...g.done].flatMap(([id, texts]) => texts.map((text) => ({ id, text })))).slice(0, g.short ? 6 : MAX_SECRETS);
  g.total = g.list.length;
  newRound(room);
}
function newRound(room) {
  const g = room.game;
  do g.round++; while (g.round <= g.total && !inRoom(room, g.list[g.round - 1].id));
  if (g.round > g.total) return enter(room, "end");
  g.secret = g.list[g.round - 1];
  g.choices = [...room.players.values()].filter((p) => p.ws || p.id === g.secret.id).map(face);
  enter(room, "vote");
}
function count(room) {
  const g = room.game, votes = [...g.done].filter(([id]) => id !== g.secret.id && inRoom(room, id));
  g.votes = g.choices.map((c) => ({ ...c, votes: votes.filter(([, v]) => v === c.id).length })).filter((c) => c.votes).sort((a, b) => b.votes - a.votes);
  for (const p of room.players.values()) {
    p.gained = 0;
    if (p.id === g.secret.id) award(p, Math.round(1500 * ratio(votes, ([, v]) => v !== g.secret.id)));
    else if (g.done.has(p.id)) award(p, g.done.get(p.id) === g.secret.id ? 1000 : 0);
  }
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { each: [1, 2] },
  start(room, { each, short }) { room.game = { n: 0, round: 0, total: 0, each: short ? 1 : each, short }; },
  begin: (room) => enter(room, "write"),
  who: { write: online, vote: online },
  after: { write: deal, vote: count, result: newRound },
  put(room, msg) {
    const g = room.game;
    if (g.phase === "write" && Array.isArray(msg.texts)) return msg.texts.slice(0, g.each).map((t) => cleanText(t, 140)).filter(Boolean);
    if (g.phase === "vote" && g.choices.some((c) => c.id === msg.id)) return msg.id;
  },
  left(room) {
    const g = room.game;
    if (g.phase !== "vote" || inRoom(room, g.secret.id)) return false;
    newRound(room);
    return true;
  },
  view(room, p) {
    const g = room.game;
    if (g.phase === "write") return { each: g.each };
    if (g.phase === "vote") return { text: g.secret.text, choices: g.choices, yours: p?.id === g.secret.id };
    return { text: g.secret.text, owner: g.choices.find((c) => c.id === g.secret.id), votes: g.votes, gained: p?.gained };
  },
});
