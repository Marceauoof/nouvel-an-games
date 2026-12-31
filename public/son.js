// Lecture des extraits du blind test. Un seul lecteur pour toute la page : les téléphones n'autorisent le son qu'après un appui.
const audio = new Audio();
let current = null, held = false, muted = false, broken = false, unlocked = false;

// Le volume est propre à chaque appareil, et gardé d'une partie à l'autre.
let volume = 0.8, context = null, gain = null;
try { const v = JSON.parse(localStorage.getItem("volume")); if (typeof v === "number") volume = Math.min(1, Math.max(0, v)); } catch {}
// Sur iPhone et iPad, une page ne peut pas changer le volume d'un lecteur : on fait alors passer le son par un amplificateur.
audio.volume = 0.5;
const fixed = audio.volume !== 0.5;
if (fixed) audio.crossOrigin = "anonymous"; // sans quoi l'amplificateur resterait muet
function amplify() {
  if (!fixed) return;
  if (!context) {
    try { navigator.audioSession.type = "playback"; } catch {} // sinon le bouton silencieux du téléphone coupe la musique
    context = new (window.AudioContext ?? window.webkitAudioContext)();
    gain = context.createGain();
    context.createMediaElementSource(audio).connect(gain).connect(context.destination);
    applyVolume();
  }
  if (context.state !== "running") context.resume().catch(() => {});
}
function applyVolume() {
  const level = volume ** 2; // l'oreille perçoit mieux les réglages doux ainsi
  if (gain) gain.gain.value = level; else if (!fixed) audio.volume = level;
}
applyVolume();
export function setVolume(v) {
  volume = v;
  applyVolume();
  try { localStorage.setItem("volume", JSON.stringify(v)); } catch {}
}

// Un court silence, joué au premier appui, débloque le lecteur pour toute la soirée.
function silence() {
  const n = 800, b = new DataView(new ArrayBuffer(44 + n)), text = (at, s) => [...s].forEach((c, i) => b.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); b.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); text(36, "data"); b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
}
document.addEventListener("click", () => {
  amplify();
  if (unlocked || current) return;
  audio.src = silence();
  audio.play().then(() => { unlocked = true; }, () => {});
}, true);

const start = () => audio.play().then(() => { unlocked = true; }, () => {}).finally(label);
function label() {
  const range = document.getElementById("volume");
  if (range) range.value = Math.round(volume * 100);
  const b = document.getElementById("sound");
  if (b) b.textContent = broken ? "Extrait indisponible, réessayer" : audio.paused ? "Écouter l'extrait" : "Couper le son";
}
for (const type of ["play", "pause", "ended"]) audio.addEventListener(type, label);
audio.addEventListener("error", () => { if (current) { broken = true; label(); } });

// Qui diffuse la musique : l'hôte (ou l'écran commun), ou tout le monde.
export const hears = (g, lead) => lead || g.sound === "tous";
// À appeler après chaque affichage : lance, laisse continuer ou arrête l'extrait. Il se met en pause quand quelqu'un a buzzé.
export function listen(g, lead) {
  const hold = g?.phase === "buzz", url = g?.audio && hears(g, lead) ? g.audio : null;
  if (url !== current) {
    current = url; broken = false;
    audio.pause();
    if (url) {
      audio.src = url;
      // Une personne qui revient en cours de question reprend l'extrait au bon endroit.
      const late = g.phase !== "reveal" ? (g.span - g.ms) / 1000 : 0;
      if (late > 1.5) audio.currentTime = late;
      if (!muted && !hold) start();
    }
  } else if (url && hold !== held) {
    if (hold) audio.pause(); else if (!muted) start();
  }
  held = hold;
  label();
}
export function toggleSound() {
  if (!current) return;
  if (broken) { broken = false; audio.src = current; }
  muted = !audio.paused;
  if (muted) audio.pause(); else start();
}
