// Jeu « Roulette » : chacun son tour, on lance la roue. Elle désigne un gage, parfois un duel contre quelqu'un.
import { present, face, draw, pick, sendGame } from "./salon.js";
import { award, counting } from "./points.js";
import { ROUE } from "./textes.js";

// Aucun point pour boire : seuls les duels, les défis et les vérités en rapportent.
const DUEL = 1000, DARE = 500;
export const min = 2;
export const options = { soft: [false, true] };
export const enough = (room) => present(room).length;

export function start(room, { soft, turns }) {
  // Seule, la roulette n'a pas de fin. Dans l'enchaînement, chacun la lance turns fois.
  room.game = { n: 1, phase: "spin", soft, left: turns ? turns * present(room).length : Infinity };
  setTurn(room.game, pick(present(room)));
}
export const begin = sendGame;
function setTurn(g, p) { g.turn = p.id; g.who = { ...face(p), local: p.local }; }

export function view(room) {
  const g = room.game;
  if (g.phase === "end") return {};
  const v = { soft: g.soft, who: g.who, wheel: ROUE.map((s) => s[g.soft ? "sobre" : "nom"] ?? s.nom) };
  if (g.phase === "result") Object.assign(v, { seg: g.seg, text: g.text, foe: g.foe, since: Date.now() - g.spun, dare: g.dare });
  return v;
}
function nextTurn(room) {
  const g = room.game, list = present(room);
  if (!list.length || g.phase === "end") return;
  if (--g.left <= 0) { g.n++; g.phase = "end"; return sendGame(room); }
  setTurn(g, list[(list.findIndex((p) => p.id === g.turn) + 1) % list.length]);
  g.n++; g.phase = "spin";
  sendGame(room);
}
// Pendant un résultat, on garde l'affichage même si la personne part.
export function changed(room) {
  if (room.game.phase === "spin" && !room.players.has(room.game.turn)) nextTurn(room);
}
export function play(room, msg, p, lead) {
  const g = room.game;
  if (g.phase === "end" || (!lead && p?.id !== g.turn)) return;
  if (g.phase === "result") {
    // win : la personne qui gagne le duel ou relève le défi, ou null si c'est raté.
    if (counting(room) && (g.foe || g.dare) && msg.win !== undefined) {
      const winner = msg.win === g.turn || msg.win === g.foe?.id ? msg.win : null;
      for (const id of [g.turn, g.foe?.id]) if (room.players.has(id)) award(room.players.get(id), id === winner ? (g.foe ? DUEL : DARE) : 0);
    }
    return nextTurn(room);
  }
  const others = present(room).filter((x) => x.id !== g.turn);
  const segs = ROUE.flatMap((s, i) => (s.duel && !others.length ? [] : [i]));
  g.seg = pick(segs);
  const seg = ROUE[g.seg], foe = seg.duel ? pick(others) : null;
  g.foe = foe && face(foe);
  g.dare = !!(seg.defi || (g.soft && seg.defiSobre));
  g.text = draw(room, `roue-${seg.nom}-${g.soft}`, g.soft ? seg.sans : seg.avec, 1)[0].replaceAll("{a}", g.who.name).replaceAll("{b}", foe?.name ?? "");
  g.phase = "result"; g.spun = Date.now();
  sendGame(room);
}
export const next = nextTurn;
