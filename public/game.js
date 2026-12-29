// Écrans des jeux de questions (« Au plus proche », « Quiz de l'année » et « Blind test ») : la scène pour l'écran commun, la manette pour les joueurs.

import { esc, num, points, board, teamBoard, timer, winners } from "./commun.js";
import { hears } from "./son.js";

const place = (n) => (n === 1 ? "1er" : `${n}e`);
const COLORS = ["#ffd23f", "#8fd3ff", "#ffb3c7", "#7fe0c3"];
const ASK = { capitales: "Quelle capitale est la plus proche de cette ville ?", pays: "Quel pays est le plus proche de ce pays ?" };
const plain = (g) => g.game !== "proche"; // sans carte ni distances
const blind = (g) => g.game === "blindtest";
const photo = (g) => (g.photo ? `<img class="photo" src="${esc(g.answer?.photo ?? g.photo)}" alt="${g.answer ? esc(g.options[g.answer.correct]) : "Gros plan d'un tissu"}">` : "");
const credit = (a) => (a.credit ? `<small class="credit">Photo : ${esc(a.credit)}, Pexels</small>` : "");
const soundButton = `<div class="sound"><button class="second" id="sound" data-do="sound">Écouter l'extrait</button><label>Volume <input type="range" id="volume" min="0" max="100" step="5"></label></div>`;
const source = (a) => (a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">Écouter en entier sur ${esc(a.source)}</a>` : "");
// Avant la première question du blind test : les extraits arrivent, ou n'arrivent pas.
const loading = (g) => (g.phase === "load" ? ["On prépare la musique", "Quelques secondes de patience."] : g.phase === "fail" ? ["La musique ne répond pas", "Vérifiez la connexion, puis réessayez."] : null);
const RULE = { capitales: "Distance à vol d'oiseau", pays: "Distance de frontière à frontière, sans l'outre-mer" };

const distance = (g, i) => (g.mode === "pays" && g.answer.km[i] === 0 ? "frontière commune" : `${num(g.answer.km[i])} km`);

/* ---------- Écran de l'hôte ---------- */
export function stage(g, room, onward) {
  const top = `<header><p>${g.phase === "end" || loading(g) ? esc(g.title) : `Question <b>${g.n}</b> sur ${g.total}`}</p>
    <p class="where">Code <b>${esc(room.code)}</b></p>${g.phase === "end" ? "" : `<button class="ghost" data-do="stop">${onward ? "Tout arrêter" : "Arrêter la partie"}</button>${onward}`}
    ${g.phase === "reveal" ? `<button class="second" data-do="next" data-focus>${g.n < g.total ? "Question suivante" : "Voir le classement"}</button>` : ""}</header>`;
  if (g.phase === "end") {
    return `${top}<section class="final"><h1>${esc(winners(g.board, g.teams))}</h1>${teamBoard(g.teams)}${board(g.board)}
      <div class="again"><div class="row">${onward || `<button class="main" data-do="start">Rejouer</button>`}<button class="ghost" data-do="stop">${onward ? "Tout arrêter" : "Retour au salon"}</button></div></div></section>`;
  }
  if (loading(g)) return `${top}<div class="ask" role="status"><h1>${loading(g)[0]}</h1><p>${loading(g)[1]}</p></div><footer>${g.phase === "fail" ? `<button class="main" data-do="next">Réessayer</button>` : ""}</footer>`;
  const ask = `<div class="ask ${plain(g) ? "long" : ""}"><p>${plain(g) ? "" : ASK[g.mode]}</p><h1>${esc(g.target)}</h1>${photo(g)}</div>`;
  if (g.phase === "question") return `${top}${ask}
    <ul class="tiles">${g.options.map((o, i) => `<li style="--c:${COLORS[i]}">${esc(o)}</li>`).join("")}</ul>
    <footer>${timer(g)}${blind(g) ? soundButton : ""}<p>${plain(g) ? "" : RULE[g.mode]}</p><p>Réponses <b id="answers">${g.progress.count} / ${g.progress.of}</b></p><button class="ghost" data-do="next">Voir la réponse</button></footer>`;
  const a = g.answer, counts = (i) => `${g.picks[i]} ${g.picks[i] > 1 ? "réponses" : "réponse"}`;
  if (plain(g)) return `${top}<section class="reveal"><div class="ask"><p>${esc(g.target)}</p><h1>${esc(g.options[a.correct])}</h1>${photo(g)}<p>${esc(a.note)}</p>${credit(a)}${blind(g) ? `<div class="clip">${soundButton} ${source(a)}</div>` : ""}</div>
    <div class="result"><ul class="dist">${g.options.map((o, i) => `<li class="${i === a.correct ? "yes" : ""}" style="--c:${COLORS[i]}"><span>${esc(o)}</span><b></b><em>${counts(i)}</em></li>`).join("")}</ul>
    ${teamBoard(g.teams)}${board(g.board)}</div></section>`;
  const order = g.options.map((_, i) => i).sort((x, y) => a.km[x] - a.km[y]);
  queueMicrotask(() => drawMap(g));
  return `${top}<section class="reveal"><div class="map" id="map" role="img" aria-label="Carte centrée sur ${esc(g.target)}"></div>
    <div class="result"><div class="ask"><p>${esc(g.target)}${a.from.detail ? ` (${esc(a.from.detail)})` : ""}, ${g.mode === "pays" ? "le" : "la"} plus proche était</p><h1>${esc(g.options[a.correct])}</h1></div>
    <ul class="dist">${order.map((i) => `<li class="${i === a.correct ? "yes" : ""}" style="--c:${COLORS[i]}"><span>${esc(g.options[i])}${a.places[i].detail ? `<small>${esc(a.places[i].detail)}</small>` : ""}</span>
      <b>${distance(g, i)}</b><em>${counts(i)}</em></li>`).join("")}</ul>
    ${teamBoard(g.teams)}${board(g.board)}</div></section>`;
}

/* ---------- Téléphone du joueur ---------- */
// lead : ce joueur mène la partie. alone : pas d'écran commun, donc la carte s'affiche ici.
export function pad(g, myId, { lead, alone, foot }) {
  if (g.phase === "end") return `<section class="top"><p>Partie terminée</p><h1>${!g.me ? "" : g.me.rank === 1 ? "Vous gagnez !" : `Vous finissez ${place(g.me.rank)}`}</h1><p><b>${g.me ? points(g.me.points) : ""}</b></p></section>
    <section class="sheet">${teamBoard(g.teams)}${board(g.board, myId)}${foot}</section>`;
  if (loading(g)) return `<section class="top"><p class="step">${esc(g.title)}</p><h1 role="status">${loading(g)[0]}</h1></section>
    <section class="sheet"><p class="note">${loading(g)[1]}</p>${g.phase === "fail" && lead ? `<button class="main" data-do="next">Réessayer</button>` : ""}${foot}</section>`;
  const a = g.answer, right = a && g.mine === a.correct;
  const head = a
    ? `<h1 role="status">${right ? "Bien vu !" : g.mine === null ? "Trop tard" : "Raté"}</h1><p>${right ? `<b>+${num(g.me.gained)} points</b>` : `Réponse : <b>${esc(g.options[a.correct])}</b>`}</p>`
    : plain(g) ? `<h1 class="long">${esc(g.target)}</h1>` : `<p>${ASK[g.mode]}</p><h1>${esc(g.target)}</h1>`;
  const map = a && alone && !plain(g);
  if (map) queueMicrotask(() => drawMap(g));
  return `<section class="top"><p class="step">Question ${g.n} sur ${g.total}</p>${head}</section>
    <section class="sheet">${a ? "" : timer(g)}${photo(g)}
      ${a && lead ? `<button class="main" data-do="next">${g.n < g.total ? "Question suivante" : "Voir le classement"}</button>` : ""}
      ${!blind(g) ? "" : hears(g, lead) ? soundButton : a ? "" : `<p class="note">La musique sort ${alone ? "du téléphone de l'hôte" : "de l'écran commun"}.</p>`}
      <div class="picks">${g.options.map((o, i) => `<button style="--c:${COLORS[i]}" data-do="answer" data-i="${i}" ${a || g.mine !== null ? "disabled" : ""}
        class="${g.mine === i ? "mine" : ""} ${a ? (i === a.correct ? "yes" : "no") : ""}">${a && i === a.correct ? "✓ " : ""}${esc(o)}${!a ? "" : plain(g) ? (g.mine === i ? "<small>votre choix</small>" : "") : `<small>${distance(g, i)}${g.mine === i ? ", votre choix" : ""}</small>`}</button>`).join("")}</div>
      <p class="note" role="status">${a ? `${g.me ? `${place(g.me.rank)} sur ${g.players}, avec ${points(g.me.points)}` : ""}` : g.mine !== null ? "Réponse envoyée. On attend les autres." : plain(g) ? "Plus vous êtes rapide, plus vous gagnez de points." : RULE[g.mode]}</p>
      ${a && plain(g) ? `<p class="note">${esc(a.note)} ${credit(a)}</p>${blind(g) ? `<p class="note">${source(a)}</p>` : ""}` : ""}${a ? teamBoard(g.teams) : ""}
      ${map ? `<div class="map" id="map" role="img" aria-label="Carte centrée sur ${esc(g.target)}"></div>` : ""}${foot}</section>`;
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
