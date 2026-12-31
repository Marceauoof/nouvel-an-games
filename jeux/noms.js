// Noms d'équipe tirés au hasard : un nom et un adjectif, tous au masculin pluriel pour s'accorder.
import { pick } from "./salon.js";

export const NOMS = [
  "Pingouins", "Lamas", "Ratons laveurs", "Castors", "Flamants", "Hiboux", "Homards", "Dragons", "Pandas", "Hérissons", "Yétis", "Vikings",
  "Pirates", "Ninjas", "Cosmonautes", "Fantômes", "Robots", "Cornichons", "Croissants", "Cactus", "Bouchons", "Confettis", "Petits fours", "Chapons",
  "Sapins", "Pyjamas", "Canards", "Koalas", "Escargots", "Poneys", "Lutins", "Sorciers", "Marsouins", "Bretzels", "Glaçons", "Karaokés",
  "Morses", "Suricates", "Paresseux", "Bigorneaux", "Tatous", "Wombats", "Toucans", "Chamois", "Cachalots", "Moustiques", "Samouraïs", "Chevaliers",
  "Zombies", "Gladiateurs", "Magiciens", "Radis", "Poireaux", "Marrons", "Macarons", "Kebabs", "Nachos", "Traîneaux", "Réveils", "Parapluies",
];
export const ADJECTIFS = [
  "givrés", "déchaînés", "masqués", "volants", "pailletés", "turbulents", "insomniaques", "magnétiques", "survoltés", "galactiques", "distingués",
  "farceurs", "invincibles", "chanceux", "festifs", "mystérieux", "dansants", "élégants", "ronfleurs", "cosmiques", "explosifs", "rebelles",
  "affamés", "légendaires", "intrépides", "endiablés", "moustachus", "chatouilleux", "fluorescents", "bavards",
  "sauvages", "supersoniques", "surgelés", "rigolards", "téméraires", "étincelants", "enragés", "clandestins", "gourmands", "décoiffés", "imprévisibles", "héroïques",
  "électriques", "somnambules", "bondissants", "maladroits", "diaboliques", "parfumés", "incompris", "intergalactiques",
];
// Deux équipes d'un même salon ne partagent ni leur nom ni leur adjectif.
export function teamName(others) {
  const free = (list) => pick(list.filter((w) => !others.some((o) => o?.startsWith(`${w} `) || o?.endsWith(` ${w}`))));
  return `${free(NOMS)} ${free(ADJECTIFS)}`;
}
