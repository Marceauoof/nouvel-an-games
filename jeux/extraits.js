// Cherche l'extrait de 30 secondes d'un morceau chez Deezer, sinon chez Apple. Rien n'est copié sur le site : chaque appareil lit l'extrait chez eux.
import { plain } from "./salon.js";

const WAIT_MS = 5000;
const ALTERED = /\b(live|remix|karaok[eé]|instrumental|acoustic|acoustique|cover|sped up|slowed|medley)\b/i;

const SOURCES = [
  {
    name: "Deezer",
    url: (q) => `https://api.deezer.com/search?limit=25&q=${q}`,
    read: (json) => (json.data ?? []).map((t) => ({ title: t.title, short: t.title_short, artist: t.artist?.name, audio: t.preview, link: t.link, album: t.album?.title })),
  },
  {
    name: "Apple Music",
    url: (q) => `https://itunes.apple.com/search?country=FR&media=music&entity=song&limit=25&term=${q}`,
    read: (json) => (json.results ?? []).map((t) => ({ title: t.trackName, short: t.trackName, artist: t.artistName, audio: t.previewUrl, link: t.trackViewUrl, album: t.collectionName })),
  },
];
const https = (url) => typeof url === "string" && url.startsWith("https://");

// « Titre (feat. X) » et « Titre » sont le même morceau, « Titre 2 » non.
const bare = (s) => plain(String(s ?? "").replace(/\s*[([].*?[)\]]\s*/g, " "));
const band = (s) => `${plain(s).replace(/^the /, "")} `;
// On n'accepte que l'artiste d'origine, sans reprise ni version remaniée : le son doit correspondre à la réponse.
export function choose(list, { title, artist, album }) {
  const t = bare(title), a = band(artist);
  const good = list.filter((x) => https(x.audio) && !ALTERED.test(x.title) && band(x.artist).startsWith(a) && bare(x.short) === t && (!album || plain(x.album).includes(plain(album))));
  const exact = (x) => plain(x.title) === plain(title), clean = (x) => !ALTERED.test(x.album ?? "");
  return good.find((x) => exact(x) && clean(x)) ?? good.find(clean) ?? good[0];
}
export async function findClip(song) {
  const q = encodeURIComponent([song.artist, song.title, song.album].filter(Boolean).join(" "));
  for (const { name, url, read } of SOURCES) {
    try {
      const res = await fetch(url(q), { signal: AbortSignal.timeout(WAIT_MS) });
      const hit = res.ok && choose(read(await res.json()), song);
      if (hit) return { audio: hit.audio, link: https(hit.link) ? hit.link : null, source: name };
    } catch {} // source en panne ou trop lente : on essaie la suivante
  }
  return null;
}
