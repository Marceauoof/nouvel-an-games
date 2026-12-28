// Jeu « Qui aura l'objet piégé ? » : tout le monde a le même objet à l'écran, sauf une personne, dont l'objet s'échappe. Il faut la repérer à sa tête.
import { online, face, draw, pick } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, ratio } from "./etapes.js";
import { OBJETS } from "./textes-squeezie.js";

const TEST_MS = 15_000, HITS = 10; // à attraper pour garder tous ses points
const holders = (room) => online(room).filter((p) => room.game.ids.includes(p.id));

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 3) return enter(room, "end");
  g.round++;
  Object.assign(g, { ids: here.map((p) => p.id), choices: here.map(face), trapped: pick(here).id, thing: draw(room, "objets", OBJETS, 1)[0], hits: 0 });
  enter(room, "role");
}
function count(room) {
  const g = room.game, votes = [...g.done].filter(([id]) => id !== g.trapped && inRoom(room, id)), fooled = ratio(votes, ([, v]) => v !== g.trapped);
  g.votes = g.choices.map((c) => ({ ...c, votes: votes.filter(([, v]) => v === c.id).length })).filter((c) => c.votes).sort((a, b) => b.votes - a.votes);
  for (const p of room.players.values()) {
    p.gained = 0;
    if (p.id === g.trapped) award(p, Math.round(2000 * fooled * (g.hits >= HITS ? 1 : 0.5)));
    else if (g.done.has(p.id)) award(p, g.done.get(p.id) === g.trapped ? 1000 : 0);
  }
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 3,
  options: { rounds: [5, 8] },
  start(room, { rounds, short }) { room.game = { n: 0, round: 0, total: short ? 3 : rounds }; },
  begin: newRound,
  who: { role: holders, vote: holders },
  after: { role: (room) => enter(room, "test", TEST_MS), test: (room, late) => { if (late) enter(room, "vote"); }, vote: count, result: newRound },
  put(room, msg, p) {
    const g = room.game;
    if (g.phase === "test" && p?.id === g.trapped) g.hits++;
    if (g.phase === "role") return true;
    if (g.phase === "vote" && msg.id !== p?.id && g.ids.includes(msg.id)) return msg.id;
  },
  left(room) {
    const g = room.game;
    if (g.phase === "result" || inRoom(room, g.trapped)) return false;
    g.round--;
    newRound(room);
    return true;
  },
  view(room, p) {
    const g = room.game, v = { thing: g.thing.nom, icon: g.thing.icone, need: HITS };
    if (g.phase === "result") return { ...v, trap: g.thing.piege, trapped: g.choices.find((c) => c.id === g.trapped), hits: Math.min(g.hits, HITS), votes: g.votes, gained: p?.gained };
    if (g.phase === "vote") v.choices = g.choices;
    if (!p || !g.ids.includes(p.id)) return v;
    return p.id === g.trapped ? { ...v, holding: true, trap: g.thing.piege } : { ...v, holding: true };
  },
});
