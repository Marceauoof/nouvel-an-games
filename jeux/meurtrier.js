// Jeu « Qui est le meurtrier ? » : une partie en vrai, dans toute la maison. Le téléphone donne les rôles, le chrono et l'arme.
import { online, face, pick, shuffle, send, gameView } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom } from "./etapes.js";

const killersFor = (n) => (n < 7 ? 1 : n < 14 ? 2 : 3);
const seated = (room) => online(room).filter((p) => room.game.seats.has(p.id));
const living = (g) => [...g.seats.values()].filter((s) => s.alive);
const innocents = (g) => living(g).filter((s) => s.role !== "killer");

function finish(room, winner) {
  const g = room.game;
  g.winner = winner;
  for (const s of g.seats.values()) {
    const p = room.players.get(s.id);
    if (!p) continue;
    if (s.role === "killer") award(p, winner === "killers" ? 3000 : 0);
    else award(p, (winner === "innocents" ? 1500 + (s.alive ? 500 : 0) : 0) + (s.hits ?? 0) * 1000);
  }
  enter(room, "end");
}
// Renvoie vrai si la partie est finie.
function settle(room) {
  const g = room.game;
  const winner = !living(g).some((s) => s.role === "killer") ? "innocents" : !innocents(g).length ? "killers" : null;
  if (winner) { finish(room, winner); return true; }
  // L'arme ne se perd pas : elle passe en secret à un autre innocent.
  if (!g.seats.get(g.armed)?.alive) arm(room, innocents(g));
  return false;
}
function arm(room, list) {
  const g = room.game;
  g.armed = list.length ? pick(list).id : null;
  tell(room, g.armed);
}
const tell = (room, id) => { const p = room.players.get(id); if (p) send(p.ws, gameView(room, p)); };
function shoot(room, by, target) {
  const g = room.game;
  target.alive = false;
  g.shots.push({ ...face(target), killer: target.role === "killer" });
  if (target.role === "killer") by.hits = (by.hits ?? 0) + 1;
  else {
    // Un innocent abattu : l'arme change de mains, s'il reste quelqu'un d'autre.
    const others = innocents(g).filter((s) => s !== by);
    if (others.length) g.armed = pick(others).id;
  }
  if (settle(room)) return;
  for (const p of room.players.values()) send(p.ws, gameView(room, p));
  send(room.host, gameView(room));
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 4,
  options: { minutes: [5, 10, 15] },
  start(room, { minutes, short }) {
    const players = shuffle(online(room)), killers = killersFor(players.length);
    const seats = new Map(players.map((p, i) => [p.id, { ...face(p), role: i < killers ? "killer" : i === killers ? "detective" : "innocent", alive: true }]));
    room.game = { n: 0, round: 1, total: 1, seats, armed: players[killers].id, minutes: short ? 5 : minutes, shots: [] };
  },
  begin: (room) => enter(room, "role"),
  who: { role: seated },
  after: {
    role: (room) => enter(room, "hunt", room.game.minutes * 60_000),
    hunt: (room, late) => { if (late) finish(room, "innocents"); }, // temps écoulé : les innocents ont survécu
  },
  put(room, msg, p) {
    const g = room.game, me = p && g.seats.get(p.id);
    if (g.phase === "role") return true;
    if (g.phase !== "hunt" || !me?.alive) return;
    if (msg.dead && me.role !== "killer") { me.alive = false; if (!settle(room)) tell(room, me.id); }
    else if (msg.id !== p.id && g.armed === p.id && g.seats.get(msg.id)?.alive) shoot(room, me, g.seats.get(msg.id));
  },
  left(room) {
    const g = room.game, gone = [...g.seats.values()].filter((s) => s.alive && !inRoom(room, s.id));
    if (!gone.length) return false;
    for (const s of gone) s.alive = false;
    return settle(room);
  },
  // Une mort discrète ne s'affiche pas chez les autres : à eux de trouver le corps.
  view(room, p) {
    const g = room.game, me = p && g.seats.get(p.id);
    const v = { minutes: g.minutes, killers: [...g.seats.values()].filter((s) => s.role === "killer").length, shots: g.shots };
    if (!me) return v;
    v.me = { role: me.role, alive: me.alive, armed: me.alive && g.armed === p.id };
    if (me.role === "killer") v.friends = [...g.seats.values()].filter((s) => s.role === "killer" && s !== me).map((s) => s.name);
    // On ne retire de la liste que les personnes abattues : le reste donnerait un indice.
    if (v.me.armed && g.phase === "hunt") v.targets = [...g.seats.values()].filter((s) => s !== me && !g.shots.some((x) => x.id === s.id)).map(face);
    return v;
  },
  final(room) {
    const g = room.game;
    return { winner: g.winner, seats: [...g.seats.values()].map((s) => ({ ...face(s), role: s.role, alive: s.alive })) };
  },
});
