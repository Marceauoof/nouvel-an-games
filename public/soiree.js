// Écrans de C'est tout toi, Le mot intrus et La roue des gages. Les mêmes servent au téléphone et à l'écran commun (sans joueur : ctx.me vide).
import { avatar } from "./art.js";
import { esc, num, page, status, nextButton, tally, faces } from "./commun.js";

const waitHost = (ctx, text) => (ctx.lead ? "" : `<p class="note">${text}</p>`);

/* ---------- C'est tout toi ---------- */
// « de » devient « d' » devant une voyelle ou un h muet.
const de = (t) => (/^(?:[aeiouyàâéèêëîïôûœ]|h(?:abi|éri|ési|ypno|umili|eur))/i.test(t) ? `d'${t}` : `de ${t}`);
export function hotseat(g, ctx) {
  if (g.phase === "write") return page("C'est tout toi", `<h1>Écrivez vos questions</h1>`, ctx.me && !g.done
    ? `<form id="askForm"><p><b>Qui est le plus susceptible de…</b></p>${["finir la soirée en pyjama", "rater son avion", "adopter un lama"].map((x, i) =>
      `<input id="q${i}" maxlength="100" autocomplete="off" aria-label="Question ${i + 1}" placeholder="${x}">`).join("")}<button class="main">Envoyer</button></form>
      <p class="note">De zéro à trois questions. Personne ne saura qui les a écrites.</p>${status(g)}${nextButton(ctx, "Commencer sans attendre", "second")}`
    : `${ctx.me ? `<p class="note">C'est envoyé.</p>` : ""}${status(g)}${nextButton(ctx, "Commencer sans attendre", "second")}`, ctx.foot);
  if (g.phase === "end") return page("C'est tout toi", `<h1>${g.board.length ? `${esc(g.board[0].name)} reçoit le plus de votes !` : "Partie terminée"}</h1><p>Votes reçus pendant toute la partie</p>`, g.board.length ? tally(g.board) : "", ctx.foot);
  const step = `Question ${g.n} sur ${g.total}`, ask = `Qui est le plus susceptible ${esc(de(g.question))} ?`;
  if (g.phase === "vote") return page(step, `<h1 class="long">${ask}</h1>`,
    `${status(g)}${faces(g.choices, g.mine, false, !ctx.me)}${ctx.me ? `<p class="note">${g.mine ? "Vote enregistré. Vous pouvez encore changer." : "Les votes sont secrets."}</p>` : ""}${nextButton(ctx, "Voir le résultat", "second")}`, ctx.foot);
  const top = g.result.filter((r) => r.votes === g.result[0].votes), names = top.map((r) => esc(r.name));
  return page(step, `<p>${ask}</p>${top.length ? `<div class="winners">${top.slice(0, 4).map((r) => avatar(r.avatar)).join("")}</div>` : ""}<h1>${!top.length ? "Personne n'a voté" : top.length > 3 ? "Égalité !" : names.join(" et ")}</h1>`,
    `${g.count && g.gained !== null ? `<p class="note">${g.gained ? `Vous avez voté comme la majorité : <b>+${num(g.gained)} points</b>` : "Vous n'avez pas voté comme la majorité : pas de points."}</p>` : ""}${top.length ? tally(g.result) : ""}${nextButton(ctx, g.n < g.total ? "Question suivante" : "Voir le bilan")}${waitHost(ctx, "La question suivante arrive bientôt.")}`, ctx.foot);
}

/* ---------- Le mot intrus ---------- */
const ROLE = { civil: "Civil", undercover: "Intrus", white: "Fantôme" };
const secret = (me) => `<details class="secret"><summary>Voir mon mot</summary>${me.word ? `<strong>${esc(me.word)}</strong>` : `<strong>Aucun mot</strong>`}
  <p>${me.role === "white" ? "Vous êtes le fantôme, sans mot. Écoutez les indices et faites semblant de connaître le mot." : me.role === "undercover" ? "Vous êtes l'intrus. Les autres ont un mot proche du vôtre." : me.role === "civil" ? "Vous êtes civil. Trouvez qui n'a pas le même mot." : "Vous êtes civil ou intrus : à vous de le deviner."}</p></details>`;
export function undercover(g, ctx) {
  const seat = (id) => g.seats.find((s) => s.id === id), alive = g.seats.filter((s) => s.alive), playing = g.me?.alive;
  const step = g.round ? `Le mot intrus, tour ${g.round}` : "Le mot intrus";
  const side = !ctx.me ? "" : !g.me ? `<p class="note">Vous regardez cette partie. Vous jouerez à la prochaine.</p>` : !g.me.alive ? `<p class="note">Vous êtes hors jeu : regardez la suite sans rien dire.</p>` : "";
  if (g.phase === "role") return page(step, `<h1>${ctx.me && g.me ? "Votre mot secret" : "Chacun regarde son mot"}</h1><p>Cachez bien votre écran.</p>`,
    `${playing ? `${secret(g.me)}${g.done ? "" : `<button class="main" data-do="play">C'est retenu</button>`}` : side}${status(g)}${nextButton(ctx, "Commencer sans attendre", "second")}`, ctx.foot);
  if (g.phase === "clue") {
    const who = seat(g.turn), mine = ctx.me && who.id === ctx.me;
    return page(step, `<p>${mine ? "À vous de parler" : "C'est au tour de"}</p><div class="winners">${avatar(who.avatar)}</div><h1>${mine ? "Donnez un indice" : esc(who.name)}</h1>`,
      `${mine ? `<p class="note">Dites un mot ou une courte phrase à voix haute, sans prononcer votre mot.</p><button class="main" data-do="play">Indice donné</button>` : side || `<p class="note">Écoutez bien son indice.</p>`}
      ${playing ? secret(g.me) : ""}<ol class="order">${g.order.map((id, i) => `<li class="${i < g.at ? "past" : i === g.at ? "now" : ""}">${avatar(seat(id).avatar)}<span>${esc(seat(id).name)}</span></li>`).join("")}</ol>
      ${mine ? "" : nextButton(ctx, "Passer au suivant", "second")}`, ctx.foot);
  }
  if (g.phase === "vote") return page(step, `<h1>Qui est l'imposteur ?</h1>`,
    `${side}${status(g)}${faces(alive.filter((s) => s.id !== ctx.me), g.mine, false, !playing)}${playing ? `${g.mine ? `<p class="note">Vote enregistré. Vous pouvez encore changer.</p>` : ""}${secret(g.me)}` : ""}${nextButton(ctx, "Clore le vote", "second")}`, ctx.foot);
  if (g.phase === "guess") {
    const mine = ctx.me === g.out.id;
    return page(step, `<div class="winners">${avatar(g.out.avatar)}</div><h1>${mine ? "Vous voilà hors jeu" : `${esc(g.out.name)} était le fantôme`}</h1>`, mine
      ? `<form id="guessForm"><label for="guess">Devinez le mot des civils pour gagner quand même</label><input id="guess" maxlength="40" autocomplete="off" required><button class="main">Proposer ce mot</button></form>`
      : `<p class="note">Dernière chance : trouver le mot des civils.</p>${tally(g.tally)}${nextButton(ctx, "Passer", "second")}`, ctx.foot);
  }
  if (g.phase === "out") return page(step, g.out
    ? `<div class="winners">${avatar(g.out.avatar)}</div><h1>On élimine ${esc(g.out.name)}</h1><p>Son rôle : <b>${ROLE[g.out.role]}</b></p>${g.guess ? `<p>Sa proposition, « ${esc(g.guess)} », n'est pas la bonne.</p>` : ""}`
    : `<h1>Égalité</h1><p>Personne n'est éliminé, on refait un tour d'indices.</p>`,
    `${g.tally.length ? tally(g.tally) : ""}${nextButton(ctx, "Continuer")}${waitHost(ctx, "La suite arrive bientôt.")}`, ctx.foot);
  const title = { civil: "Les civils gagnent !", impostors: "Les imposteurs gagnent !", white: "Le fantôme gagne !" }[g.winner];
  return page("Le mot intrus", `<h1>${title}</h1>${g.guess ? `<p>Il fallait trouver « ${esc(g.civil)} », et c'est fait.</p>` : ""}`,
    `<div class="words"><p>Mot des civils<strong>${esc(g.civil)}</strong></p><p>Mot de l'intrus<strong>${esc(g.under)}</strong></p></div>
    <ul class="roles">${g.seats.map((s) => `<li class="${s.role}">${avatar(s.avatar)}<span>${esc(s.name)}</span><b>${ROLE[s.role]}</b></li>`).join("")}</ul>`, ctx.foot);
}

/* ---------- La roue des gages ---------- */
const SPIN_MS = 4200;
const WHEEL = ["#ee3f2f", "#ffd23f", "#8fd3ff", "#7fe0c3", "#d81e6b", "#ff9b54", "#c9b8ff", "#fff6ee"];
function wheel(g, spun) {
  const n = g.wheel.length, a = 360 / n, r = 100;
  const at = (deg, d = r) => `${(d * Math.sin((deg * Math.PI) / 180)).toFixed(2)} ${(-d * Math.cos((deg * Math.PI) / 180)).toFixed(2)}`;
  const slices = g.wheel.map((name, i) => `<path d="M0 0L${at(i * a)}A${r} ${r} 0 0 1 ${at((i + 1) * a)}z" fill="${WHEEL[i]}" stroke="#3a0b1e" stroke-width="2"/>
    <text transform="rotate(${(i + 0.5) * a - 90}) translate(84 0)" text-anchor="end" dominant-baseline="central">${esc(name)}</text>`).join("");
  const turn = spun ? 1800 - (g.seg + 0.5) * a : 0;
  return `<div class="wheel"><svg viewBox="-108 -116 216 224" role="img" aria-label="${spun ? `La roue s'arrête sur ${esc(g.wheel[g.seg])}` : "Roue"}"><circle r="106" fill="#3a0b1e"/>
    <g class="${spun ? "spin" : ""}" style="transform:rotate(${turn}deg);animation-duration:${SPIN_MS}ms;animation-delay:${-Math.round(g.since ?? 0)}ms">${slices}</g>
    <circle r="15" fill="#3a0b1e"/><circle r="6" fill="#ffd23f"/><path d="M-12-115h24L0-91z" fill="#fff6ee" stroke="#3a0b1e" stroke-width="4" stroke-linejoin="round"/></svg></div>`;
}
export function roulette(g, ctx) {
  if (g.phase === "end") return page("La roue des gages", "<h1>La roue s'arrête</h1>", "", ctx.foot);
  const mine = ctx.me === g.who.id, can = mine || ctx.lead, name = esc(g.who.name);
  if (g.phase === "spin") return page("La roue des gages", `<p>${mine ? "C'est votre tour" : "C'est au tour de"}</p><h1>${name}</h1>`,
    `${wheel(g, false)}${can ? `<button class="main" data-do="play">${mine ? "Lancer la roue" : `Lancer pour ${name}`}</button>` : `<p class="note">${name} va lancer la roue.</p>`}`, ctx.foot);
  const later = `style="animation-delay:${Math.round(SPIN_MS - g.since)}ms"`;
  return page("La roue des gages", `<p>${name} lance la roue</p><h1 class="later" ${later}>${esc(g.wheel[g.seg])}</h1>`,
    `${wheel(g, true)}<div class="later gage" ${later}>${g.foe ? `<div class="versus">${avatar(g.who.avatar)}<b>contre</b>${avatar(g.foe.avatar)}</div>` : ""}<p role="status">${esc(g.text)}</p>
    ${!can ? "" : !g.count || !(g.foe || g.dare) ? `<button class="main" data-do="play">Au suivant</button>`
      : g.foe ? `<div class="row"><button class="main" data-do="win" data-id="${g.who.id}">${name} gagne</button><button class="main" data-do="win" data-id="${g.foe.id}">${esc(g.foe.name)} gagne</button></div><p class="hint">1 000 points pour qui gagne le duel</p>`
        : `<div class="row"><button class="main" data-do="win" data-id="${g.who.id}">Réussi, +500</button><button class="second" data-do="win">Raté</button></div>`}</div>`, ctx.foot);
}
