// Les textes des jeux inspirés des vidéos de Squeezie, écrits pour ce site. Pour en ajouter, copier une ligne et la modifier.

// Qui est l'imposteur ? Les deux vrais professionnels reçoivent les trois infos, l'imposteur seulement le métier.
export const METIERS = [
  { metier: "élever des abeilles", infos: ["On enfume un peu la ruche pour calmer les abeilles avant de l'ouvrir.", "Dans une colonie, une seule reine pond les œufs.", "Le miel se sort des cadres dans une machine qui tourne : l'extracteur."] },
  { metier: "conduire un métro", infos: ["La prise de service peut se faire avant 5 h du matin.", "Un système vérifie sans cesse que la personne qui conduit est bien consciente.", "En été comme en hiver, on passe la journée presque sans voir le jour."] },
  { metier: "tenir une boulangerie", infos: ["Le travail commence en pleine nuit.", "La pâte doit lever : c'est la pousse.", "Les coups de lame sur le dessus du pain s'appellent la grigne."] },
  { metier: "piloter un avion de ligne", infos: ["Les deux pilotes évitent de manger le même plat, en cas d'intoxication.", "Avant chaque vol, on lit une liste de vérifications à voix haute.", "Les échanges avec la tour se font souvent en anglais."] },
  { metier: "dresser des chiens", infos: ["On récompense tout de suite, sinon le chien ne fait pas le lien.", "Des séances courtes marchent mieux que de longues séances.", "Le plus dur est souvent d'éduquer les maîtres."] },
  { metier: "tatouer", infos: ["Les côtes et les pieds font partie des zones les plus douloureuses.", "Les aiguilles servent une seule fois.", "Le dessin est d'abord reporté sur la peau avec un calque, le stencil."] },
  { metier: "doubler des films", infos: ["Le texte défile sous l'image sur une bande : la bande rythmo.", "On joue debout, face à un micro et un écran.", "On enregistre souvent sans les autres comédiens."] },
  { metier: "entretenir un phare", infos: ["L'optique qui concentre la lumière est une lentille de Fresnel.", "Presque tous les phares sont aujourd'hui automatisés.", "Chaque phare a son propre rythme d'éclats, pour être reconnu."] },
  { metier: "faire des feux d'artifice", infos: ["Les couleurs viennent de sels de métaux : le cuivre donne le bleu.", "Le bleu est réputé la couleur la plus difficile à réussir.", "Les bombes sont lancées depuis des tubes appelés mortiers."] },
  { metier: "accorder des pianos", infos: ["Un piano compte 88 touches, mais plus de 200 cordes.", "On commence par le la, à l'aide d'un diapason.", "L'humidité et le chauffage désaccordent l'instrument."] },
  { metier: "arbitrer des matchs de foot", infos: ["On court une dizaine de kilomètres par match.", "Les arbitres se parlent par oreillette.", "Il faut passer des tests physiques pour garder son niveau."] },
  { metier: "travailler dans un zoo", infos: ["La plus grande partie de la journée passe à nettoyer et à nourrir.", "On entraîne les animaux à présenter une patte pour les soins.", "On cache la nourriture pour les occuper."] },
  { metier: "faire du fromage", infos: ["La présure fait cailler le lait.", "On retourne et on brosse les meules pendant l'affinage.", "Le liquide qui reste s'appelle le petit-lait."] },
  { metier: "écrire des discours", infos: ["On lit toujours le texte à voix haute avant de le rendre.", "Il faut imiter la façon de parler de quelqu'un d'autre.", "Son nom n'apparaît presque jamais."] },
  { metier: "souffler le verre", infos: ["Le four dépasse 1 000 degrés.", "La longue tige creuse dans laquelle on souffle s'appelle la canne.", "La pièce doit refroidir lentement, sinon elle casse."] },
  { metier: "être cascadeur ou cascadeuse", infos: ["Pour une chute de haut, on atterrit sur un énorme coussin d'air ou des cartons.", "Pour prendre feu, on se couvre d'un gel protecteur.", "Une bagarre se répète comme une danse."] },
  { metier: "créer des parfums", infos: ["On parle de notes de tête, de cœur et de fond.", "Le meuble où l'on range les flacons s'appelle un orgue.", "On sent sur des bandes de papier : les mouillettes."] },
  { metier: "garder des moutons en montagne", infos: ["La montée en altitude pour l'été s'appelle l'estive ou l'alpage.", "Le patou protège le troupeau, le border collie le dirige.", "On passe plusieurs mois presque sans voir personne."] },
];
export const QUESTIONS_METIER = [
  "C'est quoi, votre pire journée de travail ?", "À quelle heure sonne votre réveil ?", "Quel outil ne vous quitte jamais ?", "Que répondent les gens quand vous annoncez votre métier ?",
  "Quelle erreur font tous les débutants ?", "Dites un mot que seuls vos collègues comprennent.", "Combien gagne-t-on au début ?", "Quelle partie du corps souffre le plus ?",
  "Comment avez-vous appris ?", "Quel client vous a marqué ?", "Montrez-nous le geste que vous faites le plus.", "Quel cliché sur votre métier vous énerve ?",
  "Quel est le moment le plus dangereux ?", "Que portez-vous pour travailler ?", "Quelle est la meilleure saison ?", "Pourquoi voudriez-vous arrêter ?",
];

// Qui aura l'objet piégé ?
export const OBJETS = [
  { icone: "🍩", nom: "un beignet", piege: "fourré à la moutarde" }, { icone: "🍫", nom: "un chocolat", piege: "au piment" }, { icone: "🥤", nom: "un soda", piege: "à l'eau de mer" },
  { icone: "🎁", nom: "un cadeau", piege: "qui explose en confettis" }, { icone: "🧦", nom: "une paire de chaussettes", piege: "pleine de poil à gratter" }, { icone: "🍾", nom: "une bouteille de champagne", piege: "secouée pendant une heure" },
  { icone: "🧸", nom: "une peluche", piege: "qui hurle quand on la touche" }, { icone: "🎧", nom: "un casque audio", piege: "bloqué sur du métal à plein volume" }, { icone: "🪑", nom: "une chaise", piege: "à ressort" },
  { icone: "☕", nom: "un café", piege: "salé" }, { icone: "🥚", nom: "un œuf dur", piege: "pas dur du tout" }, { icone: "🖊️", nom: "un stylo", piege: "qui envoie de l'électricité" },
  { icone: "🍪", nom: "un cookie", piege: "aux olives" }, { icone: "🧴", nom: "un shampoing", piege: "qui teint en vert" }, { icone: "🍦", nom: "une glace", piege: "à l'ail" }, { icone: "🎩", nom: "un chapeau", piege: "rempli de farine" },
];

// Le pire duo va en prison : l'alibi à retenir, puis des questions. Le récit ne répond pas à toutes : il faut se mettre d'accord.
export const ALIBIS = [
  { titre: "Le vol de la galette", recit: "Hier soir, vous étiez au cinéma tous les deux. Vous avez vu une comédie à 20 h. Vous avez partagé un grand pop-corn, puis vous êtes rentrés en bus vers 23 h.",
    questions: [["À quelle heure était le film ?", ["18 h", "20 h", "21 h", "22 h"]], ["Le pop-corn, sucré ou salé ?", ["Sucré", "Salé", "Moitié-moitié", "Au caramel"]], ["Comment êtes-vous rentrés ?", ["À pied", "En taxi", "En bus", "À vélo"]], ["Où étiez-vous assis ?", ["Tout devant", "Au milieu", "Au fond", "Sur le côté"]], ["Qui a payé les places ?", ["La personne la plus grande", "La personne la plus petite", "Chacun la sienne", "Un ami"]], ["Quel temps faisait-il à la sortie ?", ["Il pleuvait", "Il neigeait", "Il faisait doux", "Il y avait du brouillard"]]] },
  { titre: "La disparition du sapin", recit: "Samedi, vous faisiez une randonnée en montagne. Vous êtes partis à 9 h avec un sac bleu. À midi, vous avez mangé des sandwichs près d'un lac, puis une vache vous a suivis.",
    questions: [["De quelle couleur était le sac ?", ["Rouge", "Bleu", "Vert", "Noir"]], ["Qu'y avait-il dans les sandwichs ?", ["Du jambon", "Du fromage", "Du thon", "Des légumes"]], ["Quel animal vous a suivis ?", ["Un chien", "Une chèvre", "Une vache", "Un âne"]], ["Qui portait le sac ?", ["La personne la plus âgée", "La personne la plus jeune", "À tour de rôle", "Personne, il est resté dans la voiture"]], ["Vous êtes-vous baignés ?", ["Oui, tous les deux", "Un seul de nous", "Juste les pieds", "Non"]], ["À quelle heure êtes-vous rentrés ?", ["15 h", "17 h", "19 h", "À la nuit tombée"]]] },
  { titre: "Le braquage du karaoké", recit: "Vendredi, vous dîniez dans un restaurant italien. Vous aviez la table numéro 7. Le serveur s'appelait Marco. Vous avez pris deux pizzas et un tiramisu pour deux.",
    questions: [["Quel numéro avait votre table ?", ["3", "5", "7", "12"]], ["Quelle était la première pizza ?", ["Margherita", "Quatre fromages", "Reine", "Hawaïenne"]], ["Comment s'appelait le serveur ?", ["Luigi", "Marco", "Paolo", "Enzo"]], ["Qu'avez-vous bu ?", ["De l'eau", "Du vin rouge", "De la limonade", "De la bière"]], ["Qu'y avait-il sur la nappe ?", ["Des carreaux rouges", "Des fleurs", "Rien, elle était blanche", "Une tache"]], ["Combien de pourboire avez-vous laissé ?", ["Rien", "2 euros", "5 euros", "20 euros"]]] },
  { titre: "Le chat du maire", recit: "Mardi après-midi, vous repeigniez un salon chez une tante. La peinture était jaune. La tante s'appelle Josiane, et elle a servi du thé à 16 h.",
    questions: [["De quelle couleur était la peinture ?", ["Blanche", "Jaune", "Verte", "Bleue"]], ["C'est la tante de qui ?", ["De la personne la plus grande", "De la personne la plus petite", "De tous les deux", "De personne, en fait"]], ["Comment s'appelle-t-elle ?", ["Josette", "Jocelyne", "Josiane", "Jacqueline"]], ["Que mangiez-vous avec le thé ?", ["Un gâteau au yaourt", "Des madeleines", "Des biscuits secs", "Rien"]], ["Quelle musique passait ?", ["Du rock", "De la chanson française", "Du classique", "Aucune, c'était la radio"]], ["Qui est monté sur l'échelle ?", ["La personne la plus jeune", "La personne la plus âgée", "Josiane", "Personne"]]] },
  { titre: "L'affaire des feux d'artifice", recit: "Dimanche, vous étiez à la piscine municipale. Le toboggan était fermé. Vous avez nagé une heure, puis quelqu'un a perdu ses lunettes dans le grand bain.",
    questions: [["Qu'est-ce qui était fermé ?", ["Le sauna", "Le toboggan", "Le petit bain", "Le vestiaire"]], ["Qui a perdu ses lunettes ?", ["La personne la plus grande", "La personne la plus petite", "Le maître-nageur", "Un enfant"]], ["Combien de temps avez-vous nagé ?", ["Une demi-heure", "Une heure", "Deux heures", "Trois heures"]], ["De quelle couleur était le bonnet du maître-nageur ?", ["Rouge", "Jaune", "Blanc", "Il n'en avait pas"]], ["Qu'avez-vous acheté au distributeur ?", ["Des chips", "Une barre chocolatée", "Un café", "Rien"]], ["Quelle nage avez-vous le plus faite ?", ["La brasse", "Le crawl", "Le dos", "La planche"]]] },
  { titre: "Le faux père Noël", recit: "Mercredi, votre voiture est tombée en panne sur l'autoroute. Elle est grise. Vous avez attendu la dépanneuse deux heures, en jouant aux cartes sur une aire de repos.",
    questions: [["De quelle couleur est la voiture ?", ["Grise", "Noire", "Blanche", "Rouge"]], ["Qui conduisait ?", ["La personne la plus âgée", "La personne la plus jeune", "Celle qui a gagné aux cartes", "Personne, elle était garée"]], ["Combien de temps avez-vous attendu ?", ["Une heure", "Deux heures", "Quatre heures", "Toute la nuit"]], ["À quel jeu avez-vous joué ?", ["La bataille", "Le Uno", "La belote", "Le poker"]], ["D'où venait la panne ?", ["De la batterie", "D'un pneu", "Du moteur", "Du réservoir vide"]], ["Où alliez-vous ?", ["À la mer", "À la montagne", "À un mariage", "Au travail"]]] },
  { titre: "Le trésor du loto", recit: "Jeudi soir, vous étiez à un cours de salsa. La professeure s'appelle Carmen. Il y avait onze élèves, et vous êtes partis avant la fin.",
    questions: [["Quelle danse appreniez-vous ?", ["Le tango", "La salsa", "La valse", "Le rock"]], ["Pourquoi êtes-vous partis avant la fin ?", ["Une cheville tordue", "La faim", "La honte", "Le dernier métro"]], ["Combien y avait-il d'élèves ?", ["7", "9", "11", "14"]], ["Qui danse le mieux de vous deux ?", ["La personne la plus grande", "La personne la plus petite", "Aucun des deux", "Égalité"]], ["Quelles chaussures aviez-vous ?", ["Des baskets", "Des chaussures de ville", "Des chaussons", "On était pieds nus"]], ["Que disait sans cesse Carmen ?", ["« Souriez ! »", "« Les hanches ! »", "« Un, deux, trois ! »", "« Au secours ! »"]]] },
  { titre: "La statue sans tête", recit: "Lundi, vous visitiez un château avec un groupe de touristes. Le guide portait un chapeau. Vous avez raté le car de 17 h et acheté une épée en plastique.",
    questions: [["Que portait le guide ?", ["Une cape", "Un chapeau", "Une armure", "Une écharpe"]], ["De quel pays venait le groupe ?", ["D'Espagne", "Du Japon", "De Belgique", "Du Canada"]], ["Qu'avez-vous acheté ?", ["Une carte postale", "Une épée", "Un aimant", "Une couronne"]], ["Combien y avait-il de tours au château ?", ["Deux", "Quatre", "Six", "On n'a pas compté"]], ["À quelle heure partait le car ?", ["16 h", "17 h", "18 h", "19 h"]], ["Quelle pièce avez-vous préférée ?", ["Les cachots", "La cuisine", "La chambre du roi", "Les toilettes"]]] },
];
export const PEINES = [
  "Rester main dans la main jusqu'à la fin de la prochaine partie.", "Chanter une chanson en duo, une phrase chacun.", "Présenter ses excuses à genoux au reste du groupe.", "Servir à boire à tout le monde.",
  "Danser un slow de trente secondes sans musique.", "Se faire un compliment sincère en se regardant dans les yeux.", "Rejouer la scène du crime sans parler.", "Poser pour une photo de police, de face et de profil.",
  "Parler en même temps, en disant la même chose, pendant une minute.", "Faire dix squats dos à dos.",
];

// Les juges : du plus au moins…
export const CLASSEMENTS = [
  "prêt à survivre sur une île déserte", "capable de garder un secret", "drôle sans le faire exprès", "mauvais perdant", "à l'aise sur une piste de danse", "susceptible de devenir célèbre", "bon menteur", "accro à son téléphone",
  "en retard", "courageux devant une araignée", "doué en cuisine", "romantique", "têtu", "généreux avec ses frites", "stylé ce soir", "capable de gagner un marathon", "bordélique", "rassurant en cas d'urgence",
  "bavard", "susceptible de pleurer devant un film", "dangereux au volant", "chanceux", "susceptible de s'endormir avant tout le monde", "fort en culture générale", "capable de vivre un mois sans Internet", "bon chanteur",
  "susceptible de devenir milliardaire", "de mauvaise foi",
];

// Qui subira la pire épreuve ? Trois niveaux, un par porte.
export const EPREUVES = {
  douce: ["Faire un compliment à chaque personne présente.", "Marcher comme un crabe jusqu'à la porte.", "Dire l'alphabet en chantant.", "Imiter trois animaux au choix.", "Faire rire quelqu'un en moins de trente secondes.", "Tenir en équilibre sur un pied pendant vingt secondes.", "Applaudir quelqu'un jusqu'à ce que tout le monde applaudisse.", "Raconter sa journée en dix mots exactement.", "Faire un discours de remerciement pour un Oscar.", "Danser le ventre collé au mur pendant quinze secondes."],
  corsee: ["Faire quinze squats en chantant.", "Garder un glaçon dans la main pendant trente secondes.", "Dire l'alphabet à l'envers, avec trois erreurs au plus.", "Garder une cuillère sur le nez pendant dix secondes.", "Se laisser coiffer par la personne de gauche.", "Tenir une minute sans rire pendant que tout le monde essaie.", "Faire la planche pendant quarante secondes.", "Manger un quartier de citron sans grimacer.", "Imiter quelqu'un du groupe jusqu'à ce qu'on le reconnaisse.", "Parler sans la lettre « a » pendant une minute."],
  pire: ["Boire un verre d'eau avec une petite cuillère de vinaigre.", "Laisser le groupe choisir sa photo de profil jusqu'à demain.", "Manger une bouchée d'un mélange préparé par le groupe dans la cuisine, sans allergène.", "Appeler un proche et lui chanter une chanson entière.", "Se faire maquiller les yeux fermés par deux personnes.", "Faire la chaise contre un mur pendant une minute et demie.", "Laisser le groupe envoyer un message à une personne de son choix, après l'avoir relu.", "Garder un glaçon dans le dos jusqu'à ce qu'il fonde.", "Défiler dehors en chaussettes, aller et retour.", "Porter ses vêtements à l'envers jusqu'à la fin de la soirée."],
};

// Y'a quoi derrière la porte ? Des scènes complètes, sans point final.
export const SCENES = [
  "Un chevalier en armure qui repasse des chemises", "Trois mamies qui jouent à la console en hurlant", "Un homme en pyjama qui donne un cours de yoga à un poney", "Un orchestre qui joue avec des légumes", "Une sirène qui attend chez le dentiste",
  "Deux clowns qui signent leur divorce", "Un cosmonaute coincé dans un distributeur de boissons", "Un mariage où tous les invités sont des mannequins de vitrine", "Un boxeur qui tricote une écharpe de six mètres", "Un vampire qui se plaint de sa mutuelle",
  "Un chef étoilé qui prépare des pâtes au ketchup", "Une chorale de pères Noël qui répète un morceau de rap", "Un détective qui interroge une plante verte", "Une classe d'adultes qui apprend à faire ses lacets", "Un dinosaure qui passe l'aspirateur",
  "Un magicien qui cherche son lapin depuis trois jours", "Deux pirates qui se disputent une place de parking", "Un coiffeur qui coupe les cheveux d'une perruque posée sur un melon", "Une réunion très sérieuse dans une piscine à balles", "Un gardien de musée qui danse avec une statue",
  "Une mariée qui dévore un kebab en cachette", "Un catcheur qui endort un bébé avec une berceuse", "Un roi qui attend son tour à la poste", "Quatre personnes qui jouent au tennis sans balle", "Un robot qui pleure devant un feuilleton",
  "Un fantôme qui plie des draps", "Une équipe de foot qui prend le thé avec le petit doigt levé", "Un pompier qui n'arrive pas à éteindre une bougie", "Un zombie qui fait un régime", "Une momie qui a perdu le bout de son bandage",
  "Un prof de sport qui fait courir des escargots", "Un ninja très bruyant qui mange des chips",
];

// Les pires dilemmes : deux choix, à placer après « Vous préférez… ».
export const DILEMMES = [
  ["Ne plus jamais manger de fromage", "Ne plus jamais manger de chocolat"], ["Dire tout ce que vous pensez", "Ne plus jamais parler"], ["Connaître la date de votre mort", "Connaître la cause de votre mort"], ["Montrer tout votre historique à vos parents", "Montrer tous vos messages à vos amis"],
  ["Toujours arriver une heure en avance", "Toujours arriver une heure en retard"], ["Perdre tous vos souvenirs d'enfance", "Perdre les souvenirs des cinq dernières années"], ["100 000 euros tout de suite", "Une chance sur deux de gagner un million"], ["Lire dans les pensées", "Être invisible"],
  ["Vivre sans musique", "Vivre sans films ni séries"], ["Avoir toujours trop chaud", "Avoir toujours trop froid"], ["Revoir votre ex à chaque soirée", "Croiser votre patron à chaque soirée"], ["Chanter au lieu de parler", "Danser au lieu de marcher"],
  ["Remonter dans le passé", "Voir le futur"], ["Dormir quatre heures par nuit sans fatigue", "Manger ce que vous voulez sans grossir"], ["Laisser votre meilleur ami choisir votre métier", "Laisser votre meilleur ami choisir votre partenaire"], ["Un an sans téléphone", "Un an sans vos amis"],
  ["Sauver votre animal", "Sauver un inconnu"], ["Être célèbre et détesté", "Être inconnu et oublié"], ["Avoir raison mais seul", "Avoir tort avec tout le monde"], ["Combattre un canard grand comme un cheval", "Combattre cent chevaux grands comme des canards"],
  ["Savoir que l'on vous trompe", "Ne jamais le savoir"], ["Gagner 2 000 euros par mois en vous amusant", "Gagner 10 000 euros par mois en vous ennuyant"], ["Porter des chaussettes mouillées toute l'année", "Avoir un caillou dans la chaussure toute l'année"], ["Dénoncer un ami coupable", "Aller en prison un mois à sa place"],
  ["Manger pimenté à chaque repas", "Manger froid à chaque repas"], ["Avoir un bouton pause dans votre vie", "Avoir un bouton retour dans votre vie"], ["Rire à chaque enterrement", "Pleurer à chaque anniversaire"], ["Vivre seul sur une île de luxe", "Vivre à dix dans un petit appartement"],
];
