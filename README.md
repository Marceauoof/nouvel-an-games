# Nouvel An Games

Un hôte crée un salon, les joueurs le rejoignent depuis leur téléphone avec un code à 5 chiffres, un QR code ou un lien.

## Le jeu « Au plus proche »

L'hôte lance une partie de 10 questions depuis son écran, et chacun répond sur son téléphone en 20 secondes. Une bonne réponse rapporte de 500 à 1000 points selon la rapidité.

- **Capitales** : laquelle des quatre capitales est la plus proche de celle affichée, à vol d'oiseau ?
- **Pays** : lequel des quatre pays est le plus proche de celui affiché, de frontière à frontière ? Les territoires d'outre-mer et les îles lointaines ne comptent pas.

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
