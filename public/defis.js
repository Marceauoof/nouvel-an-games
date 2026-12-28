// Écrans de « Dessine et devine », « Le plus rapide » et « Sondage anonyme ».
import { avatar } from "./art.js";
import { esc, num, page, status, timer, teamBoard, nextButton, finalPage, COLORS, options } from "./commun.js";

export const tout = (g, ctx) => finalPage("Tous les jeux, classement final", g, ctx);

/* ---------- Dessine et devine ---------- */
const INKS = [["#3a0b1e", "Noir"], ["#ee3f2f", "Rouge"], ["#ff9b54", "Orange"], ["#ffd23f", "Jaune"], ["#0f8f80", "Vert"], ["#2f5fe0", "Bleu"], ["#d81e6b", "Rose"], ["#8a5a3c", "Marron"], ["#ffffff", "Gomme"]];
const SIZES = [8, 18, 44], W = 1000, H = 800; // le dessin se fait dans un repère de 1000 sur 800
let pen = { color: 0, size: 0 }, ink = [], said = [], round = 0, unsent = [], line = null, sendInk = null;

const canvas = (label) => `<canvas id="ink" width="${W}" height="${H}" role="img" aria-label="${label}"></canvas>`;
const saidList = () => said.map((s) => `<li class="${s.text ? "" : "yes"}"><b>${esc(s.name)}</b> ${s.text ? esc(s.text) : "a trouvé !"}</li>`).join("");
const blanks = (g) => `<p class="blanks" aria-label="Mot de ${g.blanks.replace(/[^_]/g, "").length} lettres">${[...g.blanks].map((c) => (c === "_" ? "<i></i>" : c === " " ? "<s></s>" : `<b>${esc(c)}</b>`)).join("")}</p>`;
export function dessin(g, ctx) {
  if (g.phase === "end") return finalPage("Dessine et devine", g, ctx);
  const mine = ctx.me === g.artist.id, name = esc(g.artist.name), step = `Dessin ${g.at} sur ${g.total}`;
  if (g.phase === "choose") return page(step, `<div class="winners">${avatar(g.artist.avatar)}</div><h1>${mine ? "À vous de dessiner" : `${name} va dessiner`}</h1>`,
    `${timer(g)}${mine ? `<p class="note">Choisissez un mot, sans le montrer.</p><div class="picks">${g.words.map((w, i) => `<button style="--c:#ffd23f" data-do="word" data-i="${i}">${esc(w)}</button>`).join("")}</div>`
      : `<p class="note">On attend le choix du mot. Soyez les premiers à le trouver.</p>`}`, ctx.foot);
  if (g.phase === "draw") {
    const tools = mine ? `<div class="tools"><div class="inks" role="group" aria-label="Couleur">${INKS.map(([c, label], i) => `<button data-do="ink" data-i="${i}" style="--c:${c}" aria-label="${label}" aria-pressed="${pen.color === i}">${i === 8 ? "⌫" : ""}</button>`).join("")}</div>
      <div class="sizes" role="group" aria-label="Épaisseur">${SIZES.map((s, i) => `<button data-do="size" data-i="${i}" aria-label="${["Fin", "Moyen", "Épais"][i]}" aria-pressed="${pen.size === i}"><i style="--s:${8 + i * 8}px"></i></button>`).join("")}
      <button data-do="undo">Annuler</button><button data-do="wipe">Tout effacer</button></div></div>` : "";
    const guess = !ctx.me || mine ? "" : g.word ? `<p class="note">Bravo, c'était « ${esc(g.word)} » : <b>+${num(g.gained)} points</b></p>`
      : `<form id="tryForm"><input id="try" maxlength="40" autocomplete="off" autocapitalize="off" enterkeyhint="send" aria-label="Votre réponse" placeholder="Votre réponse" required><button class="main">OK</button></form>`;
    return page(step, mine ? `<p>Dessinez, sans lettres ni chiffres</p><h1>${esc(g.word)}</h1>` : `<p>${name} dessine</p>${blanks(g)}`,
      `${timer(g)}${canvas(`Dessin de ${name}`)}${tools}${guess}<ul class="said" id="said" aria-live="polite">${saidList()}</ul>${status(g)}${nextButton(ctx, "Révéler le mot", "second")}`, ctx.foot);
  }
  return page(step, `<p>${name} dessinait</p><h1>${esc(g.word)}</h1>`, `${nextButton(ctx, g.at < g.total ? "Dessin suivant" : "Voir le classement")}${canvas(`Dessin de ${name}`)}
    ${g.found.length ? `<ol class="gains">${g.found.map((r) => `<li>${avatar(r.avatar)}<span>${esc(r.name)}</span><em>+${num(r.points)}</em></li>`).join("")}<li class="artist">${avatar(g.artist.avatar)}<span>${name}, pour le dessin</span><em>+${num(g.earned)}</em></li></ol>` : `<p class="note">Personne n'a trouvé.</p>`}
    ${teamBoard(g.teams)}${ctx.lead ? "" : `<p class="note">La suite arrive bientôt.</p>`}`, ctx.foot);
}

function stroke(c, s) {
  const [color, size, x, y, ...rest] = s;
  c.strokeStyle = c.fillStyle = INKS[color][0];
  c.lineWidth = SIZES[size]; c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.moveTo(x, y);
  if (!rest.length) c.lineTo(x + 0.1, y);
  for (let i = 0; i < rest.length; i += 2) c.lineTo(rest[i], rest[i + 1]);
  c.stroke();
}
function paint() {
  const c = document.getElementById("ink")?.getContext("2d");
  if (!c) return;
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  for (const s of ink) stroke(c, s);
}
function apply(op) {
  if (op[0] === "x") ink = [];
  else if (op[0] === "u") ink.pop();
  else if (op[0] === "s") ink.push(op.slice(1));
  else if (ink.length) ink.at(-1).push(...op.slice(1));
}
export function receiveInk(m, g) {
  if (g?.game !== "dessin" || m.n !== g.n) return;
  m.ops.forEach(apply);
  paint();
}
export function receiveSaid(m, g) {
  if (g?.game !== "dessin" || m.n !== g.n) return;
  said = [...said, m].slice(-4);
  const el = document.getElementById("said");
  if (el) el.innerHTML = saidList();
}
// À l'arrivée d'une étape : le serveur donne tout le dessin, on repart de là.
export function loadInk(g) {
  if (g.game !== "dessin") return;
  if (round !== g.n) { round = g.n; said = []; unsent = []; pen = { color: 0, size: 0 }; }
  if (g.phase === "choose") ink = [];
  if (g.ink) { ink = g.ink.map((s) => [...s]); unsent = []; line = null; }
}
// Après chaque affichage : redessine, et branche le doigt ou la souris si c'est notre tour.
export function mountInk(g, me, play) {
  if (g.game !== "dessin") return;
  paint();
  const el = document.getElementById("ink");
  sendInk = g.phase === "draw" && g.artist.id === me ? play : null;
  if (!el || !sendInk) return;
  el.classList.add("mine");
  const at = (e) => {
    const r = el.getBoundingClientRect(), clamp = (v, max) => Math.round(Math.max(0, Math.min(max, v)));
    return [clamp(((e.clientX - r.left) / r.width) * W, W), clamp(((e.clientY - r.top) / r.height) * H, H)];
  };
  const add = (op) => { apply(op); unsent.push(op); };
  el.addEventListener("pointerdown", (e) => {
    if (line !== null || e.button) return;
    e.preventDefault();
    line = e.pointerId;
    try { el.setPointerCapture(line); } catch {}
    add(["s", pen.color, pen.size, ...at(e)]);
    paint();
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== line || !ink.length) return;
    const p = at(e), last = ink.at(-1).slice(-2);
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 5) return;
    apply(["+", ...p]);
    // Les points d'un même trait voyagent ensemble.
    const prev = unsent.at(-1);
    if (prev && (prev[0] === "s" || prev[0] === "+") && prev.length < 200) prev.push(...p); else unsent.push(["+", ...p]);
    stroke(el.getContext("2d"), [pen.color, pen.size, ...last, ...p]);
  });
  for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, (e) => { if (e.pointerId === line) line = null; });
}
// Quelques envois par seconde suffisent, sous la limite de messages et de taille du serveur.
setInterval(() => {
  if (!sendInk || !unsent.length) return;
  const ops = [];
  let size = 0;
  while (unsent.length && ops.length < 60 && (!ops.length || size + unsent[0].length < 600)) { size += unsent[0].length; ops.push(unsent.shift()); }
  sendInk({ ops });
}, 200);
export const tools = {
  ink(b) { pen.color = Number(b.dataset.i); press(b); },
  size(b) { pen.size = Number(b.dataset.i); press(b); },
  undo() { if (!ink.length) return; line = null; apply(["u"]); unsent.push(["u"]); paint(); },
  wipe() { if (!ink.length) return; line = null; apply(["x"]); unsent.push(["x"]); paint(); },
};
const press = (b) => { for (const x of b.parentElement.querySelectorAll("[aria-pressed]")) x.setAttribute("aria-pressed", x === b); };

/* ---------- Le plus rapide ---------- */
const DECOYS = ["#8fd3ff", "#ffb3c7"];
const seconds = (ms) => `${(ms / 1000).toFixed(3).replace(".", ",")} s`;
export function rapide(g, ctx) {
  if (g.phase === "end") return finalPage("Le plus rapide", g, ctx);
  const step = `Manche ${g.n} sur ${g.total}`;
  if (g.phase === "result") {
    const list = g.losers.map(esc), names = list.length > 3 ? `${list.slice(0, 2).join(", ")} et ${list.length - 2} de plus` : list.join(" et ");
    return page(step, g.gage ? `<p>Un gage pour</p><h1>${names}</h1><p>${esc(g.gage)}</p>` : `<h1>Égalité</h1><p>Pas de gage cette fois.</p>`,
      `${nextButton(ctx, g.n < g.total ? "Manche suivante" : "Voir le classement")}<ol class="gains">${g.result.map((r) => `<li class="${r.id === ctx.me ? "me" : ""}">${avatar(r.avatar)}<span>${esc(r.name)}<small>${r.ms === null ? "n'a pas appuyé" : r.ms < 0 ? "trop tôt !" : seconds(r.ms)}</small></span><em>+${num(r.gained)}</em></li>`).join("")}</ol>
      ${teamBoard(g.teams)}${ctx.lead ? "" : `<p class="note">La suite arrive bientôt.</p>`}`, ctx.foot);
  }
  const go = g.phase === "go", early = g.mine !== null && g.mine < 0, done = g.mine !== null;
  const text = early ? "Trop tôt !" : done ? "C'est noté" : go ? (g.racing ? "Appuyez !" : "Maintenant !") : "Attendez…";
  const sub = !ctx.me ? "" : !g.racing ? "Vous jouerez à la prochaine manche." : early ? "Vous serez en fin de classement." : done ? "On attend les autres." : go ? "" : "Appuyez quand l'écran devient vert.";
  const color = go && !early ? "#2fd07f" : g.decoy ? DECOYS[g.decoy - 1] : "#ffd23f";
  return page(step, `<h1>Le plus rapide</h1>`, `${ctx.me && g.racing ? `<button class="buzz" data-do="tap" style="--c:${color}" ${done ? "disabled" : ""}><b>${text}</b><span>${sub}</span></button>` : `<div class="buzz" style="--c:${color}"><b>${text}</b><span>${sub}</span></div>`}`, ctx.foot);
}

/* ---------- Sondage anonyme ---------- */
export function sondage(g, ctx) {
  if (g.phase === "end") return finalPage("Sondage anonyme", g, ctx);
  const step = `Sondage ${g.round} sur ${g.total}`, mine = ctx.me === g.who.id, name = esc(g.who.name), ask = `<h1 class="long">${esc(g.question)}</h1>`;
  const note = (text) => `<p class="note">${text}</p>`;
  const tiles = `<ul class="split">${g.answers.map((a, i) => `<li style="--c:${COLORS[i]};--w:100%"><span>${esc(a)}</span></li>`).join("")}</ul>`;
  if (g.phase === "vote") return page(step, `<p>${mine ? "À vous de deviner la majorité" : `${name} devra deviner la majorité`}</p>${ask}`,
    `${g.asked ? `${options(g.answers, g.mine)}${note(g.mine === null ? "Votre vote est anonyme." : "Vote enregistré. Vous pouvez encore changer.")}` : `${tiles}${mine ? note("Les autres votent. Réfléchissez à leur réponse.") : ""}`}${status(g)}${nextButton(ctx, "Clore le vote", "second")}`, ctx.foot);
  if (g.phase === "guess") return page(step, `<p>${mine ? "Quelle réponse a eu le plus de votes ?" : `${name} cherche la majorité`}</p>${ask}`,
    `${mine ? options(g.answers, g.mine) : `${tiles}${note(ctx.me ? "Ne laissez rien paraître." : "Les votes sont clos.")}`}${mine ? "" : nextButton(ctx, "Voir le résultat", "second")}`, ctx.foot);
  const onward = `${teamBoard(g.teams)}${nextButton(ctx, g.round < g.total ? "Sondage suivant" : "Voir le classement")}${ctx.lead ? "" : note("La suite arrive bientôt.")}`;
  if (!g.votes) return page(step, `<h1>Sondage annulé</h1><p>${esc(g.question)}</p>`, `${note("Il faut au moins trois votes pour qu'ils restent anonymes.")}${onward}`, ctx.foot);
  const sum = g.votes.reduce((a, b) => a + b), top = Math.max(...g.votes);
  const title = g.said === null ? "Pas de réponse" : g.right ? (mine ? "Bien vu !" : `${name} a trouvé !`) : mine ? "Raté !" : `${name} n'a pas trouvé`;
  return page(step, `<p>${esc(g.question)}</p><h1>${title}</h1>`,
    `<ul class="split">${g.answers.map((a, i) => `<li class="${g.votes[i] === top ? "most" : ""}" style="--c:${COLORS[i]};--w:${Math.round((100 * g.votes[i]) / sum)}%"><span>${esc(a)}${g.said === i ? `<small>${mine ? "Votre réponse" : `Réponse de ${name}`}</small>` : ""}</span><b>${g.votes[i]}</b></li>`).join("")}</ul>
    ${note(g.votes.filter((v) => v === top).length > 1 ? "Égalité en tête : chacune de ces réponses était bonne." : `${sum} votes, tous anonymes.`)}${g.right && g.count ? note(`${mine ? "Vous gagnez" : `${name} gagne`} <b>+${num(g.worth)} points</b>`) : ""}${onward}`, ctx.foot);
}
