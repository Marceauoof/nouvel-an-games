// Les signalements de joueurs, gardés en mémoire pour l'espace admin. Ils disparaissent au redémarrage du site.
const MAX = 200;
export const MOTIFS = ["photo", "prenom", "texte", "comportement"];
const list = [];
// Ajoute un signalement. Renvoie combien de personnes différentes ont signalé la photo de ce joueur.
export function report(room, from, target, motif) {
  const seen = (target.reports ??= new Map());
  const key = `${from} ${motif}`;
  if (!seen.has(key)) {
    seen.set(key, motif);
    list.unshift({ at: Date.now(), salon: room.code, nom: target.name, motif });
    list.length = Math.min(list.length, MAX);
  }
  return [...seen.values()].filter((m) => m === "photo").length;
}
export const all = () => list;
