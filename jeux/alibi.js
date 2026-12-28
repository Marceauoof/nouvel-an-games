// Jeu « Le pire duo va en prison » : deux duos complètent un alibi à trous. Un suspect de chaque groupe est interrogé, à tour de rôle, puis on inverse avec les deux autres.
import { online, face, draw, shuffle, plain, send } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, cleanText } from "./etapes.js";
import { ALIBIS, PEINES } from "./textes-squeezie.js";

const PLAN_MS = 120_000, ASK_MS = 25_000, PREPARED = 4, SURPRISES = 3, SAME = 300, BEST = 500;
const has = (g, id) => g.duos.some((d) => d.includes(id));
const suspects = (room) => online(room).filter((p) => has(room.game, p.id));
// at compte les réponses d'un passage : groupe A, groupe B, puis la question suivante.
const speaker = (g) => g.duos[g.at % 2][g.pass];
const question = (g) => Math.floor(g.at / 2);
const isJudge = (g, p, lead) => (g.inspector ? p?.id === g.inspector : lead);

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 4) return enter(room, "end");
  g.round++;
  // Ceux qui ont été suspects le moins souvent passent d'abord ; l'inspecteur est tiré parmi les autres.
  const line = shuffle([...here]).sort((a, b) => (g.turns.get(a.id) ?? 0) - (g.turns.get(b.id) ?? 0));
  const four = shuffle(line.slice(0, 4));
  for (const p of four) g.turns.set(p.id, (g.turns.get(p.id) ?? 0) + 1);
  const story = draw(room, "alibis", ALIBIS, 1)[0];
  Object.assign(g, {
    duos: [four.slice(0, 2), four.slice(2)].map((d) => d.map((p) => p.id)), names: new Map(four.map((p) => [p.id, face(p)])),
    inspector: line[4]?.id ?? null, story, notes: [0, 1].map(() => Array(PREPARED).fill("")),
    questions: [...story.questions, ...shuffle([...story.surprises]).slice(0, SURPRISES)], pass: 0, at: 0, said: new Map(four.map((p) => [p.id, []])),
  });
  enter(room, "plan", PLAN_MS);
}
function heard(room) {
  const g = room.game;
  g.said.get(speaker(g))[question(g)] = g.done.get(speaker(g)) ?? "";
  g.at++;
  if (question(g) < g.questions.length) return enter(room, "ask", ASK_MS);
  if (g.pass === 0) { g.pass = 1; g.at = 0; return enter(room, "call"); }
  // Le site compare d'abord, l'inspecteur corrige : « au ciné » et « cinéma » veulent dire la même chose.
  g.same = g.duos.map(([a, b]) => g.questions.map((_, q) => { const x = plain(g.said.get(a)[q]); return !!x && x === plain(g.said.get(b)[q]); }));
  enter(room, "verdict");
}
function judge(room) {
  const g = room.game, scores = g.same.map((list) => list.filter(Boolean).length), best = Math.max(...scores), tie = scores[0] === scores[1];
  for (const p of room.players.values()) p.gained = 0;
  g.duos.forEach((duo, d) => { for (const id of duo) if (inRoom(room, id)) award(room.players.get(id), SAME * scores[d] + (!tie && scores[d] === best ? BEST : 0)); });
  g.scores = scores;
  g.jail = tie ? null : scores.indexOf(Math.min(...scores));
  g.sentence = tie ? null : draw(room, "peines", PEINES, 1)[0];
  enter(room, "result");
}

export const { min, options, start, begin, view, changed, play, next } = staged({
  min: 4,
  options: { rounds: [1, 2, 3] },
  start(room, { rounds, short }) { room.game = { n: 0, round: 0, total: short ? 1 : rounds, turns: new Map() }; },
  begin: newRound,
  who: { plan: suspects, ask: (room) => online(room).filter((p) => p.id === speaker(room.game)) },
  after: { plan: (room) => enter(room, "call"), call: (room) => enter(room, "ask", ASK_MS), ask: heard, verdict: judge, result: newRound },
  put(room, msg, p, lead) {
    const g = room.game;
    if (g.phase === "plan" && p && has(g, p.id)) {
      if (!("hole" in msg)) return true;
      if (!Number.isInteger(msg.hole) || msg.hole < 0 || msg.hole >= PREPARED) return;
      const d = g.duos.findIndex((x) => x.includes(p.id)), text = cleanText(msg.text, 40);
      g.notes[d][msg.hole] = text;
      for (const id of g.duos[d]) if (id !== p.id) send(room.players.get(id)?.ws, { t: "hole", n: g.n, i: msg.hole, text });
    } else if (g.phase === "call" && isJudge(g, p, lead)) enter(room, "ask", ASK_MS);
    else if (g.phase === "ask") return cleanText(msg.text, 40);
    else if (g.phase === "verdict" && isJudge(g, p, lead)) {
      if (!("i" in msg)) return void judge(room);
      const d = Math.floor(msg.i / 100), q = msg.i % 100;
      if (typeof g.same[d]?.[q] !== "boolean") return;
      g.same[d][q] = !g.same[d][q];
      enter(room, "verdict");
    }
  },
  // Sans l'un des quatre suspects, l'affaire est relancée. Sans inspecteur, l'hôte prend le relais.
  left(room) {
    const g = room.game;
    if (g.inspector && !inRoom(room, g.inspector)) g.inspector = null;
    if (g.phase === "result" || g.duos.flat().every((id) => inRoom(room, id))) return false;
    g.round--;
    newRound(room);
    return true;
  },
  view(room, p) {
    const g = room.game, d = p ? g.duos.findIndex((x) => x.includes(p.id)) : -1, name = (id) => g.names.get(id);
    const v = { title: g.story.titre, duos: g.duos.map((x) => x.map(name)), group: d < 0 ? null : d, inspector: g.inspector ? face(room.players.get(g.inspector)) : null, judging: !!p && p.id === g.inspector };
    if (g.phase === "plan") return d < 0 ? v : { ...v, partner: name(g.duos[d].find((id) => id !== p.id)), story: g.story.recit, prepared: g.story.questions, notes: g.notes[d] };
    // Les deux suspects qui attendent dehors ne doivent voir ni les questions ni les réponses.
    if (g.phase === "call" || g.phase === "ask") {
      v.pass = g.pass; v.inside = g.duos.map((x) => name(x[g.pass])); v.outside = g.duos.map((x) => name(x[1 - g.pass]));
      v.away = d >= 0 && g.duos[d][1 - g.pass] === p.id;
      if (g.phase === "ask" && !v.away) Object.assign(v, { at: question(g) + 1, of: g.questions.length, question: g.questions[question(g)], surprise: question(g) >= PREPARED, turn: name(speaker(g)), side: g.at % 2 });
      return v;
    }
    v.lines = g.duos.map((x, i) => g.questions.map((q, k) => ({ question: q, surprise: k >= PREPARED, said: x.map((id) => ({ name: name(id).name, text: g.said.get(id)[k] || "rien" })), same: g.same[i][k] })));
    if (g.phase === "result") Object.assign(v, { scores: g.scores, jail: g.jail, sentence: g.sentence, gained: d < 0 ? null : p.gained });
    return v;
  },
});
