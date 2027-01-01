// Les jeux proposés, leurs règles et leurs réglages.
import { esc } from "./commun.js";
import { BLIND_TEST, ACTEURS } from "./reglages.js";

const icon = (s) => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
const wedges = ["#ee3f2f", "#ffd23f", "#8fd3ff", "#fff6ee", "#d81e6b", "#7fe0c3"].map((c, i) => {
  const at = (k) => `${(24 + 19 * Math.sin(k * Math.PI / 3)).toFixed(1)} ${(24 - 19 * Math.cos(k * Math.PI / 3)).toFixed(1)}`;
  return `<path d="M24 24L${at(i)}A19 19 0 0 1 ${at(i + 1)}z" fill="${c}"/>`;
}).join("");

export const GAMES = {
  tout: {
    name: "Tous les jeux", tag: "À la suite", min: 2,
    icon: icon('<path d="M24 2l6.500 13.500 14.500 2-10.500 10.500 2.500 15L24 36 11 43l2.500-15L3 17.500l14.500-2z" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="23" r="2.500" fill="#3a0b1e"/><circle cx="30" cy="23" r="2.500" fill="#3a0b1e"/><path d="M18 29q6 5 12 0" fill="none" stroke="#3a0b1e" stroke-width="3" stroke-linecap="round"/>'),
    rules: "Tous les jeux du site s'enchaînent, avec un classement final. L'hôte peut en passer un. Ceux qui demandent plus de joueurs sont sautés.",
    options: [["set", "Jeux", [["base", "Les classiques"], ["bluff", "Bluff et défis"], ["mix", "Tous"]]], ["long", "Durée", [[false, "Courte"], [true, "Longue"]]]],
  },
  hotseat: {
    name: "Pointopote", tag: "Qui est le plus susceptible de…", min: 2,
    icon: icon('<path d="M25 3c2 9 14 14 14 27a15 15 0 0 1-30 0c0-7 4-10 6-16 3 2 4 4 5 7 4-5 6-10 5-18z" fill="#ee3f2f"/><path d="M25 24c1 5 7 7 7 13a8 8 0 0 1-16 0c0-4 2-5 3-8 2 1 2 2 3 3 2-2 3-5 3-8z" fill="#ffd23f"/>'),
    rules: "Une question s'affiche, chacun vote en secret pour une personne. On découvre ensuite qui a reçu le plus de votes. 500 points si vous avez voté comme la majorité.",
    options: [["questions", "Questions", [["auto", "10 au hasard"], ["perso", "Les vôtres"]]]],
  },
  undercover: {
    name: "Le mot intrus", tag: "Trouvez l'imposteur !", min: 3,
    icon: icon('<path d="M13 19 16 6q8 4 16 0l3 13z" fill="#3a0b1e"/><path d="M15 14h18l1 5H14z" fill="#ee3f2f"/><rect x="4" y="18" width="40" height="5" rx="2.500" fill="#3a0b1e"/><circle cx="16" cy="32" r="7" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><circle cx="33" cy="32" r="7" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><path d="M22 31q2.500-2 5 0" fill="none" stroke="#3a0b1e" stroke-width="3"/>'),
    rules: "Tout le monde reçoit le même mot, sauf l'intrus, qui en a un très proche. Chacun donne un indice à voix haute, puis on vote pour éliminer quelqu'un. Le fantôme, lui, n'a aucun mot. 2 000 points pour chaque civil qui gagne, 4 000 pour un imposteur.",
    options: [["count", "Intrus", [[1, "1"], [2, "2"], [3, "3"]]], ["white", "Fantôme", [[false, "Non"], [true, "Oui"]]], ["known", "L'intrus connaît son rôle", [[false, "Non"], [true, "Oui"]]]],
  },
  roulette: {
    name: "Girogage", tag: "Duels, gages et vérités", min: 2,
    icon: icon(`<circle cx="24" cy="24" r="22" fill="#3a0b1e"/>${wedges}<circle cx="24" cy="24" r="5" fill="#3a0b1e"/><path d="M19 0h10l-5 9z" fill="#3a0b1e"/>`),
    rules: "Chacun son tour lance la roue : duel, gage, défi, vérité ou coup de chance. On peut toujours refuser. Seuls les duels gagnés et les défis réussis rapportent des points.",
    options: [],
  },
  proche: {
    name: "Kilopif", tag: "Quel pays est le plus près ?", min: 1,
    icon: icon('<circle cx="24" cy="26" r="20" fill="#2f5fe0"/><path d="M8 20q8-9 17-6 2 7-5 9-1 8-6 9-7-3-6-12zM30 32q6-6 13-3-3 11-12 15-4-6-1-12z" fill="#7fe0c3"/><path d="M31 2a9 9 0 0 1 9 9c0 6-9 15-9 15s-9-9-9-15a9 9 0 0 1 9-9z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="2.500"/><circle cx="31" cy="11" r="3.500" fill="#fff6ee"/>'),
    rules: "Trouvez la capitale ou le pays le plus proche de celui affiché. 10 questions, et plus de points si vous êtes rapide.",
    options: [["mode", "Mode", [["capitales", "Capitales"], ["pays", "Pays"]]], ["zone", "Région", [["monde", "Monde entier"], ["europe", "Europe"]]]],
  },
  quiz: {
    name: "Quiz de l'année", tag: "Que retenez-vous de 2026 ?", min: 1,
    icon: icon('<rect x="5" y="8" width="38" height="36" rx="6" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3"/><path d="M5 19V14a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v5z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3"/><path d="M15 3v9M33 3v9" stroke="#3a0b1e" stroke-width="4" stroke-linecap="round"/><path d="M19.500 27a4.800 4.800 0 1 1 7 4.300q-2.500 1.200-2.500 3" fill="none" stroke="#3a0b1e" stroke-width="3.500" stroke-linecap="round"/><circle cx="24" cy="39.500" r="2.200" fill="#3a0b1e"/>'),
    rules: "10 questions sur 2026 : sport, musique, cinéma, exploits. 20 secondes pour répondre, et plus de points si vous êtes rapide.",
    options: [],
  },
  blindtest: {
    name: "Blind test", tag: "Chansons, films, séries…", min: 1,
    icon: icon('<path d="M17 36V10l24-6v26" fill="none" stroke="#3a0b1e" stroke-width="5" stroke-linejoin="round"/><path d="M17 10l24-6v8l-24 6z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><ellipse cx="11.500" cy="37" rx="7.500" ry="6" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3"/><ellipse cx="35.500" cy="31" rx="7.500" ry="6" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/>'),
    rules: "Un extrait passe : une chanson, un film, une série, un jeu vidéo, un animé ou un dessin animé. La première personne qui buzze coupe la musique et répond à voix haute, puis l'hôte accepte ou refuse. Après un refus, la musique reprend pour les autres. 10 extraits, et plus de points si vous êtes rapide. Montez le son de l'appareil qui diffuse la musique.",
    options: [["style", "Musique", [["mix", "Chansons"], ["france", "Françaises"], ["monde", "Internationales"], ["films", "Films"], ["series", "Séries"], ["jeux", "Jeux vidéo"], ["animes", "Animés"], ["dessins", "Dessins animés"], ["ecrans", "Films, séries, jeux et animés"], ["tout", "Tout mélangé"]]],
      ["find", "Pour les chansons, trouver", [["titre", "Le titre"], ["artiste", "L'artiste"]]], ["sound", "Son", [["hote", "Chez l'hôte"], ["tous", "Sur tous les téléphones"]]]],
  },
  dessin: {
    name: "Dessine et devine", tag: "Un dessin, un mot", min: 2,
    icon: icon('<path d="M4 40q8-9 15-4t14 3" fill="none" stroke="#ee3f2f" stroke-width="5" stroke-linecap="round"/><path d="M15 33l2-10L35 5a4 4 0 0 1 6 0l2 2a4 4 0 0 1 0 6L25 31z" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M15 33l1.500-7.500 6 6z" fill="#3a0b1e"/>'),
    rules: "Chacun son tour dessine un mot sur son téléphone, les autres l'écrivent. Seul le mot bien écrit compte, avec ou sans accents. Plus vous trouvez vite, plus vous gagnez de points, et l'artiste aussi.",
    options: [["turns", "Dessins par joueur", [[1, "1"], [2, "2"]]]],
  },
  rapide: {
    name: "Le plus rapide", tag: "Un gage pour le dernier", min: 2,
    icon: icon('<circle cx="24" cy="24" r="21" fill="#7fe0c3" stroke="#3a0b1e" stroke-width="3"/><path d="M27 7 13 27h9l-2 14 15-21h-9z" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/>'),
    rules: "Quand l'écran devient vert, appuyez aussitôt. Attention aux fausses alertes. La dernière personne a un gage, la première 1 000 points.",
    options: [["rounds", "Manches", [[5, "5"], [10, "10"]]]],
  },
  sondage: {
    name: "Sondage anonyme", tag: "Devinez la majorité", min: 4,
    icon: icon('<rect x="6" y="20" width="36" height="24" rx="4" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><path d="M14 27V5h20v22z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M19 14l4 4 7-8" fill="none" stroke="#ee3f2f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 27h26" stroke="#3a0b1e" stroke-width="5" stroke-linecap="round"/>'),
    rules: "Tout le monde répond en secret à une question générale, sauf une personne, qui doit deviner la réponse majoritaire. 1 000 points si elle trouve. Chacun devine à son tour. Seuls les totaux s'affichent, jamais qui a voté quoi.",
    options: [["turns", "Tours par joueur", [[1, "1"], [2, "2"]]]],
  },
  tissus: {
    name: "Carokoi", tag: "Un tissu, deux réponses", min: 1,
    icon: icon('<path d="M10 20h28v18a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#d81e6b" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M12 6h24l7 16-7-3-6 4-6-4-6 4-6-4-7 3z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M15 8h5v5h-5zM25 8h5v5h-5zM20 13h5v5h-5zM30 13h5v5h-5z" fill="#ee3f2f"/>'),
    rules: "Un gros plan de tissu à carreaux s'affiche : est-ce le couvercle d'un pot de confiture ou une ghutra, le foulard à carreaux ? Ils sont tous montrés dans les mêmes rouges, alors regardez bien le motif. 10 photos, 20 secondes pour répondre, et plus de points si vous êtes rapide.",
    options: [],
  },
  acteurs: {
    name: "Devine l'acteur", tag: "Un gros plan, un visage connu", min: 1,
    icon: icon('<rect x="4" y="19" width="40" height="25" rx="4" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M4 19 3 11 40 3l2 8z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M11 9.500l6 6M21 7.300l6 6M31 5.200l6 6" stroke="#ee3f2f" stroke-width="4"/><path d="M14 31q10-10 20 0-10 10-20 0z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="31" r="3.500" fill="#3a0b1e"/>'),
    rules: "Un tout petit morceau du visage d'une star de cinéma s'affiche. Qui est-ce ? La photo dézoome pour montrer la réponse. 10 photos, 20 secondes pour répondre, et plus de points si vous êtes rapide.",
    options: [],
  },
  imposteur: {
    name: "Le faux métier", tag: "Un métier, un menteur", min: 4, bluff: true,
    icon: icon('<path d="M6 10q18 8 36 0 2 26-18 34Q4 36 6 10z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M12 21q5-5 9 0-5 4-9 0zM27 21q5-5 9 0-5 4-9 0z" fill="#3a0b1e"/><path d="M15 32q9 6 18-2" fill="none" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'),
    rules: "Trois personnes disent faire le même métier, mais l'une d'elles ment. Le public les interroge à voix haute, puis vote. À six joueurs ou plus, l'imposteur a un complice dans le public. 1 000 points pour qui le démasque, jusqu'à 2 000 pour l'imposteur.",
    options: [["rounds", "Manches", [[3, "3"], [5, "5"]]]],
  },
  piege: {
    name: "L'objet farceur", tag: "Gardez l'air normal", min: 3, bluff: true,
    icon: icon('<rect x="7" y="20" width="34" height="23" rx="3" fill="#ffb3c7" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><rect x="4" y="13" width="40" height="9" rx="3" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M24 13v30M24 13q-12-1-9-8 6-3 9 8 3-11 9-8 3 7-9 8z" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/>'),
    rules: "Tout le monde reçoit le même objet sur son téléphone, mais un seul est piégé et s'échappe sans arrêt. Pendant 15 secondes, regardez la tête des autres, puis votez. 1 000 points si vous trouvez, jusqu'à 2 000 pour la personne piégée.",
    options: [["rounds", "Objets", [[5, "5"], [8, "8"]]]],
  },
  alibi: {
    name: "Alibi à deux", tag: "Répondez comme votre complice", min: 4, bluff: true,
    icon: icon('<rect x="6" y="6" width="36" height="36" rx="5" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="24" r="8" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M14 6v36M24 6v36M34 6v36" stroke="#3a0b1e" stroke-width="4"/>'),
    rules: "Deux groupes de deux complètent un alibi à trous. Une personne de chaque groupe est interrogée à tour de rôle, puis on inverse avec les deux autres. Dix questions, six préparées et quatre surprises : il faut répondre comme son partenaire. 200 points par réponse identique, 500 pour le meilleur duo, la prison pour l'autre. Avec des équipes, deux équipes envoient chacune deux représentants et les autres inspectent. Les inspecteurs ont leur propre écran : ils préparent les questions surprises, suivent les réponses et rendent le verdict.",
    options: [["rounds", "Affaires", [[1, "1"], [2, "2"], [3, "3"]]], ["judge", "Inspecteurs", [["others", "Ceux qui ne jouent pas"], ["host", "L'hôte"]]]],
  },
  juges: {
    name: "Le grand classement", tag: "La moyenne de vos listes", min: 3, bluff: true,
    icon: icon('<path d="M4 44V30h13V16h14v20h13v8z" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="8" r="5" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/>'),
    rules: "Chacun classe tout le groupe en secret, du plus au moins courageux par exemple. Le site fait la moyenne de toutes les listes et donne à chacun sa place et son pourcentage. Pas de points, juste l'avis du groupe.",
    options: [["rounds", "Classements", [[5, "5"], [8, "8"]]]],
  },
  portes: {
    name: "Les trois portes", tag: "Trois portes, un choix", min: 2, bluff: true,
    icon: icon('<rect x="3" y="10" width="12" height="30" rx="2" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="26" r="1.500" fill="#3a0b1e"/><rect x="18" y="10" width="12" height="30" rx="2" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="27" cy="26" r="1.500" fill="#3a0b1e"/><rect x="33" y="10" width="12" height="30" rx="2" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="42" cy="26" r="1.500" fill="#3a0b1e"/>'),
    rules: "Chacun son tour ouvre une des trois portes sans savoir ce qu'elle cache : une épreuve douce à 500 points, une corsée à 1 000 ou la pire à 1 500. On peut toujours refuser, sans points.",
    options: [["turns", "Tours par joueur", [[1, "1"], [2, "2"]]]],
  },
  derriere: {
    name: "La scène secrète", tag: "Vérité ou mensonge ?", min: 2, bluff: true,
    icon: icon('<rect x="11" y="4" width="26" height="40" rx="3" fill="#7fe0c3" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M20 19a4 4 0 1 1 6 3.500q-2 1-2 3" fill="none" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="31" r="2" fill="#3a0b1e"/>'),
    rules: "Une personne voit seule une scène en image. Elle choisit de dire la vérité ou de mentir, puis la raconte à voix haute. Les autres posent des questions et votent. 1 000 points si vous votez juste, jusqu'à 1 500 pour avoir trompé tout le monde.",
    options: [["turns", "Tours par joueur", [[1, "1"], [2, "2"]]]],
  },
  dilemmes: {
    name: "Choix impossibles", tag: "Vous préférez…", min: 3, bluff: true,
    icon: icon('<path d="M24 6v36M14 42h20M6 14h36" fill="none" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M2 28 9 14l7 14q-7 7-14 0z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M32 28l7-14 7 14q-7 7-14 0z" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/>'),
    rules: "Deux options, aucune bonne. Chacun choisit en secret. Devinez ensuite combien ont fait le premier choix : 1 000 points si vous tombez juste.",
    options: [["rounds", "Dilemmes", [[8, "8"], [12, "12"]]]],
  },
  secrets: {
    name: "À qui est ce secret ?", tag: "Chacun cache quelque chose", min: 3, bluff: true,
    icon: icon('<path d="M14 22v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#3a0b1e" stroke-width="5"/><rect x="7" y="21" width="34" height="23" rx="5" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="31" r="3.500" fill="#3a0b1e"/><path d="M24 31v7" stroke="#3a0b1e" stroke-width="3"/>'),
    rules: "Chacun écrit un secret sur soi. Ils s'affichent un par un, et le groupe vote pour trouver à qui ils sont. 1 000 points si vous trouvez, jusqu'à 1 500 si personne ne vous démasque.",
    options: [["each", "Secrets par personne", [[1, "1"], [2, "2"]]]],
  },
  meurtrier: {
    name: "Meurtre à la maison", tag: "Une partie en vrai", min: 4, bluff: true,
    icon: icon('<circle cx="20" cy="20" r="14" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/><path d="M31 31l12 12" stroke="#3a0b1e" stroke-width="6" stroke-linecap="round"/><path d="M20 11q7 9 7 13a7 7 0 0 1-14 0q0-4 7-13z" fill="#ee3f2f"/>'),
    rules: "Une partie en vrai, dans toute la maison. Un meurtrier (deux à partir de 7 joueurs, trois à partir de 14) élimine les autres en leur touchant l'épaule. Le détective a la seule arme, sur son téléphone. Les innocents gagnent s'ils tiennent jusqu'au bout.",
    options: [["minutes", "Durée", [[5, "5 min"], [10, "10 min"], [15, "15 min"]]]],
  },
};

if (!BLIND_TEST) delete GAMES.blindtest;
if (!ACTEURS) delete GAMES.acteurs;

// Les réglages du salon, valables pour tous les jeux. Le nombre d'équipes se choisit dans l'espace « Équipes ».
export const ROOM_RULES = [["teams", "Équipes", [[0, "Sans"], [2, "2"], [3, "3"], [4, "4"]]], ["count", "Points de la soirée", [[true, "Oui"], [false, "Non"]]]];

// Deux rayons, pour que la liste reste courte sur un téléphone.
const SHELVES = ["Classiques", "Bluff et défis"];
let shelf = 0;
export const setShelf = (i) => { shelf = i; };
export const gameCards = (chosen) => `<fieldset class="games"><legend>Choisir un jeu</legend><div class="shelves" role="group" aria-label="Rayon">${SHELVES.map((s, i) => `<button type="button" data-do="shelf" data-i="${i}" aria-pressed="${shelf === i}">${s}</button>`).join("")}</div>
  ${!!GAMES[chosen].bluff === !!shelf ? "" : `<p class="hint">Jeu choisi : <b>${GAMES[chosen].name}</b></p>`}<div class="cards">${Object.entries(GAMES).filter(([, g]) => !!g.bluff === !!shelf).map(([id, g]) =>
  `<label><input type="radio" name="game" value="${id}" ${id === chosen ? "checked" : ""}><span>${g.icon}<b>${g.name}</b><small>${g.tag}</small></span></label>`).join("")}</div></fieldset>`;

// Dans le salon : l'hôte règle la partie, les autres lisent les règles.
export function setup(state, lead) {
  const g = GAMES[state.pick], opts = state.opts[state.pick];
  const phones = state.players.filter((p) => p.on && !p.local).length;
  const here = state.pick !== "hotseat" && state.pick !== "roulette" ? phones : phones + state.players.filter((p) => p.local).length;
  const need = state.pick === "undercover" ? 2 * (opts.count + (opts.white ? 1 : 0)) + 1 : g.min;
  if (!lead) return `<div class="about">${g.icon}<div><h2>${g.name}</h2><p>${g.rules}</p></div></div>`;
  const local = state.players.filter((p) => p.local);
  return `${gameCards(state.pick)}<p class="rules">${g.rules}</p>
    ${[...g.options.map((o) => [...o, opts]), ...ROOM_RULES.slice(1).map((o) => [...o, state])].map(([key, label, values, from]) => `<div class="opt"><span>${label}</span><div role="group" aria-label="${esc(label)}">${values.map(([v, text], i) =>
      `<button data-do="option" data-key="${key}" data-i="${i}" aria-pressed="${from[key] === v}">${text}</button>`).join("")}</div></div>`).join("")}
    ${state.pick === "roulette" ? `<form id="addForm" class="opt"><label for="addName">Ajouter quelqu'un sans téléphone</label><div><input id="addName" maxlength="16" autocomplete="off" placeholder="Prénom" required><button>Ajouter</button></div></form>` : ""}
    ${state.pick !== "roulette" && local.length ? `<p class="hint">${state.pick === "hotseat" ? "Les personnes sans téléphone peuvent être désignées, mais ne votent pas." : "Les personnes sans téléphone ne participent pas à ce jeu."}</p>` : ""}
    <button class="main go" data-do="start" ${here < need ? "disabled" : ""}>${here < need ? `Il faut ${need} joueurs (${here} pour l'instant)` : "Lancer la partie"}</button>`;
}
