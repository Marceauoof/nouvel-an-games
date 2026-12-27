# Nouvel An Games

On entre son prénom, on choisit un jeu, puis on crée une partie ou on en rejoint une avec un code à 5 chiffres, un QR code ou un lien. La personne qui crée la partie joue aussi ; si elle disparaît plus d'une minute, quelqu'un d'autre prend la main. Une télé ou un ordinateur peut servir d'écran commun.

## Les jeux

- **Hot Seat** (2 joueurs et plus) : « Qui est le plus susceptible de… », chacun vote en secret. Dix questions au hasard, ou celles que les joueurs écrivent.
- **Undercover** (3 et plus) : un mot pour les civils, un mot proche pour l'undercover, aucun pour Mr White. Indices à voix haute, puis vote. Les civils gagnent quand tous les imposteurs sont éliminés, les imposteurs quand il ne reste qu'un civil, Mr White s'il devine le mot des civils après son élimination.
- **Roulette** (2 et plus) : chacun son tour lance la roue, avec ou sans alcool. On peut ajouter des personnes sans téléphone.
- **Au plus proche** : quelle capitale (à vol d'oiseau) ou quel pays (de frontière à frontière, sans l'outre-mer ni les îles lointaines) est le plus proche ? Dix questions de 20 secondes, de 500 à 1000 points par bonne réponse selon la rapidité.

Les questions, les mots et les gages sont dans `jeux/textes.js`.

Les données viennent de [Natural Earth](https://www.naturalearthdata.com) (domaine public). `outils/preparer-donnees.py` les régénère.

## Essayer chez soi

1. Installer Node.js 20 ou plus récent : https://nodejs.org
2. Dans ce dossier : `npm install`, puis `npm start`
3. Ouvrir http://localhost:3000 et créer un salon. Les téléphones connectés au même Wi-Fi peuvent entrer.

Si les téléphones ne trouvent pas la page, autoriser Node.js dans le pare-feu de l'ordinateur.

## Mettre en ligne (Render)

1. Mettre ce dossier dans un dépôt GitHub.
2. Sur https://dashboard.render.com : New, puis Blueprint, et choisir le dépôt. Le fichier `render.yaml` contient les réglages.

Les salons sont gardés en mémoire : ils disparaissent si le serveur redémarre. Garder une seule instance du serveur.
