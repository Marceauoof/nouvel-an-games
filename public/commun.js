// Petits outils partagés par tous les écrans de jeu : textes, équipes et classements.
import { avatar } from "./art.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const num = (n) => n.toLocaleString("fr-FR");
export const points = (n) => `${num(n)} ${n > 1 ? "points" : "point"}`;
export const TEAMS = [["Jaunes", "#ffd23f"], ["Bleus", "#8fd3ff"], ["Verts", "#7fe0c3"], ["Roses", "#ffb3c7"]];
export const page = (step, head, body, foot) => `<section class="top">${step ? `<p class="step">${step}</p>` : ""}${head}</section><section class="sheet">${body}${foot}</section>`;
export const waitingText = (p) => (p.waiting.length ? `On attend ${p.waiting.join(", ")}${p.more ? ` et ${p.more} de plus` : ""}` : "");
export const status = (g) => `<p class="note" role="status"><b id="answers">${g.progress.count} / ${g.progress.of}</b> <span id="waiting">${esc(waitingText(g.progress))}</span></p>`;
export const timer = (g) => `<div class="timer"><b id="secs" role="timer"></b><i><s style="animation-duration:${g.span}ms;animation-delay:${Math.round(g.ms - g.span)}ms"></s></i></div>`;
export function tick(g) {
  const el = document.getElementById("secs");
  if (el) el.textContent = Math.max(0, Math.ceil((g.end - performance.now()) / 1000));
}

export const chip = (team) => (team == null ? "" : `<i class="chip" style="--c:${TEAMS[team][1]}">${TEAMS[team][0]}</i>`);
export const board = (list, me) => `<ol class="board">${list.map((r) =>
  `<li class="${r.id === me ? "me" : ""}"><b>${r.rank}</b>${avatar(r.avatar)}<span>${esc(r.name)} ${chip(r.team)}</span><em>${num(r.points)}</em></li>`).join("")}</ol>`;
export const teamBoard = (teams) => (teams ? `<ol class="teams" aria-label="Équipes">${teams.map((t) =>
  `<li style="--c:${TEAMS[t.team][1]}"><b>${t.rank}</b><span>${TEAMS[t.team][0]}</span><em>${num(t.points)}</em></li>`).join("")}</ol>` : "");
// « Les Bleus gagnent ! », « Léa et Tom gagnent ! »
export function winners(list, teams) {
  if (teams) {
    const top = teams.filter((t) => t.rank === 1);
    return top.length > 1 ? "Égalité entre les équipes !" : `Les ${TEAMS[top[0].team][0]} gagnent !`;
  }
  const first = list.filter((r) => r.rank === 1).map((r) => r.name);
  if (!first.length || !list[0].points) return "Partie terminée";
  return first.length > 3 ? "Égalité en tête !" : `${first.join(" et ")} ${first.length > 1 ? "gagnent" : "gagne"} !`;
}
export const scores = (g, me) => (g.scores.board.length ? `<h2>Points de la partie</h2>${teamBoard(g.scores.teams)}${board(g.scores.board, me)}` : "");

// Le classement de la soirée, affiché dans le salon.
export function evening(state, me, lead) {
  const list = state.players.filter((p) => p.total).sort((a, b) => b.total - a.total).map((p, i, all) => ({ ...p, points: p.total, rank: 1 + all.findIndex((x) => x.total === p.total) }));
  if (!state.count || !list.length) return "";
  const teams = state.teams && state.teamTotals.some(Boolean)
    ? state.teamTotals.map((n, team) => ({ team, points: n })).sort((a, b) => b.points - a.points).map((t, i, all) => ({ ...t, rank: 1 + all.findIndex((x) => x.points === t.points) })) : null;
  return `<h2>Classement de la soirée</h2>${teamBoard(teams)}${teams ? `<p class="hint">Une équipe marque la moyenne des points de ses joueurs.</p>` : ""}${board(list, me)}
    ${lead ? `<button class="link" data-do="reset">Remettre les points à zéro</button>` : ""}`;
}
