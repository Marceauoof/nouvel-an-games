// Ce qui se vend, lu par le site et par le serveur. Un jeu qui n'est dans aucune extension est gratuit.
// Les identifiants sont ceux des produits à créer dans la Play Console : ne plus les changer après la première vente.
// Les prix se règlent dans la Play Console, qui les affiche dans la monnaie de chacun.
export const OFFRES = [
  { id: "menteurs", nom: "Extension Menteurs", jeux: ["piege", "alibi", "derriere"] },
  { id: "entre_potes", nom: "Extension Entre potes", jeux: ["juges", "dilemmes", "secrets", "portes"] },
  { id: "culture", nom: "Extension Culture", jeux: ["quiz", "tissus"] },
  { id: "tout", nom: "Tout débloqué", texte: "Les trois extensions, pour toujours." },
  { id: "pass_24h", nom: "Pass soirée", texte: "Tous les jeux pendant 24 heures.", heures: 24 },
];
export const offreDe = (jeu) => OFFRES.find((o) => o.jeux?.includes(jeu));
// droits : pour chaque offre achetée, l'heure jusqu'à laquelle elle est valable sans nouvelle vérification.
const valable = (droits, id) => droits?.[id] > Date.now();
export const possede = (droits, id) => valable(droits, id) || valable(droits, "tout");
export function debloque(droits, jeu) {
  const offre = offreDe(jeu);
  return !offre || [offre.id, "tout", "pass_24h"].some((id) => valable(droits, id));
}
