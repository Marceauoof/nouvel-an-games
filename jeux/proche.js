// Jeu « Au plus proche » : dix questions de géographie, des points selon la rapidité.
import { MODES, makeQuestion, questionView, answerView } from "./questions-proches.js";
import { online, sendGame, sendProgress, progress } from "./salon.js";

const QUESTIONS = 10, ANSWER_MS = 20_000;
export const min = 1;
export const options = { mode: ["capitales", "pays"] };

function ranking(room) {
  const list = [...room.players.values()].filter((p) => !p.local).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, points: p.points, gained: p.gained })).sort((a, b) => b.points - a.points);
  for (const [i, r] of list.entries()) r.rank = i && list[i - 1].points === r.points ? list[i - 1].rank : i + 1;
  return list;
}
export function start(room, { mode }) {
  for (const p of room.players.values()) p.points = p.gained = 0;
  room.game = { mode, n: 0, used: new Set() };
}
export const begin = ask;

function ask(room) {
  const g = room.game;
  g.n++; g.phase = "question"; g.answers = new Map();
  g.q = makeQuestion(g.mode, (g.n - 1) / (QUESTIONS - 1), g.used);
  g.deadline = Date.now() + ANSWER_MS;
  g.timer = setTimeout(reveal, ANSWER_MS + 400, room); // un peu de marge pour les connexions lentes
  sendGame(room);
}
function reveal(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.phase = "reveal";
  for (const p of room.players.values()) {
    const a = g.answers.get(p.id);
    p.gained = a?.i === g.q.correct ? 500 + Math.round((500 * a.left) / ANSWER_MS) : 0;
    p.points += p.gained;
  }
  sendGame(room);
}
const state = (room) => progress(online(room), room.game.answers);

// La bonne réponse n'est envoyée qu'une fois la question terminée.
export function view(room, p) {
  const g = room.game, v = { mode: g.mode, title: MODES[g.mode].title, total: QUESTIONS };
  if (g.phase !== "end") {
    Object.assign(v, questionView(g.q), { span: ANSWER_MS, ms: Math.max(0, g.deadline - Date.now()), progress: state(room) });
    if (g.phase === "reveal") {
      v.answer = answerView(g.q);
      v.picks = g.q.options.map((_, i) => [...g.answers.values()].filter((a) => a.i === i).length);
    }
    if (p) v.mine = g.answers.get(p.id)?.i ?? null;
  }
  if (g.phase !== "question") {
    const board = ranking(room);
    if (p) v.me = board.find((r) => r.id === p.id);
    v.players = board.length;
    v.board = g.phase === "end" ? board : p ? [] : board.slice(0, 3);
  }
  return v;
}
export function changed(room) {
  const g = room.game;
  if (g.phase !== "question") return;
  if (g.answers.size && online(room).every((p) => g.answers.has(p.id))) reveal(room);
  else sendProgress(room, state(room));
}
export function play(room, msg, p) {
  const g = room.game;
  if (!p || g.phase !== "question" || g.answers.has(p.id) || !Number.isInteger(msg.i) || !(msg.i in g.q.options)) return;
  g.answers.set(p.id, { i: msg.i, left: Math.max(0, g.deadline - Date.now()) });
  changed(room);
}
export function next(room) {
  const g = room.game;
  if (g.phase === "question") reveal(room);
  else if (g.phase === "reveal" && g.n < QUESTIONS) ask(room);
  else if (g.phase === "reveal") { g.phase = "end"; sendGame(room); }
}
