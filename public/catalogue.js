// Les jeux proposés, leurs règles et leurs réglages.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (s) => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
const wedges = ["#ee3f2f", "#ffd23f", "#8fd3ff", "#fff6ee", "#d81e6b", "#7fe0c3"].map((c, i) => {
  const at = (k) => `${(24 + 19 * Math.sin(k * Math.PI / 3)).toFixed(1)} ${(24 - 19 * Math.cos(k * Math.PI / 3)).toFixed(1)}`;
  return `<path d="M24 24L${at(i)}A19 19 0 0 1 ${at(i + 1)}z" fill="${c}"/>`;
}).join("");

export const GAMES = {
  hotseat: {
    name: "Hot Seat", tag: "Qui est le plus susceptible de…", min: 2,
    icon: icon('<path d="M25 3c2 9 14 14 14 27a15 15 0 0 1-30 0c0-7 4-10 6-16 3 2 4 4 5 7 4-5 6-10 5-18z" fill="#ee3f2f"/><path d="M25 24c1 5 7 7 7 13a8 8 0 0 1-16 0c0-4 2-5 3-8 2 1 2 2 3 3 2-2 3-5 3-8z" fill="#ffd23f"/>'),
    rules: "Une question s'affiche, chacun vote en secret pour une personne. On découvre ensuite qui a reçu le plus de votes.",
    options: [["questions", "Questions", [["auto", "10 au hasard"], ["perso", "Les vôtres"]]]],
  },
  undercover: {
    name: "Undercover", tag: "Trouvez l'imposteur !", min: 3,
    icon: icon('<path d="M13 19 16 6q8 4 16 0l3 13z" fill="#3a0b1e"/><path d="M15 14h18l1 5H14z" fill="#ee3f2f"/><rect x="4" y="18" width="40" height="5" rx="2.500" fill="#3a0b1e"/><circle cx="16" cy="32" r="7" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><circle cx="33" cy="32" r="7" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><path d="M22 31q2.500-2 5 0" fill="none" stroke="#3a0b1e" stroke-width="3"/>'),
    rules: "Tout le monde reçoit le même mot, sauf l'undercover, qui en a un très proche. Chacun donne un indice à voix haute, puis on vote pour éliminer quelqu'un. Mr White, lui, n'a aucun mot.",
    options: [["count", "Undercovers", [[1, "1"], [2, "2"], [3, "3"]]], ["white", "Mr White", [[false, "Non"], [true, "Oui"]]], ["known", "L'undercover connaît son rôle", [[false, "Non"], [true, "Oui"]]]],
  },
  roulette: {
    name: "Roulette", tag: "Duel de boisson !", min: 2,
    icon: icon(`<circle cx="24" cy="24" r="22" fill="#3a0b1e"/>${wedges}<circle cx="24" cy="24" r="5" fill="#3a0b1e"/><path d="M19 0h10l-5 9z" fill="#3a0b1e"/>`),
    rules: "Chacun son tour lance la roue : duel, gorgées, défi, vérité ou coup de chance. On peut toujours remplacer une gorgée par de l'eau.",
    options: [["soft", "Version", [[false, "Avec alcool"], [true, "Sans alcool"]]]],
  },
  proche: {
    name: "Au plus proche", tag: "Capitales et pays", min: 1,
    icon: icon('<circle cx="24" cy="26" r="20" fill="#2f5fe0"/><path d="M8 20q8-9 17-6 2 7-5 9-1 8-6 9-7-3-6-12zM30 32q6-6 13-3-3 11-12 15-4-6-1-12z" fill="#7fe0c3"/><path d="M31 2a9 9 0 0 1 9 9c0 6-9 15-9 15s-9-9-9-15a9 9 0 0 1 9-9z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="2.500"/><circle cx="31" cy="11" r="3.500" fill="#fff6ee"/>'),
    rules: "Trouvez la capitale ou le pays le plus proche de celui affiché. 10 questions, et plus de points si vous êtes rapide.",
    options: [["mode", "Mode", [["capitales", "Capitales"], ["pays", "Pays"]]]],
  },
};

export const gameCards = (chosen) => `<fieldset class="games"><legend>Choisir un jeu</legend><div>${Object.entries(GAMES).map(([id, g]) =>
  `<label><input type="radio" name="game" value="${id}" ${id === chosen ? "checked" : ""}><span>${g.icon}<b>${g.name}</b><small>${g.tag}</small></span></label>`).join("")}</div></fieldset>`;

// Dans le salon : l'hôte règle la partie, les autres lisent les règles.
export function setup(state, lead) {
  const g = GAMES[state.pick], opts = state.opts[state.pick];
  const phones = state.players.filter((p) => p.on && !p.local).length;
  const here = state.pick === "undercover" || state.pick === "proche" ? phones : phones + state.players.filter((p) => p.local).length;
  const need = state.pick === "undercover" ? 2 * (opts.count + (opts.white ? 1 : 0)) + 1 : g.min;
  if (!lead) return `<div class="about">${g.icon}<div><h2>${g.name}</h2><p>${g.rules}</p></div></div>`;
  const local = state.players.filter((p) => p.local);
  return `${gameCards(state.pick)}<p class="rules">${g.rules}</p>
    ${g.options.map(([key, label, values]) => `<div class="opt"><span>${label}</span><div role="group" aria-label="${esc(label)}">${values.map(([v, text], i) =>
      `<button data-do="option" data-key="${key}" data-i="${i}" aria-pressed="${opts[key] === v}">${text}</button>`).join("")}</div></div>`).join("")}
    ${state.pick === "roulette" ? `<form id="addForm" class="opt"><label for="addName">Ajouter quelqu'un sans téléphone</label><div><input id="addName" maxlength="16" autocomplete="off" placeholder="Prénom" required><button>Ajouter</button></div></form>` : ""}
    ${state.pick !== "roulette" && local.length ? `<p class="hint">${state.pick === "hotseat" ? "Les personnes sans téléphone peuvent être désignées, mais ne votent pas." : "Les personnes sans téléphone ne participent pas à ce jeu."}</p>` : ""}
    <button class="main go" data-do="start" ${here < need ? "disabled" : ""}>${here < need ? `Il faut ${need} joueurs (${here} pour l'instant)` : "Lancer la partie"}</button>`;
}
