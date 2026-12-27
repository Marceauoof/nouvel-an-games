# Nouvel An Games

Un hôte crée un salon, les joueurs le rejoignent depuis leur téléphone avec un code à 5 chiffres, un QR code ou un lien. Les jeux ne sont pas encore intégrés.

## Essayer chez soi

1. Installer Node.js 20 ou plus récent : https://nodejs.org
2. Dans ce dossier : `npm install`, puis `npm start`
3. Ouvrir http://localhost:3000 et créer un salon. Les téléphones connectés au même Wi-Fi peuvent entrer.

Si les téléphones ne trouvent pas la page, autoriser Node.js dans le pare-feu de l'ordinateur.

## Mettre en ligne (Render)

1. Mettre ce dossier dans un dépôt GitHub.
2. Sur https://dashboard.render.com : New, puis Blueprint, et choisir le dépôt. Le fichier `render.yaml` contient les réglages.

Les salons sont gardés en mémoire : ils disparaissent si le serveur redémarre. Garder une seule instance du serveur.
