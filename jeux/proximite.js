// Jeu « Au plus proche » : parmi quatre capitales (ou quatre pays), laquelle est la plus proche de celle affichée ?
import { readFileSync } from "node:fs";
import { randomInt } from "node:crypto";

const { pays, frontieres } = JSON.parse(readFileSync(new URL("./pays.json", import.meta.url), "utf8"));
const RAD = Math.PI / 180;
// Leur distance dépend du statut du Sahara occidental : jamais ensemble dans une question.
const AVOID = new Set(["MAR-MRT", "MRT-MAR"]);

function flight([la1, lo1], [la2, lo2]) {
  const h = Math.sin((la2 - la1) * RAD / 2) ** 2 + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * Math.sin((lo2 - lo1) * RAD / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)));
}
const border = (a, b) => frontieres[Math.max(a, b)][Math.min(a, b)];

export const MODES = {
  capitales: { title: "Capitales", pool: pays.flatMap((p, i) => (p.capitale ? [i] : [])), km: (a, b) => flight(pays[a].lieu, pays[b].lieu), name: (p) => p.capitale, detail: (p) => p.pays, at: (p) => p.lieu },
  pays: { title: "Pays", pool: pays.map((_, i) => i), km: border, name: (p) => p.pays, detail: () => "", at: (p) => p.centre },
};

const pick = (list) => list[randomInt(list.length)];
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) { const j = randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

// level va de 0 (début de partie) à 1 (fin) : les écarts se resserrent, et les pays peu connus arrivent à la fin.
export function makeQuestion(mode, level, used = new Set()) {
  const { pool, km } = MODES[mode];
  const places = pool.filter((i) => level > 0.7 || !pays[i].rare);
  const ratio = 1.8 - 0.5 * level, gap = 300 - 150 * level;
  for (;;) {
    const target = pick(places);
    if (used.has(target)) continue;
    const near = places.filter((i) => i !== target && !AVOID.has(`${pays[i].id}-${pays[target].id}`))
      .map((i) => ({ i, km: km(target, i) })).sort((a, b) => a.km - b.km);
    const best = pick(near.slice(0, 8));
    // Les mauvaises réponses sont nettement plus loin, mais restent dans la même région du monde.
    const others = near.filter((o) => o.km >= Math.max(best.km * ratio, best.km + gap)).slice(0, 14);
    if (others.length < 3) continue;
    used.add(target);
    const options = shuffle([best, ...shuffle(others).slice(0, 3)]);
    return { mode, target, options: options.map((o) => o.i), km: options.map((o) => o.km), correct: options.indexOf(best) };
  }
}

// Ce que les joueurs voient pendant la question : rien qui trahisse la réponse.
export const questionView = (q) => ({ target: MODES[q.mode].name(pays[q.target]), options: q.options.map((i) => MODES[q.mode].name(pays[i])) });
export function answerView(q) {
  const { detail, at } = MODES[q.mode], place = (i) => ({ id: pays[i].id, detail: detail(pays[i]), at: at(pays[i]) });
  return { correct: q.correct, km: q.km, from: place(q.target), places: q.options.map(place) };
}
