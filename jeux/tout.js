// Mode « Tous les jeux » : le serveur enchaîne les jeux de ORDERS, puis ce module affiche le classement final.
import { sendGame } from "./salon.js";
import { finalPoints } from "./points.js";
import { BLIND_TEST, ACTEURS } from "../public/reglages.js";

// Une alternance de jeux calmes et agités. Ceux qui demandent plus de joueurs sont sautés.
const base = ["rapide", "quiz", "hotseat", "dessin", "undercover", "proche", "blindtest", "sondage", "tissus", "acteurs", "roulette"].filter((id) => (BLIND_TEST || id !== "blindtest") && (ACTEURS || id !== "acteurs"));
const bluff = ["dilemmes", "piege", "imposteur", "juges", "alibi", "derriere", "secrets", "portes", "meurtrier"];
export const ORDERS = { base, bluff, mix: base.flatMap((id, i) => (bluff[i] ? [id, bluff[i]] : [id])) };
export const min = 2;
export const options = { set: ["base", "bluff", "mix"], long: [false, true] };
// Les points sont déjà dans le classement de la soirée : counted évite de les ajouter deux fois.
export function start(room) { room.game = { n: 1, phase: "end", counted: true }; }
export function begin(room) { finalPoints(room); sendGame(room); }
export const view = () => ({});
export const changed = () => {}, play = () => {}, next = () => {};
