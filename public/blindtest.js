// Écrans du blind test : le buzzer, puis la réponse masquée que l'hôte accepte ou refuse.
import { avatar } from "./art.js";
import { esc, num, page, timer, teamBoard, board, nextButton, finalPage } from "./commun.js";
import { hears } from "./son.js";

const note = (text) => `<p class="note">${text}</p>`;
const sound = (g, ctx) => (hears(g, ctx.lead) ? `<div class="sound"><button class="second" id="sound" data-do="sound">Écouter l'extrait</button><label>Volume <input type="range" id="volume" min="0" max="100" step="5"></label></div>` : "");
const buzzer = (g) => `<button class="buzz red" data-do="buzz" ${g.out ? "disabled" : ""}><b>${g.out ? "Attendez" : "Buzz !"}</b><span>${g.out ? "Vous pourrez buzzer au prochain extrait." : "Dès que vous avez trouvé"}</span></button>`;

export function blindtest(g, ctx) {
  if (g.phase === "end") return finalPage("Blind test", g, ctx);
  if (g.phase === "load") return page(g.title, `<h1 role="status">On prépare la musique</h1>`, note("Quelques secondes de patience."), ctx.foot);
  if (g.phase === "fail") return page(g.title, `<h1 role="status">La musique ne répond pas</h1>`, `${note("Vérifiez la connexion, puis réessayez.")}${nextButton(ctx, "Réessayer")}`, ctx.foot);
  const step = `Extrait ${g.n} sur ${g.total}`, a = g.answer;
  if (g.phase === "question") return page(step, `<h1 class="long">${esc(g.target)}</h1>${g.wrong.length ? `<p>Raté pour ${esc(g.wrong.join(", "))}</p>` : ""}`,
    `${timer(g)}${ctx.me ? buzzer(g) : `<div class="buzz red"><b>Buzzez !</b><span>sur votre téléphone</span></div>`}${sound(g, ctx) || note(`La musique sort ${g.screen ? "de l'écran commun" : "du téléphone de l'hôte"}.`)}${nextButton(ctx, "Personne ne trouve, voir la réponse", "link")}`, ctx.foot);
  if (g.phase === "buzz") {
    const mine = g.buzzer.id === ctx.me;
    const judge = !ctx.lead || !a ? note(mine ? "L'hôte vous dira si c'est bon." : "La musique est en pause. L'hôte accepte ou refuse la réponse.")
      : `<details class="secret"><summary>${g.screen ? "Voir la réponse (tout le monde la verra)" : "Voir la réponse, sans la montrer"}</summary><strong>${esc(a.name)}</strong><p>${esc(a.note)}</p></details>
      <div class="row judge"><button class="yes" data-do="judge" data-ok="1">✓ Accepter</button><button class="no" data-do="judge">✗ Refuser</button></div>
      ${note(g.screen ? "Si vous refusez sans dévoiler la réponse, la musique reprend pour les autres." : "Si vous refusez, la musique reprend pour les autres. Une fois la réponse vue, vous ne pouvez plus buzzer sur cet extrait.")}`;
    return page(step, `<div class="winners">${avatar(g.buzzer.avatar)}</div><h1 role="status">${mine ? "À vous !" : `${esc(g.buzzer.name)} a buzzé !`}</h1><p>${mine ? "Dites votre réponse à voix haute" : esc(g.target)}</p>`, judge, ctx.foot);
  }
  const won = g.winner && (g.winner.id === ctx.me ? `Bien vu ! <b>+${num(g.gained)} points</b>` : `${esc(g.winner.name)} a trouvé, <b>+${num(g.gained)} points</b>`);
  return page(step, `<p role="status">${won || "Personne n'a trouvé"}</p><h1>${esc(a.name)}</h1><p>${esc(a.note)}</p>`,
    `${nextButton(ctx, g.n < g.total ? "Extrait suivant" : "Voir le classement")}${sound(g, ctx)}${a.link ? note(`<a href="${esc(a.link)}" target="_blank" rel="noopener">Écouter en entier sur ${esc(a.source)}</a>`) : ""}${teamBoard(g.teams)}${board(g.board, ctx.me)}${ctx.lead ? "" : note("La suite arrive bientôt.")}`, ctx.foot);
}
