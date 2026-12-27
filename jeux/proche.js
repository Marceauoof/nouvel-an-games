// Jeu « Au plus proche » : dix questions de géographie, des points selon la rapidité.
import { MODES, makeQuestion, questionView, answerView } from "./questions-proches.js";
import { timed, QUESTIONS } from "./chrono.js";

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: { mode: ["capitales", "pays"] },
  setup: (room, { mode }) => ({ mode, used: new Set() }),
  info: (g) => ({ mode: g.mode, title: `Au plus proche, ${MODES[g.mode].title.toLowerCase()}` }),
  make: (g) => makeQuestion(g.mode, (g.n - 1) / (QUESTIONS - 1), g.used),
  ask: questionView,
  answer: answerView,
});
