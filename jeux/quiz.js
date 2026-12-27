// Jeu « Quiz de l'année » : dix questions sur 2026, des points selon la rapidité.
import { draw, shuffle } from "./salon.js";
import { timed, QUESTIONS } from "./chrono.js";
import { QUIZ_2026 } from "./quiz-2026.js";

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: {},
  setup: (room) => ({ list: draw(room, "quiz", QUIZ_2026, QUESTIONS) }),
  info: () => ({ title: "Quiz de l'année 2026" }),
  // Dans quiz-2026.js, la bonne réponse est toujours la première : on mélange ici.
  make(g) {
    const [question, answers, note] = g.list[g.n - 1], list = shuffle([...answers]);
    return { question, options: list, correct: list.indexOf(answers[0]), note };
  },
  ask: (q) => ({ target: q.question, options: q.options }),
  answer: (q) => ({ correct: q.correct, note: q.note }),
});
