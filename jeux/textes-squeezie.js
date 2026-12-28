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

// Le meilleur alibi : un récit à trous que chaque duo complète. Chaque trou donne une question préparée, les surprises ne sont pas annoncées.
export const ALIBIS = [
  { titre: "Le vol de la galette", recit: "Hier soir, nous étions au cinéma pour voir ___. Nous avons mangé ___ pendant la séance. À la sortie, nous avons croisé ___, puis nous sommes rentrés ___.",
    questions: ["Quel film avez-vous vu ?", "Qu'avez-vous mangé pendant la séance ?", "Qui avez-vous croisé à la sortie ?", "Comment êtes-vous rentrés ?"],
    surprises: ["À quelle rangée étiez-vous assis ?", "Qui a payé les places ?", "Quel temps faisait-il à la sortie ?", "Lequel de vous deux s'est endormi ?", "De quelle couleur étaient les sièges ?"] },
  { titre: "La disparition du sapin", recit: "Samedi, nous faisions une randonnée vers ___. Nous sommes partis à ___. À midi, nous avons mangé ___, puis nous avons été suivis par ___.",
    questions: ["Où alliez-vous ?", "À quelle heure êtes-vous partis ?", "Qu'avez-vous mangé à midi ?", "Qui ou quoi vous a suivis ?"],
    surprises: ["Qui portait le sac ?", "De quelle couleur était le sac ?", "Combien de kilomètres avez-vous marché ?", "Qui s'est plaint le premier ?", "Quelle chanson avez-vous chantée en route ?"] },
  { titre: "Le braquage du karaoké", recit: "Vendredi, nous dînions dans un restaurant ___. Nous avons commandé ___. Le serveur s'appelait ___ et il a renversé ___.",
    questions: ["Quel genre de restaurant était-ce ?", "Qu'avez-vous commandé ?", "Comment s'appelait le serveur ?", "Qu'a-t-il renversé ?"],
    surprises: ["Combien a coûté l'addition ?", "Qui a payé ?", "Quel dessert avez-vous pris ?", "Qu'y avait-il au mur ?", "Combien de pourboire avez-vous laissé ?"] },
  { titre: "Le chat du maire", recit: "Mardi, nous repeignions ___ chez une tante. La peinture était de couleur ___. La tante s'appelle ___ et elle nous a servi ___.",
    questions: ["Quelle pièce repeigniez-vous ?", "De quelle couleur était la peinture ?", "Comment s'appelle la tante ?", "Que vous a-t-elle servi ?"],
    surprises: ["C'est la tante de qui ?", "Quel âge a-t-elle ?", "Qui est monté sur l'échelle ?", "Quelle musique écoutiez-vous ?", "Quel animal vit chez elle ?"] },
  { titre: "L'affaire des feux d'artifice", recit: "Dimanche, nous étions à la piscine de ___. Nous avons nagé pendant ___. Quelqu'un a perdu ___ dans le grand bain, et le maître-nageur a crié « ___ ».",
    questions: ["Dans quelle ville était la piscine ?", "Combien de temps avez-vous nagé ?", "Quel objet a été perdu ?", "Qu'a crié le maître-nageur ?"],
    surprises: ["De quelle couleur étaient vos maillots ?", "Qui a plongé le premier ?", "Quel était le numéro de votre casier ?", "Qu'avez-vous acheté au distributeur ?", "Combien coûtait l'entrée ?"] },
  { titre: "Le faux père Noël", recit: "Mercredi, notre voiture est tombée en panne près de ___. La panne venait de ___. En attendant la dépanneuse, nous avons joué à ___. Elle est arrivée au bout de ___.",
    questions: ["Où êtes-vous tombés en panne ?", "D'où venait la panne ?", "À quoi avez-vous joué ?", "Combien de temps avez-vous attendu ?"],
    surprises: ["Qui conduisait ?", "De quelle couleur est la voiture ?", "Où alliez-vous ?", "Quelle radio écoutiez-vous ?", "À quoi ressemblait le dépanneur ?"] },
  { titre: "Le trésor du loto", recit: "Jeudi soir, nous prenions un cours de ___. La professeure s'appelle ___. Nous sommes partis avant la fin à cause de ___, puis nous avons fini la soirée ___.",
    questions: ["C'était un cours de quoi ?", "Comment s'appelle la professeure ?", "Pourquoi êtes-vous partis avant la fin ?", "Où avez-vous fini la soirée ?"],
    surprises: ["Combien y avait-il d'élèves ?", "Lequel de vous deux était le plus mauvais ?", "Quelles chaussures portiez-vous ?", "À quelle heure commençait le cours ?", "Quelle phrase répétait la professeure ?"] },
  { titre: "La statue sans tête", recit: "Lundi, nous visitions ___ avec un groupe de touristes. Le guide portait ___. Nous avons acheté ___ à la boutique, et nous avons raté le car de ___.",
    questions: ["Que visitiez-vous ?", "Que portait le guide ?", "Qu'avez-vous acheté ?", "À quelle heure partait le car ?"],
    surprises: ["De quel pays venait le groupe ?", "Combien coûtait la visite ?", "Lequel de vous deux s'est perdu ?", "Quelle photo avez-vous prise ?", "Comment s'appelait le guide ?"] },
];
export const PEINES = [
  "Rester main dans la main jusqu'à la fin de la prochaine partie.", "Chanter une chanson en duo, une phrase chacun.", "Présenter ses excuses à genoux au reste du groupe.", "Servir à boire à tout le monde.",
  "Danser un slow de trente secondes sans musique.", "Se faire un compliment sincère en se regardant dans les yeux.", "Rejouer la scène du crime sans parler.", "Poser pour une photo de police, de face et de profil.",
  "Parler en même temps, en disant la même chose, pendant une minute.", "Faire dix squats dos à dos.",
];

// On vous juge : « Qui est le plus… ? »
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

// Y'a quoi derrière la porte ? L'image, dans public/scenes/, et sa légende, montrée à tous à la fin.
// Les images sont dessinées par outils/preparer-scenes.mjs.
export const SCENES = [
  ["trex-menage", "Un tyrannosaure qui passe le balai dans un salon"],
  ["vache-douche", "Une vache qui prend un bain moussant avec un canard"],
  ["pieuvre-concert", "Une pieuvre qui donne un concert toute seule"],
  ["pingouins-plage", "Deux pingouins en vacances à la plage"],
  ["bonhomme-plage", "Un bonhomme de neige qui bronze avec des lunettes de soleil"],
  ["pere-noel-muscle", "Le père Noël à un concours d'haltérophilie"],
  ["vampire-dentiste", "Un vampire qui se brosse les dents"],
  ["astronaute-pizza", "Un astronaute qui partage une pizza avec un extraterrestre sur la Lune"],
  ["ours-the", "Un ours qui prend le thé avec un lapin"],
  ["fantome-lit", "Un fantôme qui saute sur un lit"],
  ["crocodile-toilettes", "Un crocodile qui attend devant les toilettes"],
  ["elephant-velo", "Un éléphant en chapeau sur un vélo"],
  ["singe-ordinateur", "Un singe qui travaille sur un ordinateur"],
  ["requin-bain", "Un requin dans une baignoire, avec du vin et une bougie"],
  ["licorne-parking", "Une licorne arrêtée par la police"],
  ["lama-coiffeur", "Un lama chez le coiffeur"],
  ["robot-danse", "Un robot qui danse avec une danseuse de flamenco"],
  ["escargot-course", "Un escargot et une tortue qui font la course"],
  ["zombie-chaton", "Un zombie qui joue avec un chat"],
  ["girafe-bureau", "Une girafe en réunion au bureau"],
  ["ninja-crepes", "Un ninja qui prépare des pancakes et met le feu"],
  ["poules-tele", "Deux poules qui regardent la télé avec du pop-corn"],
  ["gorille-camping", "Un gorille qui campe dans la neige et grille un hot-dog"],
  ["princesse-boxe", "Une princesse qui boxe contre un dragon"],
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
