// Jeu « Le pire duo va en prison » : deux duos complètent un alibi à trous. Un suspect de chaque groupe est interrogé, à tour de rôle, puis on inverse avec les deux autres.
// Les inspecteurs ont leur espace : ils préparent les questions surprises, suivent les réponses et rendent le verdict.
import { online, face, draw, shuffle, plain, send } from "./salon.js";
import { award } from "./points.js";
import { staged, enter, inRoom, cleanText } from "./etapes.js";
import { ALIBIS, PEINES } from "./textes-squeezie.js";

const PLAN_MS = 180_000, ASK_MS = 25_000, QUESTIONS = 10, SAME = 200, BEST = 500;
// Une question préparée par trou de l'alibi (six dans ceux du site), puis des surprises pour arriver à dix.
const INTRO = "Un crime a été commis, et tout vous accuse. Vous dites avoir un alibi : nous allons voir s'il tient."; // pour un alibi ajouté sans intro
const prepared = (g) => g.story.questions.length;
const has = (g, id) => g.duos.some((d) => d.includes(id));
const suspects = (room) => online(room).filter((p) => has(room.game, p.id));
// at compte les réponses d'un passage : groupe A, groupe B, puis la question suivante.
const speaker = (g) => g.duos[g.at % 2][g.pass];
const question = (g) => Math.floor(g.at / 2);
const isInspector = (g, p) => !!p && g.inspectors.includes(p.id);
const isJudge = (g, p, lead) => (g.inspectors.length ? isInspector(g, p) : lead);

// L'hôte inspecte s'il l'a choisi, qu'il a son propre téléphone et qu'il reste quatre suspects sans lui.
const hostInspects = (room) => room.game.judge === "host" && online(room).length > 4 && !!room.players.get(room.chief)?.ws;
const candidates = (room) => online(room).filter((p) => !hostInspects(room) || p.id !== room.chief);
// Les équipes qui peuvent envoyer un duo.
const crews = (room) => {
  const list = Array.from({ length: room.teams }, (_, team) => ({ team, members: candidates(room).filter((p) => p.team === team) })).filter((t) => t.members.length > 1);
  return list.length > 1 ? list : [];
};
// Ceux qui sont passés le moins souvent d'abord.
const rested = (list, turns, key) => shuffle([...list]).sort((a, b) => (turns.get(key(a)) ?? 0) - (turns.get(key(b)) ?? 0));
const passed = (turns, key) => turns.set(key, (turns.get(key) ?? 0) + 1);

function newRound(room) {
  const g = room.game, here = online(room);
  if (g.round >= g.total || here.length < 4) return enter(room, "end");
  g.round++;
  // Avec des équipes, deux d'entre elles envoient chacune deux représentants. Sinon, les quatre suspects sont tirés au sort.
  const teams = rested(crews(room), g.teamTurns, (t) => t.team).slice(0, 2);
  const four = teams.length ? teams.flatMap((t) => rested(t.members, g.turns, (p) => p.id).slice(0, 2)) : shuffle(rested(candidates(room), g.turns, (p) => p.id).slice(0, 4));
  for (const p of four) passed(g.turns, p.id);
  for (const t of teams) passed(g.teamTurns, t.team);
  g.teams = teams.map((t) => t.team);
  // Les équipes qui ne jouent pas inspectent ; s'il n'y en a pas, tous ceux qui ne sont pas suspects.
  const others = here.filter((p) => !four.includes(p)), away = teams.length ? others.filter((p) => !g.teams.includes(p.team)) : [];
  g.inspectors = (hostInspects(room) ? [room.players.get(room.chief)] : away.length ? away : others).map((p) => p.id);
  const story = draw(room, "alibis", ALIBIS, 1)[0];
  Object.assign(g, {
    duos: [four.slice(0, 2), four.slice(2)].map((d) => d.map((p) => p.id)), names: new Map(four.map((p) => [p.id, face(p)])),
    story, notes: [0, 1].map(() => Array(story.questions.length).fill("")),
    questions: [...story.questions, ...shuffle([...story.surprises]).slice(0, QUESTIONS - story.questions.length)], pass: 0, at: 0, said: new Map(four.map((p) => [p.id, []])),
  });
  g.spare = g.questions.slice(prepared(g));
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
  options: { rounds: [1, 2, 3], judge: ["others", "host"] },
  start(room, { rounds, judge, short }) {
    const g = room.game = { n: 0, round: 0, judge, turns: new Map(), teamTurns: new Map() };
    // Assez d'affaires pour que chaque équipe passe au moins une fois.
    g.total = Math.max(short ? 1 : rounds, Math.ceil(crews(room).length / 2));
  },
  begin: newRound,
  who: { plan: suspects, ask: (room) => online(room).filter((p) => p.id === speaker(room.game)) },
  after: { plan: (room) => enter(room, "intro"), intro: (room) => enter(room, "call"), call: (room) => enter(room, "ask", ASK_MS), ask: heard, verdict: judge, result: newRound },
  put(room, msg, p, lead) {
    const g = room.game;
    if (g.phase === "plan" && p && has(g, p.id)) {
      if (!("hole" in msg)) return true;
      if (!Number.isInteger(msg.hole) || msg.hole < 0 || msg.hole >= prepared(g)) return;
      const d = g.duos.findIndex((x) => x.includes(p.id)), text = cleanText(msg.text, 40);
      g.notes[d][msg.hole] = text;
      for (const id of g.duos[d]) if (id !== p.id) send(room.players.get(id)?.ws, { t: "hole", n: g.n, i: msg.hole, text });
    } else if (g.phase === "plan" && isInspector(g, p)) {
      // Une question effacée redevient celle du site.
      if (!Number.isInteger(msg.hole) || msg.hole < 0 || msg.hole >= g.spare.length) return;
      const text = cleanText(msg.text, 90) || g.spare[msg.hole];
      g.questions[prepared(g) + msg.hole] = text;
      for (const id of g.inspectors) if (id !== p.id) send(room.players.get(id)?.ws, { t: "hole", n: g.n, i: msg.hole, text });
    } else if (g.phase === "intro" && isJudge(g, p, lead)) enter(room, "call");
    else if (g.phase === "call" && isJudge(g, p, lead)) enter(room, "ask", ASK_MS);
    else if (g.phase === "ask") return cleanText(msg.text, 40);
    else if (g.phase === "verdict" && isJudge(g, p, lead)) {
      if (!("i" in msg)) return void judge(room);
      const d = Math.floor(msg.i / 100), q = msg.i % 100;
      if (typeof g.same[d]?.[q] !== "boolean") return;
      g.same[d][q] = !g.same[d][q];
      enter(room, "verdict");
    }
  },
  // Sans l'un des quatre suspects, l'affaire est relancée. Sans aucun inspecteur, l'hôte prend le relais.
  left(room) {
    const g = room.game;
    g.inspectors = g.inspectors.filter((id) => inRoom(room, id));
    if (g.phase === "result" || g.duos.flat().every((id) => inRoom(room, id))) return false;
    g.round--;
    newRound(room);
    return true;
  },
  view(room, p) {
    const g = room.game, d = p ? g.duos.findIndex((x) => x.includes(p.id)) : -1, name = (id) => g.names.get(id);
    const v = { title: g.story.titre, duos: g.duos.map((x) => x.map(name)), group: d < 0 ? null : d, from: g.teams, inspectors: g.inspectors.map((id) => room.players.get(id)).filter(Boolean).map((x) => ({ ...face(x), team: x.team })), judging: isInspector(g, p) };
    if (g.phase === "plan" && v.judging) return { ...v, prepared: g.story.questions, surprises: g.questions.slice(prepared(g)) };
    if (g.phase === "plan") return d < 0 ? v : { ...v, partner: name(g.duos[d].find((id) => id !== p.id)), story: g.story.recit, prepared: g.story.questions, notes: g.notes[d] };
    if (g.phase === "intro") return { ...v, intro: g.story.intro || INTRO };
    // Les deux suspects qui attendent dehors ne doivent voir ni les questions ni les réponses.
    if (g.phase === "call" || g.phase === "ask") {
      v.pass = g.pass; v.inside = g.duos.map((x) => name(x[g.pass])); v.outside = g.duos.map((x) => name(x[1 - g.pass]));
      v.away = d >= 0 && g.duos[d][1 - g.pass] === p.id;
      if (g.phase === "ask" && !v.away) Object.assign(v, { at: question(g) + 1, of: g.questions.length, question: g.questions[question(g)], surprise: question(g) >= prepared(g), turn: name(speaker(g)), side: g.at % 2 });
      // Le dossier ne part que chez les inspecteurs : le deuxième passage ne doit pas entendre parler du premier.
      if (v.judging) v.file = g.questions.map((q, k) => ({ question: q, surprise: k >= prepared(g), said: g.duos.map((x) => x.map((id) => g.said.get(id)[k] ?? null)) }));
      return v;
    }
    v.lines = g.duos.map((x, i) => g.questions.map((q, k) => ({ question: q, surprise: k >= prepared(g), said: x.map((id) => ({ name: name(id).name, text: g.said.get(id)[k] || "rien" })), same: g.same[i][k] })));
    if (g.phase === "result") Object.assign(v, { scores: g.scores, jail: g.jail, sentence: g.sentence, gained: d < 0 ? null : p.gained });
    return v;
  },
});
