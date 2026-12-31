// Jeu « Blind test » : un extrait, quatre réponses, des points selon la rapidité.
import { draw, shuffle } from "./salon.js";
import { timed } from "./chrono.js";
import { FRANCE, MONDE } from "./chansons.js";
import { FILMS, SERIES, JEUX, ANIMES, DESSINS } from "./oeuvres.js";
import { findClip } from "./extraits.js";

const song = (kind, [title, artist, year]) => ({ kind, title, artist, year });
const work = (kind, [work, title, artist, album]) => ({ kind, work, title, artist, album });
const SONGS = { france: FRANCE, monde: MONDE }, WORKS = { films: FILMS, series: SERIES, jeux: JEUX, animes: ANIMES, dessins: DESSINS };
// Les listes peuvent changer depuis l'espace admin : on les relit à chaque fois, avec toujours le même objet pour la même ligne.
const made = new WeakMap();
const once = (row, make) => made.get(row) ?? (made.set(row, make()), made.get(row));
const ofKind = (k) => (SONGS[k] ? SONGS[k].map((row) => once(row, () => song(k, row))) : WORKS[k].map((row) => once(row, () => work(k, row))));
const GROUPS = { mix: Object.keys(SONGS), ecrans: Object.keys(WORKS), tout: [...Object.keys(SONGS), ...Object.keys(WORKS)] };
const listOf = (style) => (GROUPS[style] ?? [style]).flatMap(ofKind);
const ASK = { films: "C'est quel film ?", series: "C'est quelle série ?", jeux: "C'est quel jeu vidéo ?", animes: "C'est quel animé ?", dessins: "C'est quel dessin animé ?", titre: "Quel est ce morceau ?", artiste: "Qui chante ?" };
// « Naruto » et « Naruto Shippuden » ne vont pas ensemble : on ne saurait pas lequel choisir.
const twins = (a, b) => a.startsWith(b) || b.startsWith(a);
const FRESH_MS = 10 * 60_000; // les liens de Deezer expirent au bout d'un quart d'heure : on les renouvelle avant
const SPARE = 4; // morceaux tirés en plus, au cas où un extrait manque

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: { find: ["titre", "artiste"], style: ["mix", "france", "monde", "films", "series", "jeux", "animes", "dessins", "ecrans", "tout"], sound: ["hote", "tous"] },
  setup: (room, { find, style, sound }) => ({ find, style, sound }),
  info: (g) => ({ title: "Blind test", sound: g.sound }),
  async prepare(room, g) {
    const first = !g.list, done = first ? [] : g.list.slice(0, g.n);
    const picks = first ? draw(room, "blindtest", listOf(g.style), g.total + SPARE) : g.list.slice(g.n).map((x) => x.song);
    const clips = await Promise.all(picks.map(findClip));
    const found = picks.map((song, i) => ({ song, clip: clips[i] })).filter((x) => x.clip).slice(0, g.total - done.length);
    // Les morceaux qui n'ont pas servi pourront ressortir.
    for (const song of picks) if (!found.some((x) => x.song === song)) room.seen.blindtest.delete(song);
    if (!found.length) return false;
    g.list = [...done, ...found];
    g.fresh = Date.now() + FRESH_MS;
    g.total = g.list.length;
    return true;
  },
  make(g) {
    const { song, clip } = g.list[g.n - 1], { kind, work, title, artist, year } = song;
    const name = (s) => (work ? s.work : g.find === "artiste" ? s.artist : s.title);
    // Mauvaises réponses : même genre ou même langue, époque proche pour les chansons, et jamais deux fois le même artiste.
    let near = ofKind(kind).filter((s) => s !== song && (work || s.artist !== artist));
    if (!work) near = near.sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year)).slice(0, 14);
    const list = [song];
    for (const s of shuffle(near)) if (list.length < 4 && !list.some((o) => twins(name(o), name(s)) || (!work && o.artist === s.artist))) list.push(s);
    shuffle(list);
    return { target: ASK[work ? kind : g.find], options: list.map(name), correct: list.indexOf(song), note: `« ${title} », ${artist}${year ? `, ${year}` : ""}`, clip };
  },
  ask: (q) => ({ target: q.target, options: q.options, audio: q.clip.audio }),
  answer: (q) => ({ correct: q.correct, note: q.note, link: q.clip.link, source: q.clip.source }),
});
