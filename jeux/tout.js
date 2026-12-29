// Mode « Tous les jeux » : le serveur enchaîne les jeux de ORDERS, puis ce module affiche le classement final.
import { sendGame } from "./salon.js";
import { finalPoints } from "./points.js";

// Une alternance de jeux calmes et agités. Ceux qui demandent plus de joueurs sont sautés.
const base = ["rapide", "quiz", "hotseat", "dessin", "undercover", "proche", "blindtest", "sondage", "tissus", "roulette"];
const squeezie = ["dilemmes", "piege", "imposteur", "juges", "alibi", "derriere", "secrets", "portes", "meurtrier"];
export const ORDERS = { base, squeezie, mix: base.flatMap((id, i) => (squeezie[i] ? [id, squeezie[i]] : [id])) };
export const min = 2;
export const options = { set: ["base", "squeezie", "mix"], long: [false, true], soft: [false, true] };
// Les points sont déjà dans le classement de la soirée : counted évite de les ajouter deux fois.
export function start(room) { room.game = { n: 1, phase: "end", counted: true }; }
export function begin(room) { finalPoints(room); sendGame(room); }
export const view = () => ({});
export const changed = () => {}, play = () => {}, next = () => {};
