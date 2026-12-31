// Écrans des jeux de Squeezie. Les mêmes servent au téléphone et à l'écran commun (sans joueur : ctx.me vide).
import { avatar } from "./art.js";
import { esc, num, page, status, timer, teamBoard, board, nextButton, finalPage, chip, tally, faces, COLORS, options } from "./commun.js";

const soon = (ctx) => (ctx.lead ? "" : `<p class="note">La suite arrive bientôt.</p>`);
const note = (text) => `<p class="note">${text}</p>`;
const gained = (g) => (g.gained == null ? "" : note(g.gained ? `Vous gagnez <b>+${num(g.gained)} points</b>` : "Pas de points cette fois."));
const after = (g, ctx, last = "Voir le classement") => `${teamBoard(g.teams)}${nextButton(ctx, g.round < g.total ? "Continuer" : last)}${soon(ctx)}`;
const secret = (label, title, text) => `<details class="secret"><summary>${label}</summary><strong>${title}</strong><p>${text}</p></details>`;
const ready = (g, ctx) => `${ctx.me && g.asked ? (g.mine ? note("On attend les autres.") : `<button class="main" data-do="play">C'est retenu</button>`) : ""}${status(g)}${nextButton(ctx, "Commencer sans attendre", "second")}`;
const names = (list) => list.map((p) => esc(p.name)).join(" et ");
const portraits = (list) => `<div class="winners">${list.map((p) => avatar(p.avatar)).join("")}</div>`;
const voted = (g) => (g.mine === null ? "" : note("Vote enregistré. Vous pouvez encore changer."));
const watching = note("Vous regardez cette manche. Vous jouerez à la prochaine.");

/* ---------- Qui est l'imposteur ? ---------- */
export function imposteur(g, ctx) {
  if (g.phase === "end") return finalPage("Qui est l'imposteur ?", g, ctx);
  const step = `Manche ${g.round} sur ${g.total}`, job = `<p>Leur métier</p><h1 class="long">${esc(g.job)}</h1>`;
  const mine = !ctx.me ? "" : g.role === "liar" ? secret("Voir mon rôle", "Imposteur", `Vous ne connaissez rien à ce métier : inventez.${g.friend ? ` ${esc(g.friend)} est votre complice dans le public.` : ""}`)
    : g.role === "real" ? secret("Voir mon rôle", "Vous dites vrai", `Vous faites vraiment ce métier. Servez-vous de ces infos :<br>${g.facts.map(esc).join("<br>")}`)
    : g.role === "friend" ? secret("Voir mon rôle", "Complice", `L'imposteur est ${esc(g.liar)}. Faites en sorte que personne ne s'en doute, sans vous faire remarquer.`)
    : secret("Voir mon rôle", "Public", "Posez des questions et trouvez qui ment. Quelqu'un d'autre dans le public est peut-être son complice.");
  if (g.phase === "role") return page(step, job, `${faces(g.cast, null, true, true)}${mine}${ready(g, ctx)}`, ctx.foot);
  if (g.phase === "talk") return page(step, job, `${timer(g)}${note("Le public pose ses questions à voix haute, les trois répondent.")}${faces(g.cast, null, true, true)}${mine}
    <ul class="ideas">${g.ideas.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>${nextButton(ctx, "Passer au vote", "second")}`, ctx.foot);
  if (g.phase === "vote") return page(step, `<h1>Qui est l'imposteur ?</h1>`, `${status(g)}${faces(g.cast, g.mine, false, !g.asked)}${g.asked ? voted(g) : ctx.me ? note("Le public vote.") : ""}${nextButton(ctx, "Clore le vote", "second")}`, ctx.foot);
  const liar = g.cast.find((c) => c.id === g.liar), list = g.votes.filter((v) => v.votes).sort((a, b) => b.votes - a.votes);
  return page(step, `<p>L'imposteur, c'était</p>${portraits([liar])}<h1>${esc(liar.name)}</h1>${g.friend ? `<p>Son complice : <b>${esc(g.friend.name)}</b></p>` : ""}`, `${gained(g)}${list.length ? tally(list) : ""}${after(g, ctx)}`, ctx.foot);
}

/* ---------- Qui aura l'objet piégé ? ---------- */
export function piege(g, ctx) {
  if (g.phase === "end") return finalPage("Qui aura l'objet piégé ?", g, ctx);
  const step = `Objet ${g.round} sur ${g.total}`, icon = `<p class="thing" aria-hidden="true">${g.icon}</p>`;
  if (g.phase === "role") return page(step, `${icon}<h1>Chacun reçoit ${esc(g.thing)}</h1><p>Un seul est piégé. Cachez votre écran.</p>`,
    `${!ctx.me ? "" : !g.holding ? watching : secret("Regarder mon objet", g.trap ? "Piégé !" : "Rien à signaler", g.trap ? `Le vôtre est ${esc(g.trap)}. Pendant le test, il s'échappe : attrapez-le ${g.need} fois en gardant l'air normal.` : "Le vôtre est normal. Pendant le test, touchez-le tranquillement et regardez la tête des autres.")}${ready(g, ctx)}`, ctx.foot);
  if (g.phase === "test") return page(step, `<h1>${ctx.me ? "Testez votre objet" : "Regardez bien les visages"}</h1>`, `${timer(g)}${ctx.me && g.holding
    ? `<div class="arena"><button class="${g.trap ? "loose" : ""}" data-do="catch" aria-label="Toucher l'objet">${g.icon}</button></div>${note("Gardez l'air normal, et observez les autres.")}` : note("Quelqu'un a du mal avec son objet. Qui ?")}`, ctx.foot);
  if (g.phase === "vote") return page(step, `<h1>Qui avait l'objet piégé ?</h1>`, `${status(g)}${faces(g.choices.filter((c) => c.id !== ctx.me), g.mine, false, !g.asked)}${g.asked ? voted(g) : ""}${g.trap ? note("C'était vous. Accusez quelqu'un d'autre !") : ""}${nextButton(ctx, "Clore le vote", "second")}`, ctx.foot);
  return page(step, `<p>${g.icon} ${esc(g.trap[0].toUpperCase() + g.trap.slice(1))} : c'était pour</p>${portraits([g.trapped])}<h1>${esc(g.trapped.name)}</h1>`,
    `${gained(g)}${note(g.hits >= g.need ? "L'objet a été attrapé assez de fois." : `L'objet a été attrapé ${g.hits} fois sur ${g.need} : points divisés par deux.`)}${g.votes.length ? tally(g.votes) : ""}${after(g, ctx)}`, ctx.foot);
}
// L'objet piégé change de place à chaque contact, et tout seul si l'on traîne.
export function dodge() {
  const b = document.querySelector(".loose");
  if (!b) return;
  b.style.left = `${Math.random() * 74}%`; b.style.top = `${Math.random() * 70}%`;
}
setInterval(dodge, 900);

/* ---------- Le pire duo va en prison ---------- */
const GROUPS = ["Groupe A", "Groupe B"];
const pairs = (g) => `<ul class="roles">${g.duos.map((d, i) => `<li>${avatar(d[0].avatar)}<span>${names(d)}</span><b>${g.from.length ? chip(g.from[i]) : GROUPS[i]}</b></li>`).join("")}</ul>`;
const LIST = new Intl.ListFormat("fr");
const crew = (g) => LIST.format([...g.inspectors.slice(0, 3).map((p) => esc(p.name)), ...(g.inspectors.length > 3 ? [`${g.inspectors.length - 3} de plus`] : [])]);
const inspector = (g) => (g.judging ? note(g.inspectors.length > 1 ? `Vous inspectez avec ${crew({ inspectors: g.inspectors.filter((p) => p.id !== g.me) })}.` : "C'est vous qui inspectez.") : g.inspectors.length ? note(`Inspection : <b>${crew(g)}</b>`) : "");
// L'espace des inspecteurs : toutes les questions, et les réponses de chaque duo au fur et à mesure.
const dossier = (g) => (g.file ? `<h2>Votre dossier</h2>${note("Vous seuls voyez ces réponses. Ne les montrez à personne.")}<ol class="answers file">${g.file.map((q, k) => `<li class="${k + 1 === g.at ? "now" : ""}"><b>${esc(q.question)}</b>${q.said.map((said, d) =>
  said.some((x) => x !== null) ? `<span>${g.duos[d].map((p, i) => (said[i] === null ? "" : `${esc(p.name)} : ${esc(said[i] || "rien")}`)).filter(Boolean).join("<br>")}</span>` : "").join("")}</li>`).join("")}</ol>` : "");
// Les réponses des deux membres de chaque duo, côte à côte. L'inspecteur touche une ligne pour la corriger.
const compare = (g, can) => g.lines.map((list, d) => `<h2>${GROUPS[d]} : ${names(g.duos[d])}</h2><ul class="answers">${list.map((q, k) => {
  const text = `<b>${esc(q.question)}</b>${q.said.map((s) => `<span>${esc(s.name)} : ${esc(s.text)}</span>`).join("")}<em>${q.same ? "Même réponse" : "Pas la même réponse"}</em>`;
  return can ? `<li class="pick"><button class="${q.same ? "yes" : ""}" data-do="word" data-i="${d * 100 + k}" aria-pressed="${q.same}">${text}</button></li>` : `<li class="${q.same ? "yes" : ""}">${text}</li>`;
}).join("")}</ul>`).join("");
export function alibi(state, ctx) {
  const g = { ...state, me: ctx.me };
  if (g.phase === "end") return finalPage("Le pire duo va en prison", g, ctx);
  const step = `Affaire ${g.round} sur ${g.total}`, title = esc(g.title), judge = g.inspectors?.length ? g.judging : ctx.lead;
  if (g.phase === "plan") {
    if (g.judging) return page(step, `<p>${title}</p><h1>Espace inspecteur</h1>`, `${timer(g)}${inspector(g)}${pairs(g)}
      <h2>Vos questions surprises</h2>${note("Gardez-les ou écrivez les vôtres. Les suspects ne les voient pas, et tout est enregistré au fur et à mesure.")}
      <div class="asks">${g.surprises.map((q, i) => `<textarea id="hole${i}" data-hole="${i}" rows="2" maxlength="90" autocomplete="off" aria-label="Question surprise ${i + 1}">${esc(q)}</textarea>`).join("")}</div>
      <h2>Les questions préparées</h2><ul class="ideas">${g.prepared.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>${status(g)}${nextButton(ctx, "Commencer l'interrogatoire", "second")}`, ctx.foot);
    if (!g.story) return page(step, `<p>${title}</p><h1>Les deux groupes préparent leur alibi</h1>`, `${timer(g)}${pairs(g)}${inspector(g)}${status(g)}${nextButton(ctx, "Commencer l'interrogatoire", "second")}`, ctx.foot);
    const parts = g.story.split("___");
    return page(step, `<p>${title}</p><h1>${GROUPS[g.group]}, avec ${esc(g.partner.name)}</h1>`, `${timer(g)}${note("Remplissez les trous à deux, à voix basse. Vos mots s'affichent aussi chez votre partenaire.")}
      <p class="story holes">${parts.map((t, i) => `${esc(t)}${i < parts.length - 1 ? `<input id="hole${i}" data-hole="${i}" maxlength="40" autocomplete="off" aria-label="${esc(g.prepared[i])}" value="${esc(g.notes[i])}">` : ""}`).join("")}</p>
      ${note("L'inspecteur posera une question sur chaque trou, puis des questions surprises. Retenez tout : le texte va disparaître.")}
      ${g.mine ? note("On attend les autres.") : `<button class="main" data-do="play">On est prêts</button>`}${status(g)}${nextButton(ctx, "Commencer l'interrogatoire", "second")}`, ctx.foot);
  }
  const go = (text) => (judge || ctx.lead ? `<button class="main" data-do="${judge ? "play" : "next"}">${text}</button>` : "");
  if (g.phase === "intro") return page(step, `<p>L'affaire</p><h1>${title}</h1>`, `<p class="story">${esc(g.intro)}</p>${pairs(g)}
    ${note(`${judge ? "Lisez l'histoire à voix haute, puis annoncez" : "Voici"} la règle : chacun aura les mêmes questions que son partenaire, et il faudra donner les mêmes réponses. Le duo qui se contredit le plus va en prison.`)}${inspector(g)}${go("Faire entrer les suspects")}`, ctx.foot);
  if (g.phase === "call") return page(step, `<p>${g.pass ? "On inverse" : "Premier passage"}</p>${portraits(g.inside)}<h1 class="long">${names(g.inside)} face à l'inspecteur</h1>`,
    `${g.away ? note("Sortez de la pièce : vous ne devez rien entendre.") : note(`${names(g.outside)} sortent de la pièce et ne doivent rien entendre.`)}${inspector(g)}${go("Commencer l'interrogatoire") || note("L'interrogatoire va commencer.")}${dossier(g)}`, ctx.foot);
  if (g.phase === "ask") {
    if (g.away) return page(step, `<h1>Attendez dehors</h1>`, `${note(g.pass ? "Vous êtes déjà passé. Ne dites rien à votre partenaire." : "Révisez votre alibi dans votre tête. Votre tour arrive.")}`, ctx.foot);
    const mine = ctx.me === g.turn.id;
    return page(`${g.surprise ? "Question surprise" : "Question préparée"}, ${g.at} sur ${g.of}`, `<p>${GROUPS[g.side]} : ${mine ? "à vous de répondre" : esc(g.turn.name)}</p><h1 class="long">${esc(g.question)}</h1>`,
      `${timer(g)}${mine ? `<form id="sayForm"><label for="say${g.n}">Dites votre réponse à voix haute, puis écrivez-la</label><input id="say${g.n}" maxlength="40" autocomplete="off" enterkeyhint="send" required data-focus><button class="main">Répondre</button></form>` : g.judging ? note(`Lisez la question à ${esc(g.turn.name)}, à voix haute.`) : note(`${esc(g.turn.name)} répond.`)}${portraits([g.turn])}${ctx.lead && !mine ? nextButton(ctx, "Passer cette question", "link") : ""}${dossier(g)}`, ctx.foot);
  }
  if (g.phase === "verdict") return page(step, `<h1>Les réponses concordent-elles ?</h1>`, `${judge ? `${note("Touchez une ligne pour la corriger, par exemple si deux mots veulent dire la même chose.")}` : note(`${g.inspectors.length ? crew(g) : "L'hôte"} ${g.inspectors.length > 1 ? "vérifient" : "vérifie"} les réponses.`)}${compare(g, judge)}${go("Rendre le verdict")}`, ctx.foot);
  return page(step, g.jail === null ? `<h1>Égalité, personne en prison</h1>` : `<p>En prison !</p>${portraits(g.duos[g.jail])}<h1>${names(g.duos[g.jail])}</h1><p>${esc(g.sentence)}</p>`,
    `${gained(g)}<ul class="roles">${g.duos.map((d, i) => `<li class="${g.jail === i ? "undercover" : ""}">${avatar(d[0].avatar)}<span>${names(d)}</span><b>${g.scores[i]} / ${g.lines[i].length}</b></li>`).join("")}</ul>${after(g, ctx)}${compare(g, false)}`, ctx.foot);
}

/* ---------- Des inconnus nous jugent ---------- */
const ladder = (list) => `<ol class="ladder">${list.map((c, i) => `<li><b>${i + 1}</b>${avatar(c.avatar)}<span>${esc(c.name)}</span></li>`).join("")}</ol>`;
const average = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const ranked = (list) => `<ol class="ladder">${list.map((r, i) => `<li style="--w:${r.share}%"><b>${1 + list.findIndex((x) => x.sum === r.sum)}</b>${avatar(r.avatar)}<span>${esc(r.name)}<small>place moyenne : ${average(r.place)}</small></span><em>${r.share} %</em></li>`).join("")}</ol>`;
export function juges(g, ctx) {
  if (g.phase === "end") return page("On vous juge", `<h1>Le verdict du groupe</h1><p>En tête de chaque classement</p>`, g.recap.length ? `<ul class="answers">${g.recap.map((r) => `<li><b>Le plus ${esc(r.ask)}</b><span>${r.top.length > 3 ? "Égalité" : names(r.top)}, ${r.top[0].share} %</span></li>`).join("")}</ul>` : note("Personne n'a fait de liste."), ctx.foot);
  const step = `Classement ${g.round} sur ${g.total}`, ask = `<p>Du plus au moins</p><h1 class="long">${esc(g.ask)}</h1>`;
  if (g.phase === "rank") {
    const order = g.order ?? g.mine ?? [], left = g.choices.filter((c) => !order.includes(c.id));
    return page(step, ask, `${!ctx.me ? faces(g.choices, null, true, true) : `${order.length ? ladder(order.map((id) => g.choices.find((c) => c.id === id))) : ""}
      ${left.length ? `${note(order.length ? "Et ensuite ?" : "Touchez d'abord la personne qui l'est le plus.")}<div class="votes">${left.map((p) => `<button data-do="rank" data-id="${p.id}">${avatar(p.avatar)}<span>${esc(p.name)}</span></button>`).join("")}</div>` : note("Liste envoyée. Elle reste secrète.")}
      ${order.length ? `<button class="link" data-do="unrank">Recommencer ma liste</button>` : ""}`}${status(g)}${nextButton(ctx, "Voir la moyenne", "second")}`, ctx.foot);
  }
  return page(step, ask, `${g.voters ? `<h2>La moyenne des listes</h2>${ranked(g.result)}<p class="hint">100 % : en tête de toutes les listes. 0 % : toujours en dernier.</p>` : note("Personne n'a fait de liste.")}${nextButton(ctx, g.round < g.total ? "Classement suivant" : "Voir le bilan")}${soon(ctx)}`, ctx.foot);
}

/* ---------- Qui subira la pire épreuve ? ---------- */
const LEVELS = { douce: "Épreuve douce", corsee: "Épreuve corsée", pire: "La pire épreuve" };
export function portes(g, ctx) {
  if (g.phase === "end") return finalPage("Qui subira la pire épreuve ?", g, ctx);
  const step = `Tour ${g.round} sur ${g.total}`, mine = ctx.me === g.who.id, name = esc(g.who.name);
  if (g.phase === "door") return page(step, `<p>${mine ? "C'est votre tour" : "C'est au tour de"}</p><h1>${mine ? "Choisissez une porte" : name}</h1>`,
    `<div class="doors">${[0, 1, 2].map((i) => `<button data-do="word" data-i="${i}" style="--c:${COLORS[i]}" ${mine ? "" : "disabled"} aria-label="Porte ${i + 1}">${i + 1}</button>`).join("")}</div>${note(mine ? "Une épreuve douce, une corsée, et la pire." : `${name} va ouvrir une porte.`)}${mine ? "" : nextButton(ctx, "Passer son tour", "second")}`, ctx.foot);
  const d = g.doors[g.open], others = g.doors.map((x, i) => ({ ...x, i })).filter((x) => x.i !== g.open);
  return page(step, `<p>Porte ${g.open + 1} : ${LEVELS[d.level].toLowerCase()} pour ${name}</p><h1 class="long">${esc(d.text)}</h1>`,
    `${mine || ctx.lead ? `<div class="row"><button class="main" data-do="win" data-id="${g.who.id}">Réussi, +${num(d.worth)}</button><button class="second" data-do="win">Raté ou refusé</button></div>` : note("Le groupe décide si c'est réussi.")}
    <h2>Derrière les autres portes</h2><ul class="answers">${others.map((x) => `<li><b>Porte ${x.i + 1}, ${LEVELS[x.level].toLowerCase()}</b><span>${esc(x.text)}</span></li>`).join("")}</ul>`, ctx.foot);
}

/* ---------- Y'a quoi derrière la porte ? ---------- */
const TRUTH = ["Vérité", "Mensonge"];
const picture = (g) => `<img class="scene" src="${g.image.startsWith("/") ? esc(g.image) : `/scenes/${esc(g.image)}.svg`}" width="400" height="300" alt="${esc(g.legend)}">`;
const shut = `<div class="shut" aria-hidden="true">?</div>`;
export function derriere(g, ctx) {
  if (g.phase === "end") return finalPage("Y'a quoi derrière la porte ?", g, ctx);
  const step = `Porte ${g.round} sur ${g.total}`, mine = ctx.me === g.who.id, name = esc(g.who.name);
  if (g.phase === "choose") return page(step, `<h1>${mine ? "Gardez cette image secrète" : `${name} regarde derrière la porte`}</h1>`,
    mine ? `${picture(g)}${note("Vous allez la raconter à voix haute. Que choisissez-vous ?")}<div class="picks"><button style="--c:${COLORS[3]}" data-do="word" data-i="0">Dire la vérité</button><button style="--c:${COLORS[2]}" data-do="word" data-i="1">Mentir</button></div>`
      : `${shut}${note(`${name} choisit de dire la vérité ou de mentir.`)}${nextButton(ctx, "Passer son tour", "link")}`, ctx.foot);
  if (g.phase === "guess") return page(step, `<h1>${mine ? (g.lied ? "Inventez une autre scène" : "Racontez ce que vous voyez") : "Vérité ou mensonge ?"}</h1>`,
    `${timer(g)}${mine ? `${picture(g)}${note(g.lied ? "Vous avez choisi de mentir. Restez crédible, et répondez aux questions." : "Vous avez choisi la vérité. À vous de semer le doute, et répondez aux questions.")}`
      : `${shut}${note(`Écoutez ${name}, posez vos questions, puis votez.`)}${options(TRUTH, g.mine, !g.asked)}`}${status(g)}${nextButton(ctx, "Ouvrir la porte", "second")}`, ctx.foot);
  return page(step, `<p>${name} ${g.lied ? "mentait" : "disait la vérité"}</p><h1 class="long">${esc(g.legend)}</h1>`,
    `${picture(g)}${gained(g)}<ul class="answers">${TRUTH.map((t, i) => `<li class="${i === g.lied ? "yes" : ""}"><b>${t}</b><span>${g.picks[i]} vote${g.picks[i] > 1 ? "s" : ""}${g.own === i ? ", dont le vôtre" : ""}</span></li>`).join("")}</ul>${after(g, ctx)}`, ctx.foot);
}

/* ---------- Les pires dilemmes ---------- */
export function dilemmes(g, ctx) {
  if (g.phase === "end") return finalPage("Les pires dilemmes", g, ctx);
  const step = `Dilemme ${g.round} sur ${g.total}`;
  if (g.phase === "choose") return page(step, `<h1>Vous préférez…</h1>`, `${options(g.pair, g.mine, !ctx.me)}${note("Votre choix reste secret.")}${status(g)}${nextButton(ctx, "Continuer sans attendre", "second")}`, ctx.foot);
  if (g.phase === "guess") {
    const half = g.mine ?? Math.floor(g.voters / 2);
    return page(step, `<p>Combien ont choisi</p><h1 class="long">${esc(g.pair[0])}</h1><p>plutôt que « ${esc(g.pair[1])} » ?</p>`, `${ctx.me ? `<form id="countForm"><label for="howMany"><output id="howManyText">${half}</output> sur ${g.voters}</label><input type="range" id="howMany" min="0" max="${g.voters}" value="${half}"><button class="main">${g.mine === null ? "Valider" : "Changer"}</button></form>` : ""}${status(g)}${nextButton(ctx, "Voir la réponse", "second")}`, ctx.foot);
  }
  const share = [g.first, g.voters - g.first];
  return page(step, `<h1>${share[0] === share[1] ? "Égalité parfaite" : esc(g.pair[share[0] > share[1] ? 0 : 1])}</h1>`,
    `<ul class="split">${g.pair.map((t, i) => `<li style="--c:${COLORS[i]};--w:${Math.round((100 * share[i]) / g.voters)}%"><span>${esc(t)}</span><b>${share[i]}</b></li>`).join("")}</ul>${g.said === null ? "" : note(`Pour le premier choix, vous aviez dit ${g.said}. La réponse était ${g.first}.`)}${gained(g)}${after(g, ctx)}`, ctx.foot);
}

/* ---------- Qui nous cache quelque chose ? ---------- */
export function secrets(g, ctx) {
  if (g.phase === "end") return finalPage("Qui nous cache quelque chose ?", g, ctx);
  if (g.phase === "write") return page("Qui nous cache quelque chose ?", `<h1>Écrivez un secret sur vous</h1><p>Le groupe devra trouver à qui il est.</p>`,
    `${!ctx.me ? "" : g.mine ? note("C'est envoyé. Gardez l'air innocent.") : `<form id="secretForm">${["J'ai déjà raté l'avion pour une raclette", "Je dors encore avec une peluche"].slice(0, g.each).map((x, i) => `<input id="s${i}" maxlength="140" autocomplete="off" aria-label="Secret ${i + 1}" placeholder="${x}">`).join("")}<button class="main">Envoyer</button></form>${note("Choisissez un secret que vous acceptez de révéler. Laissez vide pour passer.")}`}${status(g)}${nextButton(ctx, "Commencer sans attendre", "second")}`, ctx.foot);
  const step = `Secret ${g.round} sur ${g.total}`, text = `<h1 class="long">« ${esc(g.text)} »</h1>`;
  if (g.phase === "vote") return page(step, `<p>Qui cache ça ?</p>${text}`, `${status(g)}${faces(g.choices, g.mine, false, !ctx.me)}${g.yours ? note("C'est votre secret. Votez pour quelqu'un d'autre, l'air de rien.") : voted(g)}${nextButton(ctx, "Révéler", "second")}`, ctx.foot);
  return page(step, `<p>« ${esc(g.text)} »</p>${portraits([g.owner])}<h1>C'était ${esc(g.owner.name)}</h1>`, `${gained(g)}${g.votes.length ? tally(g.votes) : ""}${after(g, ctx)}`, ctx.foot);
}

/* ---------- Qui est le meurtrier ? ---------- */
const ROLE = { killer: "Meurtrier", detective: "Détective", innocent: "Innocent" };
export function meurtrier(g, ctx) {
  const title = "Qui est le meurtrier ?";
  if (g.phase === "end") return page(title, `<h1>${g.winner === "killers" ? "Les meurtriers gagnent !" : "Les innocents gagnent !"}</h1>`,
    `<ul class="roles">${g.seats.map((s) => `<li class="${s.role === "killer" ? "undercover" : s.role === "detective" ? "white" : ""}">${avatar(s.avatar)}<span>${esc(s.name)}</span><b>${ROLE[s.role]}, ${s.alive ? "en vie" : "hors jeu"}</b></li>`).join("")}</ul>${g.count ? `<h2>Points de la partie</h2>${teamBoard(g.scores.teams)}${board(g.scores.board, ctx.me)}` : ""}`, ctx.foot);
  const many = g.killers > 1, me = g.me;
  const role = !ctx.me ? "" : !me ? watching : secret("Voir mon rôle", ROLE[me.role], me.role === "killer"
    ? `Pour tuer, touchez l'épaule de quelqu'un sans témoin et chuchotez « tu es mort ».${g.friends.length ? ` Avec vous : ${g.friends.map(esc).join(" et ")}.` : ""}`
    : me.armed ? "Vous avez l'arme. Pour tirer sur un meurtrier, ouvrez « Mes notes » plus bas. Si vous touchez un innocent, l'arme change de mains." : "Restez en vie et observez. Vous pouvez hériter de l'arme : regardez votre rôle de temps en temps. Tout le monde a « Mes notes », pour ne pas trahir qui est armé.");
  if (g.phase === "role") return page(title, `<h1>${many ? `${g.killers} meurtriers` : "Un meurtrier"} parmi vous</h1><p>${g.minutes} minutes pour survivre, dans toute la maison.</p>`,
    `${role}${note("Un meurtrier touche une épaule pour tuer. La victime s'allonge ou s'assoit sans rien dire. Marchez, ne courez pas, et laissez les escaliers libres.")}${ready(g, ctx)}`, ctx.foot);
  const last = g.shots.at(-1);
  return page(title, `<h1>${me && !me.alive ? "Vous êtes hors jeu" : "La chasse est ouverte"}</h1>${last ? `<p>Coup de feu ! ${esc(last.name)} était ${last.killer ? "un meurtrier" : "innocent"}.</p>` : ""}`,
    `${timer(g)}${me && !me.alive ? note("Restez où vous êtes, sans rien révéler.") : `${role}${!me || me.role === "killer" ? "" : `<button class="main" data-do="dead">On vient de me tuer</button>`}
    ${g.targets ? `<details class="gun"><summary>Mes notes</summary><p>Tirer sur :</p><div class="picks">${g.targets.map((p) => `<button style="--c:#ffd23f" data-do="shoot" data-id="${p.id}">${esc(p.name)}</button>`).join("")}</div></details>` : me ? `<details class="gun"><summary>Mes notes</summary><p>Rien à noter pour l'instant.</p></details>` : ""}`}`, ctx.foot);
}
