// Lecture des extraits du blind test. Un seul lecteur pour toute la page : les téléphones n'autorisent le son qu'après un appui.
const audio = new Audio();
let current = null, muted = false, broken = false, unlocked = false;

// Un court silence, joué au premier appui, débloque le lecteur pour toute la soirée.
function silence() {
  const n = 800, b = new DataView(new ArrayBuffer(44 + n)), text = (at, s) => [...s].forEach((c, i) => b.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); b.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); text(36, "data"); b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
}
document.addEventListener("click", () => {
  if (unlocked || current) return;
  audio.src = silence();
  audio.play().then(() => { unlocked = true; }, () => {});
}, true);

const start = () => audio.play().then(() => { unlocked = true; }, () => {}).finally(label);
function label() {
  const b = document.getElementById("sound");
  if (b) b.textContent = broken ? "Extrait indisponible, réessayer" : audio.paused ? "Écouter l'extrait" : "Couper le son";
}
for (const type of ["play", "pause", "ended"]) audio.addEventListener(type, label);
audio.addEventListener("error", () => { if (current) { broken = true; label(); } });

// Qui diffuse la musique : l'hôte (ou l'écran commun), ou tout le monde.
export const hears = (g, lead) => lead || g.sound === "tous";
// À appeler après chaque affichage : lance, laisse continuer ou arrête l'extrait.
export function listen(g, lead) {
  const url = g?.audio && hears(g, lead) ? g.audio : null;
  if (url !== current) {
    current = url; broken = false;
    audio.pause();
    if (url) {
      audio.src = url;
      // Une personne qui revient en cours de question reprend l'extrait au bon endroit.
      const late = g.phase === "question" ? (g.span - g.ms) / 1000 : 0;
      if (late > 1.5) audio.currentTime = late;
      if (!muted) start();
    }
  }
  label();
}
export function toggleSound() {
  if (!current) return;
  if (broken) { broken = false; audio.src = current; }
  muted = !audio.paused;
  if (muted) audio.pause(); else start();
}
