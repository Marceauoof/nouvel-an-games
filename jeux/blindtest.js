// Jeu « Blind test » : un extrait passe, la première personne qui buzze coupe la musique et répond à voix haute. L'hôte accepte ou refuse.
import { draw, face, online, sendGame } from "./salon.js";
import { award, ranking, teamRanking } from "./points.js";
import { speedPoints } from "./chrono.js";
import { FRANCE, MONDE } from "./chansons.js";
import { FILMS, SERIES, JEUX, ANIMES, DESSINS } from "./oeuvres.js";
import { findClip } from "./extraits.js";

const song = (kind, [title, artist, year]) => ({ kind, title, artist, year });
const work = (kind, [work, title, artist, album]) => ({ kind, work, title, artist, album });
const SONGS = { france: FRANCE, monde: MONDE }, WORKS = { films: FILMS, series: SERIES, jeux: JEUX, animes: ANIMES, dessins: DESSINS };
// Les listes peuvent changer depuis l'espace admin : on les relit à chaque fois, avec toujours le même objet pour la même ligne.
const made = new WeakMap();
const once = (row, make) => made.get(row) ?? (made.set(row, make()), made.get(row));
const ofKind = (k) => (SONGS[k] ? SONGS[k].map((row) => once(row, () => song(k, row))) : WORKS[k].map((row) => once(row, () => work(k, row))));
const GROUPS = { mix: Object.keys(SONGS), ecrans: Object.keys(WORKS), tout: [...Object.keys(SONGS), ...Object.keys(WORKS)] };
const listOf = (style) => (GROUPS[style] ?? [style]).flatMap(ofKind);
const ASK = { films: "C'est quel film ?", series: "C'est quelle série ?", jeux: "C'est quel jeu vidéo ?", animes: "C'est quel animé ?", dessins: "C'est quel dessin animé ?", titre: "Quel est ce morceau ?", artiste: "Qui chante ?" };
const FRESH_MS = 10 * 60_000; // les liens de Deezer expirent au bout d'un quart d'heure : on les renouvelle avant
const SPARE = 4; // morceaux tirés en plus, au cas où un extrait manque
const QUESTIONS = 10, SHORT = 5;
const LISTEN_MS = 40_000; // l'extrait dure 30 secondes, puis il en reste 10 pour buzzer

export const min = 1;
export const options = { find: ["titre", "artiste"], style: ["mix", "france", "monde", "films", "series", "jeux", "animes", "dessins", "ecrans", "tout"], sound: ["hote", "tous"] };
export function start(room, { find, style, sound, short }) { room.game = { n: 0, total: short ? SHORT : QUESTIONS, find, style, sound }; }

// Cherche les extraits de la partie, ou renouvelle ceux qui restent à jouer. Renvoie faux si aucun ne répond.
async function prepare(room, g) {
  const first = !g.list, done = first ? [] : g.list.slice(0, g.n);
  const picks = first ? draw(room, "blindtest", listOf(g.style), g.total + SPARE) : g.list.slice(g.n).map((x) => x.song);
  const clips = await Promise.all(picks.map(findClip));
  const found = picks.map((song, i) => ({ song, clip: clips[i] })).filter((x) => x.clip).slice(0, g.total - done.length);
  // Les morceaux qui n'ont pas servi pourront ressortir.
  for (const song of picks) if (!found.some((x) => x.song === song)) room.seen.blindtest.delete(song);
  if (!found.length) return false;
  g.list = [...done, ...found];
  g.fresh = Date.now() + FRESH_MS;
  g.total = g.list.length;
  return true;
}
async function load(room) {
  const g = room.game;
  g.phase = "load";
  sendGame(room);
  let ok = false;
  try { ok = await prepare(room, g); } catch (e) { console.error(e); }
  if (room.game !== g) return; // la partie a été arrêtée entre-temps
  if (ok) return begin(room);
  g.phase = "fail";
  sendGame(room);
}
export function begin(room) {
  const g = room.game;
  if (!(Date.now() < g.fresh)) return load(room);
  g.n++;
  // out : ceux qui ne peuvent plus buzzer sur cet extrait. wrong : ceux dont la réponse a été refusée.
  Object.assign(g, { out: new Set(), wrong: [], buzzer: null, winner: null, left: LISTEN_MS });
  listen(room);
}
// La musique joue, ou reprend là où elle s'était arrêtée.
function listen(room) {
  const g = room.game;
  Object.assign(g, { phase: "question", buzzer: null, deadline: Date.now() + g.left });
  g.timer = setTimeout(reveal, g.left + 400, room); // un peu de marge pour les connexions lentes
  sendGame(room);
}
function reveal(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.phase = "reveal";
  for (const p of room.players.values()) {
    if (p.id === g.winner) award(p, speedPoints(g.left, LISTEN_MS));
    else if (p.ws || p.played) award(p, 0);
    else p.gained = 0;
  }
  sendGame(room);
}
// Après un refus ou un départ : s'il reste quelqu'un pour buzzer, la musique reprend.
const resume = (room) => (online(room).some((p) => !room.game.out.has(p.id)) ? listen(room) : reveal(room));

export function changed(room) {
  const g = room.game;
  if (g.phase === "question" && g.out.size && !online(room).some((p) => !g.out.has(p.id))) reveal(room);
  if (g.phase !== "buzz") return;
  if (!room.players.has(g.buzzer)) resume(room);
  // Une autre personne a pris la main : elle doit recevoir la réponse pour pouvoir juger.
  else if (room.chief !== g.judge) { g.judge = room.chief; sendGame(room); }
}
export function play(room, msg, p, lead) {
  const g = room.game;
  if (g.phase === "question" && msg.buzz && p && !g.out.has(p.id)) {
    clearTimeout(g.timer);
    Object.assign(g, { phase: "buzz", buzzer: p.id, judge: room.chief, left: Math.max(0, g.deadline - Date.now()) });
    sendGame(room);
  } else if (g.phase === "buzz" && lead && typeof msg.ok === "boolean") {
    if (msg.ok) { g.winner = g.buzzer; return reveal(room); }
    g.out.add(g.buzzer);
    g.wrong.push(room.players.get(g.buzzer).name);
    // Une réponse dévoilée sur l'écran commun est connue de tous ; sur le téléphone de l'hôte, lui seul ne peut plus buzzer.
    if (msg.seen && room.screen) return reveal(room);
    if (msg.seen) g.out.add(room.chief);
    resume(room);
  }
}
export function next(room) {
  const g = room.game;
  if (g.phase === "question") { g.left = 0; reveal(room); }
  else if (g.phase === "fail") begin(room);
  else if (g.phase === "reveal" && g.n < g.total) begin(room);
  else if (g.phase === "reveal") { g.phase = "end"; sendGame(room); }
}
export function view(room, p) {
  const g = room.game, v = { title: "Blind test", sound: g.sound, total: g.total, screen: room.screen };
  if (!["question", "buzz", "reveal"].includes(g.phase)) return v;
  const { song, clip } = g.list[g.n - 1], { kind, work, title, artist, year } = song;
  const who = (id) => { const x = room.players.get(id); return x ? face(x) : null; };
  Object.assign(v, { target: ASK[work ? kind : g.find], audio: clip.audio, wrong: g.wrong, out: !!p && g.out.has(p.id), buzzer: who(g.buzzer), span: LISTEN_MS, ms: g.phase === "question" ? Math.max(0, g.deadline - Date.now()) : g.left });
  // Pendant la réponse, seul l'appareil de l'hôte reçoit la solution, masquée à l'écran.
  if (g.phase === "reveal" || (g.phase === "buzz" && (!p || p.id === room.chief)))
    v.answer = { name: work ?? (g.find === "artiste" ? artist : title), note: `« ${title} », ${artist}${year ? `, ${year}` : ""}`, link: clip.link, source: clip.source };
  if (g.phase === "reveal") Object.assign(v, { winner: who(g.winner), gained: room.players.get(g.winner)?.gained, board: ranking(room), teams: teamRanking(room) });
  return v;
}
