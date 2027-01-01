// Fenêtre « Signaler un joueur », ouverte depuis le salon ou pendant une partie.
import { esc } from "./commun.js";

const MOTIFS = [["photo", "Sa photo"], ["prenom", "Son prénom"], ["texte", "Un texte ou un dessin"], ["comportement", "Son comportement"]];
const box = document.createElement("dialog");
box.className = "report";
box.setAttribute("aria-labelledby", "reportTitle");
document.body.append(box);
const choices = (name, list) => list.map(([value, text]) => `<label><input type="radio" name="${name}" value="${esc(value)}" required> ${esc(text)}</label>`).join("");

// players : les autres joueurs. lead : l'hôte peut aussi exclure. done reçoit { id, motif, ban }.
export function openReport(players, lead, done) {
  box.innerHTML = players.length ? `<form method="dialog"><h2 id="reportTitle">Signaler un joueur</h2>
    <fieldset><legend>Qui ?</legend>${choices("id", players.map((p) => [p.id, p.name]))}</fieldset>
    <fieldset><legend>Pourquoi ?</legend>${choices("motif", MOTIFS)}</fieldset>
    <p>Cette personne ne saura pas qui l'a signalée. Si c'est sa photo, vous ne la verrez plus.</p>
    <button class="main" value="report">Signaler</button>
    ${lead ? `<button class="second" value="ban">Signaler et exclure du salon</button>` : ""}
    <button class="link" value="" formnovalidate>Annuler</button></form>`
    : `<form method="dialog"><h2 id="reportTitle">Signaler un joueur</h2><p>Il n'y a personne d'autre dans ce salon.</p><button class="main" value="">Fermer</button></form>`;
  box.returnValue = "";
  box.onclose = () => {
    if (!box.returnValue) return;
    const f = new FormData(box.querySelector("form"));
    done({ id: f.get("id"), motif: f.get("motif"), ban: box.returnValue === "ban" });
  };
  box.showModal();
}
export const closeReport = () => { if (box.open) { box.onclose = null; box.close(); } };
