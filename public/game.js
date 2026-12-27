// Écrans du jeu « Au plus proche » : la scène pour l'hôte, la manette pour les joueurs.
import { avatar } from "./art.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => n.toLocaleString("fr-FR");
const points = (n) => `${num(n)} ${n > 1 ? "points" : "point"}`;
const place = (n) => (n === 1 ? "1er" : `${n}e`);
const COLORS = ["#ffd23f", "#8fd3ff", "#ffb3c7", "#7fe0c3"];
const ASK = { capitales: "Quelle capitale est la plus proche de cette ville ?", pays: "Quel pays est le plus proche de ce pays ?" };
const RULE = { capitales: "Distance à vol d'oiseau", pays: "Distance de frontière à frontière, sans l'outre-mer" };

const modeButtons = `<button class="main" data-do="start" data-mode="capitales">Capitales</button><button class="main" data-do="start" data-mode="pays">Pays</button>`;
export const gamePicker = () => `<div class="picker" id="picker" hidden>
  <div><h2>Au plus proche</h2><p>Trouvez la capitale ou le pays le plus proche. 10 questions.</p></div>
  <div class="row">${modeButtons}</div></div>`;

const timer = (g) => `<div class="timer"><b id="secs" role="timer"></b><i><s style="animation-duration:${g.span}ms;animation-delay:${Math.round(g.ms - g.span)}ms"></s></i></div>`;
export function tick(g) {
  const el = document.getElementById("secs");
  if (el) el.textContent = Math.max(0, Math.ceil((g.end - performance.now()) / 1000));
}
const distance = (g, i) => (g.mode === "pays" && g.answer.km[i] === 0 ? "frontière commune" : `${num(g.answer.km[i])} km`);
const board = (list, me) => `<ol class="board">${list.map((r) =>
  `<li class="${r.id === me ? "me" : ""}"><b>${r.rank}</b>${avatar(r.avatar)}<span>${esc(r.name)}</span><em>${num(r.points)}</em></li>`).join("")}</ol>`;

/* ---------- Écran de l'hôte ---------- */
export function stage(g, room) {
  const top = `<header><p>${g.phase === "end" ? `Au plus proche, ${esc(g.title.toLowerCase())}` : `Question <b>${g.n}</b> sur ${g.total}`}</p>
    <p class="where">Code <b>${esc(room.code)}</b></p>${g.phase === "end" ? "" : `<button class="ghost" data-do="stop">Arrêter la partie</button>`}
    ${g.phase === "reveal" ? `<button class="second" data-do="next" data-focus>${g.n < g.total ? "Question suivante" : "Voir le classement"}</button>` : ""}</header>`;
  if (g.phase === "end") {
    const first = g.board.filter((r) => r.rank === 1).map((r) => r.name);
    const title = !g.board.length ? "Partie terminée" : first.length > 3 ? "Égalité en tête !" : `${first.join(" et ")} ${first.length > 1 ? "gagnent" : "gagne"} !`;
    return `${top}<section class="final"><h1>${esc(title)}</h1>${board(g.board)}
      <div class="again"><h2>Rejouer</h2><div class="row">${modeButtons}<button class="ghost" data-do="stop">Retour au salon</button></div></div></section>`;
  }
  const ask = `<div class="ask"><p>${ASK[g.mode]}</p><h1>${esc(g.target)}</h1></div>`;
  if (g.phase === "question") return `${top}${ask}
    <ul class="tiles">${g.options.map((o, i) => `<li style="--c:${COLORS[i]}">${esc(o)}</li>`).join("")}</ul>
    <footer>${timer(g)}<p>${RULE[g.mode]}</p><p>Réponses <b id="answers">${g.count} / ${g.of}</b></p><button class="ghost" data-do="next">Voir la réponse</button></footer>`;
  const a = g.answer;
  const order = g.options.map((_, i) => i).sort((x, y) => a.km[x] - a.km[y]);
  queueMicrotask(() => drawMap(g));
  return `${top}<section class="reveal"><div class="map" id="map" role="img" aria-label="Carte centrée sur ${esc(g.target)}"></div>
    <div class="result"><div class="ask"><p>${esc(g.target)}${a.from.detail ? ` (${esc(a.from.detail)})` : ""}, ${g.mode === "pays" ? "le" : "la"} plus proche était</p><h1>${esc(g.options[a.correct])}</h1></div>
    <ul class="dist">${order.map((i) => `<li class="${i === a.correct ? "yes" : ""}" style="--c:${COLORS[i]}"><span>${esc(g.options[i])}${a.places[i].detail ? `<small>${esc(a.places[i].detail)}</small>` : ""}</span>
      <b>${distance(g, i)}</b><em>${g.picks[i]} ${g.picks[i] > 1 ? "réponses" : "réponse"}</em></li>`).join("")}</ul>
    ${board(g.board)}</div></section>`;
}

/* ---------- Téléphone du joueur ---------- */
export function pad(g, myId) {
  const foot = `<p id="hostOff" role="status" hidden>L'hôte est déconnecté, il peut revenir à tout moment.</p><button class="link" data-do="leave">Quitter le salon</button>`;
  if (g.phase === "end") return `<section class="top"><p>Partie terminée</p><h1>${g.me.rank === 1 ? "Vous gagnez !" : `Vous finissez ${place(g.me.rank)}`}</h1><p><b>${points(g.me.points)}</b></p></section>
    <section class="sheet">${board(g.board, myId)}${foot}</section>`;
  const a = g.answer, right = a && g.mine === a.correct;
  const head = a
    ? `<h1 role="status">${right ? "Bien vu !" : g.mine === null ? "Trop tard" : "Raté"}</h1><p>${right ? `<b>+${num(g.me.gained)} points</b>` : `Réponse : <b>${esc(g.options[a.correct])}</b>`}</p>`
    : `<p>${ASK[g.mode]}</p><h1>${esc(g.target)}</h1>`;
  return `<section class="top"><p class="step">Question ${g.n} sur ${g.total}</p>${head}</section>
    <section class="sheet">${a ? "" : timer(g)}
      <div class="picks">${g.options.map((o, i) => `<button style="--c:${COLORS[i]}" data-do="answer" data-i="${i}" ${a || g.mine !== null ? "disabled" : ""}
        class="${g.mine === i ? "mine" : ""} ${a ? (i === a.correct ? "yes" : "no") : ""}">${a && i === a.correct ? "✓ " : ""}${esc(o)}${a ? `<small>${distance(g, i)}${g.mine === i ? ", votre choix" : ""}</small>` : ""}</button>`).join("")}</div>
      <p class="note" role="status">${a ? `${place(g.me.rank)} sur ${g.players}, avec ${points(g.me.points)}` : g.mine !== null ? "Réponse envoyée. On attend les autres." : RULE[g.mode]}</p>${foot}</section>`;
}

/* ---------- Carte de la réponse ---------- */
// Projection azimutale équidistante : la distance au centre est la vraie distance au lieu demandé.
const RAD = Math.PI / 180;
let world;
async function drawMap(g) {
  const a = g.answer;
  try { world ??= await (await fetch("/monde.json")).json(); } catch { return; }
  const box = document.getElementById("map");
  if (!box || box.innerHTML) return;
  const [la0, lo0] = a.from.at, s0 = Math.sin(la0 * RAD), c0 = Math.cos(la0 * RAD);
  const project = (la, lo) => {
    const s = Math.sin(la * RAD), c = Math.cos(la * RAD), d = (lo - lo0) * RAD;
    const x = c * Math.sin(d), y = c0 * s - s0 * c * Math.cos(d), z = s0 * s + c0 * c * Math.cos(d);
    const h = Math.hypot(x, y), k = h < 1e-9 ? 0 : Math.atan2(h, z) / h;
    return [x * k, -y * k];
  };
  const pins = a.places.map((p) => project(...p.at));
  const scale = 100 / (Math.max(0.03, ...pins.map((p) => Math.hypot(...p))) * 1.25);
  const xy = (p) => `${(p[0] * scale).toFixed(1)} ${(p[1] * scale).toFixed(1)}`;
  const outline = (rings) => {
    let d = "";
    for (const r of rings) {
      const pts = [];
      for (let i = 0; i < r.length - 2; i += 2) {
        const [lo, la, lo2, la2] = r.slice(i, i + 4), n = Math.ceil(Math.max(Math.abs(lo2 - lo), Math.abs(la2 - la)) / 4) || 1;
        for (let k = 0; k < n; k++) pts.push(project(la + ((la2 - la) * k) / n, lo + ((lo2 - lo) * k) / n));
      }
      // Un pays qui contient l'antipode se retourne : seul l'extérieur de son contour lui appartient.
      if (contains(r, -la0, lo0 > 0 ? lo0 - 180 : lo0 + 180)) d += "M-9999-9999H9999V9999H-9999z";
      d += `M${pts.map(xy).join("L")}z`;
    }
    return d;
  };
  const paint = (id) => {
    if (g.mode !== "pays" || !id) return "#fff6ee";
    if (id === a.from.id) return "#3a0b1e";
    const i = a.places.findIndex((p) => p.id === id);
    return i < 0 ? "#fff6ee" : COLORS[i];
  };
  // Chaque nom prend la première place libre autour de son point.
  const taken = [[0, 0], ...pins].map(([x, y]) => [x * scale - 3, y * scale - 3, x * scale + 3, y * scale + 3]);
  const label = ([px, py], text, bold) => {
    const x = px * scale, y = py * scale, w = text.length * (bold ? 4.4 : 3.7), h = 7;
    const spots = [[x + 5, y - 3], [x - 5 - w, y - 3], [x - w / 2, y + 5], [x - w / 2, y - 12], [x + 4, y + 4], [x - 4 - w, y + 4], [x + 4, y - 11], [x - 4 - w, y - 11]];
    const clash = ([l, t]) => taken.reduce((s, b) => s + Math.max(0, Math.min(l + w, b[2]) - Math.max(l, b[0])) * Math.max(0, Math.min(t + h, b[3]) - Math.max(t, b[1])), 0) + 5 * Math.max(0, l + w - 100, -100 - l);
    const [l, t] = spots.reduce((best, s) => (clash(s) < clash(best) - 0.01 ? s : best));
    taken.push([l, t, l + w, t + h]);
    return `<text x="${(l + w / 2).toFixed(1)}" y="${(t + 5.6).toFixed(1)}" text-anchor="middle" ${bold ? 'font-weight="900"' : ""}>${esc(text)}</text>`;
  };
  const names = [label([0, 0], g.target, true), label(pins[a.correct], g.options[a.correct], true), ...pins.map((p, i) => (i === a.correct ? "" : label(p, g.options[i])))];
  box.innerHTML = `<svg viewBox="-102 -102 204 204"><clipPath id="disc"><circle r="100"/></clipPath>
    <g clip-path="url(#disc)"><circle r="100" fill="#2f5fe0"/>
      <g fill-rule="evenodd" stroke="#3a0b1e" stroke-width=".35" stroke-linejoin="round">${world.map(([id, rings]) => `<path fill="${paint(id)}" d="${outline(rings)}"/>`).join("")}</g>
      ${g.mode === "capitales" ? pins.map((p, i) => `<path class="ray${i === a.correct ? " yes" : ""}" d="M0 0L${xy(p)}"/>`).join("") : ""}</g>
    <circle r="100" fill="none" stroke="#3a0b1e" stroke-width="2"/>
    ${pins.map((p, i) => `<circle cx="${(p[0] * scale).toFixed(1)}" cy="${(p[1] * scale).toFixed(1)}" r="${i === a.correct ? 3.6 : 2.6}" fill="${COLORS[i]}" stroke="#3a0b1e" stroke-width="1"/>`).join("")}
    <circle r="3.6" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="1"/>
    ${names.join("")}</svg>`;
}
function contains(ring, la, lo) {
  let inside = false;
  for (let i = 0; i < ring.length - 2; i += 2) {
    const [x, y, u, v] = ring.slice(i, i + 4);
    if (y > la !== v > la && lo < x + ((la - y) * (u - x)) / (v - y)) inside = !inside;
  }
  return inside;
}
