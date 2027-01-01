// Permet d'installer le site et affiche une page claire sans connexion. Rien d'autre n'est gardé : les jeux ont besoin du serveur.
const CACHE = "hors-ligne-1", PAGE = "/hors-ligne.html";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll([PAGE, "/icone-192.png"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const { pathname } = new URL(e.request.url);
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match(PAGE)));
  else if (pathname === "/icone-192.png") e.respondWith(fetch(e.request).catch(() => caches.match(pathname)));
});
