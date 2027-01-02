// Interroge Google Play sur un achat. Google reste la seule liste des achats : rien n'est gardé ici.
import { createSign } from "node:crypto";

const API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications", SCOPE = "https://www.googleapis.com/auth/androidpublisher";
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");

// cle : le fichier JSON du compte de service. paquet : l'identifiant de l'application, par exemple com.exemple.jeux.
export function googlePlay(cle, paquet) {
  let acces = null; // { jeton, fin }
  async function jeton() {
    if (acces && acces.fin > Date.now()) return acces.jeton;
    const now = Math.floor(Date.now() / 1000);
    const tete = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: cle.client_email, scope: SCOPE, aud: cle.token_uri, iat: now, exp: now + 3600 })}`;
    const assertion = `${tete}.${createSign("RSA-SHA256").update(tete).sign(cle.private_key, "base64url")}`;
    const r = await fetch(cle.token_uri, { method: "POST", signal: AbortSignal.timeout(10_000), body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) });
    if (!r.ok) throw new Error(`Google refuse la clé du compte de service (${r.status})`);
    const { access_token, expires_in } = await r.json();
    acces = { jeton: access_token, fin: Date.now() + (expires_in - 60) * 1000 };
    return access_token;
  }
  async function appel(method, chemin) {
    const r = await fetch(`${API}/${encodeURIComponent(paquet)}/purchases/${chemin}`, { method, signal: AbortSignal.timeout(10_000), headers: { Authorization: `Bearer ${await jeton()}` } });
    // Jeton d'achat inventé, d'une autre application, ou trop ancien.
    if ([400, 404, 410].includes(r.status)) return null;
    if (!r.ok) throw new Error(`Google Play répond ${r.status} (${method} ${chemin.split("/")[0]})`);
    return method === "GET" ? r.json() : true;
  }
  const geste = (nom) => (produit, achat) => appel("POST", `products/${encodeURIComponent(produit)}/tokens/${encodeURIComponent(achat)}:${nom}`);
  return {
    lire: (achat) => appel("GET", `productsv2/tokens/${encodeURIComponent(achat)}`),
    confirmer: geste("acknowledge"), // sans confirmation sous trois jours, Google rembourse
    consommer: geste("consume"), // permet de racheter le même produit
  };
}
