// Jeu « Dessine et devine » : chacun son tour dessine un mot sur son téléphone, les autres l'écrivent le plus vite possible.
import { online, face, draw, pick, plain, shuffle, send, sendGame, sendProgress, progress, gameView } from "./salon.js";
import { award, teamRanking } from "./points.js";
import { speedPoints } from "./chrono.js";
import { MOTS, SINGULIERS } from "./textes.js";

const CHOOSE_MS = 15_000, DRAW_MS = 80_000, MAX_DRAWINGS = 16, MAX_INK = 40_000; // nombres gardés par dessin
export const min = 2;
export const options = { turns: [1, 2] };

export function start(room, { turns }) {
  const ids = shuffle(online(room).map((p) => p.id));
  room.game = { n: 0, order: Array(turns).fill(ids).flat().slice(0, MAX_DRAWINGS), at: -1 };
}
export const begin = nextDrawer;

function nextDrawer(room) {
  const g = room.game;
  clearTimeout(g.timer);
  do g.at++; while (g.at < g.order.length && !room.players.get(g.order[g.at])?.ws);
  g.n++;
  if (g.at >= g.order.length) { g.phase = "end"; return sendGame(room); }
  const p = room.players.get(g.order[g.at]);
  Object.assign(g, { phase: "choose", artist: face(p), words: draw(room, "dessin", MOTS, 3), word: null, ink: [], size: 0, found: new Map() });
  g.deadline = Date.now() + CHOOSE_MS;
  g.timer = setTimeout(choose, CHOOSE_MS, room);
  sendGame(room);
}
function choose(room, i) {
  const g = room.game;
  clearTimeout(g.timer);
  g.word = g.words[i] ?? pick(g.words);
  g.phase = "draw";
  g.deadline = Date.now() + DRAW_MS;
  g.timer = setTimeout(reveal, DRAW_MS, room);
  sendGame(room);
}
const guessers = (room) => online(room).filter((p) => p.id !== room.game.artist.id);
function reveal(room) {
  const g = room.game;
  clearTimeout(g.timer);
  g.phase = "reveal";
  const list = [...room.players.values()].filter((p) => p.id !== g.artist.id && (p.ws || g.found.has(p.id)));
  let sum = 0;
  for (const p of list) { const won = g.found.get(p.id) ?? 0; award(p, won); sum += won; }
  // L'artiste gagne la moyenne des autres : il faut que tout le monde trouve, et vite.
  const artist = room.players.get(g.artist.id);
  g.earned = list.length ? Math.round(sum / list.length) : 0;
  if (artist) award(artist, g.earned);
  sendGame(room);
}
const state = (room) => progress(guessers(room), room.game.found);
const everyone = (room, msg) => { for (const ws of [room.host, ...online(room).map((p) => p.ws)]) send(ws, msg); };

export function view(room, p) {
  const g = room.game, v = { total: g.order.length, at: g.at + 1 };
  if (g.phase === "end") return v;
  v.artist = g.artist;
  if (g.phase !== "reveal") Object.assign(v, { ms: Math.max(0, g.deadline - Date.now()), span: g.phase === "draw" ? DRAW_MS : CHOOSE_MS });
  if (g.phase === "choose") { if (p?.id === g.artist.id) v.words = g.words; return v; }
  v.ink = g.ink;
  if (g.phase === "draw") {
    v.progress = state(room);
    v.gained = (p && g.found.get(p.id)) ?? null;
    v.blanks = g.word.replace(/\p{L}/gu, "_");
    if (p && (p.id === g.artist.id || g.found.has(p.id))) v.word = g.word;
    return v;
  }
  v.word = g.word; v.earned = g.earned;
  v.found = [...g.found].filter(([id]) => room.players.has(id)).map(([id, points]) => ({ ...face(room.players.get(id)), points })).sort((a, b) => b.points - a.points);
  v.teams = teamRanking(room);
  return v;
}
export function changed(room) {
  const g = room.game;
  if (g.phase !== "choose" && g.phase !== "draw") return;
  // L'artiste a quitté le salon : on passe, sans pénaliser personne.
  if (!room.players.has(g.artist.id)) return nextDrawer(room);
  if (g.phase !== "draw") return;
  if (g.found.size && guessers(room).every((p) => g.found.has(p.id))) reveal(room);
  else sendProgress(room, state(room));
}

/* ---------- Le dessin ---------- */
// Opérations : ["s", couleur, épaisseur, x, y, …] un trait ; ["+", x, y, …] sa suite ; ["u"] annuler ; ["x"] tout effacer.
const isInt = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
function validOp(op) {
  if (!Array.isArray(op)) return false;
  if (op[0] === "u" || op[0] === "x") return op.length === 1;
  const from = op[0] === "s" ? 3 : op[0] === "+" ? 1 : 0;
  if (!from || (from === 3 && !(isInt(op[1], 8) && isInt(op[2], 2)))) return false;
  return op.length >= from + 2 && (op.length - from) % 2 === 0 && op.slice(from).every((v) => isInt(v, 1000));
}
function addInk(room, ops) {
  const g = room.game, kept = [];
  for (const op of ops.slice(0, 60)) {
    if (!validOp(op)) continue;
    if (op[0] === "x") { g.ink = []; g.size = 0; }
    else if (op[0] === "u") g.size -= g.ink.pop()?.length ?? 0;
    else {
      if (g.size + op.length > MAX_INK || (op[0] === "+" && !g.ink.length)) continue;
      if (op[0] === "s") g.ink.push(op.slice(1));
      else g.ink.at(-1).push(...op.slice(1));
      g.size += op.length - 1;
    }
    kept.push(op);
  }
  if (!kept.length) return;
  const msg = { t: "ink", n: g.n, ops: kept };
  send(room.host, msg);
  for (const p of guessers(room)) send(p.ws, msg);
}

/* ---------- Les réponses ---------- */
// Le mot doit être bien écrit. On ignore seulement les accents, les majuscules, les traits d'union et l'article.
const written = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^(le|la|les|l|un|une|des) /, "");
const plural = (w) => (/[sxz]$/.test(w) ? w : /(au|eu)$/.test(w) ? w + "x" : w + "s");
function right(text, word) {
  const a = written(text).split(" ");
  // Le singulier et le pluriel sont acceptés : « lunette » pour « lunettes », « feux d'artifice ».
  return [word, ...(SINGULIERS[word] ?? [])].some((w) => {
    const b = written(w).split(" ");
    return a.length === b.length && a.every((x, i) => x === b[i] || x === plural(b[i]));
  });
}
// Presque le bon mot : on dit non à la personne, sans montrer sa réponse aux autres.
function misspelt(text, word) {
  const a = plain(text), b = plain(word);
  if (a === b) return true;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const last = row;
    row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] !== b[j - 1]));
  }
  return b.length >= 4 && row[b.length] <= (b.length >= 7 ? 2 : 1);
}
export function play(room, msg, p) {
  const g = room.game;
  if (!p) return;
  if (p.id === g.artist?.id) {
    if (g.phase === "choose" && isInt(msg.i, 2)) choose(room, msg.i);
    else if (g.phase === "draw" && Array.isArray(msg.ops)) addInk(room, msg.ops);
    return;
  }
  if (g.phase !== "draw" || g.found.has(p.id)) return;
  const text = String(msg.text ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (!written(text)) return;
  if (right(text, g.word)) {
    g.found.set(p.id, speedPoints(Math.max(0, g.deadline - Date.now()), DRAW_MS));
    everyone(room, { t: "said", n: g.n, name: p.name });
    send(p.ws, gameView(room, p));
    return changed(room);
  }
  if (misspelt(text, g.word)) return send(p.ws, { t: "near", text });
  everyone(room, { t: "said", n: g.n, name: p.name, text });
}
export function next(room) {
  const g = room.game;
  if (g.phase === "choose") choose(room);
  else if (g.phase === "draw") reveal(room);
  else if (g.phase === "reveal") nextDrawer(room);
}
