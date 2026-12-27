// Mode « Tous les jeux » : le serveur enchaîne les jeux de ORDER, puis ce module affiche le classement final.
import { sendGame } from "./salon.js";
import { finalPoints } from "./points.js";

// Une alternance de jeux calmes et agités. Ceux qui demandent plus de joueurs sont sautés.
export const ORDER = ["rapide", "quiz", "hotseat", "dessin", "undercover", "proche", "blindtest", "roulette"];
export const min = 2;
export const options = { long: [false, true], soft: [false, true] };
// Les points sont déjà dans le classement de la soirée : counted évite de les ajouter deux fois.
export function start(room) { room.game = { n: 1, phase: "end", counted: true }; }
export function begin(room) { finalPoints(room); sendGame(room); }
export const view = () => ({});
export const changed = () => {}, play = () => {}, next = () => {};
