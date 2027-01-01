// Base des jeux de bluff et de défis : une suite d'étapes. À chacune, on attend une réponse de certains joueurs, ou la fin d'un chrono.
import { send, sendGame, sendProgress, progress, gameView } from "./salon.js";
import { teamRanking } from "./points.js";

// Passe à l'étape suivante. ms : durée maximale, facultative.
export function enter(room, phase, ms = 0) {
  const g = room.game;
  clearTimeout(g.timer);
  g.n++;
  Object.assign(g, { phase, done: new Map(), span: ms, deadline: ms && Date.now() + ms });
  if (ms) g.timer = setTimeout(() => g.def.next(room, true), ms);
  sendGame(room);
}
export const inRoom = (room, id) => room.players.has(id);
export const ratio = (list, test) => (list.length ? list.filter(test).length / list.length : 0);
export const cleanText = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// who : pour chaque étape, les joueurs dont on attend une réponse. after : ce qui suit chaque étape.
// put : lit la réponse d'un joueur, ou renvoie undefined pour l'ignorer. left : appelé quand quelqu'un arrive ou part, renvoie vrai s'il a changé d'étape.
export function staged({ min, options, start, begin, who, after, view, put, left, final }) {
  const expected = (room) => who[room.game.phase]?.(room);
  function changed(room) {
    const g = room.game;
    if (g.phase === "end" || left?.(room)) return;
    const list = expected(room);
    if (!list) return;
    if (g.done.size && list.every((p) => g.done.has(p.id))) after[g.phase](room);
    else sendProgress(room, progress(list, g.done));
  }
  return {
    min, options, start, begin, changed,
    next(room, late = false) { after[room.game.phase]?.(room, late); },
    play(room, msg, p, lead) {
      const g = room.game, value = put(room, msg, p, lead);
      if (value === undefined || !p || !expected(room)?.includes(p)) return;
      g.done.set(p.id, value);
      send(p.ws, gameView(room, p));
      changed(room);
    },
    view(room, p) {
      const g = room.game, v = { round: g.round, total: g.total };
      if (g.phase === "end") return { ...v, ...final?.(room) };
      Object.assign(v, view(room, p));
      const list = expected(room);
      if (list) Object.assign(v, { progress: progress(list, g.done), mine: (p && g.done.get(p.id)) ?? null, asked: list.includes(p) });
      if (g.deadline) Object.assign(v, { ms: Math.max(0, g.deadline - Date.now()), span: g.span });
      if (g.phase === "result") v.teams = teamRanking(room);
      return v;
    },
  };
}
