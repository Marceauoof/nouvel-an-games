// Jeu « Le plus rapide » : l'écran change de couleur, il faut appuyer aussitôt. La dernière personne a un gage.
import { randomInt } from "node:crypto";
import { online, face, draw, sendGame, sendProgress, progress } from "./salon.js";
import { award, teamRanking } from "./points.js";
import { GAGES } from "./textes.js";

const GO_MS = 5000, LAG_MS = 1500; // retard de connexion toléré
export const min = 2;
export const options = { rounds: [5, 10] };

export function start(room, { rounds, short }) { room.game = { n: 0, rounds: short ? 3 : rounds }; }
export const begin = nextRound;

function nextRound(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.n++;
  Object.assign(g, { phase: "wait", racers: new Set(online(room).map((p) => p.id)), taps: new Map(), decoy: 0, decoys: randomInt(3) });
  g.timer = setTimeout(tease, randomInt(2500, 5000), room);
  sendGame(room);
}
// Avant le vrai signal, zéro à deux fausses alertes : une autre couleur, sans le mot « Appuyez ».
function tease(room) {
  const g = room.game;
  if (g.decoy === g.decoys) {
    g.phase = "go"; g.went = Date.now();
    g.timer = setTimeout(finish, GO_MS, room);
    sendGame(room);
    return changed(room); // tout le monde a pu appuyer trop tôt
  }
  g.decoy++;
  g.timer = setTimeout(tease, randomInt(900, 2800), room);
  sendGame(room);
}
const racers = (room) => online(room).filter((p) => room.game.racers.has(p.id));
const state = (room) => progress(racers(room), room.game.taps);

function finish(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.phase = "result";
  // Dans l'ordre : les temps, puis ceux qui n'ont pas appuyé, puis les faux départs.
  const score = (ms) => (ms == null ? 1e6 : ms < 0 ? 2e6 : ms);
  const list = [...g.racers].map((id) => room.players.get(id)).filter((p) => p && (p.ws || g.taps.has(p.id)))
    .map((p) => ({ p, ms: g.taps.get(p.id) ?? null })).sort((a, b) => score(a.ms) - score(b.ms));
  g.result = list.map(({ p, ms }) => {
    const rank = list.findIndex((x) => score(x.ms) === score(ms));
    // 1000 points pour la première personne, puis de moins en moins ; rien sans appui valable.
    award(p, ms == null || ms < 0 ? 0 : Math.round(1000 * (1 - rank / list.length)));
    return { ...face(p), ms, gained: p.gained };
  });
  const last = list.at(-1), tied = last ? list.filter((x) => score(x.ms) === score(last.ms)).map((x) => x.p.name) : [];
  // Si tout le monde est à égalité, personne n'est dernier.
  g.losers = tied.length < list.length ? tied : [];
  g.gage = g.losers.length ? draw(room, "gages", GAGES, 1)[0] : null;
  sendGame(room);
}

export function view(room, p) {
  const g = room.game, v = { total: g.rounds };
  if (g.phase === "end") return v;
  if (g.phase === "result") return { ...v, result: g.result, losers: g.losers, gage: g.gage, teams: teamRanking(room) };
  return { ...v, decoy: g.decoy, racing: !!p && g.racers.has(p.id), mine: (p && g.taps.get(p.id)) ?? null, progress: state(room) };
}
export function changed(room) {
  const g = room.game;
  if (g.phase === "go" && racers(room).every((p) => g.taps.has(p.id))) finish(room);
  else if (g.phase === "go") sendProgress(room, state(room));
}
export function play(room, msg, p) {
  const g = room.game;
  if (!p || !g.racers.has(p.id) || g.taps.has(p.id)) return;
  if (g.phase === "wait") { g.taps.set(p.id, -1); return; }
  if (g.phase !== "go") return;
  // Le téléphone mesure le temps de réaction, pour ne pas désavantager une connexion lente. On borne ce qu'il annonce.
  const elapsed = Date.now() - g.went, ms = Number.isFinite(msg.ms) ? Math.round(msg.ms) : elapsed;
  g.taps.set(p.id, Math.max(80, elapsed - LAG_MS, Math.min(elapsed, ms)));
  changed(room);
}
export function next(room) {
  const g = room.game;
  if (g.phase === "go") finish(room);
  else if (g.phase === "result" && g.n < g.rounds) nextRound(room);
  else if (g.phase === "result") { g.phase = "end"; sendGame(room); }
}
