// Jeu « Le pire duo va en prison » : chaque duo prépare un alibi, puis répond séparément aux mêmes questions. Il faut dire la même chose.
import { online, face, draw, shuffle } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom } from "./etapes.js";
import { ALIBIS, PEINES } from "./textes-squeezie.js";

const PLAN_MS = 75_000, ASK_MS = 15_000, SAME = 250; // points par réponse identique
const suspects = (room) => online(room).filter((p) => room.game.duos.some((d) => d.includes(p.id)));

function makeDuos(room) {
  const ids = shuffle(online(room).map((p) => p.id)), duos = [];
  while (ids.length > 3 || ids.length === 2) duos.push(ids.splice(0, 2));
  if (ids.length) duos.push(ids); // à nombre impair, il y a un trio
  return duos;
}
function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 4) return enter(room, "end");
  g.round++;
  // Les duos restent les mêmes, sauf si quelqu'un est arrivé ou parti.
  const known = g.duos.flat();
  if (known.length !== here.length || !here.every((p) => known.includes(p.id))) g.duos = makeDuos(room);
  Object.assign(g, { story: draw(room, "alibis", ALIBIS, 1)[0], at: -1, answers: [], names: new Map(here.map((p) => [p.id, face(p)])) });
  enter(room, "plan", PLAN_MS);
}
function nextQuestion(room) {
  const g = room.game;
  if (g.at >= 0) g.answers[g.at] = g.done;
  g.at++;
  if (g.at < g.story.questions.length) enter(room, "ask", ASK_MS);
  else judge(room);
}
// Une réponse compte si au moins une autre personne du duo (ou du trio) a dit la même chose.
const agrees = (g, duo, id, q) => { const mine = g.answers[q].get(id); return mine !== undefined && duo.some((o) => o !== id && g.answers[q].get(o) === mine); };
function judge(room) {
  const g = room.game, questions = g.story.questions.map((_, q) => q);
  for (const p of room.players.values()) p.gained = 0;
  g.result = g.duos.map((duo) => {
    for (const id of duo) if (inRoom(room, id)) award(room.players.get(id), SAME * questions.filter((q) => agrees(g, duo, id, q)).length);
    const marks = questions.map((q) => duo.filter((id) => agrees(g, duo, id, q)).length / duo.length);
    return { members: duo.map((id) => g.names.get(id)), score: marks.reduce((a, b) => a + b, 0), marks: marks.map((m) => m === 1) };
  }).sort((a, b) => b.score - a.score);
  const worst = g.result.at(-1).score;
  for (const r of g.result) r.jail = r.score === worst && g.result[0].score > worst; // tous à égalité : personne en prison
  g.sentence = g.result.some((r) => r.jail) ? draw(room, "peines", PEINES, 1)[0] : null;
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 4,
  options: { rounds: [2, 3] },
  start(room, { rounds, short }) { room.game = { n: 0, round: 0, total: short ? 1 : rounds, duos: [] }; },
  begin: newRound,
  who: { plan: suspects, ask: suspects },
  after: { plan: nextQuestion, ask: nextQuestion, result: newRound },
  put(room, msg) {
    const g = room.game;
    if (g.phase === "plan") return true;
    if (g.phase === "ask" && Number.isInteger(msg.i) && msg.i in g.story.questions[g.at][1]) return msg.i;
  },
  view(room, p) {
    const g = room.game, duo = p && g.duos.find((d) => d.includes(p.id)), v = { title: g.story.titre, playing: !!duo };
    if (duo) v.partners = duo.filter((id) => id !== p.id).map((id) => g.names.get(id));
    if (g.phase === "plan") return { ...v, story: duo ? g.story.recit : null, duos: g.duos.map((d) => d.map((id) => g.names.get(id))) };
    if (g.phase === "ask") return { ...v, at: g.at + 1, of: g.story.questions.length, question: g.story.questions[g.at][0], options: g.story.questions[g.at][1] };
    const list = duo && g.story.questions.map(([question, options], q) => ({ question, said: duo.map((id) => ({ name: g.names.get(id).name, text: options[g.answers[q].get(id)] ?? "rien" })), same: agrees(g, duo, p.id, q) }));
    return { ...v, result: g.result, sentence: g.sentence, list, gained: p?.gained };
  },
});
