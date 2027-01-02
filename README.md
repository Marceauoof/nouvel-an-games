# Nouvel An Games

On entre son prénom, on choisit un jeu, puis on crée une partie ou on en rejoint une avec un code à 5 chiffres, un QR code ou un lien. La personne qui crée la partie joue aussi ; si elle disparaît plus d'une minute, quelqu'un d'autre prend la main. Une télé ou un ordinateur peut servir d'écran commun.

## Les jeux

- **Pointopote** (2 joueurs et plus) : « Qui est le plus susceptible de… », chacun vote en secret. Dix questions au hasard, ou celles que les joueurs écrivent.
- **Le mot intrus** (3 et plus) : un mot pour les civils, un mot proche pour l'intrus, aucun pour le fantôme. Indices à voix haute, puis vote. Les civils gagnent quand tous les imposteurs sont éliminés, les imposteurs quand il ne reste qu'un civil, le fantôme s'il devine le mot des civils après son élimination.
- **Girogage** (2 et plus) : chacun son tour lance la roue : duels, gages, défis et vérités, sans alcool. On peut ajouter des personnes sans téléphone.
- **Kilopif** : quelle capitale (à vol d'oiseau) ou quel pays (de frontière à frontière, sans l'outre-mer ni les îles lointaines) est le plus proche ? Dans le monde entier ou seulement en Europe. Dix questions de 20 secondes, de 500 à 1000 points par bonne réponse selon la rapidité.
- **Quiz de l'année** : dix questions sur 2026, 20 secondes chacune, mêmes points que « Kilopif ». Les questions sont dans `jeux/quiz-2026.js`.
- **Blind test** (fermé pour l'instant) : Apple et Deezer ne cèdent pas leurs extraits pour un jeu. Il revient en passant `BLIND_TEST` à `true` dans `public/reglages.js`, une fois les musiques sous licence. Un extrait de 30 secondes et un buzzer. La première personne qui buzze coupe la musique et répond à voix haute ; l'hôte dévoile la réponse sur son écran, puis accepte ou refuse. Après un refus, la musique reprend pour les autres. On devine le titre ou l'artiste d'une chanson, ou bien le film, la série, le jeu vidéo, l'animé ou le dessin animé d'où vient la musique. Chaque appareil règle son volume. Le son sort chez l'hôte (ou sur l'écran commun), ou sur tous les téléphones si l'on joue à distance. Les morceaux sont dans `jeux/chansons.js` et `jeux/oeuvres.js`. Les extraits sont lus en direct chez Deezer, sinon chez Apple : aucun fichier musical n'est dans ce dépôt, et il faut Internet.
- **Carokoi** : un gros plan de tissu à carreaux, deux réponses. Couvercle de pot de confiture, ou ghutra, le foulard à carreaux ? Les gros plans sont tous dans les mêmes rouges, pour que la couleur ne donne pas la réponse. Dix photos, mêmes points que « Kilopif ». Les photos de `public/tissus` (licence Pexels) sont recadrées et ne montrent que des tissus et des objets ; la liste est dans `jeux/photos-tissus.js`.
- **Devine l'acteur** : un gros plan sur l'œil ou la bouche d'une star de cinéma, quatre noms, puis la photo dézoome sur la réponse. Dix photos, mêmes points que « Kilopif ». Les 49 photos de `public/acteurs` viennent de Wikimedia Commons (licences libres, auteur affiché avec la réponse) ; la liste est dans `jeux/photos-acteurs.js`. Ces licences ne couvrent pas le droit à l'image : `ACTEURS` à `false` dans `public/reglages.js` retire le jeu partout.
- **Dessine et devine** (2 et plus) : chacun son tour dessine un mot sur son téléphone, les autres l'écrivent sans faute, avec ou sans accents. De 500 à 1000 points selon la rapidité, et la moyenne des autres pour l'artiste.
- **Le plus rapide** (2 et plus) : appuyer dès que l'écran devient vert. Gage pour la dernière personne, 1000 points pour la première.
- **Sondage anonyme** (4 et plus) : tout le monde répond en secret à une question générale, sauf une personne, qui doit deviner la réponse majoritaire pour 1000 points. Chacun devine à son tour. Seuls les totaux s'affichent ; sous trois votes, la question est annulée pour que personne ne soit reconnu. Les questions sont dans `jeux/textes.js`.
- **Tous les jeux** (2 et plus) : les classiques à la suite, ceux de bluff et de défis, ou tous, puis un classement final. En version courte : 5 questions par jeu, 3 manches rapides et un tour de roulette. L'ordre est dans `jeux/tout.js`.

### Bluff et défis

Les textes sont dans `jeux/textes-bluff.js`, le déroulé commun dans `jeux/etapes.js`.

- **L'objet farceur** (3 et plus) : un seul objet s'échappe sur l'écran. On cherche qui a du mal à garder l'air normal.
- **Alibi à deux** (4 et plus) : deux duos remplissent un alibi à trous. Une personne de chaque groupe est interrogée à tour de rôle, puis on inverse. Une courte intro raconte l'affaire, puis viennent dix questions : six préparées, quatre surprises. Avec des équipes, deux équipes envoient chacune deux représentants et les autres inspectent, avec assez d'affaires pour que chaque équipe passe. Les inspecteurs (ceux qui ne jouent pas, ou l'hôte, au choix) ont leur écran : questions surprises à écrire, dossier des réponses, verdict. À quatre joueurs, l'hôte compare les réponses.
- **Le grand classement** (3 et plus) : chacun classe tout le groupe en secret (douze personnes au plus), puis la moyenne de toutes les listes s'affiche, avec un pourcentage par personne. Sans points.
- **Les trois portes** (2 et plus) : trois portes, trois niveaux d'épreuve.
- **La scène secrète** (2 et plus) : une personne voit seule une scène en image, choisit de dire la vérité ou de mentir, et la raconte. Les autres votent. Les images de `public/scenes/` sont composées avec les emojis Fluent de Microsoft (licence MIT) par `outils/preparer-scenes.mjs`.
- **Choix impossibles** (3 et plus) : chacun choisit en secret, puis devine combien ont fait le premier choix.
- **À qui est ce secret ?** (3 et plus) : à qui appartient ce secret ?

## Photos des joueurs

En rejoignant, ou plus tard depuis le salon, chacun peut mettre une photo à la place de sa tête dessinée. Le téléphone la recadre et la réduit (256 pixels) avant l'envoi. Le serveur la garde en mémoire seulement et l'efface quand la personne quitte le salon ou que le salon ferme. Une copie réduite reste sur le téléphone pour les prochaines parties.

## Signaler, exclure, installer

- « Signaler un joueur » est dans le salon et pendant les parties. Une photo signalée disparaît pour la personne qui la signale, puis pour tout le monde à partir de deux personnes. L'hôte peut exclure : l'appareil ne revient plus dans ce salon. Les signalements se lisent dans l'espace admin, jusqu'au redémarrage du site (`admin/signalements.js`).
- Les pages `/conditions` et `/confidentialite` sont dans `public/`. À relire à chaque nouvelle donnée reçue.
- Le site s'installe comme une application (`manifest.webmanifest`, `sw.js`). Sans connexion, il affiche `hors-ligne.html`.

## Équipes et points

Dans le salon, un espace « Équipes » permet de composer 2 à 4 équipes avant de jouer : l'hôte place les joueurs ou les mélange, et chacun peut rejoindre une autre équipe. Les noms d'équipe sont tirés au hasard dans `jeux/noms.js`. L'hôte peut aussi choisir de compter ou non les points de la soirée. Les points de chaque partie s'ajoutent alors à un classement gardé tant que le salon existe. Une équipe marque la moyenne des points de ses joueurs, pour que les équipes inégales restent équitables.

- Pointopote : 500 points pour avoir voté comme la majorité.
- Le mot intrus : 2000 points par civil si les civils gagnent, 4000 par imposteur sinon.
- Girogage : 1000 points pour un duel gagné, 500 pour un gage, un défi ou une vérité réussis.

Les autres questions, les mots et les gages sont dans `jeux/textes.js`.

Les données viennent de [Natural Earth](https://www.naturalearthdata.com) (domaine public). `outils/preparer-donnees.py` les régénère.

## Essayer chez soi

1. Installer Node.js 20 ou plus récent : https://nodejs.org
2. Dans ce dossier : `npm install`, puis `npm start`
3. Ouvrir http://localhost:3000 et créer un salon. Les téléphones connectés au même Wi-Fi peuvent entrer.

Si les téléphones ne trouvent pas la page, autoriser Node.js dans le pare-feu de l'ordinateur.

## Mettre en ligne (Render)

1. Mettre ce dossier dans un dépôt GitHub.
2. Sur https://dashboard.render.com : New, puis Blueprint, et choisir le dépôt. Le fichier `render.yaml` contient les réglages.

### Espace admin

La page `/admin` montre le contenu de tous les jeux et permet d'en ajouter, ou de retirer ses ajouts. Un ajout entre en jeu dès la partie suivante. Deux variables d'environnement la règlent chez l'hébergeur. Elles ne doivent jamais être écrites dans ce dépôt, qui est public.

- `MOT_DE_PASSE_ADMIN` : le mot de passe, dix caractères au moins. Sans lui, la page reste fermée.
- `JETON_GITHUB` : un [jeton GitHub](https://github.com/settings/tokens/new?scopes=gist&description=Nouvel%20An%20Games) avec le seul droit « gist ». Les ajouts sont alors gardés dans un gist secret de ce compte et relus à chaque démarrage. Sans jeton, ils disparaissent au redémarrage.

Les listes montrées sont décrites dans `admin/listes.js` : une nouvelle liste de contenu doit y être déclarée pour apparaître.

### Boutique et application Android

Les extensions se vendent par Google Play, dans l'application Android. Tant que la variable `BOUTIQUE` ne vaut pas `ouverte`, rien ne s'affiche et tous les jeux sont gratuits.

- `public/offres.js` dit quel jeu est dans quelle extension. Un jeu absent de ce fichier est gratuit.
- Chaque jeu payant se joue une fois gratuitement. Le téléphone de l'hôte s'en souvient : effacer les données du site redonne un essai.
- `boutique/` vérifie chaque achat auprès de Google et le confirme (sinon Google rembourse après trois jours). Le serveur ne garde aucun achat : le téléphone reçoit un droit signé, valable trois jours, renouvelé à chaque lancement de l'application.

Pour ouvrir la boutique :

1. Dans la [Play Console](https://play.google.com/console), créer l'application et un profil de paiement.
2. Emballer le site avec [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) : `bubblewrap init --manifest https://ADRESSE/manifest.webmanifest`, mettre `features.playBilling.enabled` à `true` dans `twa-manifest.json`, puis `bubblewrap update` et `bubblewrap build`. Envoyer le fichier `.aab` en test interne. La clé de signature et son mot de passe restent hors de ce dépôt.
3. Créer cinq produits uniques, avec exactement ces identifiants : `menteurs`, `entre_potes`, `culture`, `tout`, `pass_24h`. Leurs prix se règlent là.
4. Dans Google Cloud, activer « Google Play Android Developer API » et créer un compte de service avec une clé JSON. L'inviter dans la Play Console, avec le droit de voir les données financières et de gérer les commandes.
5. Chez l'hébergeur, remplir `GOOGLE_PLAY_CLE` (tout le fichier JSON), `PLAY_PAQUET` (l'identifiant de l'application) et `PLAY_EMPREINTE` (l'empreinte SHA-256 de la clé de signature donnée par la Play Console ; plusieurs se séparent par une virgule). Ne jamais les écrire dans ce dépôt.
6. Mettre `BOUTIQUE` à `ouverte`, puis acheter et restaurer une extension avec un compte de test déclaré dans la Play Console.

Les salons sont gardés en mémoire : ils disparaissent si le serveur redémarre. Garder une seule instance du serveur.
