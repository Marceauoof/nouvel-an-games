// L'espace admin : une connexion par mot de passe, puis voir, ajouter et retirer du contenu.
// Le mot de passe est la variable d'environnement MOT_DE_PASSE_ADMIN. Sans elle, l'espace reste fermé.
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { contents, prepare, checkClip, insert, remove, isLive, Refus, SANS_CONTENU } from "./listes.js";
import { all as signalements } from "./signalements.js";
import * as stockage from "./stockage.js";

const MIN_LENGTH = 10, SESSION_MS = 30 * 24 * 3600_000, MAX_BODY = 2_000_000, MAX_IMAGE = 500_000, MAX_IMAGES = 120, MAX_AJOUTS = 3000;
const TRIES = 20, TRIES_MS = 10 * 60_000; // essais ratés permis, pour tout le monde
const secret = process.env.MOT_DE_PASSE_ADMIN ?? "";
const open = secret.length >= MIN_LENGTH;
// La clé dépend du mot de passe : le changer ferme toutes les sessions, et un redémarrage n'en ferme aucune.
const key = open ? scryptSync(secret, "nouvel-an-games", 32) : null;

/* ---------- Connexion ---------- */
const digest = (s) => createHash("sha256").update(String(s)).digest();
const sign = (until) => createHmac("sha256", key).update(until).digest("base64url");
function known(req) {
  const [, until, mark] = /(?:^|;\s*)admin=(\d+)\.([\w-]+)/.exec(req.headers.cookie ?? "") ?? [];
  return open && !!mark && Number(until) > Date.now() && timingSafeEqual(digest(mark), digest(sign(until)));
}
function cookie(req, value, seconds) {
  const secure = String(req.headers["x-forwarded-proto"] ?? "").split(",")[0] === "https" ? "; Secure" : "";
  return `admin=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${seconds}${secure}`;
}
let misses = [];
function login(req, res, { mot }) {
  misses = misses.filter((t) => Date.now() - t < TRIES_MS);
  if (misses.length >= TRIES) return reply(res, 429, { erreur: "Trop d'essais. Réessayez dans dix minutes." });
  if (typeof mot !== "string" || !timingSafeEqual(digest(mot), digest(secret))) {
    misses.push(Date.now());
    return reply(res, 401, { erreur: "Ce n'est pas le bon mot de passe." });
  }
  const until = String(Date.now() + SESSION_MS);
  res.setHeader("Set-Cookie", cookie(req, `${until}.${sign(until)}`, SESSION_MS / 1000));
  reply(res, 200, { ok: true });
}

/* ---------- Les ajouts ---------- */
let ajouts = []; // { id, liste, valeurs }
const images = new Map(); // « id-champ » -> JPEG
const unsaved = new Map(); // images à écrire (ou à effacer, si null) au prochain enregistrement
let loaded = !stockage.possible, late = false; // late : le dernier enregistrement a échoué

async function load() {
  const saved = await stockage.load();
  // Ce qui a été ajouté avant que GitHub réponde est gardé.
  for (const [name, bytes] of saved.images) images.set(name, bytes);
  ajouts = [...saved.ajouts, ...ajouts];
  loaded = true;
  for (const a of saved.ajouts) {
    try { insert(prepare(a, [...images.keys()].filter((n) => n.startsWith(`${a.id}-`)).map((n) => n.slice(a.id.length + 1)))); }
    catch (e) { console.error(`Ajout ignoré (${a?.liste}) : ${e.message}`); } // il reste enregistré, mais ne sort pas en jeu
  }
}
// Une écriture à la fois, dans l'ordre. Rien n'est écrit tant que l'existant n'a pas été lu.
let line = Promise.resolve();
const queue = (job) => (line = line.then(job, job));
const sync = () => queue(async () => {
  if (!stockage.possible) return;
  const batch = new Map(unsaved);
  try {
    if (!loaded) await load();
    await stockage.save(ajouts, batch);
    for (const [name, bytes] of batch) if (unsaved.get(name) === bytes) unsaved.delete(name);
    late = false;
  } catch (e) { late = true; console.error("Contenu non enregistré :", e.message); }
});
if (stockage.possible) queue(async () => { try { await load(); } catch (e) { console.error("Contenu non lu :", e.message); } });

const state = () => ({
  garde: !stockage.possible ? "non" : !loaded || late ? "retard" : "oui",
  listes: contents(ajouts), sans: SANS_CONTENU, signalements: signalements(),
});
const isJpeg = (b) => b.length > 100 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
async function add(res, { liste, valeurs, photos }) {
  await line; // les ajouts déjà gardés doivent être en place, pour repérer les doublons
  if (ajouts.length >= MAX_AJOUTS) throw new Refus("Il y a trop d'ajouts. Retirez-en d'abord.");
  const id = `a${randomBytes(6).toString("hex")}`, sent = new Map();
  for (const [field, data] of Object.entries(photos ?? {})) {
    const bytes = Buffer.from(String(data), "base64");
    if (!isJpeg(bytes) || bytes.length > MAX_IMAGE) throw new Refus("Cette image ne convient pas.");
    sent.set(field, bytes);
  }
  if (images.size + sent.size > MAX_IMAGES) throw new Refus("Il y a trop d'images. Retirez-en d'abord.");
  const entry = { id, liste, valeurs }, ready = prepare(entry, [...sent.keys()]);
  await checkClip(ready);
  prepare(entry, [...sent.keys()]); // un double appui a pu l'ajouter pendant la recherche de l'extrait
  ajouts.push({ id, liste, valeurs: ready.values });
  for (const [field, bytes] of sent) { images.set(`${id}-${field}`, bytes); unsaved.set(`${id}-${field}`, bytes); }
  insert(ready);
  await sync();
  reply(res, 200, state());
}
async function drop(res, { id }) {
  await line;
  if (!isLive(id)) throw new Refus("Cet ajout n'existe plus.");
  remove(id);
  ajouts = ajouts.filter((a) => a.id !== id);
  for (const name of [...images.keys()]) if (name.startsWith(`${id}-`)) { images.delete(name); unsaved.set(name, null); }
  await sync();
  reply(res, 200, state());
}

/* ---------- Requêtes ---------- */
function reply(res, code, body) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  if (!/^application\/json\b/.test(req.headers["content-type"] ?? "")) return null;
  const parts = [];
  let size = 0;
  for await (const part of req) { if ((size += part.length) > MAX_BODY) return null; parts.push(part); }
  try { const body = JSON.parse(Buffer.concat(parts)); return body && typeof body === "object" ? body : null; } catch { return null; }
}
// Renvoie vrai si la requête est pour l'admin ou pour une image ajoutée.
export async function admin(req, res, pathname) {
  const photo = /^\/ajouts\/([\w-]+)\.jpg$/.exec(pathname);
  if (photo) {
    const bytes = images.get(photo[1]);
    res.writeHead(bytes ? 200 : 404, bytes && { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" });
    res.end(bytes);
    return true;
  }
  if (!pathname.startsWith("/admin/")) return false;
  const action = `${req.method} ${pathname.slice(7)}`;
  try {
    if (!open) return reply(res, 503, { erreur: "ferme" }), true;
    if (action === "POST entrer") {
      const body = await readBody(req);
      return body ? login(req, res, body) : reply(res, 400, { erreur: "Demande illisible." }), true;
    }
    if (!known(req)) return reply(res, 401, { erreur: "entrer" }), true;
    if (action === "GET contenu") return await line, reply(res, 200, state()), true;
    const body = req.method === "POST" ? await readBody(req) : null;
    if (action === "POST sortir") { res.setHeader("Set-Cookie", cookie(req, "", 0)); reply(res, 200, { ok: true }); }
    else if (!body) reply(res, 400, { erreur: "Demande illisible, ou image trop lourde." });
    else if (action === "POST ajouter") await add(res, body);
    else if (action === "POST retirer") await drop(res, body);
    else if (action === "POST garder") { await sync(); reply(res, 200, state()); }
    else reply(res, 404, { erreur: "Page introuvable." });
  } catch (e) {
    if (!(e instanceof Refus)) console.error(e);
    if (!res.headersSent) reply(res, e instanceof Refus ? 422 : 500, { erreur: e instanceof Refus ? e.message : "Le serveur a eu un problème. Réessayez." });
  }
  return true;
}
