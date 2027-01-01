// Jeu « Voisins du monde » : dix questions de géographie, des points selon la rapidité.
import { MODES, makeQuestion, questionView, answerView } from "./questions-proches.js";
import { timed } from "./chrono.js";

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: { mode: ["capitales", "pays"], zone: ["monde", "europe"] },
  setup: (room, { mode, zone }) => ({ mode, zone, used: new Set() }),
  info: (g) => ({ mode: g.mode, title: `Voisins du monde, ${MODES[g.mode].title.toLowerCase()}${g.zone === "europe" ? " d'Europe" : ""}` }),
  make: (g) => makeQuestion(g.mode, (g.n - 1) / (g.total - 1), g.used, g.zone),
  ask: questionView,
  answer: answerView,
});
