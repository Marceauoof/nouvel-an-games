// Tous les textes des jeux de soirée. Pour en ajouter, copier une ligne et la modifier.

// « Qui est le plus susceptible de… »
export const SUSCEPTIBLE = [
  "s'endormir avant minuit", "perdre son téléphone ce soir", "danser sur la table", "envoyer un message à son ex à 2 h du matin",
  "oublier ses résolutions dès le 2 janvier", "arriver avec deux heures de retard à son propre mariage", "devenir célèbre par accident",
  "survivre à une invasion de zombies", "se perdre avec le GPS allumé", "pleurer devant un dessin animé",
  "parler à un chat comme à un collègue", "gagner au loto et perdre le ticket", "partir vivre à l'autre bout du monde sans prévenir",
  "rire à un enterrement", "se faire refouler à l'entrée d'une boîte", "finir la soirée pieds nus", "manger le dernier petit four sans demander",
  "lancer une chenille que personne ne suit", "tomber amoureux en une soirée", "devenir président", "tricher à un jeu de société",
  "rater son train en étant déjà à la gare", "adopter dix animaux", "se marier à Las Vegas", "dépenser tout son salaire en une journée",
  "dire « j'arrive » en étant encore sous la douche", "casser un verre ce soir", "chanter faux avec beaucoup d'assurance",
  "faire croire à un mensonge pendant dix ans", "se battre contre un distributeur automatique", "répondre « toi aussi » au serveur qui dit bon appétit",
  "garder un secret plus de cinq minutes", "oublier l'anniversaire de sa mère", "faire une sieste au travail", "écrire un livre sur sa propre vie",
  "devenir ami avec le chauffeur de taxi", "googler ses symptômes et se croire mourant", "finir dans une émission de télé-réalité",
  "ressortir une dispute vieille de trois ans", "porter le même jean toute la semaine", "commander à manger juste après le repas",
  "disparaître de la soirée sans dire au revoir", "proposer un karaoké", "se faire tatouer sur un coup de tête",
  "avoir une double vie", "mettre le feu à la cuisine avec des pâtes", "stalker quelqu'un jusqu'à ses photos de 2012",
  "se faire arnaquer sur Internet", "devenir millionnaire", "parler pendant tout le film", "appeler son prof « maman »",
  "gagner un concours de mauvaise foi", "faire du sport le 1er janvier", "raconter la même histoire trois fois ce soir",
  "se cacher pour ne pas faire la vaisselle", "prendre cent photos et n'en envoyer aucune", "ouvrir un restaurant sans savoir cuisiner",
  "avoir peur d'un pigeon", "se réconcilier avec tout le monde à minuit", "organiser la prochaine soirée",
];

// Deux mots proches : l'un pour les civils, l'autre pour les undercovers (tirés au sort).
export const PAIRES = [
  ["Champagne", "Cidre"], ["Minuit", "Midi"], ["Feu d'artifice", "Pétard"], ["Père Noël", "Lutin"], ["Raclette", "Fondue"], ["Huître", "Moule"],
  ["Foie gras", "Pâté"], ["Bûche", "Galette des rois"], ["Karaoké", "Concert"], ["Boîte de nuit", "Bar"], ["Taxi", "Bus"], ["Ski", "Snowboard"],
  ["Mer", "Piscine"], ["Chat", "Lapin"], ["Loup", "Renard"], ["Café", "Thé"], ["Pizza", "Quiche"], ["Burger", "Kebab"], ["Ketchup", "Moutarde"],
  ["Croissant", "Pain au chocolat"], ["Crêpe", "Gaufre"], ["Fraise", "Framboise"], ["Citron", "Orange"], ["Guitare", "Violon"], ["Piano", "Accordéon"],
  ["Football", "Rugby"], ["Tennis", "Ping-pong"], ["Vélo", "Trottinette"], ["Avion", "Hélicoptère"], ["Train", "Métro"], ["Hôtel", "Camping"],
  ["Médecin", "Infirmier"], ["Policier", "Pompier"], ["Coiffeur", "Barbier"], ["Vampire", "Zombie"], ["Sorcière", "Fée"], ["Batman", "Spider-Man"],
  ["Instagram", "TikTok"], ["Netflix", "YouTube"], ["Téléphone", "Tablette"], ["Montre", "Réveil"], ["Lunettes", "Loupe"], ["Écharpe", "Bonnet"],
  ["Baskets", "Chaussons"], ["Douche", "Bain"], ["Canapé", "Lit"], ["Fourchette", "Cuillère"], ["Neige", "Pluie"], ["Lune", "Soleil"],
  ["Mariage", "Anniversaire"], ["Ex", "Crush"], ["Cinéma", "Théâtre"], ["Poker", "Belote"], ["Paris", "Londres"], ["Italie", "Espagne"],
];

// Les cases de la roue, dans l'ordre. {a} a lancé la roue, {b} est l'adversaire tiré au sort.
// defi : le réussir rapporte des points (defiSobre : seulement dans la version sans alcool).
export const ROUE = [
  { nom: "Duel", duel: true,
    avec: ["{a} contre {b} : pierre-feuille-ciseaux en deux manches gagnantes. La personne qui perd boit 3 gorgées.", "{a} contre {b} : bras de fer. La personne qui perd boit 2 gorgées.", "{a} contre {b} : ne pas rire en se regardant dans les yeux. Qui rit boit 3 gorgées.", "{a} contre {b} : citez des marques de bière chacun son tour. Qui sèche boit 2 gorgées."],
    sans: ["{a} contre {b} : pierre-feuille-ciseaux en deux manches gagnantes. La personne qui perd imite une poule.", "{a} contre {b} : bras de fer. La personne qui perd fait 10 squats.", "{a} contre {b} : ne pas rire en se regardant dans les yeux. Qui rit chante un refrain.", "{a} contre {b} : citez des desserts chacun son tour. Qui sèche fait un compliment à tout le monde."] },
  { nom: "Bois", sobre: "Gage", defiSobre: true,
    avec: ["{a} boit 2 gorgées.", "{a} boit 3 gorgées.", "{a} boit une gorgée par voyelle de son prénom.", "{a} boit 2 gorgées avec la main qui n'écrit pas.", "{a} porte un toast à quelqu'un, puis boit 2 gorgées."],
    sans: ["{a} chante le refrain de son choix.", "{a} parle avec un accent jusqu'à son prochain tour.", "{a} fait 10 squats.", "{a} danse 15 secondes sans musique.", "{a} imite quelqu'un de la soirée jusqu'à ce qu'on devine qui."] },
  { nom: "Distribue",
    avec: ["{a} distribue 3 gorgées.", "{a} distribue 5 gorgées, à deux personnes au moins.", "{a} choisit quelqu'un : vous buvez 2 gorgées ensemble.", "{a} désigne une personne qui boira en même temps que {a} pendant deux tours."],
    sans: ["{a} choisit quelqu'un qui fait 5 pompes.", "{a} choisit une personne qui doit raconter une blague.", "{a} choisit deux personnes qui dansent un slow pendant 20 secondes.", "{a} donne un surnom à quelqu'un : il est valable toute la soirée."] },
  { nom: "Défi", defi: true,
    avec: ["{a} fait 10 squats ou boit 3 gorgées.", "{a} tient 20 secondes en équilibre sur un pied, les yeux fermés, ou boit 2 gorgées.", "{a} fait deviner un film en mimant, en 30 secondes, ou boit 3 gorgées.", "{a} dit l'alphabet à l'envers à partir de la lettre J, ou boit 2 gorgées."],
    sans: ["{a} tient 20 secondes en équilibre sur un pied, les yeux fermés.", "{a} fait deviner un film en mimant, en 30 secondes.", "{a} dit l'alphabet à l'envers à partir de la lettre J.", "{a} défile comme un mannequin à travers la pièce."] },
  { nom: "Duel", duel: true,
    avec: ["{a} contre {b} : la première personne à toucher quelque chose de rouge gagne. L'autre boit 2 gorgées.", "{a} contre {b} : le groupe vote pour la meilleure grimace. L'autre boit 2 gorgées.", "{a} contre {b} : qui tient le plus longtemps sur un pied ? L'autre boit 3 gorgées."],
    sans: ["{a} contre {b} : la première personne à toucher quelque chose de rouge gagne. L'autre chante « Petit Papa Noël ».", "{a} contre {b} : le groupe vote pour la meilleure grimace. L'autre garde la sienne 10 secondes.", "{a} contre {b} : qui tient le plus longtemps sur un pied ? L'autre sert à boire à tout le monde."] },
  { nom: "Tournée", sobre: "Tous",
    avec: ["Tout le monde boit 2 gorgées.", "La dernière personne à toucher son nez boit 3 gorgées.", "Tous ceux qui ont leur téléphone en main boivent 2 gorgées.", "Tous ceux qui portent du noir boivent 2 gorgées.", "Tous ceux qui sont déjà arrivés en retard ce mois-ci boivent 2 gorgées."],
    sans: ["Tout le monde trinque en se regardant dans les yeux.", "La dernière personne à toucher son nez imite un animal choisi par {a}.", "Tout le monde fait une photo de groupe, avec la pire grimace possible.", "Tout le monde danse jusqu'à ce que {a} dise stop."] },
  { nom: "Vérité", defi: true,
    avec: ["{a} raconte son pire rendez-vous, ou boit 3 gorgées.", "{a} montre la dernière photo de son téléphone, ou boit 3 gorgées.", "{a} avoue une bêtise que personne ne connaît ici, ou boit 3 gorgées.", "Le groupe pose une question à {a} : répondre, ou boire 3 gorgées."],
    sans: ["{a} raconte son plus grand moment de honte.", "{a} raconte son pire cadeau de Noël.", "{a} avoue une bêtise que personne ne connaît ici.", "{a} annonce une résolution pour la nouvelle année, et le groupe dit s'il y croit."] },
  { nom: "Chance",
    avec: ["Rien pour {a} cette fois.", "{a} invente une règle valable trois tours. Qui l'oublie boit 1 gorgée.", "{a} gagne un joker : une gorgée ou un gage à refuser plus tard."],
    sans: ["Rien pour {a} cette fois.", "{a} invente une règle valable trois tours. Qui l'oublie fait 5 squats.", "{a} gagne un joker : un gage à refuser plus tard."] },
];

// Le plus rapide : le gage de la dernière personne à appuyer.
export const GAGES = [
  "Imiter une poule pendant 10 secondes.", "Chanter le refrain choisi par la personne la plus rapide.", "Faire un compliment à chaque personne présente.",
  "Parler en rimes jusqu'à la prochaine manche.", "Faire 10 squats en comptant à voix haute.", "Danser 15 secondes sans musique.",
  "Garder une grimace jusqu'à la prochaine manche.", "Servir à boire à quelqu'un.", "Raconter une blague. Si personne ne rit, en raconter une autre.",
  "Défiler comme un mannequin à travers la pièce.", "Imiter quelqu'un de la soirée jusqu'à ce qu'on devine qui.", "Annoncer les vœux de la nouvelle année comme un président.",
  "Dire « bonne année » en cinq langues.", "Tenir en équilibre sur un pied jusqu'à la prochaine manche.", "Commenter la soirée comme un match de foot pendant 20 secondes.",
  "Jouer de la guitare imaginaire pendant 15 secondes.", "Dire une phrase entière sans fermer la bouche.", "Prendre l'accent choisi par la personne la plus rapide.",
];

// Dessine et devine : les mots à dessiner.
export const MOTS = [
  "feu d'artifice", "champagne", "sapin", "bonhomme de neige", "guirlande", "cadeau", "minuit", "confettis", "chapeau", "boule à facettes",
  "chat", "éléphant", "girafe", "pingouin", "requin", "escargot", "papillon", "crocodile", "kangourou", "méduse", "hérisson", "licorne", "dinosaure", "araignée", "hibou",
  "pizza", "fromage", "glace", "ananas", "carotte", "champignon", "hamburger", "croissant", "sushi", "gâteau", "œuf", "pastèque", "barbe à papa",
  "tour Eiffel", "pyramide", "château", "phare", "igloo", "moulin", "pont", "volcan", "île", "cascade", "désert", "cimetière",
  "vélo", "avion", "sous-marin", "fusée", "montgolfière", "tracteur", "train", "hélicoptère", "trottinette", "bateau pirate",
  "parapluie", "lunettes", "ciseaux", "clé", "réveil", "brosse à dents", "échelle", "valise", "bougie", "téléphone", "guitare", "piano", "tambour", "canapé", "baignoire", "aspirateur",
  "arc-en-ciel", "orage", "lune", "soleil", "tornade", "cactus", "tournesol", "éclair",
  "fantôme", "vampire", "sorcière", "robot", "extraterrestre", "sirène", "pirate", "roi", "clown", "ninja", "astronaute", "pompier", "mariée", "bébé",
  "football", "ski", "surf", "boxe", "pêche", "camping", "karaoké", "tatouage", "moustache", "ronflement", "selfie", "embouteillage", "cauchemar", "coup de soleil",
];
// Autres écritures correctes d'un mot à dessiner.
export const SINGULIERS = { "lunettes": ["lunette"], "ciseaux": ["ciseau"], "confettis": ["confetti"], "clé": ["clef"], "igloo": ["iglou"] };
