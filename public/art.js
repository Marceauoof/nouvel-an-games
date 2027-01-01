// Dessins du site, en SVG.
const SKIN = ["#ffd23f", "#8fd3ff", "#ffb3c7", "#7fe0c3", "#ff9b54", "#c9b8ff"];
const HAT = ["#2f5fe0", "#0f8f80", "#d81e6b", "#3a0b1e", "#8a1c4a", "#ffd23f"];
const EYES = [
  '<circle cx="38" cy="60" r="5"/><circle cx="62" cy="60" r="5"/>',
  '<path d="M31 62q7-9 14 0M55 62q7-9 14 0" fill="none" stroke="#3a0b1e" stroke-width="4" stroke-linecap="round"/>',
  '<circle cx="38" cy="60" r="5"/><path d="M55 61h14" stroke="#3a0b1e" stroke-width="4.5" stroke-linecap="round"/>',
];
const MOUTH = ['<path d="M36 74q14 14 28 0z"/>', '<path d="M38 76q12 9 24 0" fill="none" stroke="#3a0b1e" stroke-width="4" stroke-linecap="round"/>', '<ellipse cx="50" cy="78" rx="7" ry="8"/>'];
const TOP = [
  (c) => `<path d="M50 2 72 41Q50 32 28 41z" fill="${c}"/><path d="M50 2 72 41Q64 37 57 36z" fill="#3a0b1e" opacity=".2"/><circle cx="50" cy="5" r="6" fill="#fff6ee"/>`,
  (c) => `<path d="M31 8h38l-3 30H34z" fill="${c}"/><path d="M58 8h11l-3 30h-8z" fill="#3a0b1e" opacity=".2"/><rect x="20" y="33" width="60" height="8" rx="4" fill="${c}"/><path d="M33.500 26h33l-.7 7H34.200z" fill="#fff6ee"/>`,
  (c) => `<path d="M26 40 22 14l15 11L50 8l13 17 15-11-4 26Q50 32 26 40z" fill="${c}"/><circle cx="50" cy="8" r="4.500" fill="#fff6ee"/><circle cx="22" cy="14" r="4" fill="#fff6ee"/><circle cx="78" cy="14" r="4" fill="#fff6ee"/>`,
  (c) => `<path d="M24 42Q24 12 50 12t26 30Q50 33 24 42z" fill="${c}"/><circle cx="50" cy="11" r="8" fill="#fff6ee"/><path d="M22 43q28-12 56 0" fill="none" stroke="#fff6ee" stroke-width="8" stroke-linecap="round"/>`,
];
// La tête d'un joueur : un numéro donne un dessin, une adresse donne sa photo.
const hidden = new Set(); // photos signalées ici : on montre une tête dessinée à la place
export const hidePhoto = (src) => { hidden.add(src); };
const drawn = (i) => (hidden.has(i) ? i.charCodeAt(i.length - 1) % 12 : i);
export const avatar = (who) => face(drawn(who));
const face = (i) => typeof i === "string" ? `<img class="av" src="${i.replace(/[&<>"']/g, "")}" alt="" decoding="sync">` : `<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="64" r="34" fill="${SKIN[i % 6]}"/><path d="M71 37a34 34 0 0 1-41 54A36 36 0 0 0 71 37z" fill="#3a0b1e" opacity=".12"/><g fill="#3a0b1e">${EYES[i % 3]}${MOUTH[(i + (i / 3 | 0)) % 3]}</g>${TOP[i % 4](HAT[(i + (i / 6 | 0)) % 6])}</svg>`;

// Boule à facettes : chaque facette est projetée sur la sphère et éclairée depuis le haut à gauche.
export function discoBall() {
  const R = 200, rad = Math.PI / 180, step = 12;
  const at = (la, lo) => [R * Math.cos(la * rad) * Math.sin(lo * rad), -R * Math.sin(la * rad)];
  const mix = (a, b, t) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join()})`;
  const dark = [92, 16, 52], mid = [255, 143, 163], light = [255, 246, 238];
  let s = "";
  for (let la = -84; la < 84; la += step) for (let lo = -90; lo < 90; lo += step) {
    const a = la + step / 2, o = lo + step / 2;
    const lit = -0.5 * Math.cos(a * rad) * Math.sin(o * rad) + 0.55 * Math.sin(a * rad) + 0.67 * Math.cos(a * rad) * Math.cos(o * rad);
    const noise = Math.abs(Math.sin(la * 12.9 + lo * 78.2) * 43758.5) % 1;
    const v = Math.min(1, Math.max(0, lit * 0.85 + (noise - 0.5) * 0.45));
    const fill = noise > 0.93 ? "#ffd23f" : noise < 0.06 ? "#8fd3ff" : v < 0.5 ? mix(dark, mid, v * 2) : mix(mid, light, v * 2 - 1);
    const pts = [at(la, lo), at(la, lo + step), at(la + step, lo + step), at(la + step, lo)].map((p) => p.map((n) => n.toFixed(1)).join()).join(" ");
    s += `<polygon points="${pts}" fill="${fill}"/>`;
  }
  const star = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.12-.12 1 0 .12.12 0 1-.12.12-1 0-.12-.12 0-1z" fill="#fff"/>`;
  return `<svg class="ball" viewBox="-230 -620 460 850" aria-hidden="true"><path d="M0-620V-222" stroke="#3a0b1e" stroke-width="5"/><circle r="201" fill="#3a0b1e"/><g stroke="#3a0b1e" stroke-width="2.500" stroke-linejoin="round">${s}</g><path d="M-26-196h52l-7-30h-38z" fill="#3a0b1e"/>${star(-85, -95, 62)}${star(70, 20, 34)}${star(-20, 110, 26)}</svg>`;
}
// Reflets de la boule sur le mur.
export const spots = () => {
  let s = "";
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, d = 13 + 9.5 * Math.sqrt(i) * 1.5;
    const x = 50 + d * Math.cos(a) * 1.1, y = 45 + d * Math.sin(a) * 0.8;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1 + d / 45).toFixed(2)}" ry="${(0.7 + d / 90).toFixed(2)}" transform="rotate(${(a * 57.3).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return `<svg class="spots" viewBox="0 0 100 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#ff7a5c">${s}</g></svg>`;
};
