// Tout le contenu des jeux, décrit pour l'espace admin : où il se trouve, comment l'afficher et comment y ajouter une ligne.
// Un ajout entre directement dans la liste du jeu : les parties suivantes le tirent au sort comme le reste.
import { readFileSync } from "node:fs";
import { SUSCEPTIBLE, PAIRES, ROUE, GAGES, MOTS, SONDAGES } from "../jeux/textes.js";
import { METIERS, QUESTIONS_METIER, OBJETS, ALIBIS, PEINES, CLASSEMENTS, EPREUVES, SCENES, DILEMMES } from "../jeux/textes-bluff.js";
import { QUIZ_2026 } from "../jeux/quiz-2026.js";
import { FRANCE, MONDE } from "../jeux/chansons.js";
import { FILMS, SERIES, JEUX, ANIMES, DESSINS } from "../jeux/oeuvres.js";
import { TISSUS } from "../jeux/photos-tissus.js";
import { ACTEURS } from "../jeux/photos-acteurs.js";
import { full } from "../jeux/acteurs.js";
import { NOMS, ADJECTIFS } from "../jeux/noms.js";
import { BLIND_TEST, ACTEURS as ACTEURS_OUVERT } from "../public/reglages.js";
import { findClip } from "../jeux/extraits.js";

const { pays } = JSON.parse(readFileSync(new URL("../jeux/pays.json", import.meta.url), "utf8"));

/* ---------- Les champs d'un formulaire ---------- */
const text = (key, label, max, more) => ({ type: "text", key, label, max, ...more });
const several = (key, label, min, count, max, more) => ({ type: "several", key, label, min, count, max, ...more });
const choice = (key, label, options) => ({ type: "choice", key, label, options });
const image = (key, label, more) => ({ type: "image", key, label, ...more });

const one = (label, max, more) => ({ fields: [text("t", label, max, more)], make: (v) => v.t, show: (x) => ({ text: x }) });
const stop = (message) => { throw new Refus(message); };
export class Refus extends Error {}

const song = (group, title, list) => ({
  id: group, game: "blindtest", title, to: () => list, clip: true,
  fields: [text("titre", "Titre de la chanson", 80), text("artiste", "Artiste", 60), text("annee", "Année de sortie", 4, { digits: true })],
  make: (v) => { const y = Number(v.annee); if (y < 1900 || y > 2100) stop("L'année doit avoir quatre chiffres."); return [v.titre, v.artiste, y]; },
  show: ([t, a, y]) => ({ text: t, more: [`${a}, ${y}`] }),
  search: (v) => ({ title: v.titre, artist: v.artiste }),
});
const work = (group, title, label, list) => ({
  id: group, game: "blindtest", title, to: () => list, clip: true,
  fields: [text("oeuvre", label, 60), text("titre", "Titre du morceau", 80), text("artiste", "Artiste du morceau", 60), text("album", "Mot de l'album", 60, { optional: true, help: "Utile si le titre est vague, comme « Main Title »." })],
  make: (v) => [v.oeuvre, v.titre, v.artiste, ...(v.album ? [v.album] : [])],
  show: ([w, t, a]) => ({ text: w, more: [`« ${t} », ${a}`] }),
  search: (v) => ({ title: v.titre, artist: v.artiste, album: v.album || undefined }),
});

const cases = [...new Set(ROUE.map((s) => s.nom))], slots = (name) => ROUE.filter((s) => s.nom === name);
// Des ajouts ont été enregistrés quand la roue avait une version avec alcool et d'autres noms de cases.
const RENAMED = { Bois: "Gage", "Tournée": "Tous", Distribue: "Choisis" };
const caseOf = (nom) => RENAMED[nom] ?? nom;
const LEVELS = { douce: "Douce", corsee: "Corsée", pire: "La pire" };
const holes = (s) => s.split("___").length - 1;

// Où se trouve le gros plan dans une photo carrée : [gauche, haut, côté], en fractions.
const ZONES = {
  centre: ["Le centre", [0.38, 0.38, 0.24]], haut: ["Le haut, au milieu", [0.38, 0.2, 0.24]], bas: ["Le bas, au milieu", [0.38, 0.56, 0.24]],
  gauche: ["La gauche", [0.22, 0.34, 0.24]], droite: ["La droite", [0.54, 0.34, 0.24]],
};

/* ---------- Les listes, jeu par jeu ---------- */
// to : la liste du jeu qui reçoit l'ajout. all : ce qu'il faut montrer, si ce n'est pas simplement cette liste.
export const LISTES = [
  { id: "hotseat", game: "hotseat", title: "Questions", ...one("Qui est le plus susceptible de…", 100, { help: "Écrivez la suite, par exemple « s'endormir avant minuit »." }), to: () => SUSCEPTIBLE,
    make: (v) => v.t.replace(/^[\s.…]+|[\s?.…]+$/g, "").replace(/^qui est le plus susceptible /i, "").replace(/^(de |d['’])/i, "") || stop("Écrivez la suite de la question.") },
  { id: "undercover", game: "undercover", title: "Paires de mots", fields: [text("a", "Premier mot", 30), text("b", "Mot proche", 30)], to: () => PAIRES, make: (v) => [v.a, v.b], show: (x) => ({ text: x.join(" / ") }) },
  { id: "roulette", game: "roulette", title: "Cases de la roue",
    fields: [choice("nom", "Case", cases.map((c) => [c, c])), text("t", "Texte", 160, { help: "{a} devient la personne qui lance la roue. Dans un duel, {b} devient son adversaire." })],
    to: (v) => slots(v.nom)[0].textes,
    make: (v) => { const duel = !!slots(v.nom)[0].duel; if (duel !== v.t.includes("{b}")) stop(duel ? "Un duel doit contenir {b}, l'adversaire." : "{b} ne marche que dans un duel."); return v.t; },
    all: () => cases.flatMap((nom) => slots(nom).flatMap((s) => s.textes.map((x) => [x, nom]))), show: (x, tag) => ({ text: x, tag }) },
  { id: "quiz", game: "quiz", title: "Questions", fields: [text("q", "Question", 140), text("juste", "Bonne réponse", 60), several("faux", "Mauvaises réponses", 3, 3, 60), text("note", "Précision affichée après", 140, { optional: true })],
    to: () => QUIZ_2026, make: (v) => [v.q, distinct([v.juste, ...v.faux]), v.note], show: ([q, [ok, ...no], note]) => ({ text: q, more: [`Bonne réponse : ${ok}`, `Autres : ${no.join(" / ")}`, note] }) },
  song("france", "Chansons françaises", FRANCE), song("monde", "Chansons internationales", MONDE),
  work("films", "Films", "Film à deviner", FILMS), work("series", "Séries", "Série à deviner", SERIES), work("jeux", "Jeux vidéo", "Jeu vidéo à deviner", JEUX),
  work("animes", "Animés", "Animé à deviner", ANIMES), work("dessins", "Dessins animés", "Dessin animé à deviner", DESSINS),
  { id: "tissus", game: "tissus", title: "Photos", fields: [choice("quoi", "C'est…", [[0, "Un pot de confiture"], [1, "Une ghutra"]]), image("1", "Gros plan du tissu", { reds: true, help: "Seulement du tissu, jamais de visage. Il passe tout seul dans les mêmes rouges que les autres." }), image("2", "Photo entière", { optional: true, from: "1", help: "Montrée avec la réponse, en vraies couleurs. Sans elle, on montre le gros plan." })],
    to: () => TISSUS, make: (v, id) => [id, v.quoi, ""], show: ([id, ok]) => ({ text: ok ? "Ghutra" : "Pot de confiture", images: [1, 2].map((n) => (typeof id === "string" ? `/ajouts/${id}-${n}.jpg` : `/tissus/${id}-${n}.jpg`)) }) },
  { id: "acteurs", game: "acteurs", title: "Acteurs et actrices", fields: [text("nom", "Nom", 40), choice("groupe", "Mélanger avec", [[0, "Les acteurs"], [1, "Les actrices"]]), image("1", "Photo", { square: true, help: "Une photo tout public, d'un adulte, que vous avez le droit d'utiliser. Elle est recadrée en carré, au centre." }),
    choice("zone", "Gros plan sur", Object.entries(ZONES).map(([k, [label]]) => [k, label])), text("credit", "Auteur de la photo", 60, { optional: true })],
    to: () => ACTEURS, make: (v, id) => [id, v.nom, v.groupe, ZONES[v.zone][1], v.credit ? [v.credit, "photo ajoutée", `/ajouts/${id}-1.jpg`] : null],
    show: ([id, nom, , , credit]) => ({ text: nom, more: credit ? [`Photo : ${credit[0]}, ${credit[1]}`] : [], images: [full(id)] }) },
  { id: "dessin", game: "dessin", title: "Mots à dessiner", ...one("Mot à dessiner", 30, { help: "Sans article, bien orthographié : les joueurs doivent l'écrire sans faute." }), to: () => MOTS, make: (v) => (/\p{L}/u.test(v.t) ? v.t : stop("Il faut au moins une lettre.")) },
  { id: "rapide", game: "rapide", title: "Gages", ...one("Gage", 140), to: () => GAGES },
  { id: "sondage", game: "sondage", title: "Questions", fields: [text("q", "Question", 120), several("r", "Réponses", 2, 4, 40)], to: () => SONDAGES, make: (v) => [v.q, distinct(v.r)], show: ([q, r]) => ({ text: q, more: [r.join(" / ")] }) },
  { id: "metiers", game: "imposteur", title: "Métiers", fields: [text("metier", "Métier", 60, { help: "Un verbe : « élever des abeilles »." }), several("infos", "Trois infos que seuls les vrais professionnels reçoivent", 3, 3, 140)],
    to: () => METIERS, make: (v) => ({ metier: v.metier, infos: v.infos }), show: (x) => ({ text: x.metier, more: x.infos }) },
  { id: "questionsMetier", game: "imposteur", title: "Questions à poser", ...one("Question", 120), to: () => QUESTIONS_METIER },
  { id: "objets", game: "piege", title: "Objets", fields: [text("icone", "Emoji", 8), text("nom", "Objet", 40, { help: "Avec l'article : « un beignet »." }), text("piege", "Le piège", 60, { help: "La suite : « fourré à la moutarde »." })],
    to: () => OBJETS, make: (v) => ({ icone: v.icone, nom: v.nom, piege: v.piege }), show: (x) => ({ text: `${x.icone} ${x.nom}`, more: [x.piege] }) },
  { id: "alibis", game: "alibi", title: "Alibis", fields: [text("titre", "Titre de l'affaire", 60), text("intro", "Intro, lue avant les questions", 240, { long: true, optional: true, help: "Le crime en une ou deux phrases. Sans elle, le jeu en affiche une générale." }), text("recit", "Récit", 700, { long: true, help: "Mettez six trous, écrits ___ (trois tirets bas). Quatre ou cinq marchent aussi." }), several("questions", "Une question par trou, dans l'ordre", 4, 6, 100), several("surprises", "Questions surprises (la partie en compte dix en tout)", 3, 6, 100)],
    to: () => ALIBIS, make: (v) => (holes(v.recit) === v.questions.length ? { titre: v.titre, intro: v.intro, recit: v.recit, questions: v.questions, surprises: v.surprises } : stop(`Il faut une question par trou : ${holes(v.recit)} trous ___ et ${v.questions.length} questions.`)),
    show: (x) => ({ text: x.titre, more: [x.intro, x.recit, `Questions : ${x.questions.join(" ")}`, `Surprises : ${x.surprises.join(" ")}`] }) },
  { id: "peines", game: "alibi", title: "Peines", ...one("Peine du duo perdant", 140), to: () => PEINES },
  { id: "classements", game: "juges", title: "Classements", ...one("Du plus au moins…", 80, { help: "Par exemple « bon menteur »." }), to: () => CLASSEMENTS },
  { id: "epreuves", game: "portes", title: "Épreuves", fields: [choice("niveau", "Niveau", Object.entries(LEVELS)), text("t", "Épreuve", 160)], to: (v) => EPREUVES[v.niveau], make: (v) => v.t,
    all: () => Object.keys(LEVELS).flatMap((k) => EPREUVES[k].map((x) => [x, LEVELS[k]])), show: (x, tag) => ({ text: x, tag }) },
  { id: "scenes", game: "derriere", title: "Scènes", fields: [image("1", "Image de la scène")],
    to: () => SCENES, make: (v, id) => [`/ajouts/${id}-1.jpg`], show: ([src, t]) => ({ text: t ?? "Scène ajoutée", images: [src.startsWith("/") ? src : `/scenes/${src}.svg`] }) },
  { id: "dilemmes", game: "dilemmes", title: "Dilemmes", fields: [text("a", "Vous préférez…", 90), text("b", "… ou", 90)], to: () => DILEMMES, make: (v) => distinct([v.a, v.b]), show: (x) => ({ text: x.join(" / ") }) },
  { id: "noms", game: "equipes", title: "Noms d'équipe", ...one("Nom", 20, { help: "Au masculin pluriel : « Pingouins »." }), to: () => NOMS },
  { id: "adjectifs", game: "equipes", title: "Adjectifs", ...one("Adjectif", 20, { help: "Au masculin pluriel : « givrés »." }), to: () => ADJECTIFS },
  { id: "pays", game: "proche", title: "Pays et capitales", note: "Ces données viennent d'une carte du monde : on ne peut pas en ajouter ici.", to: () => pays, show: (p) => ({ text: p.pays, more: [p.capitale ?? ""] }) },
];
// Les jeux sans texte à eux.
export const SANS_CONTENU = {
  secrets: "Les joueurs écrivent eux-mêmes leurs secrets pendant la partie. Ils ne sont ni gardés ni montrés ici.",
  meurtrier: "Ce jeu se joue en vrai : il n'a que des rôles, sans texte à tirer au sort.",
  tout: "Ce mode enchaîne les autres jeux, avec leur contenu.",
};
const byId = new Map(LISTES.map((l) => [l.id, l]));

/* ---------- Vérifier et ajouter ---------- */
const same = (s) => String(s).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{Emoji_Presentation}]+/gu, " ").trim();
function distinct(list) {
  if (new Set(list.map(same)).size < list.length) stop("Deux réponses sont identiques.");
  return list;
}
const clean = (s) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "");
// Relit ce que le formulaire envoie, champ par champ. images : les champs d'image réellement reçus.
function read(list, sent, images) {
  const values = {};
  for (const f of list.fields) {
    const raw = sent?.[f.key];
    if (f.type === "choice") {
      if (!f.options.some(([v]) => v === raw)) stop(`Choisissez : ${f.label}`);
      values[f.key] = raw;
    } else if (f.type === "image") {
      if (!images.includes(f.key)) stop(`Il manque une image : ${f.label}`);
    } else if (f.type === "several") {
      const all = (Array.isArray(raw) ? raw : []).map(clean).filter(Boolean);
      if (all.length < f.min || all.length > f.count) stop(`${f.label} : il en faut ${f.min === f.count ? f.min : `entre ${f.min} et ${f.count}`}.`);
      if (all.some((x) => x.length > f.max)) stop(`${f.label} : ${f.max} caractères au plus.`);
      values[f.key] = all;
    } else {
      const t = clean(raw);
      if (!t && !f.optional) stop(`À remplir : ${f.label}`);
      if (t.length > f.max) stop(`${f.label} : ${f.max} caractères au plus.`);
      values[f.key] = t;
    }
  }
  return values;
}
const live = new Map(); // ajouts en jeu : id -> { item, home }
export const isLive = (id) => live.has(id);

// Prépare un ajout sans toucher au jeu. Lève Refus si quelque chose ne va pas.
export function prepare({ id, liste, valeurs }, images) {
  const list = byId.get(liste);
  if (!list?.make) stop("Cette liste n'accepte pas d'ajout.");
  if (liste === "roulette") {
    if (valeurs?.version === "avec") stop("La roue n'a plus de version avec alcool.");
    valeurs = { ...valeurs, nom: caseOf(valeurs?.nom) };
  }
  const values = read(list, valeurs, images), item = list.make(values, id), home = list.to(values);
  if (!list.fields.some((f) => f.type === "image")) {
    const face = same(list.show(item).text);
    if (home.some((x) => same(list.show(x).text) === face)) stop("C'est déjà dans la liste.");
  }
  return { id, liste, values, item, home };
}
// Le blind test a besoin d'un extrait : sans lui, le morceau ne passerait jamais.
export async function checkClip({ liste, values }) {
  const list = byId.get(liste);
  if (list.clip && !(await findClip(list.search(values)))) stop("Aucun extrait trouvé chez Deezer ni Apple. Vérifiez l'orthographe du titre et de l'artiste.");
}
export function insert({ id, item, home }) { home.push(item); live.set(id, { item, home }); }
export function remove(id) {
  const { item, home } = live.get(id) ?? {};
  const at = home ? home.indexOf(item) : -1;
  if (at >= 0) home.splice(at, 1);
  live.delete(id);
}

/* ---------- Tout montrer ---------- */
const added = (list, x) => { for (const [id, a] of live) if (a.item === x && typeof x === "object") return id; };
export function contents(ajouts) {
  return LISTES.filter((l) => (BLIND_TEST || l.game !== "blindtest") && (ACTEURS_OUVERT || l.game !== "acteurs")).map((l) => {
    const rows = l.all ? l.all() : l.to().map((x) => [x]);
    // Une chaîne n'a pas d'identité : on retrouve les ajouts de texte par leur contenu.
    const texts = new Map(ajouts.filter((a) => a.liste === l.id && typeof live.get(a.id)?.item === "string").map((a) => [`${live.get(a.id).item}|${l.all ? tagOf(l, a) : ""}`, a.id]));
    return {
      id: l.id, game: l.game, title: l.title, note: l.note, fields: l.fields,
      items: rows.map(([x, tag]) => ({ ...l.show(x, tag), added: typeof x === "string" ? texts.get(`${x}|${tag ?? ""}`) : added(l, x) })),
    };
  });
}
const tagOf = (l, a) => (l.id === "roulette" ? caseOf(a.valeurs.nom) : LEVELS[a.valeurs.niveau]);
