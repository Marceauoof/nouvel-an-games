// Dessine les scènes de « Y'a quoi derrière la porte ? » dans public/scenes/, à partir des emojis Fluent de Microsoft (licence MIT).
// Usage : télécharger le paquet npm @iconify-json/fluent-emoji-flat, puis
//   node outils/preparer-scenes.mjs chemin/vers/icons.json
import { readFile, writeFile, mkdir } from "node:fs/promises";

const { icons, aliases = {} } = JSON.parse(await readFile(process.argv[2], "utf8"));
const OUT = new URL("../public/scenes/", import.meta.url);

// Décors de 400 sur 300. Le sol commence vers y = 200.
const room = (wall, floor, extra = "") => `<path fill="${wall}" d="M0 0h400v205H0z"/><path fill="${floor}" d="M0 205h400v95H0z"/><path fill="#fff" opacity=".55" d="M0 199h400v8H0z"/>${extra}`;
const window_ = (x, sky) => `<path fill="#fff" d="M${x} 35h90v80h-90z"/><path fill="${sky}" d="M${x + 6} 41h36v68h-36zM${x + 48} 41h36v68h-36z"/>`;
const tiles = Array.from({ length: 9 }, (_, i) => `<path stroke="#fff" stroke-width="3" opacity=".6" d="M${i * 50} 0v205"/>`).join("") + [50, 100, 150].map((y) => `<path stroke="#fff" stroke-width="3" opacity=".6" d="M0 ${y}h400"/>`).join("");
const PLACES = {
  salon: room("#ffd9a8", "#b9744a", window_(290, "#8fd3ff")),
  chambre: room("#c9b8ff", "#8a6fd0", window_(30, "#26315e")),
  cuisine: room("#bfeee0", "#f3e3cf", tiles),
  bain: room("#a9dcff", "#e8f6ff", tiles),
  bureau: room("#dfe5ee", "#8d99ae", window_(155, "#8fd3ff")),
  scene: `<path fill="#3a0b1e" d="M0 0h400v300H0z"/><path fill="#ffe9b0" opacity=".35" d="M200-20 50 260h300z"/><path fill="#a9643b" d="M0 220h400v80H0z"/><path fill="#d8232f" d="M0 0h48q14 120-10 225H0z"/><path fill="#d8232f" d="M400 0h-48q-14 120 10 225h38z"/><path fill="#d8232f" d="M0 0h400v34q-25 18-50 0t-50 0-50 0-50 0-50 0-50 0-50 0-50 0z"/>`,
  plage: `<path fill="#9fe0ff" d="M0 0h400v140H0z"/><path fill="#2f9bd8" d="M0 135h400v60H0z"/><path fill="#ffe09a" d="M0 190q200-25 400 0v110H0z"/><circle cx="340" cy="50" r="26" fill="#ffd23f"/>`,
  neige: `<path fill="#a8d4f5" d="M0 0h400v210H0z"/><path fill="#d7ebfa" d="M0 205 90 90l80 90 80-110 150 135z"/><path fill="#fff" d="M0 200q200-30 400 0v100H0z"/>${[[40, 40], [110, 60], [190, 25], [260, 50], [330, 30], [370, 90], [70, 120], [300, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join("")}`,
  espace: `<path fill="#1b1f4a" d="M0 0h400v300H0z"/>${[[30, 40], [80, 90], [130, 25], [180, 70], [240, 30], [300, 85], [360, 40], [60, 150], [340, 150], [210, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}<path fill="#b9bdd0" d="M0 220q200-40 400 0v80H0z"/><ellipse cx="90" cy="262" rx="34" ry="9" fill="#9297b0"/><ellipse cx="310" cy="252" rx="26" ry="7" fill="#9297b0"/>`,
  pre: `<path fill="#aee3ff" d="M0 0h400v200H0z"/><path fill="#fff" d="M40 60q10-26 36-18 14-20 34 0 24 0 20 24H44zM270 45q10-20 30-14 12-16 28 0 20 0 16 20h-74z"/><path fill="#7ccf6b" d="M0 190q100-35 200-5t200-5v120H0z"/>`,
  rue: `<path fill="#ffc9a3" d="M0 0h400v205H0z"/><path fill="#d8795a" d="M0 40h110v165H0zM280 20h120v185H280z"/><path fill="#8fb8d8" d="M110 70h170v135H110z"/><g fill="#fff3c4"><path d="M18 60h28v34H18zM64 60h28v34H64zM18 118h28v34H18zM64 118h28v34H64zM298 42h30v36h-30zM350 42h30v36h-30zM298 104h30v36h-30zM350 104h30v36h-30zM135 92h26v30h-26zM182 92h26v30h-26zM229 92h26v30h-26z"/></g><path fill="#6d7285" d="M0 205h400v95H0z"/><path stroke="#fff" stroke-width="6" stroke-dasharray="36 26" d="M0 270h400"/>`,
};

// Nom du fichier, décor, puis chaque élément : emoji, centre x, bas y, taille, et r pour le retourner.
const SCENES = [
  ["trex-menage", "salon", ["couch-and-lamp", 90, 225, 130], ["t-rex", 235, 270, 190], ["broom", 335, 275, 110]],
  ["vache-douche", "bain", ["bathtub", 200, 280, 200], ["cow-face", 185, 215, 110], ["duck", 335, 285, 60], ["bubbles", 270, 160, 80]],
  ["pieuvre-concert", "scene", ["octopus", 200, 255, 160], ["guitar", 250, 255, 100], ["drum", 85, 270, 85], ["microphone", 130, 215, 55], ["trumpet", 325, 260, 80]],
  ["pingouins-plage", "plage", ["beach-with-umbrella", 90, 235, 140], ["penguin", 205, 275, 100], ["penguin", 290, 285, 85, "r"], ["tropical-drink", 350, 285, 50]],
  ["bonhomme-plage", "plage", ["snowman", 200, 275, 160], ["sunglasses", 200, 172, 60], ["umbrella-on-ground", 330, 265, 130], ["ice-cream", 90, 275, 70]],
  ["pere-noel-muscle", "bureau", ["santa-claus", 200, 240, 150], ["person-lifting-weights", 75, 280, 110], ["person-lifting-weights", 325, 280, 110], ["trophy", 200, 292, 60]],
  ["vampire-dentiste", "cuisine", ["man-vampire", 150, 280, 170], ["toothbrush", 270, 270, 110], ["mirror", 345, 175, 90]],
  ["astronaute-pizza", "espace", ["astronaut", 130, 275, 150], ["pizza", 240, 275, 90], ["alien", 330, 270, 110], ["flying-saucer", 300, 110, 90]],
  ["ours-the", "pre", ["bear", 100, 270, 130], ["teapot", 200, 280, 75], ["birthday-cake", 265, 285, 60], ["rabbit-face", 340, 270, 110]],
  ["fantome-lit", "chambre", ["bed", 210, 285, 220], ["ghost", 215, 205, 110], ["teddy-bear", 80, 285, 80]],
  ["crocodile-toilettes", "bain", ["toilet", 130, 280, 150], ["crocodile", 270, 285, 170], ["roll-of-paper", 60, 170, 60]],
  ["elephant-velo", "rue", ["bicycle", 200, 290, 170], ["elephant", 200, 225, 150], ["top-hat", 150, 110, 60]],
  ["singe-ordinateur", "bureau", ["desktop-computer", 255, 270, 140], ["monkey", 110, 280, 150], ["banana", 340, 285, 60]],
  ["requin-bain", "bain", ["bathtub", 200, 285, 230], ["shark", 200, 205, 140], ["candle", 350, 285, 60], ["wine-glass", 50, 285, 60]],
  ["licorne-parking", "rue", ["unicorn", 110, 285, 130], ["police-car", 285, 290, 150], ["police-officer", 210, 280, 90]],
  ["lama-coiffeur", "salon", ["barber-pole", 345, 250, 120], ["llama", 200, 285, 180], ["scissors", 90, 210, 80], ["mirror", 60, 130, 90]],
  ["robot-danse", "scene", ["robot", 125, 265, 120], ["woman-dancing", 260, 270, 150], ["mirror-ball", 200, 100, 80]],
  ["escargot-course", "pre", ["snail", 95, 270, 90], ["turtle", 215, 275, 100], ["trophy", 340, 270, 90], ["chequered-flag", 335, 160, 80]],
  ["zombie-chaton", "chambre", ["man-zombie", 130, 280, 160], ["cat", 270, 280, 110], ["yarn", 345, 285, 55]],
  ["girafe-bureau", "bureau", ["giraffe", 205, 290, 240], ["briefcase", 75, 285, 90], ["man-office-worker", 340, 285, 130]],
  ["ninja-crepes", "cuisine", ["ninja", 120, 280, 150], ["pancakes", 240, 285, 90], ["fire", 330, 285, 110], ["cooking", 330, 190, 90]],
  ["poules-tele", "salon", ["television", 300, 255, 130], ["chicken", 70, 280, 90], ["chicken", 150, 290, 90], ["popcorn", 215, 290, 60]],
  ["gorille-camping", "neige", ["tent", 100, 260, 150], ["gorilla", 235, 275, 140], ["fire", 335, 280, 80], ["hot-dog", 335, 190, 50]],
  ["princesse-boxe", "scene", ["princess", 125, 270, 140], ["boxing-glove", 200, 200, 70], ["dragon-face", 285, 265, 130]],
  ["paresseux-coureur", "pre", ["sloth", 170, 270, 150], ["trophy", 320, 275, 90], ["chequered-flag", 60, 200, 100], ["running-shoe", 235, 292, 55]],
  ["chameau-neige", "neige", ["camel", 150, 275, 180], ["snowman", 320, 275, 120], ["scarf", 85, 200, 55]],
  ["cochon-yoga", "plage", ["pig-face", 200, 245, 140], ["candle", 85, 285, 65], ["candle", 315, 285, 65], ["lotus", 200, 295, 65]],
  ["souris-braquage", "cuisine", ["cheese-wedge", 205, 270, 150], ["mouse-face", 80, 280, 90], ["mouse-face", 330, 280, 90, "r"], ["flashlight", 330, 170, 70]],
  ["kangourou-boxe", "scene", ["kangaroo", 190, 280, 190], ["boxing-glove", 85, 215, 80], ["bell", 330, 275, 70]],
  ["hibou-bibliotheque", "bureau", ["owl", 200, 240, 150], ["glasses", 200, 160, 70], ["books", 85, 285, 100], ["graduation-cap", 200, 122, 80], ["books", 325, 285, 100]],
  ["loup-grand-mere", "chambre", ["bed", 210, 285, 230], ["wolf", 160, 215, 110], ["glasses", 160, 172, 55], ["basket", 345, 285, 80]],
  ["perroquet-pirate", "plage", ["parrot", 130, 260, 140], ["pirate-flag", 330, 210, 110], ["gem-stone", 235, 285, 70], ["coin", 300, 288, 60]],
  ["chien-sushi", "cuisine", ["dog-face", 130, 260, 150], ["sushi", 265, 280, 90], ["chopsticks", 340, 230, 90], ["fish", 330, 290, 70]],
  ["bebe-moto", "rue", ["motorcycle", 270, 290, 160], ["baby", 265, 205, 110], ["police-car", 85, 290, 130]],
  ["ours-miel", "bain", ["bathtub", 200, 285, 230], ["bear", 190, 210, 130], ["honey-pot", 330, 285, 90], ["honeybee", 300, 100, 50]],
  ["lion-coiffure", "salon", ["lion", 130, 270, 160], ["mirror", 290, 230, 140], ["scissors", 225, 285, 60], ["lotion-bottle", 350, 288, 65]],
  ["grenouille-reine", "pre", ["frog", 120, 275, 120], ["crown", 120, 165, 65], ["princess", 280, 275, 150], ["red-heart", 200, 140, 60]],
  ["clown-lune", "espace", ["clown-face", 200, 260, 140], ["balloon", 90, 200, 90], ["balloon", 310, 190, 90], ["balloon", 200, 110, 90], ["flying-saucer", 335, 85, 70]],
  ["pere-noel-plage", "plage", ["beach-with-umbrella", 95, 245, 150], ["santa-claus", 220, 275, 130], ["tropical-drink", 320, 285, 75]],
  ["renard-violon", "scene", ["fox", 150, 260, 150], ["violin", 235, 270, 100], ["chicken", 325, 285, 85], ["musical-notes", 270, 130, 70]],
];

const lookup = (name) => icons[name] ?? icons[aliases[name]?.parent] ?? (() => { throw new Error(`Emoji introuvable : ${name}`); })();
await mkdir(OUT, { recursive: true });
for (const [file, place, ...items] of SCENES) {
  const body = items.map(([name, x, y, size, flip], i) => {
    // Chaque emoji garde ses propres identifiants, pour que deux dégradés ne se mélangent pas.
    const art = lookup(name).body.replace(/id="([^"]+)"/g, `id="e${i}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#e${i}-$1)`).replace(/href="#([^"]+)"/g, `href="#e${i}-$1"`);
    const k = size / 32;
    return `<g transform="translate(${flip ? x + size / 2 : x - size / 2} ${y - size}) scale(${flip ? -k : k} ${k})">${art}</g>`;
  }).join("");
  await writeFile(new URL(`${file}.svg`, OUT), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 400 300">${PLACES[place]}${body}</svg>\n`);
}
console.log(`${SCENES.length} scènes dessinées`);
