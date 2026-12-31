// Garde les ajouts dans un gist secret du compte GitHub propriétaire : le site gratuit perd sa mémoire à chaque redémarrage.
// JETON_GITHUB est une variable d'environnement de l'hébergeur, jamais écrite dans le code. Le droit « gist » suffit.
const API = "https://api.github.com", FICHIER = "nouvel-an-games-contenu.json", WAIT_MS = 15_000;
const jeton = process.env.JETON_GITHUB?.trim();
export const possible = !!jeton;

async function call(method, url, body) {
  const res = await fetch(url, {
    method, signal: AbortSignal.timeout(WAIT_MS), body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${jeton}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "nouvel-an-games", ...(body && { "Content-Type": "application/json" }) },
  });
  if (!res.ok) throw new Error(`GitHub répond ${res.status}`);
  return res.json();
}
async function fileText(file) {
  if (!file.truncated) return file.content;
  const res = await fetch(file.raw_url, { signal: AbortSignal.timeout(WAIT_MS) });
  if (!res.ok) throw new Error(`GitHub répond ${res.status}`);
  return res.text();
}
const imageFile = (name) => `image-${name}.txt`;

let gist = null; // identifiant, une fois le gist trouvé ou créé
// Renvoie { ajouts, images }, ou lève une erreur : dans ce cas il ne faut surtout pas écrire, on effacerait ce qui existe.
export async function load() {
  let found = null;
  for (let page = 1; !found; page++) {
    const list = await call("GET", `${API}/gists?per_page=100&page=${page}`);
    found = list.find((g) => g.files[FICHIER]);
    if (list.length < 100) break;
  }
  if (!found) return { ajouts: [], images: new Map() };
  const { files } = await call("GET", `${API}/gists/${found.id}`);
  const { ajouts } = JSON.parse(await fileText(files[FICHIER])), images = new Map();
  if (!Array.isArray(ajouts)) throw new Error("Contenu illisible");
  for (const [file, content] of Object.entries(files)) {
    const name = /^image-(.+)\.txt$/.exec(file)?.[1];
    if (name) images.set(name, Buffer.from(await fileText(content), "base64"));
  }
  gist = found.id;
  return { ajouts, images };
}
// changed : nom d'image -> octets, ou null pour l'effacer.
export async function save(ajouts, changed) {
  const files = { [FICHIER]: { content: JSON.stringify({ ajouts }, null, 1) } };
  for (const [name, bytes] of changed) if (bytes || gist) files[imageFile(name)] = bytes && { content: bytes.toString("base64") };
  if (gist) await call("PATCH", `${API}/gists/${gist}`, { files });
  else gist = (await call("POST", `${API}/gists`, { description: "Contenu ajouté à Nouvel An Games", public: false, files })).id;
}
