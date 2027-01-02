import { avatar, discoBall, spots, hidePhoto } from "./art.js";
import { openReport, closeReport } from "./signaler.js";
import { stage, pad, mountZoom } from "./game.js";
import { setTeamNames, squads, tick, waitingText, scores, evening } from "./commun.js";
import { GAMES, ROOM_RULES, gameCards, setShelf, setup } from "./catalogue.js";
import { listen, toggleSound, setVolume } from "./son.js";
import { blindtest } from "./blindtest.js";
import { ouvrirBoutique, voirBoutique, boutiqueOuverte, monJeton, mesEssais, noterEssai, verrou } from "./boutique.js";
import * as soiree from "./soiree.js";
import * as bluff from "./bluff.js";
import { dessin, rapide, sondage, tout, receiveInk, receiveSaid, loadInk, mountInk, tools } from "./defis.js";

const SCREENS = { ...soiree, ...bluff, blindtest, dessin, rapide, sondage, tout };
const asksQuestions = (id) => ["proche", "quiz", "tissus", "acteurs"].includes(id); // ces jeux ont leur propre écran de télé

const AVATARS = 12;
const app = document.getElementById("app"), net = document.getElementById("net"), toastBox = document.getElementById("toast");
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = {
  get(area, k) { try { return JSON.parse(area().getItem(k)); } catch { return null; } },
  set(area, k, v) { try { v == null ? area().removeItem(k) : area().setItem(k, JSON.stringify(v)); } catch {} },
};
const tab = () => sessionStorage, device = () => localStorage;

let ws, retry = 0, queue = [];
let screen = "home";       // home | code | name | host | player | end
let seat = store.get(tab, "seat"); // { role, code, token } : la place à retrouver après une coupure
let state = null, game = null, qr = "", myId = null, code = "", endText = "", fromLink = false;
let chosen = "hotseat"; // le jeu choisi à l'accueil
let draft = store.get(device, "me") ?? { name: "", avatar: Math.floor(Math.random() * AVATARS) };
let photo = store.get(device, "photo"); // la photo réduite, gardée sur ce téléphone pour les prochaines parties
// Tiré au hasard : empêche seulement une personne exclue de revenir dans le même salon.
let deviceId = store.get(device, "id");
if (!deviceId) { deviceId = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join(""); store.set(device, "id", deviceId); }
const myFace = () => avatar(photo ?? draft.avatar);

/* ---------- Connexion ---------- */
function connect() {
  ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`);
  ws.onopen = () => {
    retry = 0; net.hidden = true;
    if (seat) ws.send(JSON.stringify({ t: "resume", ...seat }));
    queue.splice(0).forEach((m) => ws.send(m));
  };
  ws.onmessage = (e) => { const m = JSON.parse(e.data); on[m.t]?.(m); };
  ws.onclose = () => {
    if (screen === "end") return;
    if (retry > 0) net.hidden = false;
    setTimeout(connect, Math.min(5000, 400 * 2 ** retry++));
  };
}
const send = (m) => { const s = JSON.stringify(m); ws.readyState === 1 ? ws.send(s) : queue.push(s); };
// Un téléphone qui se réveille se reconnecte tout de suite.
document.addEventListener("visibilitychange", () => { if (!document.hidden && ws.readyState > 1 && screen !== "end") { retry = 0; } });

function takeSeat(s) { seat = s; store.set(tab, "seat", s); store.set(device, "last", s); }
function dropSeat() { seat = null; store.set(tab, "seat", null); store.set(device, "last", null); }
function finish(text) { closeReport(); dropSeat(); endText = text; screen = "end"; render(); }

const on = {
  hosting(m) { takeSeat({ role: "host", code: m.code, token: m.token }); qr = m.qr; screen = "host"; state = game = null; },
  joined(m) { takeSeat({ role: "player", code: m.code, token: m.token }); myId = m.id; qr = m.qr; screen = "player"; state = game = null; history.replaceState(null, "", "/"); },
  state(m) { const first = !state; state = m; setTeamNames(m.teamNames); first ? render() : patch(); sendPhoto(); sendRights(); },
  tried(m) { noterEssai(m.game); },
  game(m) {
    game = m.phase ? { ...m, end: performance.now() + (m.ms ?? 0), shownAt: performance.now() } : null;
    if (game) loadInk(game);
    if (state) render(); // sinon la page s'affichera avec l'état du salon, qui suit
  },
  ink(m) { receiveInk(m, game); },
  said(m) { receiveSaid(m, game); },
  // Le partenaire a rempli un trou de l'alibi, ou un autre inspecteur a changé une question.
  hole(m) {
    const el = game?.n === m.n && document.getElementById(`hole${m.i}`);
    if (el && el !== document.activeElement) el.value = m.text;
  },
  near(m) { toast(`« ${m.text} » ? Non, c'est mal écrit : ça ne compte pas.`); },
  // Quelqu'un a répondu : seuls les compteurs changent, pour ne pas gêner ceux qui écrivent.
  progress(m) {
    if (!game) return;
    game.progress = m;
    if ($("#answers")) $("#answers").textContent = `${m.count} / ${m.of}`;
    if ($("#waiting")) $("#waiting").textContent = waitingText(m);
  },
  found(m) {
    const known = fromLink || screen === "code";
    fromLink = false; code = m.code;
    if (screen !== "name") { screen = "name"; render(); }
    // Un joueur dont on connaît déjà le prénom entre sans rien saisir de plus.
    if (known && draft.name) send({ t: "join", code, device: deviceId, ...draft });
  },
  error(m) {
    if (fromLink) { fromLink = false; act.home(); }
    if (screen === "home" || screen === "code") code = "";
    toast(m.text);
    document.querySelectorAll("form button, .go").forEach((b) => { b.disabled = false; });
  },
  gone() { dropSeat(); state = null; screen = "home"; render(); toast("Ce salon n'existe plus."); },
  closed() { finish("L'hôte a fermé le salon."); },
  kicked() { finish("L'hôte vous a retiré du salon."); },
  replaced() { seat = null; store.set(tab, "seat", null); endText = "Ce salon est ouvert dans un autre onglet."; screen = "end"; render(); },
};

/* ---------- Boutique ---------- */
let presented = ""; // les achats déjà présentés à ce salon
function sendRights() {
  const droits = monJeton(), key = `${seat?.code} ${droits}`;
  if (!droits || !state || key === presented || !(leads() || state.screen)) return;
  presented = key;
  send({ t: "unlock", droits });
}
ouvrirBoutique(() => { if (screen === "home") { if ($("#name")) draft.name = $("#name").value; render(); } else if (state && !game) patch(); sendRights(); });

/* ---------- Photo ---------- */
const SIDE = 256; // la photo est recadrée en carré et réduite avant de quitter le téléphone
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement("canvas");
    c.width = c.height = SIDE;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE);
    g.imageSmoothingQuality = "high";
    // Sur une photo en hauteur, le visage est souvent un peu au-dessus du milieu.
    g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) * 0.4, side, side, 0, 0, SIDE, SIDE);
    return c.toDataURL("image/jpeg", 0.82);
  } finally { URL.revokeObjectURL(url); }
}
// Hors de la page affichée : elle peut être reconstruite pendant que l'appareil photo est ouvert.
const picker = document.createElement("input");
picker.type = "file"; picker.accept = "image/*"; picker.hidden = true;
document.body.append(picker);
picker.addEventListener("change", async () => {
  const [file] = picker.files;
  if (!file) return;
  try { setPhoto(await shrink(file)); } catch { toast("Cette image ne s'ouvre pas. Essayez-en une autre."); }
  picker.value = "";
});
const photoButtons = () => `<button type="button" class="second" data-do="photo">📷 ${photo ? "Changer ma photo" : "Mettre ma photo"}</button>${photo ? `<button type="button" class="link" data-do="unphoto">Retirer</button>` : ""}`;
let synced = store.get(tab, "synced"), sending = false, failures = 0; // synced : l'adresse, sur le serveur, de la photo choisie ici
function markSynced(url) { synced = url; store.set(tab, "synced", url); }
function setPhoto(p) {
  photo = p; failures = 0; markSynced(null);
  store.set(device, "photo", p);
  if (screen === "home" || screen === "name") {
    $(".face, .big").innerHTML = myFace();
    $(".shot").innerHTML = photoButtons();
    document.querySelectorAll("[name=avatar]").forEach((r) => { r.checked = !p && Number(r.value) === draft.avatar; });
  } else if (state && !game) patch();
  sendPhoto();
}
// Met la tête connue du serveur en accord avec celle choisie ici.
async function sendPhoto() {
  const me = screen === "player" && seat && state?.players.find((p) => p.id === myId);
  if (!me || sending || failures > 2) return;
  if (!photo) { if (typeof me.avatar === "string") send({ t: "face", avatar: draft.avatar }); return; }
  if (me.avatar === synced) return;
  const now = photo;
  sending = true;
  try {
    const body = await (await fetch(now)).blob();
    const r = await fetch("/tete", { method: "POST", headers: { "X-Place": `${seat.code} ${seat.token}` }, body });
    if (!r.ok) throw new Error(r.status);
    const url = await r.text();
    if (photo === now) markSynced(url);
  } catch { if (++failures > 2) toast("Votre photo n'est pas passée. Réessayez avec le bouton."); }
  sending = false;
  if (photo !== now || failures) setTimeout(sendPhoto, 1000 * failures);
}

/* ---------- Écrans ---------- */
const leads = () => screen === "host" || (state && state.chief === myId);
let shown = ""; // l'étape de jeu affichée
function render() {
  const playing = game && state && (screen === "host" || screen === "player");
  const step = playing ? `${game.game} ${game.phase}` : "", same = step && step === shown;
  shown = step;
  // Si l'étape n'a pas changé, on garde ce qui est en train d'être écrit et le mot secret resté ouvert.
  const typed = same ? [...app.querySelectorAll("input[id]")].map((i) => [i.id, i.value]) : [], active = same && document.activeElement?.id, open = same && $(".secret")?.open;
  const top = same ? scrollY : 0;
  app.className = playing ? (screen !== "host" ? "pad" : asksQuestions(game.game) ? "stage" : "pad wide") + (playing && game.game === "dessin" && game.phase === "draw" ? " drawing" : "") : screen === "code" ? "code-screen" : screen;
  app.innerHTML = playing ? playView() : views[screen]();
  for (const [id, value] of typed) { const el = document.getElementById(id); if (el) el.value = value; }
  if (active) document.getElementById(active)?.focus({ preventScroll: true });
  if (open && $(".secret")) $(".secret").open = true;
  if (playing) { tick(game); mountZoom(game); mountInk(game, screen === "host" ? null : myId, play); scrollTo(0, top); }
  listen(playing ? game : null, leads());
  if (state && (screen === "host" || screen === "player")) patch();
  $("[data-focus]")?.focus({ preventScroll: true });
}
function playView() {
  const lead = leads(), over = game.phase === "end", host = screen === "host";
  // Dans le mode « Tous les jeux », l'hôte passe d'un jeu à l'autre.
  const { tour } = game, linked = tour && game.game !== "tout";
  const onward = !linked ? "" : over ? `<button class="main" data-do="advance">${tour.at < tour.total ? "Jeu suivant" : "Voir le classement final"}</button>`
    : `<button class="${host && asksQuestions(game.game) ? "ghost" : "link"}" data-do="advance">Passer ce jeu</button>`;
  if (host && asksQuestions(game.game)) return stage(game, state, onward);
  const foot = `<p id="hostOff" role="status" hidden>${state.screen ? "L'écran commun est déconnecté, il peut revenir à tout moment." : "L'hôte est déconnecté. Quelqu'un d'autre prendra la main au bout d'une minute."}</p><div class="foot">
    ${linked ? `<p class="note">Jeu ${tour.at} sur ${tour.total}</p>` : ""}${lead ? onward || (!over ? "" : verrou(game.game, state.shop) === "ferme" ? `<p class="note">C'était votre partie d'essai.</p><button class="main" data-do="shop">Débloquer ce jeu</button>` : `<button class="main" data-do="start">Rejouer</button>`) : ""}${lead ? `<button class="${over ? "second" : "link"}" data-do="stop">${linked ? "Tout arrêter" : over ? "Changer de jeu" : "Arrêter la partie"}</button>` : ""}
    ${host ? "" : `<button class="link" data-do="report">Signaler un joueur</button><button class="link" data-do="leave">Quitter le salon</button>`}</div>`;
  if (asksQuestions(game.game)) return pad(game, myId, { lead, alone: !state.screen, foot });
  // Pointopote et Le mot intrus finissent sur leur propre bilan : les points viennent dessous.
  const extra = over && game.count && soiree[game.game] ? scores(game, host ? null : myId) : "";
  return SCREENS[game.game](game, { me: host ? null : myId, lead, foot: extra + foot });
}
const views = {
  home() {
    const last = store.get(device, "last");
    return `${spots()}<div class="pic">${discoBall()}</div>
    <div class="card">
      <h1>Nouvel An Games</h1>
      <form id="homeForm">
        <label for="name">Votre prénom</label>
        <div class="who"><button type="button" class="face" data-do="face" aria-label="Changer de tête">${myFace()}</button>
          <input id="name" maxlength="16" autocomplete="nickname" placeholder="Prénom ou pseudo" required value="${esc(draft.name)}"></div>
        <div class="row shot">${photoButtons()}</div>
        ${gameCards(chosen)}
        <button class="main">Créer une partie</button>
        <button type="button" class="second" data-do="code">Rejoindre une partie</button>
      </form>
      ${last ? `<button class="link" data-do="back">Revenir dans le salon ${esc(last.code)}</button>` : ""}
      ${boutiqueOuverte() ? `<button class="link" data-do="shop">Extensions</button>` : ""}
      <button class="link" data-do="tv">Afficher la partie sur une télé ou un ordinateur</button>
      <p class="legal-note">En jouant, vous acceptez les <a href="/conditions" target="_blank" rel="noopener">conditions</a> et la <a href="/confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</p>
    </div>`;
  },
  code: () => `${spots()}
    <div class="card"><h1>Rejoindre une partie</h1>
      <form id="codeForm">
        <label for="code">Code du salon</label>
        <input id="code" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]{5}" title="5 chiffres" placeholder="12345" required data-focus>
        <button class="main">Rejoindre</button>
      </form>
      <button class="link" data-do="home">Retour</button></div>`,
  name: () => `${spots()}
    <form id="nameForm" class="card">
      <p class="where">Salon <b>${esc(code)}</b></p>
      <div class="big">${myFace()}</div>
      <div class="row shot">${photoButtons()}</div>
      <p class="hint">Facultatif. Les joueurs du salon la verront.</p>
      <label for="name">Votre prénom ou pseudo</label>
      <input id="name" maxlength="16" autocomplete="nickname" required value="${esc(draft.name)}" data-focus>
      <fieldset><legend>Ou une tête de fête</legend><div class="faces">${Array.from({ length: AVATARS }, (_, i) =>
        `<label><input type="radio" name="avatar" value="${i}" ${!photo && i === draft.avatar ? "checked" : ""}><span>${avatar(i)}</span><i>Avatar ${i + 1}</i></label>`).join("")}</div></fieldset>
      <button class="main">Entrer dans le salon</button>
      <button type="button" class="link" data-do="home">Changer de code</button>
      <p class="legal-note">En jouant, vous acceptez les <a href="/conditions" target="_blank" rel="noopener">conditions</a> et la <a href="/confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</p>
    </form>`,
  host: () => `
    <section class="invite">
      <p class="how">Rejoignez sur <b id="site"></b></p>
      <p class="code" id="bigCode"></p>
      <div class="qr" role="img" aria-label="QR code pour rejoindre le salon">${qr}</div>
      <div class="row"><button class="main" data-do="share">Partager le lien</button><button class="second" data-do="copy">Copier le lien</button></div>
      <p class="warn" id="localWarn" hidden>Ce lien marche seulement pour les téléphones connectés au même Wi-Fi.</p>
    </section>
    <section class="crowd">
      <header><h1 id="count" aria-live="polite"></h1>
        <div class="row"><button class="ghost" data-do="lock" id="lock"></button><button class="ghost" data-do="close">Fermer le salon</button></div></header>
      <div class="setup" id="squads"></div>
      <div class="setup" id="setup"></div>
      <p class="empty" id="empty">Scannez le QR code ou tapez le code pour apparaître ici.</p>
      <ul id="people"></ul>
      <div class="evening" id="evening"></div>
      <button class="link" data-do="report">Signaler un joueur</button>
    </section>`,
  player: () => `
    <section class="wait">
      <div class="big" id="myFace"></div>
      <div class="row shot" id="shot"></div>
      <h1 id="hello"></h1>
      <p id="status" role="status"></p>
      <p class="where">Code du salon <b id="bigCode"></b></p>
      <div class="qr" role="img" aria-label="QR code pour rejoindre le salon">${qr}</div>
      <button class="main" data-do="share">Inviter quelqu'un</button>
      <p class="warn" id="localWarn" hidden>Ce lien marche seulement pour les téléphones connectés au même Wi-Fi.</p>
    </section>
    <section class="others"><div class="setup" id="squads"></div><div class="setup" id="setup"></div><h2 id="count"></h2><ul id="people"></ul><div class="evening" id="evening"></div><div class="foot" id="chiefTools" hidden><button class="link" data-do="lock" id="lock"></button><button class="link" data-do="close">Fermer le salon</button></div><button class="link" data-do="report">Signaler un joueur</button><button class="link" data-do="leave">Quitter le salon</button></section>`,
  end: () => `${spots()}<div class="card"><h1>${esc(endText)}</h1><button class="main" data-do="reload">Retour à l'accueil</button></div>`,
};

let held = null; // le joueur que l'hôte est en train de placer dans une équipe
function patchSquads() {
  const box = $("#squads"), html = squads(state, screen === "host" ? null : myId, leads(), held);
  box.hidden = !html;
  if (box.dataset.html === html) return;
  const f = document.activeElement?.closest("#squads") && document.activeElement.dataset;
  box.innerHTML = html; box.dataset.html = html;
  if (f) [...box.querySelectorAll("button")].find((b) => ["do", "id", "team", "i"].every((k) => b.dataset[k] === f[k]))?.focus({ preventScroll: true });
}
let wasLead = false;
// Met à jour la liste sans reconstruire la page, pour que seuls les nouveaux arrivants s'animent.
function patch() {
  const { players, locked, hostOn, url } = state, host = screen === "host", lead = leads();
  if (!host && screen !== "player") return;
  if (game) {
    // Le joueur qui prend la main en cours de partie reçoit les boutons de l'hôte.
    if (lead !== wasLead) { wasLead = lead; return render(); }
    if ($("#hostOff")) $("#hostOff").hidden = hostOn;
    return;
  }
  wasLead = lead;
  const here = players.filter((p) => p.on).length;
  $("#bigCode").textContent = state.code;
  $("#count").textContent = players.length === 0 ? "On attend les joueurs" : `${here} ${here > 1 ? "joueurs" : "joueur"} dans le salon`;
  const list = $("#people"), ids = new Set(players.map((p) => p.id));
  [...list.children].forEach((li) => { if (!ids.has(li.dataset.id)) li.remove(); });
  for (const p of players) {
    let li = list.querySelector(`[data-id="${p.id}"]`);
    if (!li) {
      li = document.createElement("li");
      li.dataset.id = p.id;
      li.innerHTML = `<div></div><span>${esc(p.name)}</span><small></small><button class="kick" data-do="kick" data-id="${p.id}" aria-label="Retirer ${esc(p.name)}">×</button>`;
      list.append(li);
    }
    if (li.dataset.face !== String(p.avatar)) { li.dataset.face = p.avatar; li.firstChild.outerHTML = avatar(p.avatar); }
    li.classList.toggle("off", !p.on);
    li.querySelector(".kick").hidden = !lead || p.id === myId;
    li.querySelector("small").textContent = !p.on ? "déconnecté" : p.local ? "sans téléphone" : p.id === state.chief ? (p.id === myId ? "vous, l'hôte" : "l'hôte") : p.id === myId ? "c'est vous" : "";
  }
  patchSquads();
  const box = $("#setup"), html = setup(state, lead);
  if (box.dataset.html !== html) {
    const typed = $("#addName")?.value, focus = document.activeElement?.closest("#setup") && document.activeElement;
    const again = focus && (focus.id ? `#${focus.id}` : focus.name ? `[name="${focus.name}"]:checked` : focus.dataset.key ? `[data-key="${focus.dataset.key}"][data-i="${focus.dataset.i}"]` : "");
    box.innerHTML = html; box.dataset.html = html;
    if (typed && $("#addName")) $("#addName").value = typed;
    if (again) $("#setup").querySelector(again)?.focus({ preventScroll: true });
  }
  const ranks = evening(state, myId, lead);
  if ($("#evening").dataset.html !== ranks) { $("#evening").innerHTML = ranks; $("#evening").dataset.html = ranks; }
  $("#evening").hidden = !ranks;
  const u = new URL(url);
  $("#localWarn").hidden = !/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.host);
  $("#lock").textContent = locked ? "Rouvrir les entrées" : "Bloquer les entrées";
  $("#lock").setAttribute("aria-pressed", locked);
  app.classList.toggle("locked", locked);
  if (host) {
    $("#site").textContent = u.host;
    $("#empty").hidden = players.length > 0;
  } else {
    const me = players.find((p) => p.id === myId), chief = players.find((p) => p.id === state.chief);
    if (!me) return;
    $("#chiefTools").hidden = !lead;
    // Sa propre photo se voit tout de suite, sans attendre l'envoi.
    for (const [el, html] of [[$("#myFace"), avatar(photo ?? me.avatar)], [$("#shot"), photoButtons()]])
      if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
    $("#hello").textContent = lead ? "Votre partie est prête" : `${me.name}, c'est bon !`;
    $("#status").textContent = !hostOn ? "L'hôte est déconnecté, il peut revenir à tout moment." : lead ? "Faites scanner le QR code, puis lancez le jeu." : `${chief ? chief.name : "L'hôte"} va lancer la partie. Gardez cette page ouverte.`;
  }
}

/* ---------- Actions ---------- */
let toastTimer;
function toast(text) {
  toastBox.textContent = text; toastBox.className = "on";
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastBox.className = ""; }, 3500);
}
async function copy() {
  try { await navigator.clipboard.writeText(state.url); toast("Lien copié."); return; } catch {}
  // Sans HTTPS, le navigateur bloque l'API moderne : on passe par l'ancienne méthode.
  const t = document.createElement("textarea");
  t.value = state.url; t.style.position = "fixed"; t.style.opacity = "0";
  document.body.append(t); t.select();
  const ok = document.execCommand("copy");
  t.remove();
  toast(ok ? "Lien copié." : state.url);
}
const play = (m) => send({ t: "play", n: game.n, phase: game.phase, ...m });
function keepName() { draft.name = $("#name").value.trim(); store.set(device, "me", draft); }
let caught = 0;
const act = {
  tv() { send({ t: "create", screen: true, game: chosen, droits: monJeton(), essais: mesEssais() }); },
  shop() { voirBoutique(GAMES); },
  code() { keepName(); screen = "code"; render(); },
  photo() { picker.click(); },
  unphoto() { setPhoto(null); },
  face(b) { if (photo) return act.photo(); draft.avatar = (draft.avatar + 1) % AVATARS; store.set(device, "me", draft); b.innerHTML = avatar(draft.avatar); },
  back() { seat = store.get(device, "last"); if (seat) send({ t: "resume", ...seat }); },
  home() { screen = "home"; code = ""; history.replaceState(null, "", "/"); render(); },
  async share() {
    if (!navigator.share) return copy();
    try { await navigator.share({ title: "Nouvel An Games", text: `Rejoins la partie avec le code ${state.code}`, url: state.url }); }
    catch (e) { if (e.name !== "AbortError") copy(); }
  },
  copy,
  lock() { send({ t: "lock", on: !state.locked }); },
  kick(b) { send({ t: "kick", id: b.dataset.id }); },
  report() {
    const others = state.players.filter((p) => p.id !== myId || screen === "host");
    openReport(others, leads(), (r) => {
      const src = state?.players.find((p) => p.id === r.id)?.avatar;
      if (r.motif === "photo" && typeof src === "string") { hidePhoto(src); render(); }
      send({ t: "report", ...r });
      toast(r.ban ? "Joueur signalé et exclu du salon." : "Merci, c'est signalé.");
    });
  },
  close: (b) => sure(b, () => send({ t: "close" })),
  leave: (b) => sure(b, () => { send({ t: "leave" }); dropSeat(); state = null; act.home(); }),
  option(b) {
    const rule = ROOM_RULES.find(([k]) => k === b.dataset.key);
    if (rule) return send({ t: "rules", [rule[0]]: rule[2][b.dataset.i][0] });
    const [key, , values] = GAMES[state.pick].options.find(([k]) => k === b.dataset.key);
    send({ t: "pick", game: state.pick, key, value: values[b.dataset.i][0] });
  },
  deal() { send({ t: "rules", deal: true }); },
  reset: (b) => sure(b, () => send({ t: "rules", reset: true })),
  hold(b) { held = held === b.dataset.id ? null : b.dataset.id; patchSquads(); },
  place(b) { send({ t: "team", id: held ?? myId, team: Number(b.dataset.team) }); held = null; },
  rename(b) { send({ t: "rules", names: b.dataset.team ? Number(b.dataset.team) : true }); },
  win(b) { play({ win: b.dataset.id ?? null }); },
  word(b) { play({ i: Number(b.dataset.i) }); },
  ...tools,
  tap() {
    if (game?.game !== "rapide" || game.mine !== null) return;
    const ms = performance.now() - game.shownAt;
    game.mine = game.phase === "go" ? ms : -1;
    play({ ms });
    render();
  },
  buzz(b) {
    if (game?.game !== "blindtest" || game.phase !== "question" || game.out || game.sent) return;
    game.sent = true; b.disabled = true;
    play({ buzz: true });
  },
  // Un appui de trop sur le buzzer ne doit pas accepter ni refuser la réponse qui vient de s'afficher.
  judge(b) { if (performance.now() - game.shownAt > 600) play({ ok: !!b.dataset.ok, seen: opened === game.n }); },
  // Passer un jeu en cours demande un second appui ; après la fin, un seul suffit.
  advance(b) { const go = () => send({ t: "advance", game: game.game }); game.phase === "end" ? go() : sure(b, go); },
  start() { send({ t: "start" }); },
  play() { play({}); },
  shelf(b) {
    setShelf(Number(b.dataset.i));
    if (screen === "home") { keepName(); render(); } else patch();
    document.querySelector(`[data-do=shelf][data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true });
  },
  catch() {
    if (performance.now() - caught < 400) return; // le clic qui suit le doigt posé
    caught = performance.now();
    play({});
    bluff.dodge();
  },
  // Classer le groupe : la liste part quand la dernière personne est placée.
  rank(b) {
    game.order = [...(game.order ?? []), b.dataset.id];
    // S'il n'en reste qu'une, sa place est connue.
    const left = game.choices.filter((c) => !game.order.includes(c.id));
    if (left.length === 1) game.order.push(left[0].id);
    if (left.length <= 1) play({ order: game.order });
    render();
  },
  unrank() { game.order = []; render(); },
  sound: toggleSound,
  vote(b) {
    // La sélection se voit tout de suite, sans attendre le serveur.
    game.mine = b.dataset.id;
    play({ id: b.dataset.id });
    render();
  },
  next() { if (game.game !== "blindtest" || performance.now() - game.shownAt > 600) send({ t: "next", n: game.n, phase: game.phase }); },
  answer(b) { game.mine = Number(b.dataset.i); play({ i: game.mine }); render(); },
  stop(b) { game.phase === "end" && (!game.tour || game.game === "tout") ? send({ t: "stop" }) : sure(b, () => send({ t: "stop" })); },
  reload() { location.href = "/"; },
};
// Demande un second appui avant une action définitive.
function sure(b, fn) {
  if (b.dataset.sure) return fn();
  const before = b.textContent;
  b.dataset.sure = "1"; b.textContent = "Appuyez encore pour confirmer";
  setTimeout(() => { delete b.dataset.sure; b.textContent = before; }, 3000);
}
// Au jeu de rapidité, on compte dès que le doigt touche l'écran ; le clic qui suit est alors sans effet.
app.addEventListener("pointerdown", (e) => { if (e.target.closest("[data-do=tap]")) act.tap(); const buzz = e.target.closest("[data-do=buzz]"); if (buzz) act.buzz(buzz); if (e.target.closest("[data-do=catch]")) act.catch(); });
// Retient que la réponse du blind test a été dévoilée ici, même si on l'a cachée ensuite.
let opened = null;
app.addEventListener("toggle", (e) => { if (e.target.open && game?.game === "blindtest") opened = game.n; }, true);
app.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (b) act[b.dataset.do](b); });
const forms = {
  codeForm() { send({ t: "check", code: $("#code").value }); },
  nameForm() { keepName(); send({ t: "join", code, device: deviceId, ...draft }); },
  homeForm() { keepName(); send({ t: "create", game: chosen, device: deviceId, droits: monJeton(), essais: mesEssais(), ...draft }); },
  addForm() { send({ t: "add", name: $("#addName").value }); $("#addName").value = ""; },
  askForm() { play({ texts: [0, 1, 2].map((i) => $(`#q${i}`).value) }); game.done = true; render(); },
  tryForm() { play({ text: $("#try").value }); $("#try").value = ""; $("#try").focus({ preventScroll: true }); },
  sayForm() { play({ text: $("#sayForm input").value }); },
  secretForm() { play({ texts: [...document.querySelectorAll("#secretForm input")].map((i) => i.value) }); },
  countForm() { play({ i: Number($("#howMany").value) }); },
  guessForm() { play({ text: $("#guess").value }); },
};
const holeTimers = {};
app.addEventListener("input", (e) => {
  const { hole } = e.target.dataset;
  if (hole !== undefined) {
    const { n } = game;
    clearTimeout(holeTimers[hole]);
    holeTimers[hole] = setTimeout(() => { if (game?.n === n) play({ hole: Number(hole), text: e.target.value }); }, 350);
  }
  if (e.target.id === "volume") setVolume(e.target.value / 100); if (e.target.id === "howMany") $("#howManyText").textContent = e.target.value; });
app.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.submitter && !["addForm", "tryForm"].includes(e.target.id)) e.submitter.disabled = true;
  forms[e.target.id]();
});
app.addEventListener("change", (e) => {
  if (e.target.name === "game") {
    if (screen === "home") chosen = e.target.value;
    else send({ t: "pick", game: e.target.value });
  }
  if (e.target.name !== "avatar") return;
  draft.avatar = Number(e.target.value); setPhoto(null);
});

const linkCode = new URLSearchParams(location.search).get("code");
// Un lien d'invitation vers un autre salon passe avant la place gardée en mémoire.
if (linkCode && seat && seat.code !== linkCode) seat = null;
if (!seat) {
  // Lien ou QR code : on montre tout de suite le choix du pseudo, sans passer par la saisie du code.
  if (linkCode) { fromLink = true; code = linkCode; screen = "name"; queue.push(JSON.stringify({ t: "check", code })); }
  render();
}
connect();
setInterval(() => { if (game) tick(game); }, 250);
// Un petit message par minute : certains hébergeurs gratuits endorment un site sans trafic, ce qui effacerait les salons.
setInterval(() => { if (seat && ws.readyState === 1) ws.send('{"t":"ping"}'); }, 60_000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); // sans lui, le site marche pareil
