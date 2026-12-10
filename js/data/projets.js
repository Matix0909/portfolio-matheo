/* =====================================================================
   PROJETS — POUR AJOUTER UN PROJET, COPIE UN BLOC { ... }
   ---------------------------------------------------------------------
   id          : identifiant unique sans espace ni accent (sert au lien)
   titre       : nom du projet
   domaine     : "reseau" | "systeme" | "virtualisation" | "securite" | "bdd" | "autre"
                 (change la couleur et l'icône)
   statut      : "Terminé" ou "En cours"
   annee       : ex "2025 — 2026"
   contexte    : ex "BTS SIO — TP", "Stage", "Projet perso"
   duree       : ex "3 semaines"
   role        : ex "Seul", "En binôme"
   resume      : 1 à 2 phrases (affiché sur la carte)
   stack       : technos, ex ["Cisco", "VLAN", "Packet Tracer"]
   image       : optionnel — image de couverture, ex "img/vlan.png"
                 (sinon un visuel réseau est généré automatiquement)
   vedette     : true = carte en grand (quand ça tombe juste dans la grille)

   Détail du projet (tout est optionnel, les parties vides sont cachées) :
   objectif    : texte
   etapes      : [{ titre: "...", texte: "..." }, ...]
   resultats   : ["...", "..."]
   competences : compétences BTS mobilisées, ex ["Gérer le patrimoine informatique"]
   documents   : [{ nom: "Procédure (PDF)", lien: "docs/procedure.pdf" }]
   images      : [{ src: "img/capture.png", legende: "..." }]
   Jeux (tout est optionnel) :
domaine : "jeu" pour la catégorie Jeu vidéo
visuel : "esquive" ou "pong" (image dessinée pour la carte)
jeu : { src: "../mon-jeu.html", ratio: 1.4, commandes: [{ t: ["Z", "S"], a: "bouger" }], mobile: "...", note: "..." }
→ le jeu se joue directement dans la page
code : [{ nom: "jeu.py", src: "../jeu.py", langage: "python" | "html" | "js", note: "..." }]
→ le code complet est affiché avec un sommaire et une recherche
extraits : [{ titre: "...", texte: "...", fichier: "jeu.py", cherche: "def ma_fonction(", max: 30 }]
→ morceau de code expliqué (trouvé automatiquement grâce au texte « cherche »)
chiffres : [{ val: "8", lbl: "modes de jeu" }, { auto: "lignes", lbl: "lignes de code" }]
===================================================================== */

var PROJETS = [
  {
    id: "refonte-reseau-ecole",
    titre: "Refonte réseau d'un site école",
    domaine: "reseau",
    statut: "Terminé",
    annee: "2025 — 2026",
    contexte: "BTS SIO — TP",
    duree: "",
    role: "",
    resume: "Segmentation en VLAN par service, routage inter-VLAN et plan d'adressage complet sous Packet Tracer.",
    stack: ["VLAN", "Routage inter-VLAN", "VLSM", "Packet Tracer"],
    image: "",
    vedette: true,
    objectif: "Segmenter le réseau d'un site école en VLAN par service, mettre en place le routage inter-VLAN et concevoir un plan d'adressage complet.",
    etapes: [],
    resultats: [],
    competences: [],
    documents: [],
    images: []
  },
  {
    id: "deploiement-active-directory",
    titre: "Déploiement Active Directory",
    domaine: "systeme",
    statut: "Terminé",
    annee: "2025 — 2026",
    contexte: "BTS SIO — TP",
    duree: "",
    role: "",
    resume: "Mise en place d'un domaine, gestion des utilisateurs et stratégies de groupe pour un parc de postes simulé.",
    stack: ["Windows Server", "AD DS", "GPO", "DNS"],
    image: "",
    vedette: false,
    objectif: "Mettre en place un domaine Active Directory, gérer les utilisateurs et appliquer des stratégies de groupe sur un parc de postes simulé.",
    etapes: [],
    resultats: [],
    competences: [],
    documents: [],
    images: []
  },
  {
    id: "infra-virtualisee-proxmox",
    titre: "Infrastructure virtualisée de test",
    domaine: "virtualisation",
    statut: "Terminé",
    annee: "2025 — 2026",
    contexte: "BTS SIO — TP",
    duree: "",
    role: "",
    resume: "Cluster Proxmox avec VM de services (DNS, DHCP, supervision) pour reproduire une infra en conditions réelles.",
    stack: ["Proxmox", "DNS", "DHCP", "Zabbix"],
    image: "",
    vedette: false,
    objectif: "Monter un cluster Proxmox hébergeant des VM de services (DNS, DHCP, supervision) afin de reproduire une infrastructure en conditions réelles.",
    etapes: [],
    resultats: [],
    competences: [],
    documents: [],
    images: []
  },
  {
    id: "bases-de-donnees-phpmyadmin",
    titre: "Bases de données avec phpMyAdmin",
    domaine: "bdd",
    statut: "Terminé",
    annee: "2025 — 2026",
    contexte: "BTS SIO — TP",
    duree: "",
    role: "",
    resume: "Conception et administration de bases MySQL / MariaDB via phpMyAdmin : tables, relations, requêtes SQL, comptes et sauvegardes.",
    stack: ["MySQL / MariaDB", "phpMyAdmin", "SQL", "Apache", "PHP"],
    image: "",
    vedette: true,
    objectif: "Mettre en place un serveur de bases de données administrable depuis phpMyAdmin, concevoir une base relationnelle propre et sécuriser son accès (comptes, droits, sauvegardes).",
    etapes: [
      { titre: "Installation du serveur", texte: "Mise en place de la pile Apache + PHP + MySQL/MariaDB, puis installation et configuration de phpMyAdmin." },
      { titre: "Modélisation", texte: "Création de la base et des tables avec les bons types de données, clés primaires et clés étrangères pour relier les tables." },
      { titre: "Requêtes SQL", texte: "Insertion de jeux de données, puis requêtes SELECT avec jointures, filtres, tris et regroupements." },
      { titre: "Utilisateurs et droits", texte: "Création de comptes dédiés avec uniquement les privilèges nécessaires (principe du moindre privilège), sans utiliser le compte root." },
      { titre: "Sauvegarde et restauration", texte: "Export de la base en .sql et test de restauration par import pour valider les sauvegardes." }
    ],
    resultats: [
      "Serveur MySQL/MariaDB administrable via phpMyAdmin",
      "Base relationnelle avec contraintes d'intégrité",
      "Comptes utilisateurs aux droits limités",
      "Procédure de sauvegarde / restauration testée"
    ],
    competences: [
      "Gérer le patrimoine informatique",
      "Mettre à disposition des utilisateurs un service informatique",
      "Travailler en mode projet"
    ],
    documents: [],
    images: []
  },
  {
    id: "esquive-cosmique",
    titre: "Esquive cosmique",
    domaine: "jeu",
    visuel: "esquive",
    statut: "Terminé",
    annee: "2026",
    contexte: "Projet perso",
    duree: "",
    role: "Seul",
    resume: "Un jeu d'arcade spatial : tu pilotes un vaisseau, tu esquives roches, comètes, mines et boss, et tu ramasses des étoiles. Il se joue directement ici, et il existe aussi en version Python.",
    stack: ["JavaScript", "Canvas 2D", "HTML / CSS", "Web Audio", "Python", "Pygame"],
    image: "",
    vedette: true,
    objectif: "Créer un vrai jeu complet, de A à Z : un moteur qui tourne à 60 images par seconde, des obstacles qui arrivent de plus en plus vite, des boss avec leurs attaques, une progression (niveaux, succès, améliorations) et une sauvegarde. Puis réécrire le même jeu en Python pour comparer les deux langages.",
    chiffres: [
      { val: "8", lbl: "modes de jeu" },
      { val: "5", lbl: "zones et 5 boss" },
      { val: "29", lbl: "succès à débloquer" },
      { auto: "lignes", lbl: "lignes de code" }
    ],
    jeu: {
      src: "../esquive-cosmique.html",
      ratio: 1.4,
      commandes: [
        { t: ["Z", "Q", "S", "D"], a: "bouger (ou les flèches)" },
        { t: ["Espace"], a: "ruée" },
        { t: ["P"], a: "pause" },
        { t: ["M"], a: "couper le son" }
      ],
      mobile: "Sur téléphone : glisse le doigt pour bouger, et touche en bas à droite pour la ruée."
    },
    etapes: [
      { titre: "Le moteur de jeu", texte: "Tout repose sur une boucle qui tourne 60 fois par seconde : lire les touches, déplacer les objets, tester les collisions, puis tout redessiner. Dans le navigateur, j'utilise requestAnimationFrame avec un pas de temps fixe, pour que le jeu aille à la même vitesse sur tous les écrans." },
      { titre: "Les obstacles et les ennemis", texte: "Chaque type d'objet (roche, comète, mine, chasseur, trou noir) a son propre compte à rebours d'apparition. Plus la partie avance, plus ces délais raccourcissent : c'est comme ça que la difficulté monte petit à petit. Les collisions sont des tests de distance entre deux cercles." },
      { titre: "Les zones et les boss", texte: "Toutes les 30 secondes, un boss arrive. Il enchaîne 4 attaques (rafale en spirale, tir visé, cercle de balles, rayons laser). Le boss final change de phase à 66 % puis à 33 % de sa vie et attaque de plus en plus vite. Le joueur doit tenir jusqu'à ce que sa barre se vide." },
      { titre: "La progression", texte: "Points d'expérience, niveaux, poussière d'étoile à dépenser au hangar, 29 succès (dont des secrets), missions du jour et personnalisation du vaisseau. Le profil est enregistré dans le navigateur (localStorage), ou dans un fichier JSON pour la version Python." },
      { titre: "Le son, sans aucun fichier", texte: "Tous les bruitages et la musique sont fabriqués par le code à partir d'ondes simples (sinus, carré, triangle, dents de scie) et de bruit : avec la Web Audio API dans le navigateur, et calculés échantillon par échantillon en Python." },
      { titre: "Le portage en Python", texte: "J'ai réécrit le jeu avec pygame en gardant les mêmes règles. Il a fallu adapter le dessin (pygame n'a pas de dégradés ni d'ombres tout faits comme le Canvas), le clavier et les menus, qui sont entièrement dessinés à la main." }
    ],
    extraits: [
      { titre: "La boucle de jeu", fichier: "esquive-cosmique.js", cherche: "function boucle(ts)", texte: "Le cœur du jeu dans le navigateur. Le temps écoulé s'accumule dans une réserve, et on fait autant de mises à jour de 1/60 de seconde que nécessaire avant de dessiner. Résultat : le jeu va à la même vitesse sur un écran 60 Hz ou 144 Hz." },
      { titre: "Quand le vaisseau est touché", fichier: "esquive.py", cherche: "def toucher(self):", max: 32, texte: "Cette fonction décide de ce qui se passe à chaque choc : rien si le vaisseau est invincible ou en pleine ruée, le bouclier absorbe le coup s'il y en a un, sinon on perd une vie. Chaque mode a sa règle : en Zen on ne perd rien, en Contre la montre on perd des points." },
      { titre: "Les attaques du boss", fichier: "esquive.py", cherche: "def maj_boss(self, tm):", max: 34, texte: "Le boss suit un cycle de 4 attaques. La petite fonction passe(n) sert de minuterie : elle renvoie vrai une fois toutes les n images, ce qui règle la cadence de tir. Plus le boss perd de vie, plus il passe à une phase rapide." },
      { titre: "Le même défi pour tout le monde", fichier: "esquive.py", cherche: "def nouvelle_partie(self):", max: 10, texte: "Pour le Défi du jour, le générateur de hasard reçoit une « graine » fabriquée avec la date. Le même jour, tout le monde a donc exactement les mêmes obstacles au même moment." },
      { titre: "Un son fabriqué par le code", fichier: "esquive.py", cherche: "def ajouter(self, buf, debut, freq", texte: "Un son, c'est une liste de nombres entre -1 et 1. Ici on calcule une onde point par point, avec une fréquence qui peut glisser (pour les effets) et un volume qui baisse à la fin pour éviter les clics." },
      { titre: "La sauvegarde du profil", fichier: "esquive.py", cherche: "def charger_profil():", texte: "Le profil est relu depuis un fichier JSON. On part toujours d'un profil vierge qu'on complète avec ce qui a été enregistré : si une nouvelle option apparaît dans une mise à jour, les anciennes sauvegardes continuent de marcher." }
    ],
    code: [
      { nom: "esquive-cosmique.js", src: "../esquive-cosmique.js", langage: "js", note: "Version navigateur (le jeu)" },
      { nom: "esquive-cosmique.html", src: "../esquive-cosmique.html", langage: "html", note: "Version navigateur (la page)" },
      { nom: "esquive.py", src: "../esquive.py", langage: "python", note: "Version Python (pygame)" }
    ],
    resultats: [
      "Un jeu complet, jouable en ligne sans rien installer",
      "Une boucle de jeu à pas de temps fixe",
      "Des collisions, une difficulté progressive et des boss",
      "Une sauvegarde qui résiste aux mises à jour",
      "Le même projet en JavaScript et en Python"
    ],
    competences: [
      "Développer la présence en ligne de l'organisation",
      "Travailler en mode projet",
      "Organiser son développement professionnel"
    ],
    documents: [
      { nom: "Ouvrir le jeu dans un nouvel onglet", lien: "../esquive-cosmique.html" },
      { nom: "Télécharger esquive.py", lien: "../esquive.py" }
    ],
    images: []
  },
  {
    id: "pong-galactique",
    titre: "Pong galactique",
    domaine: "jeu",
    visuel: "pong",
    statut: "Terminé",
    annee: "2026",
    contexte: "Projet perso",
    duree: "",
    role: "Seul",
    resume: "Le Pong classique en version spatiale : une IA qui anticipe la balle, 9 bonus, des météorites, un trou noir et 8 façons de jouer. Il se joue ici contre l'ordinateur ou à deux sur le même clavier.",
    stack: ["JavaScript", "Canvas 2D", "HTML / CSS", "Web Audio", "Python", "Pygame"],
    image: "",
    vedette: true,
    objectif: "Partir d'un jeu très simple, le Pong, et l'enrichir jusqu'à en faire un jeu complet : une intelligence artificielle avec plusieurs niveaux, des variantes de règles, des bonus, une progression, puis une version Python.",
    chiffres: [
      { val: "4", lbl: "niveaux d'IA" },
      { val: "8", lbl: "types de partie" },
      { val: "9", lbl: "bonus" },
      { auto: "lignes", lbl: "lignes de code" }
    ],
    jeu: {
      src: "../pong.html",
      ratio: 1.15,
      commandes: [
        { t: ["Z", "S"], a: "raquette de gauche" },
        { t: ["↑", "↓"], a: "raquette de droite (à 2 joueurs)" },
        { t: ["Espace"], a: "pause" },
        { t: ["Échap"], a: "menu" },
        { t: ["M"], a: "couper le son" }
      ],
      mobile: "Sur téléphone et tablette : utilise les boutons ▲ ▼ affichés à l’écran.",
      note: "Le mode « En ligne » ne fonctionne pas ici : il a besoin de la plateforme sur laquelle le jeu a été créé. Tous les autres modes marchent."
    },
    etapes: [
      { titre: "La physique de la balle", texte: "À chaque image, la balle avance selon sa vitesse. Sur un mur, sa vitesse verticale s'inverse. Sur une raquette, l'angle de renvoi dépend de l'endroit touché (au bord, ça part en biais), et la balle accélère un peu à chaque échange, jusqu'à une vitesse maximum." },
      { titre: "Une IA qui anticipe", texte: "L'ordinateur calcule où la balle va arriver en « dépliant » ses rebonds sur les murs, puis déplace sa raquette vers ce point à une vitesse limitée. Pour qu'il reste battable, il a un temps de réaction et une erreur volontaire, plus grande quand la balle va vite ou part en angle. Les 4 niveaux règlent ces paramètres." },
      { titre: "8 façons de jouer", texte: "Classique, tournoi, contre la montre, survie, entraînement face à un canon, partie à quatre raquettes, raquettes qui fondent à chaque frappe, et gravité avec un trou noir au milieu du terrain." },
      { titre: "Bonus et obstacles", texte: "9 bonus apparaissent sur le terrain (raquette géante, multiballe, balle fantôme, mur d'énergie…). Des météorites font rebondir la balle et un trou noir peut dévier sa trajectoire." },
      { titre: "Progression et personnalisation", texte: "Succès, niveaux, thèmes de terrain, couleurs de raquette, traînées de balle et effets de but. Le tout est enregistré dans le navigateur." },
      { titre: "La version Python", texte: "Le même jeu réécrit avec pygame et organisé en classes : Raquette, Jeu, Son, Galaxie… Ça m'a permis de voir comment structurer un gros programme en objets." }
    ],
    extraits: [
      { titre: "L'IA prédit où va la balle", fichier: "pong.py", cherche: "def predire_y(self, x_cible):", texte: "On calcule d'abord le temps que la balle met pour atteindre la raquette, puis sa hauteur comme s'il n'y avait pas de murs. Le modulo « replie » ensuite cette hauteur sur le terrain : c'est une façon simple de tenir compte de tous les rebonds d'un coup." },
      { titre: "Une IA qui peut se tromper", fichier: "pong.py", cherche: "def nouvelle_erreur(self):", texte: "Une IA parfaite serait imbattable. Ici, à chaque coup, elle tire une erreur au hasard, plus grande si la balle va vite ou part en angle, et elle attend un petit temps de réaction avant de bouger." },
      { titre: "Le cerveau de l'IA", fichier: "pong.py", cherche: "def ia(self):", max: 24, texte: "À chaque image, l'IA décide où aller : vers le point prévu (plus son erreur) si la balle arrive vers elle, sinon elle revient au centre en attendant." },
      { titre: "Le rebond sur la raquette", fichier: "pong.py", cherche: "def rebond(self, raq, direction, par_ia):", max: 22, texte: "La variable dec vaut -1 si la balle touche le haut de la raquette et +1 si elle touche le bas : elle donne l'angle de renvoi. La vitesse est multipliée à chaque frappe, sans dépasser le maximum. C'est aussi ici que la variante « fondante » rétrécit la raquette." },
      { titre: "La gravité du trou noir", fichier: "pong.py", cherche: "def gravite_trou_noir(self", texte: "Dans la variante Gravité, la balle est attirée vers le trou noir à chaque image. Il faut en tenir compte pour viser." }
    ],
    code: [
      { nom: "pong.js", src: "../pong.js", langage: "js", note: "Version navigateur (le jeu)" },
      { nom: "pong.html", src: "../pong.html", langage: "html", note: "Version navigateur (la page)" },
      { nom: "pong.py", src: "../pong.py", langage: "python", note: "Version Python (pygame)" }
    ],
    resultats: [
      "Une IA réglable en 4 niveaux de difficulté",
      "Une physique de balle simple mais agréable à jouer",
      "Des variantes de règles sans réécrire le jeu",
      "Un programme Python organisé en classes",
      "Le même projet en JavaScript et en Python"
    ],
    competences: [
      "Développer la présence en ligne de l'organisation",
      "Travailler en mode projet",
      "Organiser son développement professionnel"
    ],
    documents: [
      { nom: "Ouvrir le jeu dans un nouvel onglet", lien: "../pong.html" },
      { nom: "Télécharger pong.py", lien: "../pong.py" }
    ],
    images: []
  },
  {
    id: "grand-saut",
    titre: "Grand Saut",
    domaine: "jeu",
    visuel: "saut",
    statut: "Terminé",
    annee: "2026",
    contexte: "Projet perso",
    duree: "",
    role: "Seul",
    resume: "Un jeu de plateforme rétro : Léo traverse sept royaumes, saute sur les ennemis, bat des mini-boss, affronte un gardien dans son château à la fin de chaque monde et termine face au Roi du Chaos. Il se joue directement dans la page.",
    stack: ["JavaScript", "Canvas 2D", "HTML / CSS", "Web Audio"],
    image: "",
    vedette: false,
    objectif: "Créer un jeu de plateforme complet dans le navigateur, sans aucune bibliothèque : des niveaux générés automatiquement, des ennemis aux comportements différents, des boss, une musique composée par le programme et une progression qui donne envie de rejouer.",
    chiffres: [
      { val: "7", lbl: "mondes" },
      { val: "49", lbl: "niveaux" },
      { val: "11", lbl: "boss et mini-boss" },
      { auto: "lignes", lbl: "lignes de code" }
    ],
    jeu: {
      src: "../grand-saut/index.html?v=4",
      ratio: 1.3,
      commandes: [
        { t: ["Q", "D"], a: "bouger" },
        { t: ["Espace"], a: "sauter" },
        { t: ["Maj"], a: "courir / lancer des boules de feu" },
        { t: ["S"], a: "entrer dans une porte" },
        { t: ["P"], a: "pause" },
        { t: ["M"], a: "couper le son" }
      ],
      mobile: "Sur téléphone et tablette : utilise les boutons affichés à l’écran.",
      note: "Connecte-toi avec le même compte que pour Pong et Esquive cosmique : ta progression est enregistrée et tu apparais au classement."
    },
    etapes: [
      { titre: "Des niveaux générés automatiquement", texte: "Chaque niveau est construit par le programme à partir de petits morceaux (trous, escaliers, plateformes, pics…). Un générateur de nombres « à graine » donne toujours le même niveau pour le même numéro, et la difficulté augmente de monde en monde." },
      { titre: "La physique du saut", texte: "Gravité, vitesse maximale, sol glissant dans le monde de glace et gravité faible dans le royaume des nuages. Le saut est plus haut si on garde la touche appuyée, et une petite marge permet encore de sauter juste après avoir quitté le bord." },
      { titre: "Ennemis et boss", texte: "Cinq types d’ennemis avec chacun leur comportement (gelée, carapace qu’on peut pousser, piqueur, volant, tourelle). Des mini-boss gardent la fin de certains niveaux, et le dernier niveau de chaque monde est un château où le gardien a ses propres attaques : rochers qui roulent, charges, stalactites, pluie de météores, piqués depuis le ciel, araignée pendue au plafond, et un boss final en trois étapes." },
      { titre: "Une musique composée par le programme", texte: "Aucun fichier audio : la musique et les bruitages sont créés en direct avec Web Audio. Chaque monde a sa gamme, son tempo et sa mélodie générée à partir d’une graine." },
      { titre: "Progression", texte: "Carte des mondes, grandes étoiles cachées, salles secrètes, niveaux bonus, mode expert, mode 2 joueurs, boutique de fonds de jeu, de décors et de tenues, succès, statistiques détaillées et une vraie fin avec générique." }
    ],
    extraits: [
      { titre: "La génération d’un niveau", fichier: "jeu.js", cherche: "function genNiveau(m, n, expert) {", max: 30, texte: "Le niveau est rempli morceau par morceau jusqu’à la fin. Chaque morceau est tiré au hasard parmi ceux autorisés pour la difficulté du moment." },
      { titre: "Les collisions avec le décor", fichier: "jeu.js", cherche: "function bouger(b) {", max: 17, texte: "Le personnage avance d’abord à l’horizontale puis à la verticale. À chaque fois, on regarde les cases touchées et on le replace contre le mur ou sur le sol." },
      { titre: "Sauter sur un ennemi", fichier: "jeu.js", cherche: "function contactEnnemi(e) {", max: 24, texte: "Si le joueur tombe sur l’ennemi par le dessus, il rebondit et gagne de plus en plus de points en enchaînant. Sinon, c’est lui qui est touché." },
      { titre: "La musique générée", fichier: "jeu.js", cherche: "function composer(d, seed) {", max: 9, texte: "Une mélodie de 16 notes est créée en se déplaçant dans la gamme du monde, puis déclinée en quatre variantes pour former un morceau qui tourne en boucle." }
    ],
    code: [
      { nom: "jeu.js", src: "../grand-saut/jeu.js", langage: "js", note: "Tout le jeu" },
      { nom: "index.html", src: "../grand-saut/index.html", langage: "html", note: "La page et les menus" }
    ],
    resultats: [
      "25 niveaux générés automatiquement, toujours identiques d’une partie à l’autre",
      "Une physique de plateforme précise et agréable",
      "5 boss avec chacun leur arène",
      "Une musique et des bruitages entièrement créés par le code",
      "Un jeu jouable au clavier, à la manette et sur téléphone"
    ],
    competences: [
      "Développer la présence en ligne de l'organisation",
      "Travailler en mode projet",
      "Organiser son développement professionnel"
    ],
    documents: [
      { nom: "Ouvrir le jeu dans un nouvel onglet", lien: "../grand-saut/index.html" },
      { nom: "Télécharger jeu.js", lien: "../grand-saut/jeu.js" }
    ],
    images: []
  },
{
id: "dernier-rempart",
titre: "Dernier Rempart",
domaine: "jeu",
visuel: "rempart",
statut: "Terminé",
annee: "2026",
contexte: "Projet perso",
duree: "",
role: "Seul",
resume: "Un tower defense médiéval fantasy : gobelins, orcs, squelettes et dragons sortent des grottes et marchent sur le Château du royaume. 4 mondes de 3 cartes, 3 difficultés par carte (lvl 1 à 3), 6 tours à améliorer, 11 sortes de monstres, 4 boss, 3 pouvoirs, une boutique de bonus permanents, un niveau de joueur et un classement en ligne. Il se joue directement dans la page.",
stack: ["JavaScript", "Canvas 2D", "HTML / CSS", "Web Audio"],
image: "",
vedette: false,
objectif: "Créer un jeu de stratégie complet dans le navigateur, sans aucune bibliothèque ni image : des tours qui visent toutes seules, des monstres aux capacités différentes, des vagues de plus en plus dures, des boss, et une vraie progression avec des mondes à débloquer, des niveaux et une boutique.",
chiffres: [
{ val: "12", lbl: "cartes dans 4 mondes" },
{ val: "6", lbl: "tours à améliorer" },
{ val: "11", lbl: "sortes de monstres" },
{ auto: "lignes", lbl: "lignes de code" }
],
jeu: {
src: "../dernier-rempart/index.html?v=10",
ratio: 1.15,
commandes: [
{ t: ["1", "…", "6"], a: "choisir une tour" },
{ t: ["F"], a: "pouvoir Pluie de feu" },
{ t: ["G"], a: "pouvoir Blizzard" },
{ t: ["H"], a: "pouvoir Volée de flèches (boutique)" },
{ t: ["Clic"], a: "poser / sélectionner une tour" },
{ t: ["Espace"], a: "lancer la vague tout de suite" },
{ t: ["A"], a: "vagues automatiques oui / non" },
{ t: ["U"], a: "améliorer" },
{ t: ["S"], a: "vendre" },
{ t: ["T"], a: "changer la visée" },
{ t: ["V"], a: "vitesse ×1 ×2 ×3" },
{ t: ["P"], a: "pause" },
{ t: ["M"], a: "couper le son" }
],
mobile: "Sur téléphone et tablette : touche une tour en bas, puis une case libre du plateau."
},
etapes: [
{ titre: "Le chemin et le plateau", texte: "Le plateau est une grille de 24 × 15 cases. Chaque carte est décrite par une simple liste de points : le programme en déduit les cases du chemin (où on ne peut pas construire) et calcule la position exacte d'un monstre à partir de la distance qu'il a parcourue." },
{ titre: "Mondes, difficultés et niveaux", texte: "Le jeu a 4 mondes (Forêt, Désert, Glace, Volcan) de 3 cartes chacun. Chaque carte se joue en Facile, Normal ou Difficile : gagner fait passer la carte au lvl 1, 2 ou 3, et gagner les 3 cartes d'un monde ouvre le suivant. Le joueur a aussi son propre niveau, calculé à partir de ses statistiques (vagues tenues, boss, victoires)." },
{ titre: "Des tours qui visent toutes seules", texte: "À chaque image, chaque tour cherche les monstres à sa portée et choisit sa cible selon son mode de visée : le premier, le dernier, le plus fort ou le plus proche. Les Archers tirent vite, la Catapulte écrase tout un groupe (mais pas les monstres volants), le Mage de glace ralentit et la Baliste tire de très loin et perce l'armure. Le nombre de tours de chaque sorte est limité, il faut donc bien les placer et les améliorer." },
{ titre: "Des monstres différents", texte: "Onze sortes de monstres : le Loup fonce, le Crapaud fait des bonds, la Chauve-souris vole, le Chevalier noir a une armure, le Spectre devient invisible, le Golem se casse en cailloux, l'Orc enragé accélère quand il est blessé, le Squelette se relève une fois et le Chaman soigne ses voisins. Toutes les 5 vagues arrive un boss : le Troll, la Sorcière qui appelle des chauves-souris, la Liche qui se téléporte et le Dragon à la dernière vague." },
{ titre: "L'équilibrage", texte: "Les points de vie des monstres augmentent à chaque vague avec une formule, multipliée par la difficulté de la carte et celle choisie par le joueur. Le jeu a été durci : les monstres sont plus résistants et plus nombreux, l'or gagné en tuant est plus rare et le Château a moins de vies, pour que chaque placement de tour compte." },
{ titre: "Mines d'or et pouvoirs", texte: "La Mine d'or ne tire pas : elle rapporte beaucoup d'or à chaque vague, plus une prime pour chaque monstre vaincu près d'elle, jusqu'à ce que son filon soit vide. C'est un vrai investissement : posée tôt, elle finance toute la défense. La Bannière augmente les dégâts des tours autour d'elle. Trois pouvoirs à recharge complètent l'équipement : la Pluie de feu qu'on vise sur le plateau, le Blizzard qui fige les monstres, et la Volée de flèches à débloquer dans la boutique." },
{ titre: "La boutique", texte: "Les pièces gagnées en jouant achètent des bonus permanents (or de départ, murailles du château, tours moins chères, dégâts, recharge des pouvoirs, mines plus riches) et des fonds d'écran. Les bonus s'appliquent à toutes les parties suivantes." },
{ titre: "Profil et classement en ligne", texte: "Le jeu utilise le même compte que mes autres jeux (Firebase). Les statistiques et les records sont enregistrés dans le navigateur, puis envoyés en ligne quand on est connecté. Le classement relit les scores de tous les joueurs et les nettoie avant de les afficher." },
{ titre: "Le rendu médiéval", texte: "Tout est dessiné avec Canvas 2D, sans aucune image : arbres, maisons, cactus, sapins enneigés, lave, château, monstres et tours sont des formes dessinées par le code. Le décor de chaque carte est dessiné une seule fois dans une image cachée, puis recopié à chaque image ; seuls la météo (lucioles, poussière, neige, braises), les nuages et les personnages sont animés." }
],
extraits: [
{ titre: "La composition d'une vague", fichier: "jeu.js", cherche: "function compositionVague(n) {", texte: "Chaque vague est tirée au hasard avec une graine fixe : la même carte donne toujours les mêmes vagues. Une vague peut avoir un thème (la meute, les chevaliers noirs, les morts se relèvent…) qui rend un type de monstre beaucoup plus fréquent, surtout ceux préférés du monde. Toutes les 5 vagues, et à la dernière, un boss s'ajoute à la fin." },
{ titre: "Le choix de la cible", fichier: "jeu.js", cherche: "function choisirCible(tour, portee) {", texte: "On parcourt tous les monstres à portée et on donne une note à chacun selon le mode de visée de la tour. Celui qui a la meilleure note devient la cible. La Catapulte ignore les monstres volants." },
{ titre: "Les dégâts et l'armure", fichier: "jeu.js", cherche: "function toucher(s, degats, percant, tour) {", texte: "L'armure retire un nombre fixe de dégâts à chaque coup, avec un minimum de 1. C'est pour ça que la Catapulte (gros dégâts) est efficace contre les Chevaliers noirs. On y gère aussi le Squelette qui se relève et le Dragon qui se protège avec ses ailes." },
{ titre: "Le niveau du joueur", fichier: "jeu.js", cherche: "function niveauJoueur(st) {", texte: "L'expérience est calculée à partir des statistiques, puis chaque niveau demande un peu plus d'XP que le précédent. Comme tout vient des stats, le niveau est le même sur tous les appareils et dans le classement." },
{ titre: "La boucle de jeu", fichier: "jeu.js", cherche: "function boucle(maintenant) {", texte: "Le temps écoulé s'accumule dans une réserve, et on fait autant de mises à jour de 1/60 de seconde que nécessaire avant de dessiner. La vitesse ×2 ou ×3 fait simplement plus de mises à jour par image." }
],
code: [
{ nom: "jeu.js", src: "../dernier-rempart/jeu.js", langage: "js", note: "Tout le jeu" },
{ nom: "index.html", src: "../dernier-rempart/index.html", langage: "html", note: "La page et les menus" }
],
resultats: [
"Un tower defense complet, jouable en ligne sans rien installer",
"4 mondes à débloquer et 3 difficultés par carte",
"Des monstres aux capacités différentes et des boss",
"Un équilibrage vérifié par un robot de test",
"Un rendu médiéval fluide grâce aux images pré-calculées"
],
competences: [
"Développer la présence en ligne de l'organisation",
"Travailler en mode projet",
"Organiser son développement professionnel"
],
documents: [
{ nom: "Ouvrir le jeu dans un nouvel onglet", lien: "../dernier-rempart/index.html" },
{ nom: "Télécharger jeu.js", lien: "../dernier-rempart/jeu.js" }
],
images: []
},
{
id: "front-mondial",
titre: "Front Mondial",
domaine: "jeu",
visuel: "front",
statut: "Terminé",
annee: "2026",
contexte: "Projet perso",
duree: "",
role: "Seul",
resume: "Un jeu de conquête inspiré d'OpenFront, dans le monde d'aujourd'hui : on pose sa capitale sur une vraie carte (le monde avec l'Antarctique, l'Europe ou l'Amérique du Nord), on s'étend case par case, on attaque ses voisins, on traverse la mer en bateau, on fait du commerce entre ports, on noue des alliances… et on peut même lancer des bombes. Jusqu'à 90 nations jouées par l'ordinateur, des vrais pays et des micro-États un peu absurdes, plus des petits bots qui remplissent les terres vides. Les bâtiments montent jusqu'au niveau 10. Il se joue directement dans la page.",
stack: ["JavaScript", "Canvas 2D", "HTML / CSS", "Web Audio", "Python (cartes)"],
image: "",
vedette: false,
objectif: "Créer un jeu de stratégie en temps réel le plus proche possible d'OpenFront, sans bibliothèque : une vraie carte de plus de 500 000 cases avec son relief, des fronts qui avancent case par case, une économie, des navires qui trouvent leur route sur la mer, de la diplomatie et des pays ennemis qui réfléchissent tout seuls.",
chiffres: [
{ val: "3", lbl: "cartes réelles" },
{ val: "90", lbl: "nations ennemies max" },
{ val: "9", lbl: "bâtiments et armes" },
{ auto: "lignes", lbl: "lignes de code" }
],
jeu: {
src: "../front-mondial/index.html?v=12",
ratio: 1.6,
commandes: [
{ t: ["Clic"], a: "s'étendre / attaquer" },
{ t: ["Clic droit"], a: "menu d'actions" },
{ t: ["1", "…", "9"], a: "construire / viser" },
{ t: ["Q", "E"], a: "moins / plus de troupes envoyées" },
{ t: ["B"], a: "bateau vers la case visée" },
{ t: ["Molette"], a: "zoomer" },
{ t: ["Espace"], a: "pause" },
{ t: ["V"], a: "vitesse ×1 ×2 ×4" },
{ t: ["H"], a: "revenir sur ma nation" },
{ t: ["J"], a: "envoyer un émoji" }
],
mobile: "Sur téléphone et tablette : touche une terre pour l'attaquer, appuie longtemps pour le menu d'actions, glisse pour déplacer la carte et pince pour zoomer."
},
etapes: [
{ titre: "De vraies cartes", texte: "Un script Python transforme les données Natural Earth (domaine public) en grilles de cases : 1200 × 496 pour le monde, Antarctique compris (les pôles sont un peu tassés pour ne pas être démesurés), et plus de 600 × 600 pour l'Europe et l'Amérique du Nord. Le relief vient des vraies chaînes de montagnes et plateaux, les climats des vrais déserts, de la toundra et des glaces. Les poussières de terre et les mini-lacs qui gênaient sont nettoyés. Le tout est compressé par plages." },
{ titre: "Les fronts", texte: "Une attaque vise un pays (ou les terres libres) sur toutes les frontières à la fois. À chaque dixième de seconde, chaque case de la cible qui touche le territoire a une chance d'être prise, plus forte si elle a plusieurs voisines à nous, plus faible en montagne ou près d'une base militaire. Chaque case coûte des troupes selon le terrain et le nombre de troupes par case du défenseur." },
{ titre: "Économie et bâtiments", texte: "Les troupes poussent toutes seules, plus vite quand on est loin du maximum. Villes, ports, bases, centres de données, silos et défenses antimissile coûtent de plus en plus cher (avec un plafond). Les ports envoient des navires de commerce qui rapportent de l'or aux deux pays." },
{ titre: "La mer", texte: "Les bateaux de transport partent de la côte la plus proche, les navires de commerce relient les ports d'une même mer, et les navires de guerre patrouillent et coulent les bateaux ennemis. Leurs routes sont calculées avec l'algorithme A* sur les cases d'eau, avec un tas binaire et un cache des routes." },
{ titre: "La diplomatie", texte: "Chaque pays a des sympathies de départ envers les autres. Les attaques, les bombes et les trahisons font baisser ces relations, les alliances et les dons les font monter. Les pays proposent et acceptent des alliances, et peuvent trahir en difficulté Difficile." },
{ titre: "Fronts, émojis et fin de partie", texte: "Chaque attaque affiche sur la carte une étiquette avec ses troupes, là où le front avance (les tiennes, celles contre toi, et toutes quand on zoome). Comme dans OpenFront, les pays réagissent avec des émojis (colère quand on les attaque, poignée de main pour une alliance, poignard quand ils trahissent), et on peut leur en envoyer pour changer un peu ce qu'ils pensent de nous. Après 4 minutes, l'ordinateur devient de plus en plus offensif pour que la partie ne s'enlise pas, et l'écran de fin trace la courbe de ta part des terres face au pays en tête." },
{ titre: "Missions, capitales et cibles", texte: "Douze missions guident la partie (construire sa première ville, signer une alliance, rayer une nation, devenir 1er…) et rapportent de l'or. Chaque pays a une capitale marquée d'une étoile : la perdre coûte un quart de ses troupes. On peut aussi désigner une cible à ses alliés, qui l'attaquent en priorité, et les cases qu'on gagne ou qu'on perd scintillent un instant." },
{ titre: "Le rendu", texte: "Le sol est peint une seule fois au chargement : l'altitude est lissée par un flou, les climats (tempéré, tropical, désert, toundra, glace) se fondent les uns dans les autres, un ombrage calculé sur la pente éclaire les reliefs depuis le nord-ouest, et un bruit léger donne du grain. La carte est une image de la taille de la grille : seules les cases qui changent sont repeintes. Les noms sont placés au point le plus éloigné des frontières de chaque pays (une carte des distances recalculée chaque seconde), et leur taille suit la place disponible, comme dans OpenFront." }
],
extraits: [
{ titre: "L'avancée d'un front", fichier: "jeu.js", cherche: "function avancerAttaques() {", texte: "On note les cases de chaque cible qui touchent notre territoire et combien de nos cases les entourent, puis chaque case a une chance d'être prise si l'attaque peut payer son coût." },
{ titre: "La route d'un bateau", fichier: "jeu.js", cherche: "function aEtoile(", texte: "Une recherche A* sur les cases d'eau, en 8 directions sans couper les coins de terre, avec un tas binaire pour toujours explorer la case la plus prometteuse." },
{ titre: "Les terres encerclées", fichier: "jeu.js", cherche: "function annexerEnclaves() {", texte: "Toutes les 4 secondes, on repère les poches de terre entourées par un seul pays : elles lui reviennent, ce qui évite les petits bouts de territoire oubliés." },
{ titre: "La réflexion d'un pays ennemi", fichier: "jeu.js", cherche: "function penserBot(r) {", texte: "Construire, faire de la diplomatie, s'étendre, attaquer le voisin le plus intéressant, ou prendre la mer quand il n'y a plus de place." }
],
code: [
{ nom: "jeu.js", src: "../front-mondial/jeu.js", langage: "js", note: "Tout le jeu" },
{ nom: "index.html", src: "../front-mondial/index.html", langage: "html", note: "La page, l'interface et les menus" }
],
resultats: [
"Un jeu de conquête complet façon OpenFront, jouable en ligne sans rien installer",
"Trois vraies cartes avec relief et climats, dont le monde avec l'Antarctique",
"Commerce, navires de guerre, alliances, trahisons et bombes",
"Des pays ennemis qui construisent, négocient, attaquent et traversent la mer",
"Un équilibrage et des performances vérifiés par des parties simulées"
],
competences: [
"Développer la présence en ligne de l'organisation",
"Travailler en mode projet",
"Organiser son développement professionnel"
],
documents: [
{ nom: "Ouvrir le jeu dans un nouvel onglet", lien: "../front-mondial/index.html" },
{ nom: "Télécharger jeu.js", lien: "../front-mondial/jeu.js" }
],
images: []
},
  {
    id: "pokedex",
    titre: "Pokédex",
    domaine: "web",
    visuel: "pokedex",
    statut: "Terminé",
    annee: "2026",
    contexte: "Projet perso",
    duree: "",
    role: "Seul",
    resume: "Un Pokédex en forme de console de poche rétro : tous les Pokémon, avec recherche par nom (français ou anglais) ou par numéro, filtres par type, région et légendaires, tris par statistiques, et une fiche détaillée (stats, faiblesses, évolutions, cri, version chromatique). Les données viennent en direct de PokeAPI.",
    stack: ["JavaScript", "HTML / CSS", "API REST", "GraphQL", "PokeAPI"],
    image: "",
    vedette: false,
    objectif: "Construire une vraie application web qui consomme une API publique : charger plus de mille fiches rapidement, les garder en cache, les filtrer et les trier instantanément, et rester utilisable au clavier, à la souris et sur téléphone.",
    chiffres: [
      { val: "1 000+", lbl: "Pokémon" },
      { val: "18", lbl: "types filtrables" },
      { val: "9", lbl: "régions" },
      { auto: "lignes", lbl: "lignes de code" }
    ],
    jeu: {
      src: "../pokedex/index.html?v=2",
      ratio: 1.3,
      titre: "Essayer",
      bouton: "Allumer le Pokédex",
      sous: "Il s'utilise ici, directement dans la page",
      badge: "Interactif",
      lien: "Essayer et voir le code",
      action: "Essayer maintenant",
      commandes: [
        { t: ["Clic"], a: "ouvrir une fiche" },
        { t: ["←", "↑", "→", "↓"], a: "passer d'un Pokémon à l'autre" },
        { t: ["/"], a: "rechercher" },
        { t: ["R"], a: "au hasard" },
        { t: ["S"], a: "version chromatique" },
        { t: ["C"], a: "écouter son cri" }
      ],
      mobile: "Sur téléphone : touche un Pokémon pour ouvrir sa fiche, puis « Liste » pour revenir."
    },
    etapes: [
      { titre: "Une seule requête", texte: "Toutes les fiches (noms français, types, statistiques, descriptions, évolutions) arrivent en une seule requête GraphQL vers PokeAPI, au lieu de plus de mille requêtes classiques. Le résultat est gardé une semaine dans le navigateur." },
      { titre: "Un plan B", texte: "Si GraphQL ne répond pas, la page passe sur l'API REST : 18 requêtes (une par type) et 9 (une par région) suffisent pour la liste et les filtres, et le reste de chaque fiche est chargé seulement quand on l'ouvre." },
      { titre: "Recherche et filtres", texte: "La recherche ignore les accents et accepte le nom français, le nom anglais ou le numéro. On combine jusqu'à deux types, une région, les légendaires et un tri (numéro, nom, total des stats, PV, attaque, vitesse, poids, taille)." },
      { titre: "La fiche", texte: "Barres de statistiques colorées, faiblesses, résistances et immunités calculées à partir de la table des types, chaîne d'évolution cliquable, cri du Pokémon et version chromatique sur les boutons A et B de la console." }
    ],
    code: [
      { nom: "pokedex.js", src: "../pokedex/pokedex.js", langage: "js" },
      { nom: "index.html", src: "../pokedex/index.html", langage: "html" }
    ],
    extraits: [
      { titre: "Faiblesses et résistances", fichier: "pokedex.js", cherche: "function defense(types) {", texte: "Pour chaque type d'attaque, on multiplie les coefficients de la table contre chacun des types du Pokémon : ×4, ×2, ×½, ×¼ ou ×0." }
    ]
  },
{
  "id": "netwatch",
  "titre": "NetWatch",
  "domaine": "reseau",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un tableau de bord de supervision réseau : état en ligne / dégradé / hors ligne de chaque serveur, adresse IP, latence, perte de paquets, disponibilité, CPU, RAM et disque, avec un journal des alertes. Les mesures sont simulées (site statique).",
  "stack": [
    "JavaScript",
    "SVG",
    "HTML / CSS",
    "Supervision"
  ],
  "image": "../apps/netwatch/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Reproduire l'écran d'un outil de supervision comme Zabbix, Nagios ou PRTG : voir d'un coup d'œil ce qui fonctionne, ce qui ralentit et ce qui est tombé, et être alerté quand un équipement critique ne répond plus.",
  "chiffres": [
    {
      "val": "8",
      "lbl": "types d'équipements"
    },
    {
      "val": "90",
      "lbl": "mesures gardées par machine"
    },
    {
      "val": "4",
      "lbl": "indicateurs clés"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/netwatch/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir NetWatch",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Clic"
        ],
        "a": "voir le détail d'un équipement"
      },
      {
        "t": [
          "Simuler une panne"
        ],
        "a": "tester les alertes"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Des pannes réalistes",
      "texte": "Chaque équipement passe d'un état à l'autre (en ligne, dégradé, hors ligne) selon des probabilités qui dépendent de sa fragilité. La latence dépend du type (un switch répond en 1 ms, un site web en 30 ms) et la perte de paquets est calculée sur les 20 dernières vérifications."
    },
    {
      "titre": "Graphiques en SVG",
      "texte": "Les courbes de latence, les mini-tendances et les jauges CPU / RAM / disque sont dessinées en SVG, sans bibliothèque. Les coupures apparaissent en rouge sur les courbes."
    },
    {
      "titre": "Alertes",
      "texte": "Chaque changement d'état est noté dans le journal, et la chute d'un équipement critique déclenche une alerte immédiate. On peut simuler une panne pour tester."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/netwatch/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/netwatch/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "helpdesk",
  "titre": "HelpDesk",
  "domaine": "systeme",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Une application de gestion de tickets d'assistance : créer, modifier, prendre en charge, mettre en attente, résoudre et clôturer des tickets, avec priorités, délais (SLA), techniciens, historique et export.",
  "stack": [
    "JavaScript",
    "HTML / CSS",
    "ITIL",
    "localStorage"
  ],
  "image": "../apps/helpdesk/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Gérer le support informatique comme dans un vrai service (GLPI, osTicket) : chaque demande a une priorité, un délai de résolution à respecter, un technicien et un historique complet.",
  "chiffres": [
    {
      "val": "5",
      "lbl": "statuts"
    },
    {
      "val": "4",
      "lbl": "niveaux de priorité"
    },
    {
      "val": "7",
      "lbl": "catégories"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/helpdesk/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir HelpDesk",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Nouveau ticket"
        ],
        "a": "ouvrir une demande"
      },
      {
        "t": [
          "Clic"
        ],
        "a": "ouvrir un ticket"
      },
      {
        "t": [
          "Entrée"
        ],
        "a": "ouvrir la ligne sélectionnée"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Le cycle de vie d'un ticket",
      "texte": "Nouveau → En cours → En attente → Résolu → Clôturé. On ne peut pas résoudre sans décrire la solution, et chaque changement est noté dans l'historique avec son auteur et sa date."
    },
    {
      "titre": "Les délais (SLA)",
      "texte": "Chaque priorité a un délai : 4 h pour un ticket critique, 8 h haute, 24 h normale, 72 h basse. Les tickets en retard sont signalés en rouge et les indicateurs calculent le temps moyen de résolution et le respect des délais."
    },
    {
      "titre": "Recherche, tri et export",
      "texte": "Recherche plein texte, filtres par statut, priorité et catégorie, tri par colonne, export CSV et sauvegarde / import JSON."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/helpdesk/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/helpdesk/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "itmanager",
  "titre": "ITManager",
  "domaine": "systeme",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un outil de gestion de parc informatique : PC, portables, écrans, imprimantes, serveurs et matériel réseau, avec numéros de série, numéros d'inventaire, utilisateurs, garanties et dates de maintenance.",
  "stack": [
    "JavaScript",
    "HTML / CSS",
    "Gestion de parc",
    "localStorage"
  ],
  "image": "../apps/itmanager/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Savoir à tout moment quel matériel existe, à qui il est attribué, où il se trouve, quand il doit être entretenu et quand sa garantie se termine (comme GLPI ou OCS Inventory).",
  "chiffres": [
    {
      "val": "9",
      "lbl": "types de matériel"
    },
    {
      "val": "4",
      "lbl": "états"
    },
    {
      "val": "3",
      "lbl": "vues"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/itmanager/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir ITManager",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Ajouter un matériel"
        ],
        "a": "nouvelle fiche"
      },
      {
        "t": [
          "Onglets"
        ],
        "a": "matériel, utilisateurs, maintenances"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Inventaire",
      "texte": "Chaque matériel reçoit un numéro d'inventaire automatique (MG-PC-0001…). Le numéro de série est obligatoire et unique, et l'appli prévient si une adresse IP est déjà utilisée."
    },
    {
      "titre": "Utilisateurs",
      "texte": "On attribue le matériel à des utilisateurs classés par service. Supprimer un utilisateur libère son matériel au lieu de le perdre."
    },
    {
      "titre": "Maintenances et garanties",
      "texte": "La prochaine maintenance est calculée selon le type (6, 12 ou 24 mois). Les retards, les maintenances à venir et les garanties expirées sont mis en évidence, et un clic enregistre une maintenance faite."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/itmanager/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/itmanager/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "ip-calculator",
  "titre": "IP Calculator",
  "domaine": "reseau",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un calculateur réseau IPv4 : adresse réseau, masque, broadcast, plage d'adresses utilisables, nombre d'hôtes, vue binaire, découpage en sous-réseaux et plan d'adressage VLSM complet.",
  "stack": [
    "JavaScript",
    "IPv4",
    "Subnetting",
    "VLSM"
  ],
  "image": "../apps/ipcalc/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Faire en une seconde les calculs de sous-réseaux qu'on fait à la main en cours de réseau, et produire un plan d'adressage VLSM prêt à exporter.",
  "chiffres": [
    {
      "val": "33",
      "lbl": "préfixes (/0 à /32)"
    },
    {
      "val": "512",
      "lbl": "sous-réseaux listés max"
    },
    {
      "val": "64",
      "lbl": "besoins VLSM max"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/ipcalc/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir IP Calculator",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "192.168.1.10/24"
        ],
        "a": "IP et préfixe"
      },
      {
        "t": [
          "IP",
          "masque"
        ],
        "a": "ou IP et masque"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Calcul binaire",
      "texte": "L'adresse est convertie en entier de 32 bits. Le réseau est obtenu par un ET logique avec le masque, le broadcast par un OU avec le masque inversé. La vue binaire colore la partie réseau et la partie hôte."
    },
    {
      "titre": "Cas particuliers",
      "texte": "Gestion des /31 (liaisons point à point, sans broadcast) et /32, détection des adresses privées (RFC 1918), APIPA, CGNAT, multicast et réservées, et vérification que le masque saisi est valide."
    },
    {
      "titre": "VLSM",
      "texte": "Les besoins sont triés du plus grand au plus petit, chaque sous-réseau reçoit le plus petit bloc suffisant, aligné sur sa taille. Le plan indique le remplissage et la prochaine adresse libre, et s'exporte en CSV."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/ipcalc/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/ipcalc/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "securepass",
  "titre": "SecurePass",
  "domaine": "securite",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un générateur de mots de passe et de phrases de passe sécurisés, réglable (longueur, familles de caractères, caractères exclus), avec un testeur de robustesse qui estime l'entropie et le temps nécessaire pour les casser.",
  "stack": [
    "JavaScript",
    "Web Crypto",
    "Cybersécurité"
  ],
  "image": "../apps/securepass/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Générer des mots de passe vraiment aléatoires et montrer pourquoi un mot de passe est faible : trop court, trop courant, une suite comme azerty, une date de naissance…",
  "chiffres": [
    {
      "val": "128",
      "lbl": "caractères max"
    },
    {
      "val": "300+",
      "lbl": "mots pour les phrases"
    },
    {
      "val": "0",
      "lbl": "donnée envoyée"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/securepass/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir SecurePass",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Entrée"
        ],
        "a": "nouveau mot de passe"
      },
      {
        "t": [
          "Copier"
        ],
        "a": "vers le presse-papiers"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Un vrai hasard",
      "texte": "Les caractères sont tirés avec crypto.getRandomValues, le générateur cryptographique du navigateur (jamais Math.random). Le tirage rejette la fin de plage pour éviter tout biais, et le mot de passe est mélangé avec l'algorithme de Fisher-Yates."
    },
    {
      "titre": "Évaluer la robustesse",
      "texte": "L'entropie est calculée selon les familles de caractères, puis pénalisée pour les mots de passe courants (même écrits en l33t), les suites de clavier, les répétitions, les dates et les schémas classiques. Le temps de cassage est estimé en ligne et hors ligne."
    },
    {
      "titre": "Rien ne sort de la page",
      "texte": "Aucun mot de passe n'est enregistré ni envoyé, la page n'a aucun accès au réseau (CSP), et les champs désactivent la saisie automatique."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/securepass/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/securepass/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "backupmanager",
  "titre": "BackupManager",
  "domaine": "systeme",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un gestionnaire de sauvegardes : créer des tâches (complète, incrémentale, différentielle), les planifier, les lancer, consulter l'historique, vérifier leur intégrité par empreinte SHA-256 et contrôler la règle du 3-2-1.",
  "stack": [
    "JavaScript",
    "Web Crypto",
    "SHA-256",
    "Sauvegarde"
  ],
  "image": "../apps/backupmanager/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Montrer comment on organise et surveille des sauvegardes en entreprise (Veeam, Bacula) : planification, rétention, chiffrement, contrôle des échecs et tests de restauration.",
  "chiffres": [
    {
      "val": "3",
      "lbl": "types de sauvegarde"
    },
    {
      "val": "5",
      "lbl": "destinations"
    },
    {
      "val": "3-2-1",
      "lbl": "règle contrôlée"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/backupmanager/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir BackupManager",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Lancer maintenant"
        ],
        "a": "exécuter une tâche"
      },
      {
        "t": [
          "Vérifier"
        ],
        "a": "tester l'intégrité"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Des sauvegardes simulées",
      "texte": "La durée, la taille (selon le type et la compression) et le résultat sont simulés, avec des erreurs réalistes : destination injoignable, disque plein, accès refusé, fichier verrouillé."
    },
    {
      "titre": "Intégrité",
      "texte": "Chaque sauvegarde réussie reçoit une vraie empreinte SHA-256 (Web Crypto). Le bouton Vérifier la recalcule et la compare, comme un test de restauration."
    },
    {
      "titre": "Planification et rétention",
      "texte": "Les tâches quotidiennes, hebdomadaires ou horaires se lancent seules quand l'heure arrive, et seules les N dernières versions sont gardées. La règle du 3-2-1 (3 copies, 2 supports, 1 hors site) est notée sur 5."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/backupmanager/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/backupmanager/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "serverstatus",
  "titre": "ServerStatus",
  "domaine": "web",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Une page publique de statut des services, comme celles de GitHub ou OVH : état de chaque service, historique de disponibilité sur 90 jours, incidents en cours avec leurs mises à jour, et maintenances planifiées.",
  "stack": [
    "JavaScript",
    "JSON",
    "HTML / CSS"
  ],
  "image": "../apps/serverstatus/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Informer les utilisateurs en cas de panne sans qu'ils aient à appeler le support : une page simple, publique, mise à jour en modifiant un seul fichier JSON.",
  "chiffres": [
    {
      "val": "90",
      "lbl": "jours d'historique"
    },
    {
      "val": "5",
      "lbl": "états de service"
    },
    {
      "val": "1",
      "lbl": "fichier à modifier"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/serverstatus/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir ServerStatus",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Survol"
        ],
        "a": "détail d'une journée"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Un seul fichier",
      "texte": "Tout vient de statut.json : services, historique, incidents et maintenances. Pour annoncer une panne, on modifie ce fichier, et la page se met à jour toute seule chaque minute."
    },
    {
      "titre": "Lisible en un coup d'œil",
      "texte": "Une bannière résume l'état global, chaque service a sa barre de 90 jours (vert, orange, rouge, bleu pour la maintenance) et son taux de disponibilité, et chaque incident affiche ses étapes : enquête, cause identifiée, surveillance, résolu."
    },
    {
      "titre": "Fichier validé",
      "texte": "Le JSON est relu champ par champ : un fichier modifié par erreur ou piégé ne peut ni casser la page ni y injecter du code."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/serverstatus/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/serverstatus/index.html",
      "langage": "html"
    }
  ]
},
{
  "id": "networkmap",
  "titre": "NetworkMap",
  "domaine": "reseau",
  "statut": "Terminé",
  "annee": "2026",
  "contexte": "Projet perso",
  "duree": "",
  "role": "Seul",
  "resume": "Un éditeur de schémas réseau : on place des routeurs, switchs, pare-feux, serveurs, postes, imprimantes et bornes Wi-Fi, on les relie par des câbles (Ethernet, fibre, Wi-Fi, trunk), avec IP et VLAN, puis on exporte en image.",
  "stack": [
    "JavaScript",
    "SVG",
    "HTML / CSS",
    "Cartographie réseau"
  ],
  "image": "../apps/networkmap/apercu.jpg?v=1",
  "vedette": false,
  "objectif": "Documenter une infrastructure comme avec draw.io ou Packet Tracer, avec en plus des contrôles automatiques : conflits d'adresses IP, équipements isolés ou sans adresse.",
  "chiffres": [
    {
      "val": "10",
      "lbl": "types d'équipements"
    },
    {
      "val": "5",
      "lbl": "types de câbles"
    },
    {
      "val": "300",
      "lbl": "équipements max"
    },
    {
      "auto": "lignes",
      "lbl": "lignes de code"
    }
  ],
  "jeu": {
    "src": "../apps/networkmap/index.html?v=1",
    "ratio": 1.25,
    "titre": "Essayer",
    "bouton": "Ouvrir NetworkMap",
    "sous": "L'application s'utilise ici, directement dans la page",
    "badge": "Interactif",
    "lien": "Essayer et voir le code",
    "action": "Essayer maintenant",
    "commandes": [
      {
        "t": [
          "Glisser"
        ],
        "a": "déplacer"
      },
      {
        "t": [
          "Molette"
        ],
        "a": "zoomer"
      },
      {
        "t": [
          "L"
        ],
        "a": "relier deux équipements"
      },
      {
        "t": [
          "Suppr"
        ],
        "a": "effacer la sélection"
      },
      {
        "t": [
          "Flèches"
        ],
        "a": "déplacer l'élément choisi"
      }
    ],
    "mobile": "Fonctionne aussi sur téléphone. Pour plus de confort, ouvre l'application dans un nouvel onglet."
  },
  "etapes": [
    {
      "titre": "Un éditeur en SVG",
      "texte": "Glisser-déposer avec aimantation sur une grille, zoom à la molette centré sur la souris, déplacement du fond, déplacement au clavier, et suppression avec la touche Suppr. Fonctionne aussi au doigt."
    },
    {
      "titre": "Câbles et VLAN",
      "texte": "Le mode Relier tire un câble entre deux équipements. Chaque câble a un type (couleur et pointillés différents) et une étiquette, chaque équipement une IP et un VLAN."
    },
    {
      "titre": "Contrôles et export",
      "texte": "Détection des IP en double, des équipements sans câble ou sans adresse. Export en image PNG haute définition, sauvegarde et import en JSON (vérifié avant chargement)."
    },
    {
      "titre": "Sécurité",
      "texte": "Comme toutes mes applis : une politique de sécurité (CSP) qui n'autorise que les fichiers du site, les « Trusted Types » qui interdisent d'injecter du HTML (aucun innerHTML, tout est construit élément par élément), des données relues et validées champ par champ (stockage local, fichiers importés), des exports CSV protégés contre l'injection de formules et un blocage de l'affichage dans un cadre par un autre site."
    }
  ],
  "code": [
    {
      "nom": "app.js",
      "src": "../apps/networkmap/app.js",
      "langage": "js"
    },
    {
      "nom": "commun.js (socle sécurisé)",
      "src": "../apps/commun/commun.js",
      "langage": "js"
    },
    {
      "nom": "index.html",
      "src": "../apps/networkmap/index.html",
      "langage": "html"
    }
  ]
}
];
/* ======================= FIN DES PROJETS ============================= */
