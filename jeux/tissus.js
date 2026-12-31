// Jeu « Pot de confiture ou ghutra ? » : un gros plan de tissu à carreaux, deux réponses, des points selon la rapidité.
import { draw } from "./salon.js";
import { timed } from "./chrono.js";
import { TISSUS } from "./photos-tissus.js";

const ANSWERS = ["Pot de confiture", "Ghutra"];
const NOTES = [
  "Les carreaux sur le couvercle : le grand classique du pot de confiture.",
  "La ghutra (ou shemagh, ou keffieh selon les pays) est un grand carré de coton tissé, porté en foulard ou en coiffe.",
];
const src = (id, n) => `/${typeof id === "string" ? "ajouts" : "tissus"}/${id}-${n}.jpg`; // un texte : photo ajoutée depuis l'espace admin

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: {},
  setup(room, opts, total) {
    const list = draw(room, "tissus", TISSUS, Math.min(total, TISSUS.length));
    return { list, total: list.length };
  },
  info: () => ({ title: "Pot de confiture ou ghutra ?" }),
  make(g) {
    const [id, correct, credit] = g.list[g.n - 1];
    return { id, correct, credit, options: ANSWERS };
  },
  // Les noms de fichier ne disent rien : la photo entière n'est donnée qu'avec la réponse.
  ask: (q) => ({ target: "Pot de confiture ou ghutra ?", photo: src(q.id, 1), options: q.options }),
  answer: (q) => ({ correct: q.correct, note: NOTES[q.correct], photo: src(q.id, 2), credit: q.credit }),
});
