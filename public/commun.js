// Petits outils partagés par tous les écrans de jeu : textes, équipes et classements.
import { avatar } from "./art.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const num = (n) => n.toLocaleString("fr-FR");
export const points = (n) => `${num(n)} ${n > 1 ? "points" : "point"}`;
const TEAM_COLORS = ["#ffd23f", "#8fd3ff", "#7fe0c3", "#ffb3c7"];
let teamNames = []; // tirés au hasard par le serveur, reçus avec l'état du salon
export const setTeamNames = (names) => { teamNames = names; };
export const team = (i) => ({ name: esc(teamNames[i] ?? `Équipe ${i + 1}`), color: TEAM_COLORS[i] });
export const page = (step, head, body, foot) => `<section class="top">${step ? `<p class="step">${step}</p>` : ""}${head}</section><section class="sheet">${body}${foot}</section>`;
export const waitingText = (p) => (p.waiting.length ? `On attend ${p.waiting.join(", ")}${p.more ? ` et ${p.more} de plus` : ""}` : "");
export const status = (g) => `<p class="note" role="status"><b id="answers">${g.progress.count} / ${g.progress.of}</b> <span id="waiting">${esc(waitingText(g.progress))}</span></p>`;
export const timer = (g) => `<div class="timer"><b id="secs" role="timer"></b><i><s style="animation-duration:${g.span}ms;animation-delay:${Math.round(g.ms - g.span)}ms"></s></i></div>`;
export function tick(g) {
  const el = document.getElementById("secs");
  if (!el) return;
  const s = Math.max(0, Math.ceil((g.end - performance.now()) / 1000));
  el.textContent = g.span > 120_000 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : s;
}

export const chip = (i) => (i == null ? "" : `<i class="chip" style="--c:${team(i).color}">${team(i).name}</i>`);
export const board = (list, me) => `<ol class="board">${list.map((r) =>
  `<li class="${r.id === me ? "me" : ""}"><b>${r.rank}</b>${avatar(r.avatar)}<span>${esc(r.name)} ${chip(r.team)}</span><em>${num(r.points)}</em></li>`).join("")}</ol>`;
export const teamBoard = (teams) => (teams ? `<ol class="teams" aria-label="Équipes">${teams.map((t) =>
  `<li style="--c:${team(t.team).color}"><b>${t.rank}</b><span>${team(t.team).name}</span><em>${num(t.points)}</em></li>`).join("")}</ol>` : "");
// « Les Bleus gagnent ! », « Léa et Tom gagnent ! »
export function winners(list, teams) {
  if (teams) {
    const top = teams.filter((t) => t.rank === 1);
    return top.length > 1 ? "Égalité entre les équipes !" : `Les ${teamNames[top[0].team]} gagnent !`;
  }
  const first = list.filter((r) => r.rank === 1).map((r) => r.name);
  if (!first.length || !list[0].points) return "Partie terminée";
  return first.length > 3 ? "Égalité en tête !" : `${first.join(" et ")} ${first.length > 1 ? "gagnent" : "gagne"} !`;
}
export const scores = (g, me) => (g.scores.board.length ? `<h2>Points de la partie</h2>${teamBoard(g.scores.teams)}${board(g.scores.board, me)}` : "");

export const nextButton = (ctx, text, cls = "main") => (ctx.lead ? `<button class="${cls}" data-do="next">${text}</button>` : "");
export const finalPage = (name, g, ctx) => page(name, `<h1>${esc(winners(g.scores.board, g.scores.teams))}</h1>`, `${teamBoard(g.scores.teams)}${board(g.scores.board, ctx.me)}`, ctx.foot);
const votes = (n) => `${n} vote${n > 1 ? "s" : ""}`;
export const tally = (list) => `<ol class="tally">${list.map((r) => `<li style="--w:${Math.round((100 * r.votes) / list[0].votes)}%">${avatar(r.avatar)}<span>${esc(r.name)}</span><em>${votes(r.votes)}</em></li>`).join("")}</ol>`;
// Des visages à toucher pour voter, ou seulement à regarder.
export const faces = (list, mine, off, showOnly) => `<div class="votes">${list.map((p) => showOnly
  ? `<div>${avatar(p.avatar)}<span>${esc(p.name)}</span></div>`
  : `<button data-do="vote" data-id="${p.id}" aria-pressed="${mine === p.id}" ${off ? "disabled" : ""}>${avatar(p.avatar)}<span>${esc(p.name)}</span></button>`).join("")}</div>`;

// Le classement de la soirée, affiché dans le salon.
export function evening(state, me, lead) {
  const list = state.players.filter((p) => p.total).sort((a, b) => b.total - a.total).map((p, i, all) => ({ ...p, points: p.total, rank: 1 + all.findIndex((x) => x.total === p.total) }));
  if (!state.count || !list.length) return "";
  const teams = state.teams && state.teamTotals.some(Boolean)
    ? state.teamTotals.map((n, i) => ({ team: i, points: n })).sort((a, b) => b.points - a.points).map((t, i, all) => ({ ...t, rank: 1 + all.findIndex((x) => x.points === t.points) })) : null;
  return `<h2>Classement de la soirée</h2>${teamBoard(teams)}${teams ? `<p class="hint">Une équipe marque la moyenne des points de ses joueurs.</p>` : ""}${board(list, me)}
    ${lead ? `<button class="link" data-do="reset">Remettre les points à zéro</button>` : ""}`;
}

/* ---------- Composer les équipes, dans le salon ---------- */
// held : le joueur que l'hôte a touché et s'apprête à placer dans une équipe.
export function squads(state, me, lead, held) {
  if (!lead && !state.teams) return "";
  const mine = state.players.find((p) => p.id === me), holding = lead && state.players.find((p) => p.id === held);
  const choice = [[0, "Sans"], [2, "2"], [3, "3"], [4, "4"]].map(([n, text], i) => `<button data-do="option" data-key="teams" data-i="${i}" aria-pressed="${state.teams === n}">${text}</button>`).join("");
  const box = (i) => {
    const members = state.players.filter((p) => p.team === i), t = team(i);
    const place = holding ? (holding.team === i ? "" : `<button class="main" data-do="place" data-team="${i}">Placer ${esc(holding.name)} ici</button>`)
      : mine && !lead && mine.team !== i ? `<button class="main" data-do="place" data-team="${i}">Rejoindre</button>` : "";
    return `<section class="squad" style="--c:${t.color}"><h3>${lead ? `<button data-do="rename" data-team="${i}" aria-label="${t.name}. Tirer un autre nom">${t.name} 🎲</button>` : t.name}</h3>
      <ul>${members.map((p) => `<li>${lead ? `<button data-do="hold" data-id="${p.id}" aria-pressed="${p.id === held}">${avatar(p.avatar)}<span>${esc(p.name)}</span></button>` : `<div class="${p.id === me ? "me" : ""}">${avatar(p.avatar)}<span>${esc(p.name)}</span></div>`}</li>`).join("") || "<li>Personne pour l'instant</li>"}</ul>${place}</section>`;
  };
  return `<div class="opt"><h2>Équipes</h2>${lead ? `<div role="group" aria-label="Nombre d'équipes">${choice}</div>` : ""}</div>
    ${!state.teams ? "" : `${lead ? `<p class="hint">Touchez un prénom, puis l'équipe où le placer. Touchez un nom d'équipe pour en tirer un autre. Les nouveaux arrivants vont dans la plus petite équipe.</p>` : ""}
    <div class="squads">${Array.from({ length: state.teams }, (_, i) => box(i)).join("")}</div>
    ${lead ? `<div class="row"><button class="second" data-do="deal">Mélanger les joueurs</button><button class="second" data-do="rename">🎲 Tous les noms</button></div>` : ""}`}`;
}
// Des réponses à toucher, une couleur chacune.
export const COLORS = ["#ffd23f", "#8fd3ff", "#ffb3c7", "#7fe0c3"];
export const options = (list, mine, off) => `<div class="picks">${list.map((o, i) => `<button class="${mine === i ? "mine" : ""}" style="--c:${COLORS[i]}" data-do="word" data-i="${i}" aria-pressed="${mine === i}" ${off ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
