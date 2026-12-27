// Jeu « Blind test » : un extrait, quatre réponses, des points selon la rapidité.
import { draw, shuffle } from "./salon.js";
import { timed } from "./chrono.js";
import { FRANCE, MONDE } from "./chansons.js";
import { findClip } from "./extraits.js";

const LISTS = { mix: [...FRANCE, ...MONDE], france: FRANCE, monde: MONDE };
const SPARE = 4; // morceaux tirés en plus, au cas où un extrait manque

export const { min, options, start, begin, view, changed, play, next } = timed({
  options: { find: ["titre", "artiste"], style: ["mix", "france", "monde"], sound: ["hote", "tous"] },
  setup: (room, { find, style, sound }) => ({ find, style, sound }),
  info: (g) => ({ title: "Blind test", find: g.find, sound: g.sound }),
  async prepare(room, g) {
    const songs = draw(room, "blindtest", LISTS[g.style], g.total + SPARE);
    const clips = await Promise.all(songs.map(findClip));
    g.list = songs.map((song, i) => ({ song, clip: clips[i] })).filter((x) => x.clip).slice(0, g.total);
    // Les morceaux qui n'ont pas servi pourront ressortir.
    for (const song of songs) if (!g.list.some((x) => x.song === song)) room.seen.blindtest.delete(song);
    if (!g.list.length) return false;
    g.total = g.list.length;
    return true;
  },
  make(g) {
    const { song, clip } = g.list[g.n - 1], [title, artist, year] = song;
    // Mauvaises réponses : même langue, époque proche, et jamais deux fois le même artiste.
    const near = (FRANCE.includes(song) ? FRANCE : MONDE).filter((s) => s[1] !== artist).sort((a, b) => Math.abs(a[2] - year) - Math.abs(b[2] - year)).slice(0, 14);
    const others = [];
    for (const s of shuffle(near)) if (others.length < 3 && !others.some((o) => o[1] === s[1])) others.push(s);
    const list = shuffle([song, ...others]), at = g.find === "artiste" ? 1 : 0;
    return { options: list.map((s) => s[at]), correct: list.indexOf(song), note: `« ${title} », ${artist}, ${year}`, clip };
  },
  ask: (q) => ({ options: q.options, audio: q.clip.audio }),
  answer: (q) => ({ correct: q.correct, note: q.note, link: q.clip.link, source: q.clip.source }),
});
