// L'espace admin : se connecter, voir tout le contenu des jeux, en ajouter et retirer ses ajouts.
import { esc, num } from "./commun.js";
import { GAMES } from "./catalogue.js";

const app = document.getElementById("app"), toastEl = document.getElementById("toast");
const TOKEN_URL = "https://github.com/settings/tokens/new?scopes=gist&description=Nouvel%20An%20Games";
let data = null, openForm = null, filter = "", busy = false;

let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("on"), 4000);
}
async function api(action, body) {
  try {
    const res = await fetch(`/admin/${action}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
    const json = await res.json();
    return res.ok ? json : { erreur: json.erreur ?? "Le serveur a eu un problème. Réessayez.", code: res.status };
  } catch { return { erreur: "Le site ne répond pas. Vérifiez la connexion, puis réessayez." }; }
}

/* ---------- Connexion ---------- */
const gate = (error = "") => {
  data = null;
  app.innerHTML = `<form class="gate" id="gate"><h1>Espace admin</h1><input type="text" name="username" value="admin" autocomplete="username" hidden>
    <label for="mot">Mot de passe</label><input id="mot" type="password" autocomplete="current-password" required>
    <p class="err" role="alert">${esc(error)}</p><button class="main">Entrer</button><a class="link" href="/">Retour aux jeux</a></form>`;
  document.getElementById("mot").focus();
};
const closed = () => {
  app.innerHTML = `<div class="gate"><h1>Espace fermé</h1><p>Aucun mot de passe n'est réglé pour cette page. Chez l'hébergeur, ajoutez la variable d'environnement <b>MOT_DE_PASSE_ADMIN</b>, avec au moins dix caractères, puis relancez le site.</p><a class="link" href="/">Retour aux jeux</a></div>`;
};
async function open() {
  const got = await api("contenu");
  if (got.erreur === "ferme") return closed();
  if (got.code === 401) return gate();
  if (got.erreur) {
    app.innerHTML = `<div class="gate"><h1>Espace admin</h1><p role="alert">${esc(got.erreur)}</p><button class="main" data-do="reload">Réessayer</button></div>`;
    return;
  }
  data = got;
  draw();
}

/* ---------- Les écrans ---------- */
const EXTRA = { equipes: { name: "Noms d'équipe", icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="16" cy="17" r="8" fill="#8fd3ff" stroke="#3a0b1e" stroke-width="3"/><circle cx="33" cy="17" r="8" fill="#ffd23f" stroke="#3a0b1e" stroke-width="3"/><path d="M3 42a13 13 0 0 1 26 0zM21 42a13 13 0 0 1 24 0z" fill="#ee3f2f" stroke="#3a0b1e" stroke-width="3" stroke-linejoin="round"/></svg>` } };
const games = { ...GAMES, ...EXTRA };
const listsOf = (game) => data.listes.filter((l) => l.game === game);
const here = () => { const id = decodeURIComponent(location.hash.slice(1)); return Object.hasOwn(games, id) ? id : null; };
const plural = (n, word) => `${num(n)} ${word}${n > 1 ? "s" : ""}`;

const saving = () => ({
  oui: `<div class="state ok"><p>Vos ajouts sont gardés, même si le site redémarre.</p></div>`,
  non: `<div class="state"><p><b>Vos ajouts disparaîtront au prochain redémarrage du site</b>, et l'offre gratuite s'endort après quinze minutes sans visite. Pour les garder, <a href="${TOKEN_URL}" target="_blank" rel="noopener">créez un jeton GitHub</a> avec le seul droit « gist », puis collez-le chez l'hébergeur dans la variable d'environnement <b>JETON_GITHUB</b>.</p></div>`,
  retard: `<div class="state"><p><b>Vos derniers ajouts ne sont pas encore gardés.</b> GitHub ne répond pas, ou le jeton n'est plus valable. Ils marchent dans les jeux jusqu'au prochain redémarrage.</p><button class="main" data-do="save">Réessayer</button></div>`,
})[data.garde];

const MOTIFS = { photo: "Sa photo", prenom: "Son prénom", texte: "Un texte ou un dessin", comportement: "Son comportement" };
function home() {
  const row = (id) => {
    const lists = listsOf(id), n = lists.reduce((s, l) => s + l.items.length, 0), mine = lists.reduce((s, l) => s + l.items.filter((x) => x.added).length, 0);
    return `<li><a href="#${id}">${games[id].icon}<span><b>${esc(games[id].name)}</b>${mine ? `<br><small>dont ${plural(mine, "ajout")}</small>` : ""}</span><em>${lists.length ? num(n) : ""}</em></a></li>`;
  };
  return `<div class="bar"><h1>Espace admin</h1><div class="row"><a class="link" href="/">Voir le site</a><button class="link" data-do="logout">Se déconnecter</button></div></div>
    ${saving()}<ul class="gamelist">${Object.keys(games).map(row).join("")}</ul>
    <section class="block"><header><h2>Signalements (${num(data.signalements.length)})</h2></header>${data.signalements.length ? `<ul class="entries">${data.signalements.map((s) => `<li><div class="txt"><b>${esc(s.nom)}</b><small>${MOTIFS[s.motif]}</small><small>Salon ${esc(s.salon)}, ${new Date(s.at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</small></div></li>`).join("")}</ul>` : `<p>Aucun signalement depuis le dernier redémarrage du site.</p>`}</section>`;
}
const entry = (x) => `<li class="${x.added ? "mine" : ""}">${(x.images ?? []).map((src) => `<img src="${esc(src)}" alt="" loading="lazy">`).join("")}<div class="txt"><b>${esc(x.text)}</b>${[x.tag, ...(x.more ?? [])].filter(Boolean).map((t) => `<small>${esc(t)}</small>`).join("")}</div>
  ${x.added ? `<button class="second" data-do="remove" data-id="${x.added}" aria-label="Retirer : ${esc(x.text)}">Retirer</button>` : ""}</li>`;
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function entries(l) {
  const seek = plain(filter.trim());
  // Les ajouts d'abord, les plus récents en tête.
  const list = [...l.items.filter((x) => x.added).reverse(), ...l.items.filter((x) => !x.added)].filter((x) => !seek || plain([x.text, x.tag, ...(x.more ?? [])].join(" ")).includes(seek));
  return list.length ? `<ul class="entries">${list.map(entry).join("")}</ul>` : `<p>${seek ? "Rien ne correspond à cette recherche." : "Cette liste est vide."}</p>`;
}
function field(l, f) {
  const id = `${l.id}-${f.key}`, help = f.help ? `<small>${esc(f.help)}</small>` : "", label = `${esc(f.label)}${f.optional ? " (facultatif)" : ""}`;
  if (f.type === "choice") return `<fieldset><legend>${label}</legend><div class="choices">${f.options.map(([, text], i) => `<label><input type="radio" name="${f.key}" value="${i}" ${i ? "" : "checked"}>${esc(text)}</label>`).join("")}</div></fieldset>`;
  if (f.type === "several") return `<fieldset><legend>${label}</legend>${Array.from({ length: f.count }, (_, i) => `<input name="${f.key}" maxlength="${f.max}" aria-label="${esc(f.label)} ${i + 1}" placeholder="${i + 1}${i < f.min ? "" : " (facultatif)"}" ${i < f.min ? "required" : ""} autocomplete="off">`).join("")}</fieldset>`;
  if (f.type === "image") return `<label for="${id}">${label}${help}<input id="${id}" type="file" name="${f.key}" accept="image/*" ${f.optional ? "" : "required"}><img alt="Aperçu" hidden></label>`;
  const attrs = `id="${id}" name="${f.key}" maxlength="${f.max}" ${f.optional ? "" : "required"} autocomplete="off"`;
  return `<label for="${id}">${label}${help}${f.long ? `<textarea ${attrs}></textarea>` : `<input ${attrs} ${f.digits ? 'inputmode="numeric" pattern="[0-9]{4}"' : ""}>`}</label>`;
}
const form = (l) => `<form class="add" data-list="${l.id}">${l.fields.map((f) => field(l, f)).join("")}<p class="err" role="alert" hidden></p><div class="row"><button class="main">Ajouter au jeu</button><button type="button" class="link" data-do="close">Fermer</button></div></form>`;
const block = (l) => `<section class="block" id="b-${l.id}"><header><h2>${esc(l.title)} (<span class="n">${num(l.items.length)}</span>)</h2>${l.fields && openForm !== l.id ? `<button class="second" data-do="open" data-id="${l.id}">Ajouter</button>` : ""}</header>
  ${l.note ? `<p>${esc(l.note)}</p>` : ""}${openForm === l.id ? form(l) : ""}<div class="found">${entries(l)}</div></section>`;
function game(id) {
  const lists = listsOf(id);
  return `<div class="bar"><a class="link" href="#">Tous les jeux</a></div><h1>${esc(games[id].name)}</h1>${data.garde === "oui" ? "" : saving()}
    ${lists.length ? `<input id="seek" type="search" placeholder="Chercher dans ce jeu" aria-label="Chercher dans ce jeu" value="${esc(filter)}">${lists.map(block).join("")}` : `<p>${esc(data.sans[id] ?? "Ce jeu n'a pas encore de contenu à montrer ici.")}</p>`}`;
}
function draw() { const id = here(); app.innerHTML = id ? game(id) : home(); }
// Après un ajout, on ne touche qu'à la liste : le formulaire reste ouvert, prêt pour la suite.
function refresh() {
  if (!here()) return draw();
  for (const l of listsOf(here())) {
    const el = document.getElementById(`b-${l.id}`);
    el.querySelector(".found").innerHTML = entries(l);
    el.querySelector(".n").textContent = num(l.items.length);
  }
}

/* ---------- Images ---------- */
// Réduit l'image dans le navigateur. Au passage, le lieu et la date cachés dans la photo disparaissent.
async function shrink(file, square, small) {
  const bmp = await createImageBitmap(file), canvas = document.createElement("canvas"), side = Math.min(bmp.width, bmp.height);
  const [w, h] = square ? [side, side] : [bmp.width, bmp.height], k = Math.min(1, (square ? small : 900) / Math.max(w, h));
  canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
  const c = canvas.getContext("2d");
  c.fillStyle = "#fff";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(bmp, (bmp.width - w) / 2, (bmp.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
  return canvas;
}
// Les gros plans de tissu passent tous dans les mêmes rouges, pour que la couleur ne donne pas la réponse.
function redden(canvas) {
  const out = document.createElement("canvas");
  out.width = canvas.width; out.height = canvas.height;
  const c = out.getContext("2d");
  c.drawImage(canvas, 0, 0);
  const img = c.getImageData(0, 0, out.width, out.height), d = img.data, light = new Float32Array(d.length / 4);
  for (let i = 0; i < light.length; i++) light[i] = 0.3 * d[4 * i] + 0.59 * d[4 * i + 1] + 0.11 * d[4 * i + 2];
  const sorted = Float32Array.from(light).sort(), low = sorted[Math.floor(light.length * 0.02)], high = sorted[Math.floor(light.length * 0.98)];
  const dark = [124, 14, 28], pale = [252, 243, 236];
  for (let i = 0; i < light.length; i++) {
    const t = Math.min(1, Math.max(0, (light[i] - low) / (high - low || 1)));
    for (let k = 0; k < 3; k++) d[4 * i + k] = dark[k] + t * (pale[k] - dark[k]);
  }
  c.putImageData(img, 0, 0);
  return out;
}
const jpeg = (canvas) => canvas.toDataURL("image/jpeg", 0.82);
async function photo(el, f) {
  const file = el.elements.namedItem(f.key).files[0] ?? (f.from && el.elements.namedItem(f.from).files[0]);
  if (!file) return null;
  const square = !!(f.square || f.reds || (f.from && !el.elements.namedItem(f.key).files[0]));
  const canvas = await shrink(file, square, f.square ? 900 : 560);
  return jpeg(f.reds ? redden(canvas) : canvas);
}

/* ---------- Actions ---------- */
async function submit(el) {
  if (busy) return;
  const l = data.listes.find((x) => x.id === el.dataset.list), valeurs = {}, photos = {}, err = el.querySelector(".err"), button = el.querySelector(".main");
  busy = true;
  err.hidden = true; button.disabled = true; button.textContent = l.game === "blindtest" ? "On cherche l'extrait…" : "Ajout en cours…";
  let got;
  try {
    for (const f of l.fields) {
      const input = el.elements.namedItem(f.key);
      if (f.type === "choice") valeurs[f.key] = f.options[Number(input.value)][0];
      else if (f.type === "several") valeurs[f.key] = [...input].map((x) => x.value);
      else if (f.type === "image") { const src = await photo(el, f); if (src) photos[f.key] = src.split(",")[1]; }
      else valeurs[f.key] = input.value;
    }
    got = await api("ajouter", { liste: l.id, valeurs, photos });
  } catch { got = { erreur: "Cette image ne s'ouvre pas ici. Essayez une photo JPEG ou PNG." }; }
  busy = false;
  button.disabled = false; button.textContent = "Ajouter au jeu";
  if (got.code === 401) return gate("Reconnectez-vous pour continuer.");
  if (got.erreur) { err.textContent = got.erreur; err.hidden = false; return; }
  const same = got.garde === data.garde;
  data = got;
  // Les choix restent cochés, pour enchaîner plusieurs ajouts du même genre.
  for (const x of el.querySelectorAll("input:not([type=radio]),textarea")) x.value = "";
  for (const x of el.querySelectorAll("img")) x.hidden = true;
  same ? refresh() : draw();
  document.querySelector(".add input:not([type=radio]),.add textarea")?.focus();
  toast(data.garde === "oui" ? "Ajouté et gardé." : "Ajouté au jeu.");
}
async function act(action, body, done) {
  if (busy) return;
  busy = true;
  const got = await api(action, body);
  busy = false;
  if (got.code === 401) return gate("Reconnectez-vous pour continuer.");
  if (got.erreur) return toast(got.erreur);
  const same = got.garde === data.garde;
  data = got;
  same ? refresh() : draw();
  if (done) toast(done);
}
app.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (e.target.id !== "gate") return submit(e.target);
  const got = await api("entrer", { mot: document.getElementById("mot").value });
  got.erreur ? gate(got.erreur) : open();
});
app.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const { do: what, id } = b.dataset;
  if (what === "reload") open();
  if (what === "open" || what === "close") {
    openForm = what === "open" ? id : null;
    draw();
    document.querySelector(".add input,.add textarea")?.focus();
  }
  if (what === "save") act("garder", {});
  if (what === "remove") {
    // Un deuxième appui confirme.
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmer"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Retirer"; } }, 4000); return; }
    act("retirer", { id }, "Retiré du jeu.");
  }
  if (what === "logout") { await api("sortir", {}); gate(); }
});
app.addEventListener("input", (e) => { if (e.target.id === "seek") { filter = e.target.value; refresh(); } });
app.addEventListener("change", async (e) => {
  if (e.target.type !== "file") return;
  const el = e.target.form, l = data.listes.find((x) => x.id === el.dataset.list), f = l.fields.find((x) => x.key === e.target.name), img = e.target.nextElementSibling;
  img.hidden = true;
  if (!e.target.files[0]) return;
  try { img.src = await photo(el, f); img.hidden = false; } catch { toast("Cette image ne s'ouvre pas ici. Essayez une photo JPEG ou PNG."); }
});
addEventListener("hashchange", () => { if (!data) return; openForm = null; filter = ""; draw(); scrollTo(0, 0); });
open();
