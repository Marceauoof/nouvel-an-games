// La boutique, côté serveur : vérifier les achats auprès de Google et dire quels jeux un salon peut lancer.
// Tout se règle par des variables d'environnement (voir le README). Sans elles, la boutique est fermée et tous les jeux sont gratuits.
import { createHmac, timingSafeEqual } from "node:crypto";
import { OFFRES, offreDe, debloque } from "../public/offres.js";
import { googlePlay } from "./google.js";

const HEURE = 3600_000;
const REVERIFIER = 3 * 24 * HEURE; // un achat remboursé cesse de débloquer au plus tard après ce délai
const MAX_CORPS = 20_000, MAX_ACHATS = 10, ESSAIS_MINUTE = 30;
const { BOUTIQUE, GOOGLE_PLAY_CLE, PLAY_PAQUET = "", PLAY_EMPREINTE = "" } = process.env;

let cle = null;
try { cle = JSON.parse(GOOGLE_PLAY_CLE ?? "null"); } catch { console.error("GOOGLE_PLAY_CLE n'est pas un fichier JSON valable."); }
const prete = !!(cle?.private_key && cle.client_email && cle.token_uri && PLAY_PAQUET);
export const ouverte = BOUTIQUE === "ouverte" && prete;
if (BOUTIQUE === "ouverte" && !prete) console.error("Boutique fermée : il manque GOOGLE_PLAY_CLE ou PLAY_PAQUET. Tous les jeux restent gratuits.");
const play = ouverte && googlePlay(cle, PLAY_PAQUET);

/* ---------- Droits ---------- */
// Les droits vérifiés repartent signés vers le téléphone, qui les présente en ouvrant un salon. Le serveur n'a donc rien à garder.
const secret = ouverte && createHmac("sha256", cle.private_key).update("droits de la boutique").digest();
const signer = (texte) => createHmac("sha256", secret).update(texte).digest("base64url");
function emettre(droits) {
  const texte = Buffer.from(JSON.stringify(droits)).toString("base64url");
  return `${texte}.${signer(texte)}`;
}
export function lireDroits(jeton) {
  const [texte, signature = ""] = ouverte && typeof jeton === "string" ? jeton.split(".") : [];
  if (!texte) return {};
  const attendu = Buffer.from(signer(texte)), recu = Buffer.from(signature);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return {};
  return JSON.parse(Buffer.from(texte, "base64url"));
}

/* ---------- Salons ---------- */
// droits : ce que l'hôte a débloqué. essais : les jeux payants déjà joués gratuitement par l'hôte.
export const nouveauSalon = (msg) => ({
  droits: lireDroits(msg.droits),
  essais: new Set((Array.isArray(msg.essais) ? msg.essais : []).filter((id) => typeof id === "string" && offreDe(id))),
});
export function ajouterDroits(boutique, jeton) {
  for (const [id, fin] of Object.entries(lireDroits(jeton))) boutique.droits[id] = Math.max(boutique.droits[id] ?? 0, fin);
}
export const acquis = (boutique, jeu) => !ouverte || debloque(boutique.droits, jeu);
// Raison du refus, ou rien si le jeu peut commencer.
export function refus(boutique, jeu) {
  if (!acquis(boutique, jeu) && boutique.essais.has(jeu)) return `La partie d'essai est passée. Ce jeu fait partie de l'offre « ${offreDe(jeu).nom} ».`;
}
export const vueSalon = (boutique) => (ouverte ? { droits: boutique.droits, essais: [...boutique.essais] } : undefined);

/* ---------- Achats ---------- */
// Lit un achat chez Google. Renvoie { id, fin } s'il donne un droit, { attente } s'il n'est pas encore payé.
async function verifier(achat) {
  const a = await play.lire(achat), etat = a?.purchaseStateContext?.purchaseState;
  if (etat === "PENDING") return { attente: true };
  if (etat !== "PURCHASED") return {};
  const ligne = a.productLineItem?.[0], offre = OFFRES.find((o) => o.id === ligne?.productId);
  if (!offre || ligne.productOfferDetails?.consumptionState === "CONSUMPTION_STATE_CONSUMED") return {};
  if (a.acknowledgementState !== "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED") await play.confirmer(offre.id, achat);
  if (!offre.heures) return { id: offre.id, fin: Date.now() + REVERIFIER };
  const fin = Date.parse(a.purchaseCompletionTime) + offre.heures * HEURE;
  if (fin > Date.now()) return { id: offre.id, fin };
  await play.consommer(offre.id, achat); // le pass est fini : on peut en racheter un
  return {};
}
const appels = new Map(); // adresse -> demandes depuis une minute
if (ouverte) setInterval(() => appels.clear(), 60_000).unref();
const repondre = (res, status, x) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); res.end(JSON.stringify(x)); };
async function achats(req, res) {
  const adresse = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress).split(",")[0], n = (appels.get(adresse) ?? 0) + 1;
  appels.set(adresse, n);
  if (n > ESSAIS_MINUTE) return repondre(res, 429, {});
  let jetons;
  try {
    let corps = "";
    for await (const c of req) if ((corps += c).length > MAX_CORPS) return res.writeHead(413, { Connection: "close" }).end();
    jetons = JSON.parse(corps).achats;
  } catch { return repondre(res, 400, {}); }
  if (!Array.isArray(jetons) || jetons.length > MAX_ACHATS || jetons.some((x) => typeof x !== "string" || !x || x.length > 1500)) return repondre(res, 400, {});
  const droits = {};
  let attente = false, panne = false;
  for (const r of await Promise.allSettled(jetons.map(verifier))) {
    if (r.status === "rejected") { panne = true; console.error(`Achat non vérifié : ${r.reason.message}`); continue; }
    if (r.value.attente) attente = true;
    if (r.value.id) droits[r.value.id] = Math.max(droits[r.value.id] ?? 0, r.value.fin);
  }
  repondre(res, 200, { droits, jeton: emettre(droits), attente, panne });
}

// Renvoie true si l'adresse demandée concerne la boutique.
export async function boutique(req, res, pathname) {
  if (pathname === "/boutique" && req.method === "GET") repondre(res, 200, { ouverte, fiche: ouverte ? `https://play.google.com/store/apps/details?id=${PLAY_PAQUET}` : undefined });
  else if (pathname === "/boutique/achats" && req.method === "POST") ouverte ? await achats(req, res) : repondre(res, 404, {});
  // Prouve à Android que le site et l'application vont ensemble : sans ce fichier, une barre d'adresse s'affiche et les achats ne marchent pas.
  else if (pathname === "/.well-known/assetlinks.json" && PLAY_PAQUET && PLAY_EMPREINTE) repondre(res, 200, [{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: { namespace: "android_app", package_name: PLAY_PAQUET, sha256_cert_fingerprints: PLAY_EMPREINTE.split(",").map((x) => x.trim()) },
  }]);
  else return false;
  return true;
}
