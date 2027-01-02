// La boutique, côté téléphone. Les achats passent par Google Play, donc seulement dans l'application Android.
import { esc } from "./commun.js";
import { OFFRES, offreDe, possede, debloque } from "./offres.js";

const MAGASIN = "https://play.google.com/billing";
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const garder = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let ouverte = false, fiche = "", magasin = null, prix = new Map(), change = () => {};
let achat = lire("achats") ?? { droits: {}, jeton: null }; // la dernière réponse du serveur
export const boutiqueOuverte = () => ouverte;
export const monJeton = () => (ouverte ? achat.jeton : null);
export const mesEssais = () => (ouverte ? lire("essais") ?? [] : []);
export const noterEssai = (jeu) => garder("essais", [...new Set([...mesEssais(), jeu])]);

// salon : ce que dit le serveur pour ce salon. Sans salon, à l'accueil, on regarde les achats de ce téléphone.
const droitsDe = (salon) => salon?.droits ?? achat.droits, essaisDe = (salon) => salon?.essais ?? mesEssais();
// "essai" : une partie gratuite reste. "ferme" : il faut acheter. Rien : le jeu est libre.
export const verrou = (jeu, salon) => (!ouverte || debloque(droitsDe(salon), jeu) ? "" : essaisDe(salon).includes(jeu) ? "ferme" : "essai");
export const offreDuJeu = (jeu) => offreDe(jeu)?.nom;

export async function ouvrirBoutique(quandChange) {
  change = quandChange;
  try { ({ ouverte, fiche = "" } = await (await fetch("/boutique")).json()); } catch { return; }
  if (!ouverte) return;
  try { magasin = await window.getDigitalGoodsService?.(MAGASIN) ?? null; } catch { magasin = null; } // pas dans l'application
  change();
  await restaurer();
}
async function envoyer(achats) {
  const r = await fetch("/boutique/achats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ achats }) });
  if (!r.ok) throw new Error(r.status);
  const m = await r.json();
  // Google ne répond pas : on garde les droits déjà connus plutôt que de tout fermer.
  if (!m.panne || Object.keys(m.droits).length) { achat = { droits: m.droits, jeton: Object.keys(m.droits).length ? m.jeton : null }; garder("achats", achat); change(); }
  return m;
}
// Relit les achats du compte Google Play : au lancement, sur un nouveau téléphone, ou après un remboursement.
async function restaurer() {
  if (!magasin) return null;
  try { return await envoyer((await magasin.listPurchases()).map((a) => a.purchaseToken)); } catch { return null; }
}
async function acheter(id) {
  const demande = new PaymentRequest([{ supportedMethods: MAGASIN, data: { sku: id } }], { total: { label: "Total", amount: { currency: "EUR", value: "0" } } }); // total exigé mais ignoré : Google affiche son prix
  const reponse = await demande.show();
  let m = null;
  try {
    // Le nouvel achat part avec les anciens, pour que la réponse contienne tous les droits.
    const anciens = await magasin.listPurchases().catch(() => []);
    m = await envoyer([...new Set([reponse.details.purchaseToken, ...anciens.map((a) => a.purchaseToken)])]);
  } catch {}
  const ok = !!m && possede(m.droits, id);
  await reponse.complete(ok || m?.attente || !m || m.panne ? "success" : "fail");
  return ok ? "Merci ! C'est débloqué." : m?.attente ? "Achat en attente. Il se débloquera dès que Google aura reçu le paiement."
    : !m || m.panne ? "Achat reçu, mais pas encore vérifié. Touchez « Restaurer mes achats » dans un moment." : "Google n'a pas confirmé cet achat.";
}

/* ---------- Fenêtre ---------- */
const box = document.createElement("dialog");
box.className = "report shop";
box.setAttribute("aria-labelledby", "shopTitle");
document.body.append(box);
let noms = {}, message = "", occupe = false;
function dessiner() {
  const offres = OFFRES.map((o) => {
    const a = possede(achat.droits, o.id), p = prix.get(o.id);
    return `<li><div><b>${esc(o.nom)}</b><p>${esc(o.texte ?? o.jeux.map((j) => noms[j]?.name).filter(Boolean).join(", "))}</p></div>${a ? `<strong>Débloqué</strong>` : magasin && p ? `<button class="main" data-offre="${o.id}" ${occupe ? "disabled" : ""}>${esc(p)}</button>` : ""}</li>`;
  }).join("");
  box.innerHTML = `<h2 id="shopTitle">Extensions</h2><p>Seule la personne qui crée la partie achète. Les invités jouent toujours gratuitement.</p><ul>${offres}</ul>
    <p role="status">${esc(message)}</p>
    ${magasin ? `<button class="second" data-offre="restaurer" ${occupe ? "disabled" : ""}>Restaurer mes achats</button><p>Paiement unique, sans abonnement. Google Play encaisse et envoie le reçu.</p>`
      : `<p>Les extensions s'achètent dans l'application Android.</p><a class="store" href="${esc(fiche)}" target="_blank" rel="noopener">Voir sur Google Play</a>`}
    <button class="link" data-offre="">Fermer</button>`;
}
box.addEventListener("click", async (e) => {
  const id = e.target.closest("[data-offre]")?.dataset.offre;
  if (id === undefined || (id && occupe)) return;
  if (!id) return box.close();
  occupe = true; message = ""; dessiner();
  try {
    if (id === "restaurer") {
      const m = await restaurer();
      message = !m || m.panne ? "Google Play ne répond pas. Réessayez dans un moment." : Object.keys(m.droits).length ? "Vos achats sont restaurés." : m.attente ? "Un achat attend encore son paiement." : "Aucun achat trouvé sur ce compte Google.";
    } else message = await acheter(id);
  } catch (err) { message = err.name === "AbortError" ? "" : "L'achat n'a pas abouti. Rien n'a été débloqué."; }
  occupe = false; dessiner();
});
export async function voirBoutique(jeux) {
  noms = jeux; message = ""; dessiner();
  box.showModal();
  if (!magasin) return;
  await restaurer(); // un pass terminé redevient achetable
  try {
    const details = await magasin.getDetails(OFFRES.map((o) => o.id));
    prix = new Map(details.map((d) => [d.itemId, new Intl.NumberFormat("fr-FR", { style: "currency", currency: d.price.currency }).format(d.price.value)]));
    if (!prix.size) message = "Les extensions ne sont pas encore en vente.";
  } catch { message = "Google Play ne répond pas. Réessayez dans un moment."; }
  dessiner();
}
