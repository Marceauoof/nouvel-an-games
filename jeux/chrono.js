// Base des jeux de questions contre la montre : quatre réponses, vingt secondes, des points selon la rapidité.
import { online, sendGame, sendProgress, progress } from "./salon.js";
import { award, ranking, teamRanking } from "./points.js";

const QUESTIONS = 10, SHORT = 5;
const ANSWER_MS = 20_000;
// De 500 à 1000 points selon le temps restant.
export const speedPoints = (left, span) => 500 + Math.round((500 * left) / span);

// info : ce qui ne change pas pendant la partie. make : une question, avec options et correct.
// prepare (facultatif) : va chercher de quoi jouer avant la première question, et renvoie faux en cas d'échec.
// ask : ce que les joueurs voient. answer : ce qui s'ajoute une fois la question terminée.
export function timed({ options, setup, info, prepare, make, ask: asked, answer }) {
  const begin = (room) => {
    const g = room.game;
    if (prepare && !g.ready) return load(room);
    g.n++; g.phase = "question"; g.answers = new Map();
    g.q = make(g);
    g.deadline = Date.now() + ANSWER_MS;
    g.timer = setTimeout(reveal, ANSWER_MS + 400, room); // un peu de marge pour les connexions lentes
    sendGame(room);
  };
  async function load(room) {
    const g = room.game;
    g.phase = "load";
    sendGame(room);
    let ok = false;
    try { ok = await prepare(room, g); } catch (e) { console.error(e); }
    if (room.game !== g) return; // la partie a été arrêtée entre-temps
    g.ready = ok;
    if (ok) return begin(room);
    g.phase = "fail";
    sendGame(room);
  }
  function reveal(room) {
    const g = room.game;
    clearTimeout(g.timer);
    g.phase = "reveal";
    for (const p of room.players.values()) {
      const a = g.answers.get(p.id);
      if (a || p.ws || p.played) award(p, a?.i === g.q.correct ? speedPoints(a.left, ANSWER_MS) : 0);
      else p.gained = 0;
    }
    sendGame(room);
  }
  const state = (room) => progress(online(room), room.game.answers);
  function changed(room) {
    const g = room.game;
    if (g.phase !== "question") return;
    if (g.answers.size && online(room).every((p) => g.answers.has(p.id))) reveal(room);
    else sendProgress(room, state(room));
  }
  return {
    min: 1, options, begin, changed,
    start(room, opts) { const total = opts.short ? SHORT : QUESTIONS; room.game = { n: 0, total, ...setup(room, opts, total) }; },
    // La bonne réponse n'est envoyée qu'une fois la question terminée.
    view(room, p) {
      const g = room.game, v = { ...info(g), total: g.total };
      if (g.phase === "load" || g.phase === "fail") return v;
      if (g.phase !== "end") {
        Object.assign(v, asked(g.q), { span: ANSWER_MS, ms: Math.max(0, g.deadline - Date.now()), progress: state(room) });
        if (g.phase === "reveal") {
          v.answer = answer(g.q);
          v.picks = v.options.map((_, i) => [...g.answers.values()].filter((a) => a.i === i).length);
        }
        if (p) v.mine = g.answers.get(p.id)?.i ?? null;
      }
      if (g.phase !== "question") {
        const board = ranking(room);
        if (p) v.me = board.find((r) => r.id === p.id);
        v.players = board.length;
        v.board = g.phase === "end" ? board : p ? [] : board.slice(0, 3);
        v.teams = teamRanking(room);
      }
      return v;
    },
    play(room, msg, p) {
      const g = room.game;
      if (!p || g.phase !== "question" || g.answers.has(p.id) || !Number.isInteger(msg.i) || !(msg.i in g.q.options)) return;
      g.answers.set(p.id, { i: msg.i, left: Math.max(0, g.deadline - Date.now()) });
      changed(room);
    },
    next(room) {
      const g = room.game;
      if (g.phase === "question") reveal(room);
      else if (g.phase === "fail") begin(room);
      else if (g.phase === "reveal" && g.n < g.total) begin(room);
      else if (g.phase === "reveal") { g.phase = "end"; sendGame(room); }
    },
  };
}
