import { avatar, discoBall, spots } from "./art.js";
import { stage, pad, gamePicker, tick } from "./game.js";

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
let screen = "home";       // home | name | host | player | end
let seat = store.get(tab, "seat"); // { role, code, token } : la place à retrouver après une coupure
let state = null, game = null, qr = "", myId = null, code = "", endText = "", fromLink = false;
let draft = store.get(device, "me") ?? { name: "", avatar: Math.floor(Math.random() * AVATARS) };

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
function finish(text) { dropSeat(); endText = text; screen = "end"; render(); }

const on = {
  hosting(m) { takeSeat({ role: "host", code: m.code, token: m.token }); qr = m.qr; screen = "host"; state = game = null; },
  joined(m) { takeSeat({ role: "player", code: m.code, token: m.token }); myId = m.id; screen = "player"; state = game = null; history.replaceState(null, "", "/"); },
  state(m) { const first = !state; state = m; first ? render() : patch(); },
  game(m) {
    const same = game && m.phase === game.phase && m.n === game.n;
    game = m.phase ? { ...m, end: performance.now() + (m.ms ?? 0) } : null;
    if (!state) return; // la page s'affichera avec l'état du salon, qui suit
    if (same && screen === "host") $("#answers").textContent = `${m.count} / ${m.of}`;
    else render();
  },
  found(m) {
    const scanned = fromLink;
    fromLink = false; code = m.code;
    if (screen !== "name") { screen = "name"; render(); }
    // Après un scan, un joueur déjà connu sur ce téléphone entre sans rien saisir.
    if (scanned && draft.name) send({ t: "join", code, ...draft });
  },
  error(m) {
    if (fromLink) { fromLink = false; act.home(); }
    if (screen === "home") code = "";
    toast(m.text);
    document.querySelectorAll("form button").forEach((b) => { b.disabled = false; });
  },
  gone() { dropSeat(); state = null; screen = "home"; render(); toast("Ce salon n'existe plus."); },
  closed() { finish("L'hôte a fermé le salon."); },
  kicked() { finish("L'hôte vous a retiré du salon."); },
  replaced() { seat = null; store.set(tab, "seat", null); endText = "Ce salon est ouvert dans un autre onglet."; screen = "end"; render(); },
};

/* ---------- Écrans ---------- */
function render() {
  const playing = game && state && (screen === "host" || screen === "player");
  app.className = playing ? (screen === "host" ? "stage" : "pad") : screen;
  app.innerHTML = playing ? (screen === "host" ? stage(game, state) : pad(game, myId)) : views[screen]();
  if (playing) tick(game);
  if (state && (screen === "host" || screen === "player")) patch();
  $("[data-focus]")?.focus({ preventScroll: true });
}
const views = {
  home() {
    const last = store.get(device, "last");
    return `${spots()}<div class="pic">${discoBall()}</div>
    <div class="card">
      <h1>Nouvel An Games</h1>
      <form id="codeForm">
        <label for="code">Code du salon</label>
        <input id="code" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]{5}" title="5 chiffres" placeholder="12345" required>
        <button class="main">Rejoindre</button>
      </form>
      <button class="second" data-do="create">Créer un salon</button>
      ${last ? `<button class="link" data-do="back">Revenir dans le salon ${esc(last.code)}</button>` : ""}
    </div>`;
  },
  name: () => `${spots()}
    <form id="nameForm" class="card">
      <p class="where">Salon <b>${esc(code)}</b></p>
      <div class="big">${avatar(draft.avatar)}</div>
      <label for="name">Votre prénom ou pseudo</label>
      <input id="name" maxlength="16" autocomplete="nickname" required value="${esc(draft.name)}" data-focus>
      <fieldset><legend>Votre tête de fête</legend><div class="faces">${Array.from({ length: AVATARS }, (_, i) =>
        `<label><input type="radio" name="avatar" value="${i}" ${i === draft.avatar ? "checked" : ""}><span>${avatar(i)}</span><i>Avatar ${i + 1}</i></label>`).join("")}</div></fieldset>
      <button class="main">Entrer dans le salon</button>
      <button type="button" class="link" data-do="home">Changer de code</button>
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
      ${gamePicker()}
      <p class="empty" id="empty">Scannez le QR code ou tapez le code pour apparaître ici.</p>
      <ul id="people"></ul>
    </section>`,
  player: () => `
    <section class="wait">
      <div class="big" id="myFace"></div>
      <h1 id="hello"></h1>
      <p id="status" role="status"></p>
      <button class="main" data-do="share">Inviter quelqu'un</button>
      <p class="where">Code du salon <b id="bigCode"></b></p>
    </section>
    <section class="others"><h2 id="count"></h2><ul id="people"></ul><button class="link" data-do="leave">Quitter le salon</button></section>`,
  end: () => `${spots()}<div class="card"><h1>${esc(endText)}</h1><button class="main" data-do="reload">Retour à l'accueil</button></div>`,
};

// Met à jour la liste sans reconstruire la page, pour que seuls les nouveaux arrivants s'animent.
function patch() {
  const { players, locked, hostOn, url } = state, host = screen === "host";
  if (!host && screen !== "player") return;
  if (game) { if (!host) $("#hostOff").hidden = hostOn; return; }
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
      li.innerHTML = `${avatar(p.avatar)}<span>${esc(p.name)}</span><small></small>${host ? `<button class="kick" data-do="kick" data-id="${p.id}" aria-label="Retirer ${esc(p.name)}">×</button>` : ""}`;
      list.append(li);
    }
    li.classList.toggle("off", !p.on);
    li.querySelector("small").textContent = p.on ? (p.id === myId && !host ? "c'est vous" : "") : "déconnecté";
  }
  if (host) {
    const u = new URL(url);
    $("#site").textContent = u.host;
    $("#localWarn").hidden = !/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.host);
    $("#empty").hidden = players.length > 0;
    $("#picker").hidden = here === 0;
    $("#lock").textContent = locked ? "Rouvrir les entrées" : "Bloquer les entrées";
    $("#lock").setAttribute("aria-pressed", locked);
    app.classList.toggle("locked", locked);
  } else {
    const me = players.find((p) => p.id === myId);
    if (!me) return;
    if (!$("#myFace").innerHTML) $("#myFace").innerHTML = avatar(me.avatar);
    $("#hello").textContent = `${me.name}, c'est bon !`;
    $("#status").textContent = !hostOn ? "L'hôte est déconnecté, il peut revenir à tout moment." : "Vous êtes dans le salon. Gardez cette page ouverte.";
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
const act = {
  create() { send({ t: "create" }); },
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
  close: (b) => sure(b, () => send({ t: "close" })),
  leave: (b) => sure(b, () => { send({ t: "leave" }); dropSeat(); state = null; act.home(); }),
  start(b) { send({ t: "start", mode: b.dataset.mode }); },
  next() { send({ t: "next", n: game.n, phase: game.phase }); },
  answer(b) { send({ t: "answer", n: game.n, i: Number(b.dataset.i) }); },
  stop(b) { game.phase === "end" ? send({ t: "stop" }) : sure(b, () => send({ t: "stop" })); },
  reload() { location.href = "/"; },
};
// Demande un second appui avant une action définitive.
function sure(b, fn) {
  if (b.dataset.sure) return fn();
  const before = b.textContent;
  b.dataset.sure = "1"; b.textContent = "Appuyez encore pour confirmer";
  setTimeout(() => { delete b.dataset.sure; b.textContent = before; }, 3000);
}
app.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (b) act[b.dataset.do](b); });
app.addEventListener("submit", (e) => {
  e.preventDefault();
  e.submitter && (e.submitter.disabled = true);
  if (e.target.id === "codeForm") send({ t: "check", code: $("#code").value });
  else { draft.name = $("#name").value; store.set(device, "me", draft); send({ t: "join", code, ...draft }); }
});
app.addEventListener("change", (e) => {
  if (e.target.name !== "avatar") return;
  draft.avatar = Number(e.target.value); $(".big").innerHTML = avatar(draft.avatar);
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
