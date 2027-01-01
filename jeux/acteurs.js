// Jeu « Devine l'acteur » : un gros plan de visage, quatre noms, puis la photo dézoome sur la réponse.
import { draw, shuffle } from "./salon.js";
import { timed } from "./chrono.js";
import { ACTEURS } from "./photos-acteurs.js";

const added = (id) => typeof id === "string"; // un texte : photo ajoutée depuis l'espace admin
export const full = (id) => (added(id) ? `/ajouts/${id}-1.jpg` : `/acteurs/${id}-2.jpg`);

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: {},
  setup(room, opts, total) {
    const list = draw(room, "acteurs", ACTEURS, Math.min(total, ACTEURS.length));
    return { list, total: list.length };
  },
  info: () => ({ title: "Devine l'acteur" }),
  make(g) {
    const [id, name, group, zoom, credit] = g.list[g.n - 1];
    // Les autres noms viennent du même groupe, sinon le gros plan suffirait à en écarter.
    const others = shuffle([...new Set(ACTEURS.filter((a) => a[2] === group && a[1] !== name).map((a) => a[1]))]).slice(0, 3);
    const list = shuffle([name, ...others]);
    return { id, zoom, credit, options: list, correct: list.indexOf(name) };
  },
  // La photo entière d'un acteur du site n'est donnée qu'avec la réponse. Celle d'un ajout est déjà chargée, mais affichée de près.
  ask: (q) => ({ target: "Qui est-ce ?", photo: added(q.id) ? full(q.id) : `/acteurs/${q.id}-1.jpg`, zoom: added(q.id) ? q.zoom : null, options: q.options }),
  answer: (q) => ({ correct: q.correct, note: "", photo: full(q.id), zoom: q.zoom, credit: q.credit }),
});
