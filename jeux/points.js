// Points et équipes. Les points d'une partie s'ajoutent au classement de la soirée, gardé tant que le salon existe.
import { randomInt } from "node:crypto";
import { teamName } from "./noms.js";

export const TEAM_COUNTS = [0, 2, 3, 4];
const rank = (list) => {
  list.sort((a, b) => b.points - a.points);
  for (const [i, r] of list.entries()) r.rank = i && list[i - 1].points === r.points ? list[i - 1].rank : i + 1;
  return list;
};

/* ---------- Pendant une partie ---------- */
export function resetGame(room) {
  for (const p of room.players.values()) { p.points = p.gained = 0; p.played = false; }
}
// À appeler même pour zéro point : seules les personnes qui ont joué comptent dans la moyenne de leur équipe.
export function award(p, points) {
  p.gained = points; p.points += points; p.played = true;
}
export const ranking = (room) => rank([...room.players.values()].filter((p) => p.played).map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, team: p.team, points: p.points, gained: p.gained })));
// Une équipe marque la moyenne de ses joueurs : une équipe plus nombreuse n'a pas d'avantage.
export function teamRanking(room) {
  if (!room.teams) return null;
  return rank(Array.from({ length: room.teams }, (_, team) => {
    const members = [...room.players.values()].filter((p) => p.played && p.team === team);
    return { team, points: members.length ? Math.round(members.reduce((s, p) => s + p.points, 0) / members.length) : 0 };
  }));
}
// Quand on enchaîne tous les jeux, on compte toujours les points : il faut un classement final.
export const counting = (room) => room.count || !!room.tour;
export function finalPoints(room) {
  for (const p of room.players.values()) if (room.tour.points.has(p.id)) award(p, room.tour.points.get(p.id));
}
// Ajoute la partie au classement de la soirée, une seule fois.
export function commit(room) {
  if (room.game.counted) return;
  room.game.counted = true;
  if (room.tour) for (const p of room.players.values()) if (p.played) room.tour.points.set(p.id, (room.tour.points.get(p.id) ?? 0) + p.points);
  if (!room.count) return;
  for (const p of room.players.values()) if (p.played) p.total += p.points;
  for (const t of teamRanking(room) ?? []) room.teamTotals[t.team] += t.points;
}

/* ---------- Dans le salon ---------- */
function smallestTeam(room) {
  const sizes = Array(room.teams).fill(0);
  for (const p of room.players.values()) if (p.team != null) sizes[p.team]++;
  return sizes.indexOf(Math.min(...sizes));
}
export const joinTeam = (room, p) => { p.team = room.teams ? smallestTeam(room) : null; };
export function deal(room) {
  const list = [...room.players.values()];
  for (const p of list) p.team = null;
  while (list.length) joinTeam(room, list.splice(randomInt(list.length), 1)[0]);
}
export function setTeams(room, n) {
  room.teams = n;
  room.teamNames.length = Math.min(room.teamNames.length, n);
  while (room.teamNames.length < n) room.teamNames.push(teamName(room.teamNames));
  room.teamTotals = Array(n).fill(0);
  deal(room);
}
// Tire un nouveau nom pour une équipe, ou pour toutes si team est absent.
export function rename(room, team) {
  for (let i = 0; i < room.teams; i++) if (team === undefined || i === team) room.teamNames[i] = teamName(room.teamNames);
}
export function resetEvening(room) {
  for (const p of room.players.values()) p.total = 0;
  room.teamTotals.fill(0);
}
