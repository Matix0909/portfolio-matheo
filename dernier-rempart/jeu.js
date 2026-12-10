/* =====================================================================
   DERNIER REMPART — tower defense médiéval en JavaScript pur (Canvas 2D + Web Audio)
   ---------------------------------------------------------------------
   Les monstres sortent de la grotte et suivent le chemin jusqu'au Château.
   Le joueur pose des tours à côté du chemin pour les arrêter.
   4 mondes de 3 cartes, 3 difficultés par carte (lvl 1, 2, 3).
   Aucun fichier image ni son : tout est dessiné et joué par le code.
   ===================================================================== */
(function () {
'use strict';

// ==================== RÉGLAGES GÉNÉRAUX ====================
const T = 40;               // taille d'une case en pixels
const COLS = 24, ROWS = 15; // le plateau fait 24 × 15 cases
const W = COLS * T, H = ROWS * T;
const PAS = 1 / 60;         // la logique avance toujours par pas de 1/60 s
const TAU = Math.PI * 2;
const DPR = Math.min(2, window.devicePixelRatio || 1);
const mouvementReduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const POLICE_TITRE = "MedievalSharp, Georgia, serif";
const POLICE_TEXTE = "'Alegreya Sans', 'Segoe UI', sans-serif";

const $ = (id) => document.getElementById(id);
const cv = $('jeu');
const ctx = cv.getContext('2d');
cv.width = W * DPR;
cv.height = H * DPR;

// ==================== LES MONDES ET LEURS CARTES ====================
// Chaque carte = un ou deux chemins (listes de points en cases). Le premier point est hors du plateau
// (la grotte d'où sortent les monstres), le dernier est le Château.
const MONDES = [
  {
    id: 'foret', nom: 'Forêt d’Émeraude', court: 'Forêt', couleur: '#8bd450', favoris: ['loup', 'crapaud'],
    sol: ['#4f8a34', '#3c6e27'], chemin: ['#a5814f', '#8a6a3d', '#5c4526'], ambiance: 'lucioles',
    gros: ['chene', 'chene', 'sapin', 'buisson', 'rocher', 'fleurs', 'souche', 'champignons', 'chene', 'buisson'], detail: 'herbe',
    cartes: [
      { id: 'clairiere', nom: 'La Clairière', pv: 0.75, or: 240, graine: 11,
        chemins: [[[-1, 2], [5, 2], [5, 7], [2, 7], [2, 12], [10, 12], [10, 4], [15, 4], [15, 10], [19, 10], [19, 2], [23, 2]]] },
      { id: 'marais', nom: 'Le Marais du Crapaud', pv: 0.8, or: 235, graine: 5,
        chemins: [[[-1, 1], [21, 1], [21, 4], [2, 4], [2, 7], [21, 7], [21, 10], [2, 10], [2, 13], [22, 13]]] },
      { id: 'riviere', nom: 'Le Gué de la Rivière', pv: 0.85, or: 240, graine: 23,
        chemins: [[[-1, 7], [3, 7], [3, 2], [8, 2], [8, 12], [13, 12], [13, 3], [18, 3], [18, 9], [22, 9]]] }
    ]
  },
  {
    id: 'desert', nom: 'Désert des Rois', court: 'Désert', couleur: '#f0b64a', favoris: ['squelette', 'chauve'],
    sol: ['#e2bf7a', '#c99d55'], chemin: ['#b98d52', '#9c7440', '#6e4f2a'], ambiance: 'poussiere',
    gros: ['palmier', 'cactus', 'cactus', 'rocher', 'os', 'palmier', 'jarre', 'ruine', 'cactus'], detail: 'cailloux',
    cartes: [
      { id: 'oasis', nom: 'L’Oasis', pv: 0.9, or: 240, graine: 29,
        chemins: [[[-1, 7], [4, 7], [4, 2], [9, 2], [9, 12], [14, 12], [14, 5], [18, 5], [18, 12], [22, 12], [22, 8]]] },
      { id: 'dunes', nom: 'La Mer de Dunes', pv: 0.9, or: 250, graine: 37,
        chemins: [[[-1, 12], [4, 12], [4, 3], [11, 3], [11, 11], [16, 11], [16, 2], [21, 2], [21, 7]]] },
      { id: 'tombeau', nom: 'Le Tombeau du Roi', pv: 0.95, or: 250, graine: 61,
        chemins: [
          [[-1, 2], [5, 2], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]],
          [[-1, 12], [5, 12], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]]
        ] }
    ]
  },
  {
    id: 'glace', nom: 'Pics Gelés', court: 'Glace', couleur: '#8fd8ff', favoris: ['loup', 'golem', 'chevalier'],
    sol: ['#e6f1f8', '#c3d7e6'], chemin: ['#9fb3c4', '#7f95a8', '#56697a'], ambiance: 'neige',
    gros: ['sapinNeige', 'sapinNeige', 'rocherNeige', 'glacon', 'bonhomme', 'sapinNeige', 'glacon', 'rocherNeige'], detail: 'flocons',
    cartes: [
      { id: 'lac', nom: 'Le Lac Gelé', pv: 1.0, or: 250, graine: 41,
        chemins: [[[-1, 2], [20, 2], [20, 6], [3, 6], [3, 10], [20, 10], [20, 13], [22, 13]]] },
      { id: 'col', nom: 'Le Col du Vent', pv: 1.0, or: 260, graine: 47,
        chemins: [[[-1, 12], [7, 12], [7, 2], [13, 2], [13, 9], [18, 9], [18, 4], [22, 4]]] },
      { id: 'forteresse', nom: 'La Forteresse de Givre', pv: 1.05, or: 260, graine: 53,
        chemins: [
          [[12, -1], [12, 3], [5, 3], [5, 7], [17, 7], [17, 11], [21, 11]],
          [[12, 15], [12, 11], [5, 11], [5, 7], [17, 7], [17, 11], [21, 11]]
        ] }
    ]
  },
  {
    id: 'volcan', nom: 'Terres du Dragon', court: 'Volcan', couleur: '#ff7a3c', favoris: ['orc', 'golem', 'chauve'],
    sol: ['#4a3530', '#2f201d'], chemin: ['#6b5a52', '#544640', '#2c2320'], ambiance: 'braises',
    gros: ['lave', 'arbreMort', 'rocherNoir', 'os', 'lave', 'fumerolle', 'arbreMort', 'rocherNoir'], detail: 'braises',
    cartes: [
      { id: 'forge', nom: 'La Forge Noire', pv: 1.1, or: 270, graine: 71,
        chemins: [[[-1, 5], [6, 5], [6, 1], [12, 1], [12, 13], [17, 13], [17, 6], [22, 6]]] },
      { id: 'cratere', nom: 'Le Cratère', pv: 1.15, or: 270, graine: 83,
        chemins: [
          [[6, -1], [6, 3], [2, 3], [2, 7], [11, 7], [11, 3], [17, 3], [17, 11], [22, 11], [22, 7]],
          [[6, 15], [6, 11], [2, 11], [2, 7], [11, 7], [11, 3], [17, 3], [17, 11], [22, 11], [22, 7]]
        ] },
      { id: 'antre', nom: 'L’Antre du Dragon', pv: 1.2, or: 280, graine: 97,
        chemins: [
          [[-1, 3], [8, 3], [8, 7], [15, 7], [15, 3], [20, 3], [20, 11], [11, 11]],
          [[-1, 11], [8, 11], [8, 7], [15, 7], [15, 3], [20, 3], [20, 11], [11, 11]]
        ] }
    ]
  }
];
// Liste à plat de toutes les cartes (chacune connaît son monde)
const TERRAINS = [];
MONDES.forEach((m, i) => m.cartes.forEach((c) => { c.monde = m; c.indexMonde = i; TERRAINS.push(c); }));

// Les trois difficultés : réussir une carte en Difficile la passe au lvl 3
const DIFFICULTES = [
  { id: 'facile', nom: 'Facile', lvl: 1, pv: 0.95, or: 0.95, vies: 15, vagues: 15, couleur: '#8bd450' },
  { id: 'normal', nom: 'Normal', lvl: 2, pv: 1.2, or: 0.8, vies: 10, vagues: 20, couleur: '#ffcc4d' },
  { id: 'difficile', nom: 'Difficile', lvl: 3, pv: 1.5, or: 0.7, vies: 5, vagues: 25, couleur: '#e0523f' }
];
const DELAI_AUTO = 20; // secondes entre deux vagues en mode automatique

// ==================== LES TOURS ====================
const TOURS = {
  archer: {
    nom: 'Archers', cout: 55, ameliorations: [55, 110, 185], couleur: '#8bd450', max: 6,
    info: 'Tirent très vite des flèches sur un seul monstre. Pas chers : idéal pour commencer. 6 maximum.',
    niveaux: [
      { degats: 7, portee: 120, cadence: 0.4 },
      { degats: 13, portee: 135, cadence: 0.32 },
      { degats: 22, portee: 150, cadence: 0.25 },
      { degats: 36, portee: 170, cadence: 0.19 }
    ]
  },
  catapulte: {
    nom: 'Catapulte', cout: 100, ameliorations: [95, 165, 260], couleur: '#e09a4a', max: 3,
    info: 'Lance de gros rochers qui écrasent tout un groupe. Parfaite contre les Chevaliers, mais ne touche pas les monstres volants. 3 maximum.',
    niveaux: [
      { degats: 24, portee: 110, cadence: 1.3, zone: 48 },
      { degats: 42, portee: 120, cadence: 1.15, zone: 56 },
      { degats: 72, portee: 132, cadence: 1.0, zone: 68 },
      { degats: 120, portee: 145, cadence: 0.85, zone: 80 }
    ]
  },
  glace: {
    nom: 'Mage de glace', cout: 75, ameliorations: [70, 125, 200], couleur: '#8fd8ff', max: 3,
    info: 'Ralentit les monstres touchés. À partir du niveau 3, gèle toute une zone. 3 maximum.',
    niveaux: [
      { degats: 3, portee: 100, cadence: 0.8, ralenti: 0.55, duree: 1.5 },
      { degats: 6, portee: 110, cadence: 0.7, ralenti: 0.45, duree: 1.8 },
      { degats: 10, portee: 125, cadence: 0.6, ralenti: 0.35, duree: 2.2, zone: 50 },
      { degats: 18, portee: 140, cadence: 0.5, ralenti: 0.25, duree: 2.8, zone: 62 }
    ]
  },
  baliste: {
    nom: 'Baliste', cout: 150, ameliorations: [130, 210, 320], couleur: '#c9a2ff', max: 2,
    info: 'Arbalète géante : très longue portée, gros dégâts, perce les armures. Vise le plus fort. 2 maximum.',
    niveaux: [
      { degats: 45, portee: 190, cadence: 2.2 },
      { degats: 85, portee: 215, cadence: 1.9 },
      { degats: 145, portee: 240, cadence: 1.6 },
      { degats: 240, portee: 270, cadence: 1.35 }
    ]
  },
  banniere: {
    nom: 'Bannière', cout: 110, ameliorations: [95, 150, 240], couleur: '#ff6b5a', max: 2,
    info: 'Ne tire pas, mais donne du courage aux tours autour d’elle : elles font plus de dégâts. 2 maximum.',
    niveaux: [
      { portee: 95, bonus: 0.2 },
      { portee: 110, bonus: 0.3 },
      { portee: 125, bonus: 0.45 },
      { portee: 145, bonus: 0.65 }
    ]
  },
  mine: {
    nom: 'Mine d’or', cout: 110, ameliorations: [90, 140, 200, 270], couleur: '#ffcc4d', max: 4,
    info: 'Ne tire pas : rapporte beaucoup d’or au début de chaque vague, plus un peu d’or quand un monstre meurt près d’elle. Son filon finit par s’épuiser : chaque amélioration augmente le gain et remplit le filon. 4 mines maximum.',
    // gain = or par vague ; filon = or ajouté au filon quand la mine atteint ce niveau
    niveaux: [
      { gain: 55, filon: 900, portee: 110, prime: 2 },
      { gain: 90, filon: 800, portee: 120, prime: 3 },
      { gain: 135, filon: 1000, portee: 130, prime: 4 },
      { gain: 190, filon: 1250, portee: 140, prime: 5 },
      { gain: 260, filon: 1600, portee: 155, prime: 7 }
    ]
  }
};
const ORDRE_TOURS = ['archer', 'catapulte', 'glace', 'baliste', 'banniere', 'mine'];
const SOUTIEN = ['banniere', 'mine']; // tours qui ne tirent pas

// ==================== LES POUVOIRS ====================
const POUVOIRS = {
  feu: { nom: 'Pluie de feu', touche: 'F', recharge: 60, rayon: 75, info: 'Clique sur le plateau : une boule de feu tombe du ciel et brûle tous les monstres de la zone.' },
  blizzard: { nom: 'Blizzard', touche: 'G', recharge: 80, duree: 2.5, info: 'Fige presque tous les monstres pendant 2,5 secondes (les boss sont seulement ralentis).' },
  fleches: { nom: 'Volée de flèches', touche: 'H', recharge: 50, info: 'Des centaines de flèches tombent sur tous les monstres du plateau. À acheter dans la boutique.' }
};
const CIBLES = ['premier', 'dernier', 'fort', 'proche'];
const LIBELLES_CIBLE = { premier: 'le premier', dernier: 'le dernier', fort: 'le plus fort', proche: 'le plus proche' };

// ==================== LES MONSTRES ====================
const MONSTRES = {
  gobelin: { nom: 'Gobelin', pluriel: 'gobelins', pv: 30, vitesse: 55, rayon: 13, or: 5, degats: 1, armure: 0, couleur: '#7cc94e', sombre: '#3f7d2a', info: 'Le monstre de base. Il arrive en nombre.' },
  loup: { nom: 'Loup', pluriel: 'loups', pv: 20, vitesse: 100, rayon: 12, or: 4, degats: 1, armure: 0, couleur: '#a7adb8', sombre: '#5b6270', info: 'Fragile mais deux fois plus rapide.' },
  crapaud: { nom: 'Crapaud', pluriel: 'crapauds', pv: 36, vitesse: 46, rayon: 13, or: 5, degats: 1, armure: 0, couleur: '#9ab54a', sombre: '#5a6e22', info: 'Fait de grands bonds en avant toutes les 2 secondes.' },
  chauve: { nom: 'Chauve-souris', pluriel: 'chauves-souris', pv: 22, vitesse: 80, rayon: 10, or: 5, degats: 1, armure: 0, couleur: '#7d5a9e', sombre: '#3e2a55', volant: true, info: 'Elle vole : la Catapulte ne peut pas la toucher.' },
  chevalier: { nom: 'Chevalier noir', pluriel: 'chevaliers', pv: 95, vitesse: 36, rayon: 15, or: 10, degats: 2, armure: 4, couleur: '#8d96a8', sombre: '#3b4150', info: 'Son armure retire 4 dégâts à chaque coup reçu.' },
  spectre: { nom: 'Spectre', pluriel: 'spectres', pv: 36, vitesse: 60, rayon: 13, or: 7, degats: 1, armure: 0, couleur: '#e8f0ff', sombre: '#8a9cc9', info: 'Devient invisible par moments : les tours ne peuvent plus le viser (la Catapulte le touche quand même).' },
  golem: { nom: 'Golem', pluriel: 'golems', pv: 70, vitesse: 42, rayon: 16, or: 7, degats: 2, armure: 0, couleur: '#9b9384', sombre: '#5a5448', info: 'Se casse en deux petits cailloux vivants quand il est vaincu.' },
  caillou: { nom: 'Caillou', pluriel: 'cailloux', pv: 18, vitesse: 70, rayon: 9, or: 2, degats: 1, armure: 0, couleur: '#a89f8f', sombre: '#5a5448', info: '' },
  orc: { nom: 'Orc enragé', pluriel: 'orcs', pv: 75, vitesse: 40, rayon: 15, or: 8, degats: 2, armure: 1, couleur: '#6f9a4a', sombre: '#3a5a22', info: 'Quand il lui reste moins de la moitié de sa vie, il s’énerve et fonce deux fois plus vite.' },
  squelette: { nom: 'Squelette', pluriel: 'squelettes', pv: 45, vitesse: 50, rayon: 13, or: 6, degats: 1, armure: 0, couleur: '#efe8d4', sombre: '#9c927a', info: 'La première fois qu’il tombe, il se relève avec un peu de vie !' },
  chaman: { nom: 'Chaman', pluriel: 'chamans', pv: 55, vitesse: 46, rayon: 14, or: 9, degats: 1, armure: 0, couleur: '#a06bd6', sombre: '#5a2f8a', info: 'Soigne les monstres autour de lui. À éliminer en premier !' },
  boss: { nom: 'Boss', pluriel: 'boss', pv: 450, vitesse: 30, rayon: 26, or: 60, degats: 6, armure: 0, couleur: '#c0392b', sombre: '#6e1f17', info: '' }
};

// Un boss différent toutes les 5 vagues, et le Dragon à la dernière vague
const BOSS = {
  troll: { nom: 'le Troll des cavernes', court: 'Troll', couleur: '#8fa37a', sombre: '#4f5e3f', pv: 1, info: 'Vague 5. Énorme et lent : quand il tombe, quatre gobelins sortent de son sac.' },
  sorciere: { nom: 'la Sorcière', court: 'Sorcière', couleur: '#9b59d0', sombre: '#4a2470', pv: 0.9, info: 'Vague 10. Appelle des chauves-souris derrière elle en marchant.' },
  liche: { nom: 'la Liche', court: 'Liche', couleur: '#7fd3c4', sombre: '#2d6b62', pv: 0.95, info: 'Vague 15. Se téléporte un peu plus loin sur le chemin toutes les 4 secondes.' },
  dragon: { nom: 'le Dragon', court: 'Dragon', couleur: '#d6402e', sombre: '#7a1d12', pv: 1, info: 'Dernière vague. Le plus terrible de tous : deux fois, il se protège avec ses ailes et appelle deux chevaliers.' }
};
function bossDeVague(n) {
  if (n % 20 === 0 || (J && !J.infini && n === J.vaguesMax)) return 'dragon';
  return ['troll', 'sorciere', 'liche'][(n / 5 - 1) % 3];
}

// ==================== SAUVEGARDE ====================
const CLE = 'dernierRempart.v2';
const STATS0 = { parties: 0, victoires: 0, vagues: 0, ennemis: 0, boss: 0, tours: 0, ameliorations: 0, pouvoirs: 0, or: 0, temps: 0, infini: 0 };
// Les fonds d'écran qu'on achète avec les points gagnés en jouant
const FONDS = [
  { id: 'royaume', nom: 'Ciel du royaume', prix: 0, info: 'Le fond de départ.' },
  { id: 'aube', nom: 'Aube dorée', prix: 40, info: 'Le soleil se lève sur les collines.' },
  { id: 'crepuscule', nom: 'Crépuscule', prix: 90, info: 'Un ciel orange et violet au-dessus du château.' },
  { id: 'nuit', nom: 'Nuit étoilée', prix: 150, info: 'La lune et des milliers d’étoiles.' },
  { id: 'neige', nom: 'Tempête de neige', prix: 220, info: 'Les flocons tombent sur les montagnes.' },
  { id: 'dragon', nom: 'Ciel du dragon', prix: 320, info: 'Un ciel rouge, plein de braises.' },
  { id: 'tresor', nom: 'Salle du trésor', prix: 500, info: 'De l’or partout. Pour les meilleurs défenseurs.' }
];
// Les bonus permanents de la boutique : chaque niveau acheté reste pour toutes les parties
const BONUS = [
  { id: 'tresor', nom: 'Trésor royal', icone: '💰', prix: [30, 60, 100, 150, 220], info: (n) => '+' + n * 25 + ' or au début de chaque partie' },
  { id: 'muraille', nom: 'Murailles', icone: '🏰', prix: [50, 120, 220], info: (n) => '+' + n * 2 + ' points de vie pour le Château' },
  { id: 'forge', nom: 'Forgerons', icone: '🔨', prix: [60, 140, 260], info: (n) => 'Tours et améliorations ' + n * 5 + ' % moins chères' },
  { id: 'veterans', nom: 'Vétérans', icone: '⚔️', prix: [80, 180, 320], info: (n) => '+' + n * 10 + ' % de dégâts pour toutes les tours' },
  { id: 'grimoire', nom: 'Grimoire', icone: '📖', prix: [50, 120, 220], info: (n) => 'Pouvoirs rechargés ' + n * 10 + ' % plus vite' },
  { id: 'prospecteurs', nom: 'Prospecteurs', icone: '⛏️', prix: [60, 140, 260], info: (n) => 'Les Mines d’or rapportent ' + n * 25 + ' % de plus' },
  { id: 'fleches', nom: 'Volée de flèches', icone: '🏹', prix: [150], info: (n) => n ? 'Nouveau pouvoir débloqué (touche H)' : 'Débloque un 3ᵉ pouvoir (touche H)' }
];
const sauvegarde = chargerSauvegarde();
const bonus = (id) => sauvegarde.bonus[id] || 0;

function chargerSauvegarde() {
  let brut = null, ancien = null;
  try { brut = JSON.parse(localStorage.getItem(CLE)); } catch (e) { brut = null; }
  if (!brut) {
    // Première visite de la nouvelle version : on reprend les stats et les points de l'ancienne
    try { ancien = JSON.parse(localStorage.getItem('dernierRempart.v1')); } catch (e) { ancien = null; }
    brut = {};
    if (ancien) {
      brut.son = ancien.son; brut.auto = ancien.auto; brut.stats = ancien.stats;
      // les anciens fonds n'existent plus : on rend les points dépensés
      const anciensPrix = { aurore: 40, coucher: 90, ocean: 150, galaxie: 240, braise: 350, tresor: 500 };
      brut.points = Math.max(0, Math.floor(Number(ancien.points) || 0)) +
        (Array.isArray(ancien.fonds) ? ancien.fonds.reduce((s, id) => s + (anciensPrix[id] || 0), 0) : 0);
    }
  }
  const propre = { son: brut.son !== false, auto: brut.auto !== false, terrains: {}, stats: {}, points: 0, fonds: ['royaume'], fond: 'royaume', bonus: {} };
  for (const k in STATS0) propre.stats[k] = Math.max(0, Math.floor(Number(brut.stats && brut.stats[k]) || 0));
  TERRAINS.forEach((t) => {
    const r = (brut.terrains && brut.terrains[t.id]) || {};
    propre.terrains[t.id] = {
      etoiles: Math.min(3, Math.max(0, Math.floor(Number(r.etoiles) || 0))), // = le lvl de la carte (0 à 3)
      meilleurScore: Math.max(0, Number(r.meilleurScore) || 0),
      meilleureVague: Math.max(0, Number(r.meilleureVague) || 0)
    };
  });
  propre.points = Math.max(0, Math.floor(Number(brut.points) || 0));
  if (Array.isArray(brut.fonds)) propre.fonds = ['royaume', ...brut.fonds.filter((id) => id !== 'royaume' && FONDS.some((f) => f.id === id))];
  if (propre.fonds.includes(brut.fond)) propre.fond = brut.fond;
  BONUS.forEach((b) => { propre.bonus[b.id] = Math.min(b.prix.length, Math.max(0, Math.floor(Number(brut.bonus && brut.bonus[b.id]) || 0))); });
  return propre;
}
function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* navigation privée : tant pis */ }
}

// Niveau du joueur : calculé à partir de ses statistiques (donc le même partout, même dans le classement)
function xpDe(st) {
  return Math.floor((st.vagues || 0) * 10 + (st.boss || 0) * 40 + (st.victoires || 0) * 150 + (st.ennemis || 0) * 0.5);
}
function niveauJoueur(st) {
  let xp = xpDe(st), niv = 1, besoin = 150;
  while (xp >= besoin && niv < 999) { xp -= besoin; niv++; besoin = 150 + (niv - 1) * 60; }
  return { niv, xp, besoin };
}
const lvlCarte = (id) => sauvegarde.terrains[id].etoiles;
function mondeOuvert(i) {
  return i === 0 || MONDES[i - 1].cartes.every((c) => lvlCarte(c.id) >= 1);
}

// ==================== OUTILS ====================
function hasard(graine) {
  let s = graine;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
// Mélange deux couleurs hexadécimales (k = 0 → a, k = 1 → b)
function melange(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const m = (s) => Math.round((x >> s & 255) * (1 - k) + (y >> s & 255) * k);
  return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
}
function el(tag, props, enfants) {
  const e = document.createElement(tag);
  if (props) {
    for (const k in props) {
      if (k === 'texte') e.textContent = props[k];
      else if (k === 'classe') e.className = props[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    }
  }
  (enfants || []).forEach((c) => e.append(c));
  return e;
}
function ellipse(c, x, y, rx, ry, couleur) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  c.fillStyle = couleur;
  c.fill();
}
function rond(c, x, y, r, couleur) {
  c.beginPath();
  c.arc(x, y, Math.max(0.1, r), 0, TAU);
  c.fillStyle = couleur;
  c.fill();
}
function rect(c, x, y, w, h, couleur) {
  c.fillStyle = couleur;
  c.fillRect(x, y, w, h);
}
function arrondi(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}
function poly(c, pts, couleur, trait, epaisseur) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (couleur) { c.fillStyle = couleur; c.fill(); }
  if (trait) { c.strokeStyle = trait; c.lineWidth = epaisseur || 1.5; c.stroke(); }
}

// Halo lumineux : un dégradé dessiné une seule fois puis réutilisé (beaucoup plus rapide que shadowBlur)
const halos = new Map();
function lueur(c, x, y, couleur, rayon, alpha) {
  const r = Math.max(2, Math.round(rayon));
  const cle = couleur + r;
  let img = halos.get(cle);
  if (!img) {
    img = document.createElement('canvas');
    img.width = img.height = r * 2;
    const g = img.getContext('2d');
    const d = g.createRadialGradient(r, r, 0, r, r, r);
    d.addColorStop(0, rgba(couleur, 1));
    d.addColorStop(0.35, rgba(couleur, 0.35));
    d.addColorStop(1, rgba(couleur, 0));
    g.fillStyle = d;
    g.fillRect(0, 0, r * 2, r * 2);
    halos.set(cle, img);
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.drawImage(img, x - r, y - r, r * 2, r * 2);
  c.restore();
}

// ==================== PRÉPARATION D'UNE CARTE ====================
function preparerTerrain(t) {
  if (t.pret) return t;
  const m = t.monde;
  t.cases = new Set();
  t.pistes = t.chemins.map((chemin) => {
    for (let i = 0; i < chemin.length - 1; i++) {
      let [x, y] = chemin[i];
      const [x2, y2] = chemin[i + 1];
      while (x !== x2 || y !== y2) {
        t.cases.add(x + ',' + y);
        x += Math.sign(x2 - x);
        y += Math.sign(y2 - y);
      }
      t.cases.add(x2 + ',' + y2);
    }
    const piste = { points: chemin.map(([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T })), segments: [], longueur: 0 };
    for (let i = 0; i < piste.points.length - 1; i++) {
      const a = piste.points[i], b = piste.points[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y);
      piste.segments.push(l);
      piste.longueur += l;
    }
    // La grotte est posée au bord du plateau, à l'entrée du chemin
    const a = piste.points[0], b = piste.points[1], l = piste.segments[0];
    piste.portail = { x: a.x + (b.x - a.x) / l * 26, y: a.y + (b.y - a.y) / l * 26, angle: Math.atan2(b.y - a.y, b.x - a.x) };
    return piste;
  });
  const fin = t.pistes[0].points;
  t.cristal = fin[fin.length - 1]; // le Château

  // Décors : placés au hasard, mais toujours au même endroit grâce à la graine
  const rnd = hasard(t.graine);
  const surPiste = (c, r) => t.cases.has(c + ',' + r);
  t.decor = new Map();
  const libre = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && !surPiste(c, r) && !t.decor.has(c + ',' + r);
  // Le village à protéger : deux maisons et un puits tout près du Château
  const cx = Math.floor(t.cristal.x / T), cy = Math.floor(t.cristal.y / T), proches = [];
  for (let c = cx - 3; c <= cx + 3; c++) {
    for (let r = cy - 3; r <= cy + 3; r++) {
      const d = Math.hypot(c - cx, r - cy);
      if (d >= 1.4 && libre(c, r)) proches.push([d + rnd() * 0.6, c, r]);
    }
  }
  proches.sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, c, r], i) => t.decor.set(c + ',' + r, i < 2 ? 'maison' : 'puits'));
  // Les gros décors du monde (jamais collés au chemin, pour garder les bonnes places aux tours)
  let essais = 0;
  while (t.decor.size < 30 && essais++ < 5000) {
    const c = Math.floor(rnd() * COLS), r = Math.floor(rnd() * ROWS);
    if (!libre(c, r)) continue;
    if (surPiste(c + 1, r) || surPiste(c - 1, r) || surPiste(c, r + 1) || surPiste(c, r - 1)) continue;
    t.decor.set(c + ',' + r, m.gros[Math.floor(rnd() * m.gros.length)]);
  }
  // Les petits détails : juste dessinés, on peut construire par-dessus
  t.details = [];
  for (let i = 0; i < 300; i++) {
    const x = rnd() * W, y = rnd() * H, c = Math.floor(x / T), r = Math.floor(y / T);
    if (!surPiste(c, r) && !t.decor.has(c + ',' + r)) t.details.push({ x, y, v: rnd() });
  }
  // Ce qui bouge : lanternes, lave, fumée… et les particules d'ambiance
  t.animes = [];
  for (const [k, type] of t.decor) {
    if (!DECORS_ANIMES.includes(type)) continue;
    const [c, r] = k.split(',').map(Number);
    t.animes.push({ type, x: c * T + T / 2, y: r * T + T / 2, phase: rnd() * 6 });
  }
  t.particules = Array.from({ length: 26 }, () => ({ x: rnd() * W, y: rnd() * H, phase: rnd() * 6, vitesse: 0.4 + rnd() * 0.6 }));
  t.fond = dessinerFond(t, rnd);
  t.pret = true;
  return t;
}

// Position d'un monstre qui a parcouru la distance d sur un chemin
function positionSurChemin(piste, d) {
  for (let i = 0; i < piste.segments.length; i++) {
    if (d <= piste.segments[i]) {
      const a = piste.points[i], b = piste.points[i + 1], k = d / piste.segments[i];
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
    }
    d -= piste.segments[i];
  }
  const fin = piste.points[piste.points.length - 1];
  return { x: fin.x, y: fin.y, dx: 1, dy: 0 };
}

// ==================== DESSIN DU FOND (une seule fois par carte) ====================
function dessinerFond(t, rnd) {
  const m = t.monde;
  const f = document.createElement('canvas');
  f.width = W * DPR;
  f.height = H * DPR;
  const g = f.getContext('2d');
  g.scale(DPR, DPR);

  // Le sol : un dégradé, puis des taches plus claires et plus sombres pour lui donner de la matière
  const sol = g.createLinearGradient(0, 0, W, H);
  sol.addColorStop(0, m.sol[0]);
  sol.addColorStop(1, m.sol[1]);
  g.fillStyle = sol;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H, r = 20 + rnd() * 60;
    const clair = rnd() < 0.5;
    const d = g.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, clair ? 'rgba(255,255,230,.07)' : 'rgba(0,0,0,.08)');
    d.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = d;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Un léger quadrillage pour voir les cases où l'on construit
  g.strokeStyle = 'rgba(0,0,0,.06)';
  g.lineWidth = 1;
  g.beginPath();
  for (let c = 1; c < COLS; c++) { g.moveTo(c * T + 0.5, 0); g.lineTo(c * T + 0.5, H); }
  for (let r = 1; r < ROWS; r++) { g.moveTo(0, r * T + 0.5); g.lineTo(W, r * T + 0.5); }
  g.stroke();

  for (const d of t.details) dessinerDetail(g, m.detail, d.x, d.y, d.v);

  // Le chemin : une bordure sombre, la terre battue, puis des pavés et des cailloux
  const trace = () => {
    g.beginPath();
    t.pistes.forEach((piste) => piste.points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))));
  };
  g.lineJoin = 'round';
  g.lineCap = 'round';
  trace(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 44; g.stroke();
  trace(); g.strokeStyle = m.chemin[2]; g.lineWidth = 38; g.stroke();
  trace(); g.strokeStyle = m.chemin[1]; g.lineWidth = 34; g.stroke();
  trace(); g.strokeStyle = m.chemin[0]; g.lineWidth = 26; g.stroke();
  // Pavés le long du chemin
  for (const piste of t.pistes) {
    for (let d = 6; d < piste.longueur; d += 9) {
      const p = positionSurChemin(piste, d);
      for (let k = 0; k < 2; k++) {
        const ox = (rnd() - 0.5) * 26, oy = (rnd() - 0.5) * 26;
        const px = p.x + (p.dy ? ox : 0) + (p.dx ? (rnd() - 0.5) * 6 : 0), py = p.y + (p.dx ? oy : 0) + (p.dy ? (rnd() - 0.5) * 6 : 0);
        ellipse(g, px, py + 0.8, 3 + rnd() * 3, 2 + rnd() * 2, 'rgba(0,0,0,.18)');
        ellipse(g, px, py, 3 + rnd() * 2.5, 1.8 + rnd() * 1.6, rgba(m.chemin[1], 0.9));
        ellipse(g, px - 0.8, py - 0.8, 1.4, 0.8, 'rgba(255,255,255,.12)');
      }
    }
  }
  // Des touffes au bord du chemin
  for (const piste of t.pistes) {
    for (let d = 10; d < piste.longueur; d += 23) {
      const p = positionSurChemin(piste, d), cote = rnd() < 0.5 ? -1 : 1;
      const x = p.x + (p.dy ? cote * 19 : 0), y = p.y + (p.dx ? cote * 19 : 0);
      dessinerDetail(g, m.detail, x, y, rnd());
    }
  }

  // Les décors du haut sont dessinés d'abord, pour que ceux du bas passent devant
  [...t.decor].map(([k, type]) => { const [c, r] = k.split(',').map(Number); return { type, x: c * T + T / 2, y: r * T + T / 2 }; })
    .sort((a, b) => a.y - b.y)
    .forEach((d) => dessinerDecor(g, d.type, d.x, d.y, rnd));

  const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,10,0,.38)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  return f;
}

// ==================== LES DÉCORS ====================
const DECORS_ANIMES = ['maison', 'lave', 'fumerolle', 'champignons', 'glacon'];

function dessinerDetail(g, type, x, y, v) {
  g.save();
  g.lineCap = 'round';
  if (type === 'herbe') {
    g.strokeStyle = v < 0.5 ? 'rgba(40,90,20,.55)' : 'rgba(150,210,90,.45)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x - 2, y - 6);
    g.moveTo(x + 2, y); g.lineTo(x + 3, y - 7);
    g.moveTo(x + 4, y); g.lineTo(x + 7, y - 5);
    g.stroke();
    if (v < 0.22) rond(g, x + 3, y - 8, 1.8, v < 0.1 ? '#ffffff' : v < 0.16 ? '#ffd84a' : '#e05a9a');
  } else if (type === 'cailloux') {
    ellipse(g, x, y + 1, 3 + v * 3, 1.6 + v * 1.5, 'rgba(90,60,20,.25)');
    ellipse(g, x, y, 2.5 + v * 2.5, 1.6 + v * 1.4, v < 0.5 ? '#c8a467' : '#a98a55');
    if (v > 0.85) { g.strokeStyle = 'rgba(90,120,40,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 6, y - 5); g.moveTo(x + 8, y); g.lineTo(x + 9, y - 4); g.stroke(); }
  } else if (type === 'flocons') {
    ellipse(g, x, y, 5 + v * 4, 2 + v, 'rgba(255,255,255,.55)');
    if (v < 0.3) { ellipse(g, x + 3, y - 1, 2.5, 1.2, 'rgba(140,180,210,.35)'); }
    if (v > 0.8) { g.strokeStyle = 'rgba(90,120,90,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1, y - 5); g.moveTo(x + 2, y); g.lineTo(x + 3, y - 4); g.stroke(); }
  } else if (type === 'braises') {
    ellipse(g, x, y, 4, 2.5, 'rgba(10,4,6,.35)');
    if (v < 0.4) rond(g, x + 1, y - 1, 1.4, v < 0.2 ? 'rgba(255,106,26,.75)' : 'rgba(255,200,80,.6)');
    else { ellipse(g, x + 1, y - 0.5, 2.5, 1.5, '#3a2a26'); }
  }
  g.restore();
}

function dessinerDecor(g, type, x, y, rnd) {
  const ombre = () => ellipse(g, x + 2, y + 12, 15, 5, 'rgba(0,0,0,.25)');
  g.save();
  if (type === 'chene' || type === 'arbreMort') {
    ombre();
    g.fillStyle = type === 'chene' ? '#6b4423' : '#3b2a22';
    poly(g, [[x - 3, y + 12], [x - 2, y - 2], [x + 2, y - 2], [x + 3, y + 12]], g.fillStyle);
    if (type === 'chene') {
      const v = rnd() < 0.5 ? ['#2f6e2a', '#3f8a33', '#5aa843'] : ['#3a7a2a', '#4f9a3a', '#73bd4f'];
      [[0, -10, 12], [-9, -3, 9], [9, -3, 9], [-4, -14, 8], [5, -13, 8]].forEach(([dx, dy, r]) => rond(g, x + dx, y + dy + 1, r, v[0]));
      [[0, -11, 10], [-8, -4, 7], [8, -4, 7], [-4, -15, 6], [5, -14, 6]].forEach(([dx, dy, r]) => rond(g, x + dx, y + dy, r, v[1]));
      [[-3, -15, 4], [4, -14, 3.5], [-8, -6, 3]].forEach(([dx, dy, r]) => rond(g, x + dx, y + dy, r, v[2]));
      if (rnd() < 0.4) [[-5, -8], [6, -9], [1, -4]].forEach(([dx, dy]) => rond(g, x + dx, y + dy, 1.8, '#d9352b'));
    } else {
      g.strokeStyle = '#3b2a22'; g.lineWidth = 2.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y - 12); g.moveTo(x - 5, y - 6); g.lineTo(x - 11, y - 5);
      g.moveTo(x + 1, y - 1); g.lineTo(x + 8, y - 14); g.moveTo(x + 5, y - 8); g.lineTo(x + 11, y - 9); g.stroke();
    }
  } else if (type === 'sapin' || type === 'sapinNeige') {
    ombre();
    rect(g, x - 2.5, y + 4, 5, 9, '#5a3a20');
    const v = type === 'sapin' ? ['#1f5a32', '#2c7a42'] : ['#2a5a4a', '#3a7562'];
    [[16, 6, 15], [12, -3, 12], [8, -11, 9]].forEach(([l, dy, h], i) => {
      poly(g, [[x - l, y + dy + 2], [x, y + dy - h], [x + l, y + dy + 2]], v[0]);
      poly(g, [[x - l + 3, y + dy], [x, y + dy - h + 2], [x + 2, y + dy]], v[1]);
      if (type === 'sapinNeige') poly(g, [[x - l * 0.55, y + dy - h * 0.4], [x, y + dy - h], [x + l * 0.55, y + dy - h * 0.4], [x + 2, y + dy - h * 0.3], [x - 3, y + dy - h * 0.45]], '#ffffff');
      if (i === 2 && type === 'sapinNeige') rond(g, x, y - 20, 2, '#ffffff');
    });
  } else if (type === 'buisson') {
    ombre();
    [[-7, 4, 8], [6, 4, 8], [0, -2, 9]].forEach(([dx, dy, r]) => rond(g, x + dx, y + dy, r, '#2f6e2a'));
    [[-8, 1, 4], [3, -5, 4], [7, 2, 3]].forEach(([dx, dy, r]) => rond(g, x + dx, y + dy, r, '#5aa843'));
    [[-3, 3], [5, -1], [1, 7], [-7, -2]].forEach(([dx, dy]) => rond(g, x + dx, y + dy, 1.7, rnd() < 0.5 ? '#3a64d8' : '#d9352b'));
  } else if (type === 'rocher' || type === 'rocherNeige' || type === 'rocherNoir') {
    ombre();
    const c = type === 'rocherNoir' ? ['#2a2224', '#3e3436', '#5a4e50'] : type === 'rocherNeige' ? ['#6d7a86', '#8d9aa6', '#b5c0ca'] : ['#6e6a62', '#8a857a', '#aaa596'];
    poly(g, [[x - 14, y + 10], [x - 11, y - 3], [x - 3, y - 9], [x + 8, y - 7], [x + 14, y + 2], [x + 12, y + 10]], c[0]);
    poly(g, [[x - 11, y + 4], [x - 9, y - 3], [x - 2, y - 8], [x + 7, y - 6], [x + 10, y + 1], [x, y + 3]], c[1]);
    poly(g, [[x - 6, y - 4], [x - 2, y - 7], [x + 4, y - 5], [x - 1, y - 2]], c[2]);
    if (type === 'rocherNeige') poly(g, [[x - 10, y - 3], [x - 3, y - 9], [x + 8, y - 7], [x + 11, y - 2], [x + 3, y - 4], [x - 4, y - 3]], '#ffffff');
    if (type === 'rocher' && rnd() < 0.5) { ellipse(g, x - 6, y + 6, 5, 2.5, '#4f8a34'); }
  } else if (type === 'fleurs') {
    g.strokeStyle = '#2f7a2a'; g.lineWidth = 1.5;
    const fl = [[-9, 2, '#e05a9a'], [-2, -6, '#ffd84a'], [6, 0, '#ffffff'], [0, 7, '#e05a9a'], [9, 8, '#ffd84a'], [-8, 10, '#8e6ad8']];
    fl.forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx, y + dy + 6); g.stroke(); });
    fl.forEach(([dx, dy, col]) => {
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; rond(g, x + dx + Math.cos(a) * 2.4, y + dy + Math.sin(a) * 2.4, 1.9, col); }
      rond(g, x + dx, y + dy, 1.4, '#ffcc33');
    });
  } else if (type === 'souche') {
    ellipse(g, x, y + 7, 11, 5, '#3a2618');
    rect(g, x - 11, y - 2, 22, 9, '#6b4423');
    ellipse(g, x, y - 2, 11, 5, '#c29a62');
    g.strokeStyle = '#8a6438'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y - 2, 6, 2.6, 0, 0, TAU); g.stroke();
    g.beginPath(); g.ellipse(x, y - 2, 2.5, 1.1, 0, 0, TAU); g.stroke();
  } else if (type === 'champignons') {
    [[-7, 4, 6], [5, 7, 5], [0, -3, 8]].forEach(([dx, dy, r]) => {
      rect(g, x + dx - r * 0.25, y + dy - r * 0.2, r * 0.5, r * 1.1, '#f1e6cf');
      g.beginPath(); g.ellipse(x + dx, y + dy - r * 0.2, r, r * 0.7, 0, Math.PI, TAU); g.closePath();
      g.fillStyle = '#d6352b'; g.fill();
      rond(g, x + dx - r * 0.35, y + dy - r * 0.55, r * 0.17, '#ffffff');
      rond(g, x + dx + r * 0.3, y + dy - r * 0.45, r * 0.14, '#ffffff');
    });
  } else if (type === 'maison') {
    ombre();
    rect(g, x - 13, y - 4, 26, 18, '#e8d6b0');
    g.strokeStyle = '#6b4423'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - 13, y + 4); g.lineTo(x + 13, y + 4); g.moveTo(x - 6, y - 4); g.lineTo(x - 6, y + 14); g.moveTo(x + 6, y - 4); g.lineTo(x + 6, y + 14); g.stroke();
    poly(g, [[x - 17, y - 3], [x, y - 19], [x + 17, y - 3]], rnd() < 0.5 ? '#a8432c' : '#6b4f2a', '#4a2a18', 1.5);
    rect(g, x - 3, y + 6, 6, 8, '#5a3a20');
    rect(g, x + 7, y - 1, 4, 4, '#ffd166');
    rect(g, x - 11, y - 1, 4, 4, '#ffd166');
  } else if (type === 'puits') {
    ellipse(g, x, y + 7, 13, 6, '#6e6a62');
    ellipse(g, x, y + 4, 13, 6, '#9a958a');
    ellipse(g, x, y + 4, 9, 4, '#1d3550');
    rect(g, x - 12, y - 16, 3, 20, '#6b4423');
    rect(g, x + 9, y - 16, 3, 20, '#6b4423');
    poly(g, [[x - 15, y - 15], [x, y - 23], [x + 15, y - 15]], '#a8432c');
    rect(g, x - 2.5, y - 5, 5, 4, '#8a5a2b');
  } else if (type === 'palmier') {
    ombre();
    g.strokeStyle = '#8a6438'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 2, y + 12); g.quadraticCurveTo(x - 4, y - 2, x + 2, y - 14); g.stroke();
    g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x - 4, y + 8 - i * 4); g.lineTo(x, y + 9 - i * 4); g.stroke(); }
    [[-1, 1], [1, 1], [-1, 0.3], [1, 0.3], [0, -1]].forEach(([s, h]) => {
      g.beginPath(); g.moveTo(x + 2, y - 14);
      g.quadraticCurveTo(x + 2 + s * 10, y - 22 + (h < 0 ? -4 : 0), x + 2 + s * 16 * (h < 0 ? 0.2 : 1), y - 14 + h * 6);
      g.quadraticCurveTo(x + 2 + s * 8, y - 16, x + 2, y - 14);
      g.fillStyle = '#3f8a33'; g.fill();
    });
    rond(g, x, y - 12, 2.4, '#6b4423'); rond(g, x + 4, y - 12, 2.4, '#6b4423');
  } else if (type === 'cactus') {
    ombre();
    g.fillStyle = '#3f8a4a';
    const tige = (px, py, w, h) => { arrondi(g, px, py, w, h, w / 2); g.fill(); };
    tige(x - 4, y - 16, 8, 28);
    tige(x - 12, y - 8, 6, 12);
    tige(x - 12, y - 1, 10, 5);
    tige(x + 6, y - 12, 6, 10);
    tige(x + 2, y - 4, 10, 5);
    rect(g, x - 1, y - 14, 2, 24, 'rgba(255,255,255,.15)');
    rond(g, x, y - 17, 2.5, '#e05a9a');
  } else if (type === 'os') {
    g.strokeStyle = '#efe8d4'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 9, y + 4); g.lineTo(x + 7, y - 2); g.moveTo(x - 4, y - 6); g.lineTo(x + 8, y + 7); g.stroke();
    [[-9, 4], [7, -2], [-4, -6], [8, 7]].forEach(([dx, dy]) => rond(g, x + dx, y + dy, 2.6, '#efe8d4'));
    ellipse(g, x - 1, y + 9, 6, 5, '#e6dcc2');
    rond(g, x - 3, y + 8, 1.4, '#3a2a20'); rond(g, x + 1, y + 8, 1.4, '#3a2a20');
  } else if (type === 'jarre') {
    ombre();
    g.beginPath(); g.ellipse(x, y + 2, 9, 11, 0, 0, TAU); g.fillStyle = '#b8653a'; g.fill();
    rect(g, x - 4, y - 12, 8, 4, '#b8653a');
    rect(g, x - 5, y - 13, 10, 2, '#8a4526');
    g.strokeStyle = '#ffd166'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.stroke();
  } else if (type === 'ruine') {
    ombre();
    rect(g, x - 12, y - 6, 8, 18, '#d8c08a');
    rect(g, x + 4, y - 14, 8, 26, '#d8c08a');
    rect(g, x + 4, y - 14, 8, 3, '#e8d4a2');
    rect(g, x - 12, y - 6, 8, 3, '#e8d4a2');
    ellipse(g, x - 2, y + 10, 4, 2.5, '#c8ae78');
  } else if (type === 'glacon') {
    [[-7, 8, 5, 18, -0.2], [5, 9, 4, 14, 0.3], [0, 10, 6, 24, 0.05]].forEach(([dx, dy, l, h, a]) => {
      g.save(); g.translate(x + dx, y + dy); g.rotate(a);
      g.beginPath(); g.moveTo(0, -h); g.lineTo(l, -h * 0.35); g.lineTo(0, 0); g.lineTo(-l, -h * 0.35); g.closePath();
      const d = g.createLinearGradient(-l, -h, l, 0);
      d.addColorStop(0, '#ffffff'); d.addColorStop(0.5, '#8fd8ff'); d.addColorStop(1, '#4a90c0');
      g.fillStyle = d; g.fill();
      g.restore();
    });
  } else if (type === 'bonhomme') {
    ombre();
    rond(g, x, y + 5, 9, '#ffffff'); rond(g, x, y - 7, 6.5, '#ffffff');
    rond(g, x - 2, y - 8, 1, '#222'); rond(g, x + 2, y - 8, 1, '#222');
    poly(g, [[x, y - 7], [x + 6, y - 6], [x, y - 5.5]], '#f08a2a');
    rect(g, x - 6, y - 2, 12, 3, '#d9352b');
    rect(g, x - 4.5, y - 18, 9, 6, '#2a2a2a'); rect(g, x - 7, y - 13, 14, 2, '#2a2a2a');
  } else if (type === 'lave') {
    g.beginPath(); g.ellipse(x, y + 2, 18, 13, 0, 0, TAU);
    g.fillStyle = '#1e1210'; g.fill();
    const d = g.createRadialGradient(x, y + 1, 1, x, y + 2, 15);
    d.addColorStop(0, '#ffe08a'); d.addColorStop(0.45, '#ff7a1a'); d.addColorStop(1, '#a8200a');
    g.beginPath(); g.ellipse(x, y + 2, 15, 10, 0, 0, TAU);
    g.fillStyle = d; g.fill();
    g.fillStyle = 'rgba(40,10,6,.7)';
    [[-6, -1, 4, 2.5], [5, 5, 3.5, 2], [7, -3, 2.5, 1.5]].forEach(([dx, dy, rx, ry]) => { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0.4, 0, TAU); g.fill(); });
  } else if (type === 'fumerolle') {
    poly(g, [[x - 15, y + 10], [x - 6, y - 4], [x, y - 9], [x + 6, y - 4], [x + 15, y + 10]], '#3a2a26');
    ellipse(g, x, y - 7, 5, 2.2, '#ff6a1a');
  }
  g.restore();
}

// Les décors vivants, dessinés à chaque image : fenêtres allumées, lave, fumée, lucioles, neige…
function dessinerAmbiance(c, t, temps) {
  for (const a of t.animes) {
    const s = Math.sin(temps * 2.4 + a.phase);
    if (a.type === 'maison') lueur(c, a.x + 9, a.y + 1, '#ffd166', 10, 0.35 + s * 0.1);
    else if (a.type === 'champignons') lueur(c, a.x, a.y, '#ff8a6a', 16, 0.12 + s * 0.05);
    else if (a.type === 'glacon') lueur(c, a.x, a.y, '#bfefff', 18, 0.2 + s * 0.1);
    else if (a.type === 'lave') {
      lueur(c, a.x, a.y + 2, '#ff6a1a', 30 + s * 4, 0.45);
      const k = (temps * 0.7 + a.phase) % 1;
      c.fillStyle = rgba('#ffe08a', 0.8 * (1 - k));
      c.beginPath(); c.arc(a.x + Math.sin(a.phase * 7) * 6, a.y + 2, 1.5 + k * 2.5, 0, TAU); c.fill();
    } else if (a.type === 'fumerolle') {
      lueur(c, a.x, a.y - 7, '#ff6a1a', 14, 0.5);
      for (let i = 0; i < 3; i++) {
        const k = (temps * 0.35 + a.phase + i / 3) % 1;
        c.fillStyle = 'rgba(120,110,110,' + (0.3 * (1 - k)).toFixed(3) + ')';
        c.beginPath(); c.arc(a.x + Math.sin(k * 5 + a.phase) * 4, a.y - 10 - k * 36, 3 + k * 8, 0, TAU); c.fill();
      }
    }
  }
  const style = t.monde.ambiance;
  for (const p of t.particules) {
    if (style === 'lucioles') {
      const x = p.x + Math.sin(temps * p.vitesse + p.phase) * 30, y = p.y + Math.cos(temps * p.vitesse * 0.8 + p.phase) * 20;
      const al = 0.25 + 0.3 * Math.sin(temps * 3 + p.phase * 4);
      if (p.phase < 3) { if (al > 0.05) lueur(c, x, y, '#fff3a0', 6, al); }
      else {
        // feuilles qui tombent doucement
        const fy = ((p.y + temps * 18 * p.vitesse) % (H + 20)) - 10, fx = p.x + Math.sin(temps * 1.5 + p.phase) * 18;
        c.save(); c.translate(fx, fy); c.rotate(Math.sin(temps * 2 + p.phase));
        ellipse(c, 0, 0, 3.5, 1.8, p.phase < 4.5 ? 'rgba(220,140,40,.75)' : 'rgba(120,180,60,.75)');
        c.restore();
      }
    } else if (style === 'poussiere') {
      const x = (p.x + temps * 26 * p.vitesse) % W, y = p.y + Math.sin(temps + p.phase) * 8;
      c.fillStyle = 'rgba(255,236,190,.35)';
      c.beginPath(); c.arc(x, y, 1.4 + p.vitesse, 0, TAU); c.fill();
    } else if (style === 'neige') {
      const y = (p.y + temps * 30 * p.vitesse) % H, x = p.x + Math.sin(temps * 1.2 + p.phase) * 14;
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath(); c.arc(x, y, 1.2 + p.vitesse * 1.4, 0, TAU); c.fill();
    } else if (style === 'braises') {
      const y = ((p.y - temps * 22 * p.vitesse) % H + H) % H, x = p.x + Math.sin(temps * 2 + p.phase) * 6;
      lueur(c, x, y, '#ff8a3c', 4, 0.7);
    }
  }
}

// ==================== DESSIN DES TOURS ====================
// Socle en pierre (ou en bois au niveau 1), puis la tour elle-même. Plus la tour monte de niveau,
// plus elle devient belle : pierre, liseré doré, puis fanion.
function socle(c, x, y, niveau, coul) {
  ellipse(c, x + 2, y + 13, 18, 6, 'rgba(0,0,0,.3)');
  const pierre = niveau >= 1;
  ellipse(c, x, y + 7, 17, 9, pierre ? '#5d5a55' : '#5a3a20');
  ellipse(c, x, y + 4, 17, 9, pierre ? '#9a958a' : '#8a5a2b');
  c.strokeStyle = pierre ? 'rgba(60,55,50,.6)' : 'rgba(50,30,10,.6)';
  c.lineWidth = 1;
  c.beginPath();
  if (pierre) {
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; c.moveTo(x + Math.cos(a) * 9, y + 4 + Math.sin(a) * 4.8); c.lineTo(x + Math.cos(a) * 17, y + 4 + Math.sin(a) * 9); }
  } else {
    for (let i = -2; i <= 2; i++) { c.moveTo(x + i * 6, y - 4); c.lineTo(x + i * 6, y + 12); }
  }
  c.stroke();
  c.beginPath(); c.ellipse(x, y + 4, 17, 9, 0, 0, TAU);
  c.strokeStyle = niveau >= 2 ? '#e8b93a' : rgba(coul, 0.8);
  c.lineWidth = niveau >= 2 ? 2.2 : 1.6;
  c.stroke();
}
function fanion(c, x, y, coul, temps) {
  c.strokeStyle = '#4a2a18'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.stroke();
  const o = Math.sin(temps * 6 + x) * 2;
  poly(c, [[x, y - 14], [x + 10, y - 12 + o], [x, y - 9]], coul);
}

function dessinerTour(c, type, x, y, angle, niveau, temps, recul, eclat) {
  const coul = TOURS[type].couleur;
  socle(c, x, y, niveau, coul);
  if (niveau >= 3) lueur(c, x, y, '#ffcc4d', 30, 0.18 + 0.06 * Math.sin(temps * 3));
  c.save();
  c.translate(x, y);
  if (type === 'archer') {
    const bois = niveau >= 1 ? ['#9a958a', '#7a756b'] : ['#9a6a35', '#7a4f25'];
    rect(c, -9, -14, 18, 18, bois[0]);
    c.strokeStyle = bois[1]; c.lineWidth = 1;
    c.beginPath();
    for (let i = -9; i <= 4; i += 4.5) { c.moveTo(-9, i); c.lineTo(9, i); }
    c.stroke();
    rect(c, -12, -18, 24, 5, bois[1]);
    for (let i = 0; i < 4; i++) rect(c, -12 + i * 6.6, -22, 4, 4, bois[1]);
    rect(c, -3, -6, 6, 10, '#3a2414');
    // L'archer tourne son arc vers la cible
    rond(c, 0, -24, 4.2, '#f1c9a0');
    c.beginPath(); c.arc(0, -25, 4.6, Math.PI, TAU); c.fillStyle = '#3f8a33'; c.fill();
    c.save();
    c.translate(0, -23);
    c.rotate(angle);
    c.strokeStyle = '#6b4423'; c.lineWidth = 2;
    c.beginPath(); c.arc(4, 0, 7, -1.2, 1.2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.8;
    const tire = 1 - Math.min(1, recul * 2);
    c.beginPath(); c.moveTo(4 + Math.cos(-1.2) * 7, Math.sin(-1.2) * 7); c.lineTo(4 - tire * 3, 0); c.lineTo(4 + Math.cos(1.2) * 7, Math.sin(1.2) * 7); c.stroke();
    if (recul < 0.4) { c.strokeStyle = '#d6c29a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(1 - tire * 3, 0); c.lineTo(13, 0); c.stroke(); }
    c.restore();
    if (niveau >= 3) fanion(c, 10, -20, '#3f8a33', temps);
  } else if (type === 'catapulte') {
    c.rotate(angle);
    rect(c, -13, -9, 26, 18, '#7a4f25');
    rect(c, -11, -7, 22, 14, '#9a6a35');
    [[-10, -10], [10, -10], [-10, 10], [10, 10]].forEach(([dx, dy]) => { rond(c, dx, dy, 4, '#3a2414'); rond(c, dx, dy, 1.6, '#9a958a'); });
    rect(c, -2, -9, 4, 18, '#5a3a20');
    const bras = -14 + 26 * Math.min(1, recul * 1.4);
    c.strokeStyle = '#5a3a20'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(bras, 0); c.stroke();
    ellipse(c, bras, 0, 4.5, 4, '#3a2414');
    if (recul < 0.3) { rond(c, bras, 0, 3.6, '#8a857a'); rond(c, bras - 1, -1, 1.3, '#b5b0a5'); }
    if (niveau >= 2) { c.strokeStyle = '#e8b93a'; c.lineWidth = 1.2; c.strokeRect(-11, -7, 22, 14); }
  } else if (type === 'glace') {
    const d = c.createLinearGradient(-9, 0, 9, 0);
    d.addColorStop(0, '#c9dbe8'); d.addColorStop(1, '#7f95a8');
    c.fillStyle = d;
    c.fillRect(-9, -16, 18, 20);
    c.strokeStyle = 'rgba(60,80,100,.4)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-9, -9); c.lineTo(9, -9); c.moveTo(-9, -2); c.lineTo(9, -2); c.moveTo(0, -16); c.lineTo(0, -9); c.moveTo(-4, -9); c.lineTo(-4, -2); c.moveTo(4, -2); c.lineTo(4, 4); c.stroke();
    rect(c, -3, -3, 6, 7, '#2a3a5a');
    poly(c, [[-12, -15], [0, -34], [12, -15]], '#3a5a9a', '#24406e', 1.2);
    poly(c, [[-4, -18], [0, -30], [2, -18]], 'rgba(255,255,255,.2)');
    // Le cristal flotte et tourne au-dessus de la tour
    const fy = -40 + Math.sin(temps * 2.5) * 2;
    lueur(c, 0, fy, '#8fd8ff', 16, 0.7);
    c.save(); c.translate(0, fy); c.rotate(temps * 1.5);
    poly(c, [[0, -6], [4, 0], [0, 6], [-4, 0]], '#e9fbff', '#8fd8ff', 1);
    c.restore();
    if (niveau >= 3) for (let i = 0; i < 3; i++) { const a = temps * 2 + i * TAU / 3; rond(c, Math.cos(a) * 10, fy + Math.sin(a) * 4, 1.6, '#bfefff'); }
  } else if (type === 'baliste') {
    rect(c, -8, -6, 16, 10, '#5a3a20');
    c.rotate(angle);
    c.translate(-recul * 4, 0);
    rect(c, -12, -3, 30, 6, '#8a5a2b');
    rect(c, -12, -3, 30, 2, '#a8763a');
    c.strokeStyle = '#4a2a18'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(12, -15); c.quadraticCurveTo(18, 0, 12, 15); c.stroke();
    c.strokeStyle = niveau >= 2 ? '#e8b93a' : '#6b6b6b'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(12, -15); c.quadraticCurveTo(18, 0, 12, 15); c.stroke();
    const tire = recul > 0.3 ? 0 : 1;
    c.strokeStyle = '#eee'; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(12, -15); c.lineTo(12 - tire * 12, 0); c.lineTo(12, 15); c.stroke();
    if (tire) { rect(c, 0, -1.2, 22, 2.4, '#3a2414'); poly(c, [[22, -3], [27, 0], [22, 3]], '#9a958a'); }
    rond(c, -12, 0, 3, '#3a2414');
  } else if (type === 'banniere') {
    rect(c, -6, -2, 12, 6, '#6e6a62');
    c.strokeStyle = '#4a2a18'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -36); c.stroke();
    rond(c, 0, -37, 2.4, '#e8b93a');
    // Le drapeau ondule au vent
    c.beginPath();
    c.moveTo(1, -34);
    for (let i = 0; i <= 6; i++) c.lineTo(1 + i * 3, -34 + Math.sin(temps * 5 + i * 0.8) * 1.8);
    for (let i = 6; i >= 0; i--) c.lineTo(1 + i * 3, -18 + Math.sin(temps * 5 + i * 0.8) * 1.8 + (i === 6 ? -3 : 0));
    c.closePath();
    c.fillStyle = '#c0392b'; c.fill();
    c.strokeStyle = '#e8b93a'; c.lineWidth = 1; c.stroke();
    const o = Math.sin(temps * 5 + 3.2) * 1.8;
    rond(c, 10, -26 + o, 3.2, '#e8b93a');
    rond(c, 10, -26 + o, 1.6, '#c0392b');
  } else if (type === 'mine') {
    poly(c, [[-16, 6], [-12, -10], [-2, -16], [10, -13], [16, 6]], '#7a756b');
    poly(c, [[-12, 2], [-9, -8], [-1, -13], [8, -10], [11, 2]], '#9a958a');
    c.beginPath(); c.moveTo(-6, 4); c.lineTo(-6, -5); c.arc(0, -5, 6, Math.PI, TAU); c.lineTo(6, 4); c.closePath();
    c.fillStyle = '#1e1410'; c.fill();
    c.strokeStyle = '#6b4423'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-7, 5); c.lineTo(-7, -6); c.moveTo(7, 5); c.lineTo(7, -6); c.moveTo(-8, -7); c.lineTo(8, -7); c.stroke();
    // Le chariot plein d'or
    const saut = Math.abs(Math.sin(temps * 3)) * 1.5;
    rect(c, 5, 2 - saut, 12, 6, '#5a3a20');
    rond(c, 7.5, 9, 2, '#2a2a2a'); rond(c, 14.5, 9, 2, '#2a2a2a');
    [[7, 1], [10, 0], [13, 1], [11, -1.5]].forEach(([dx, dy]) => rond(c, dx, dy - saut, 2.2, '#ffcc4d'));
    rond(c, 10, -2 - saut, 0.8, '#fff6c8');
    if (niveau >= 2) lueur(c, 0, -2, '#ffcc4d', 12, 0.35);
  }
  c.restore();

  // Éclair au moment du tir, et pluie de pièces pour la Mine
  if (eclat > 0 && !SOUTIEN.includes(type)) {
    const l = type === 'baliste' ? 26 : type === 'catapulte' ? 14 : 12;
    const hy = type === 'archer' ? -23 : type === 'glace' ? -40 : 0;
    lueur(c, x + Math.cos(angle) * l, y + hy + Math.sin(angle) * l, type === 'glace' ? '#bfefff' : '#fff2c0', 10 + eclat * 50, Math.min(1, eclat * 6));
  }
  if (type === 'mine' && eclat > 0) lueur(c, x, y - 4, '#ffcc4d', 30, eclat);

  for (let i = 0; i <= niveau; i++) {
    const ecart = niveau > 3 ? 5.5 : 7, px = x + (i - niveau / 2) * ecart, py = y + 18;
    const q = niveau > 3 ? 2.6 : 3.2;
    poly(c, [[px, py - q], [px + q, py], [px, py + q], [px - q, py]], '#ffcc4d', '#6b420c', 1);
  }
}

// ==================== DESSIN DES MONSTRES ====================
function rayonDe(s) {
  return MONSTRES[s.type].rayon * (s.geant ? 1.3 : 1);
}
function yeux(c, x1, x2, y, r, pupille, couleur) {
  for (const x of [x1, x2]) {
    rond(c, x, y, r, couleur || '#fff');
    rond(c, x + r * 0.3, y, r * 0.5, pupille || '#1a1010');
  }
}
function jambes(c, r, anim, couleur, ecart) {
  const p = Math.sin(anim * 12) * r * 0.18;
  rect(c, -ecart * r - r * 0.12, r * 0.55 + p, r * 0.26, r * 0.35, couleur);
  rect(c, ecart * r - r * 0.12, r * 0.55 - p, r * 0.26, r * 0.35, couleur);
}

function corpsMonstre(c, s, r, temps) {
  const k = MONSTRES[s.type];
  const enRage = s.type === 'orc' && s.rage;
  const a = s.anim;
  switch (s.boss || s.type) {
    case 'gobelin': {
      jambes(c, r, a, '#4a2f1a', 0.3);
      ellipse(c, 0, r * 0.25, r * 0.7, r * 0.6, '#7a5230');
      rect(c, -r * 0.7, r * 0.28, r * 1.4, r * 0.12, '#4a2f1a');
      poly(c, [[-r * 0.45, -r * 0.45], [-r * 1.15, -r * 0.75], [-r * 0.5, -r * 0.15]], k.sombre);
      poly(c, [[r * 0.45, -r * 0.45], [r * 1.15, -r * 0.75], [r * 0.5, -r * 0.15]], k.sombre);
      rond(c, 0, -r * 0.35, r * 0.6, k.couleur);
      yeux(c, -r * 0.05, r * 0.32, -r * 0.42, r * 0.17, '#1a1010', '#fff6a0');
      c.strokeStyle = '#2a1a10'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(r * 0.15, -r * 0.12, r * 0.22, 0.2, Math.PI - 0.4); c.stroke();
      c.strokeStyle = '#c8c8c8'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(r * 0.6, r * 0.2); c.lineTo(r * 1.05, -r * 0.15); c.stroke();
      break;
    }
    case 'loup': {
      const p = Math.sin(a * 16) * r * 0.2;
      c.strokeStyle = k.sombre; c.lineWidth = r * 0.2; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-r * 0.6, r * 0.2); c.lineTo(-r * 0.6 + p, r * 0.75);
      c.moveTo(-r * 0.3, r * 0.2); c.lineTo(-r * 0.3 - p, r * 0.75);
      c.moveTo(r * 0.35, r * 0.2); c.lineTo(r * 0.35 - p, r * 0.75);
      c.moveTo(r * 0.6, r * 0.2); c.lineTo(r * 0.6 + p, r * 0.75);
      c.stroke();
      c.strokeStyle = k.couleur; c.lineWidth = r * 0.28;
      c.beginPath(); c.moveTo(-r * 0.9, 0); c.quadraticCurveTo(-r * 1.4, -r * 0.2 + p * 0.5, -r * 1.35, -r * 0.6); c.stroke();
      ellipse(c, 0, 0, r * 1, r * 0.5, k.couleur);
      ellipse(c, 0, r * 0.15, r * 0.7, r * 0.3, '#d8dce2');
      rond(c, r * 0.85, -r * 0.35, r * 0.42, k.couleur);
      poly(c, [[r * 1.1, -r * 0.5], [r * 1.65, -r * 0.25], [r * 1.1, -r * 0.1]], k.couleur);
      rond(c, r * 1.6, -r * 0.28, r * 0.09, '#1a1010');
      poly(c, [[r * 0.6, -r * 0.6], [r * 0.7, -r * 1.05], [r * 0.9, -r * 0.65]], k.sombre);
      poly(c, [[r * 0.85, -r * 0.65], [r * 1.0, -r * 1.05], [r * 1.1, -r * 0.6]], k.sombre);
      rond(c, r * 0.98, -r * 0.42, r * 0.1, '#ffcc33');
      break;
    }
    case 'crapaud': {
      ellipse(c, -r * 0.7, r * 0.55, r * 0.45, r * 0.25, k.sombre);
      ellipse(c, r * 0.7, r * 0.55, r * 0.45, r * 0.25, k.sombre);
      ellipse(c, 0, 0, r * 1, r * 0.72, k.couleur);
      ellipse(c, 0, r * 0.25, r * 0.7, r * 0.4, '#e4e2a0');
      [[-0.4, -0.15], [0.3, -0.3], [0.5, 0.05], [-0.6, 0.1]].forEach(([dx, dy]) => rond(c, dx * r, dy * r, r * 0.09, k.sombre));
      rond(c, -r * 0.42, -r * 0.62, r * 0.3, k.couleur);
      rond(c, r * 0.42, -r * 0.62, r * 0.3, k.couleur);
      yeux(c, -r * 0.42, r * 0.42, -r * 0.66, r * 0.2, '#1a1010', '#ffe14d');
      c.strokeStyle = '#3a2a10'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-r * 0.6, -r * 0.1); c.quadraticCurveTo(0, r * 0.15, r * 0.6, -r * 0.1); c.stroke();
      break;
    }
    case 'chauve': {
      const aile = Math.sin(a * 22) * r * 0.55;
      for (const cote of [-1, 1]) {
        poly(c, [[cote * r * 0.3, -r * 0.1], [cote * r * 1.6, -r * 0.5 - aile], [cote * r * 1.4, r * 0.1 - aile * 0.3], [cote * r * 1.0, -r * 0.05], [cote * r * 0.7, r * 0.35]], k.sombre);
      }
      ellipse(c, 0, 0, r * 0.55, r * 0.6, k.couleur);
      poly(c, [[-r * 0.4, -r * 0.4], [-r * 0.3, -r * 0.95], [-r * 0.05, -r * 0.5]], k.couleur);
      poly(c, [[r * 0.4, -r * 0.4], [r * 0.3, -r * 0.95], [r * 0.05, -r * 0.5]], k.couleur);
      rond(c, -r * 0.2, -r * 0.15, r * 0.12, '#ff3b3b');
      rond(c, r * 0.2, -r * 0.15, r * 0.12, '#ff3b3b');
      poly(c, [[-r * 0.12, r * 0.15], [-r * 0.05, r * 0.32], [0, r * 0.15]], '#fff');
      poly(c, [[r * 0.12, r * 0.15], [r * 0.05, r * 0.32], [0, r * 0.15]], '#fff');
      break;
    }
    case 'chevalier': {
      jambes(c, r, a, '#3b4150', 0.3);
      const d = c.createLinearGradient(-r, 0, r, 0);
      d.addColorStop(0, '#c5ccd8'); d.addColorStop(0.5, k.couleur); d.addColorStop(1, k.sombre);
      arrondi(c, -r * 0.65, -r * 0.2, r * 1.3, r * 0.9, r * 0.25);
      c.fillStyle = d; c.fill();
      c.beginPath(); c.arc(0, -r * 0.4, r * 0.55, Math.PI, TAU); c.lineTo(r * 0.55, -r * 0.05); c.lineTo(-r * 0.55, -r * 0.05); c.closePath();
      c.fillStyle = d; c.fill();
      c.strokeStyle = '#2a2e38'; c.lineWidth = 1.2; c.stroke();
      rect(c, -r * 0.1, -r * 0.5, r * 0.65, r * 0.12, '#14161c');
      c.strokeStyle = '#c0392b'; c.lineWidth = r * 0.18; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -r * 0.95); c.quadraticCurveTo(-r * 0.5, -r * 1.25, -r * 0.8, -r * 0.8); c.stroke();
      // le bouclier
      poly(c, [[r * 0.35, -r * 0.1], [r * 0.95, -r * 0.1], [r * 0.95, r * 0.4], [r * 0.65, r * 0.75], [r * 0.35, r * 0.4]], '#2a2e38', '#c5ccd8', 1.2);
      poly(c, [[r * 0.65, 0], [r * 0.8, r * 0.25], [r * 0.65, r * 0.5], [r * 0.5, r * 0.25]], '#c0392b');
      break;
    }
    case 'spectre': {
      c.beginPath();
      c.moveTo(-r, 0); c.arc(0, 0, r, Math.PI, TAU); c.lineTo(r, r * 0.8);
      for (let i = 0; i < 4; i++) { const x0 = r - (i + 0.5) * r / 2; c.quadraticCurveTo(x0, r * (0.45 + 0.25 * Math.sin(a * 6 + i)), x0 - r / 4, r * 0.8); }
      c.closePath();
      const d = c.createLinearGradient(0, -r, 0, r);
      d.addColorStop(0, '#ffffff'); d.addColorStop(1, rgba(k.sombre, 0.6));
      c.fillStyle = d; c.fill();
      ellipse(c, -r * 0.32, -r * 0.15, r * 0.16, r * 0.24, '#1d2440');
      ellipse(c, r * 0.32, -r * 0.15, r * 0.16, r * 0.24, '#1d2440');
      ellipse(c, 0, r * 0.25, r * 0.15, r * 0.2, '#1d2440');
      break;
    }
    case 'golem': case 'caillou': {
      const petit = s.type === 'caillou';
      if (!petit) jambes(c, r, a, k.sombre, 0.35);
      else { const p = Math.sin(a * 16) * 2; rect(c, -r * 0.5, r * 0.5 + p, r * 0.3, r * 0.4, k.sombre); rect(c, r * 0.2, r * 0.5 - p, r * 0.3, r * 0.4, k.sombre); }
      poly(c, [[-r * 0.85, r * 0.6], [-r, -r * 0.2], [-r * 0.5, -r * 0.8], [r * 0.5, -r * 0.85], [r, -r * 0.15], [r * 0.8, r * 0.65]], k.sombre);
      poly(c, [[-r * 0.7, r * 0.45], [-r * 0.82, -r * 0.15], [-r * 0.4, -r * 0.66], [r * 0.4, -r * 0.7], [r * 0.8, -r * 0.1], [r * 0.62, r * 0.5]], k.couleur);
      if (!petit) {
        c.strokeStyle = '#7bff9a'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-r * 0.3, -r * 0.6); c.lineTo(-r * 0.1, -r * 0.1); c.lineTo(-r * 0.35, r * 0.3); c.stroke();
        ellipse(c, r * 0.35, -r * 0.55, r * 0.35, r * 0.14, '#5a8a3a');
        lueur(c, r * 0.0, -r * 0.25, '#7bff9a', r * 0.6, 0.35);
      }
      rond(c, -r * 0.15, -r * 0.25, r * (petit ? 0.17 : 0.12), petit ? '#fff' : '#7bff9a');
      rond(c, r * 0.3, -r * 0.25, r * (petit ? 0.17 : 0.12), petit ? '#fff' : '#7bff9a');
      if (petit) { rond(c, -r * 0.1, -r * 0.25, r * 0.08, '#111'); rond(c, r * 0.35, -r * 0.25, r * 0.08, '#111'); }
      break;
    }
    case 'orc': {
      jambes(c, r, a, '#3a2414', 0.32);
      ellipse(c, 0, r * 0.2, r * 0.85, r * 0.65, '#6b4423');
      rect(c, -r * 0.85, r * 0.15, r * 1.7, r * 0.14, '#3a2414');
      const peau = enRage ? '#b8563a' : k.couleur;
      rond(c, 0, -r * 0.4, r * 0.58, peau);
      rect(c, -r * 0.5, -r * 0.7, r * 1.0, r * 0.15, k.sombre);
      yeux(c, -r * 0.05, r * 0.32, -r * 0.45, r * 0.13, enRage ? '#ff1a1a' : '#1a1010', enRage ? '#ffd0c0' : '#fff');
      poly(c, [[-r * 0.1, -r * 0.08], [-r * 0.02, -r * 0.35], [r * 0.08, -r * 0.08]], '#fff6dc');
      poly(c, [[r * 0.3, -r * 0.08], [r * 0.38, -r * 0.35], [r * 0.48, -r * 0.08]], '#fff6dc');
      // le gourdin
      c.save(); c.translate(r * 0.75, r * 0.05); c.rotate(-0.8 + Math.sin(a * (enRage ? 18 : 8)) * 0.3);
      rect(c, -r * 0.08, -r * 0.9, r * 0.16, r * 0.9, '#6b4423');
      ellipse(c, 0, -r * 0.95, r * 0.22, r * 0.3, '#7a4f25');
      c.restore();
      break;
    }
    case 'squelette': {
      if (s.tombe > 0) {
        // un tas d'os qui se reforme
        [[-0.5, 0.4], [0.3, 0.5], [-0.1, 0.2], [0.6, 0.2]].forEach(([dx, dy], i) => {
          c.save(); c.translate(dx * r, dy * r); c.rotate(i * 1.3 + s.tombe * 3);
          rect(c, -r * 0.35, -r * 0.06, r * 0.7, r * 0.12, k.couleur);
          c.restore();
        });
        rond(c, 0, r * 0.1 - (1 - s.tombe) * r * 0.5, r * 0.35, k.couleur);
        break;
      }
      c.strokeStyle = k.couleur; c.lineWidth = r * 0.12; c.lineCap = 'round';
      const p = Math.sin(a * 12) * r * 0.2;
      c.beginPath();
      c.moveTo(-r * 0.15, r * 0.35); c.lineTo(-r * 0.25 + p, r * 0.9);
      c.moveTo(r * 0.15, r * 0.35); c.lineTo(r * 0.25 - p, r * 0.9);
      c.moveTo(0, -r * 0.2); c.lineTo(0, r * 0.4);
      c.moveTo(-r * 0.4, 0); c.lineTo(-r * 0.6, r * 0.35 - p);
      c.moveTo(r * 0.4, 0); c.lineTo(r * 0.65, r * 0.3 + p);
      c.stroke();
      c.lineWidth = r * 0.08;
      c.beginPath();
      for (let i = 0; i < 3; i++) { c.moveTo(-r * 0.35, -r * 0.05 + i * r * 0.13); c.lineTo(r * 0.35, -r * 0.05 + i * r * 0.13); }
      c.stroke();
      rond(c, 0, -r * 0.5, r * 0.45, k.couleur);
      rect(c, -r * 0.25, -r * 0.2, r * 0.5, r * 0.18, k.couleur);
      rond(c, -r * 0.05, -r * 0.55, r * 0.13, '#1a1010');
      rond(c, r * 0.25, -r * 0.55, r * 0.13, '#1a1010');
      if (s.releve) { lueur(c, -r * 0.05, -r * 0.55, '#7fd3ff', r * 0.4, 0.8); lueur(c, r * 0.25, -r * 0.55, '#7fd3ff', r * 0.4, 0.8); }
      break;
    }
    case 'chaman': {
      poly(c, [[-r * 0.75, r * 0.85], [-r * 0.35, -r * 0.4], [r * 0.35, -r * 0.4], [r * 0.75, r * 0.85]], k.couleur);
      poly(c, [[-r * 0.2, r * 0.85], [0, -r * 0.2], [r * 0.2, r * 0.85]], k.sombre);
      c.beginPath(); c.arc(0, -r * 0.45, r * 0.48, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fillStyle = k.sombre; c.fill();
      ellipse(c, r * 0.05, -r * 0.35, r * 0.3, r * 0.34, '#efe8d4');
      rond(c, -r * 0.05, -r * 0.4, r * 0.08, '#1a1010'); rond(c, r * 0.18, -r * 0.4, r * 0.08, '#1a1010');
      c.strokeStyle = '#6b4423'; c.lineWidth = r * 0.12;
      c.beginPath(); c.moveTo(r * 0.75, r * 0.85); c.lineTo(r * 0.75, -r * 0.9); c.stroke();
      lueur(c, r * 0.75, -r * 1.0, '#7bff9a', r * 0.8, 0.7 + 0.2 * Math.sin(temps * 5));
      rond(c, r * 0.75, -r * 1.0, r * 0.2, '#c8ffd4');
      break;
    }
    // ---- Les boss ----
    case 'troll': {
      jambes(c, r, a, '#4f5e3f', 0.35);
      ellipse(c, 0, r * 0.15, r * 0.95, r * 0.75, '#8fa37a');
      ellipse(c, 0, r * 0.3, r * 0.6, r * 0.4, '#a9b893');
      rect(c, -r * 0.95, r * 0.1, r * 1.9, r * 0.14, '#5a3a20');
      ellipse(c, -r * 0.75, -r * 0.05, r * 0.35, r * 0.45, '#8a6438');
      rond(c, r * 0.1, -r * 0.6, r * 0.4, '#8fa37a');
      poly(c, [[r * 0.05, -r * 0.92], [r * 0.15, -r * 1.3], [r * 0.3, -r * 0.88]], '#efe8d4');
      yeux(c, r * 0.0, r * 0.28, -r * 0.65, r * 0.09, '#1a1010', '#fff6a0');
      rond(c, r * 0.4, -r * 0.5, r * 0.11, '#7a8f63');
      c.save(); c.translate(r * 0.9, r * 0.1); c.rotate(-0.6 + Math.sin(a * 5) * 0.25);
      rect(c, -r * 0.08, -r * 0.95, r * 0.16, r * 0.95, '#6b4423');
      ellipse(c, 0, -r * 1.0, r * 0.25, r * 0.35, '#7a4f25');
      [[-0.15, -1.1], [0.15, -0.95], [-0.1, -0.85]].forEach(([dx, dy]) => rond(c, dx * r, dy * r, r * 0.05, '#c8c8c8'));
      c.restore();
      break;
    }
    case 'sorciere': {
      poly(c, [[-r * 0.8, r * 0.85], [-r * 0.35, -r * 0.3], [r * 0.35, -r * 0.3], [r * 0.8, r * 0.85]], '#4a2470');
      poly(c, [[-r * 0.8, r * 0.85], [-r * 0.6, r * 0.6], [-r * 0.3, r * 0.85], [0, r * 0.6], [r * 0.3, r * 0.85], [r * 0.6, r * 0.6], [r * 0.8, r * 0.85]], '#2e1548');
      rond(c, 0, -r * 0.42, r * 0.34, '#9ccf6a');
      poly(c, [[r * 0.2, -r * 0.45], [r * 0.58, -r * 0.3], [r * 0.22, -r * 0.3]], '#8ab85a');
      rond(c, r * 0.1, -r * 0.5, r * 0.07, '#ffe14d');
      ellipse(c, 0, -r * 0.72, r * 0.75, r * 0.13, '#2e1548');
      poly(c, [[-r * 0.38, -r * 0.75], [r * 0.05, -r * 1.55], [r * 0.38, -r * 0.75]], '#2e1548');
      rect(c, -r * 0.36, -r * 0.84, r * 0.72, r * 0.1, '#9b59d0');
      c.strokeStyle = '#6b4423'; c.lineWidth = r * 0.08;
      c.beginPath(); c.moveTo(-r * 0.7, r * 0.8); c.lineTo(-r * 0.7, -r * 0.7); c.stroke();
      lueur(c, -r * 0.7, -r * 0.8, '#c77dff', r * 0.6, 0.8);
      rond(c, -r * 0.7, -r * 0.8, r * 0.13, '#efd8ff');
      break;
    }
    case 'liche': {
      poly(c, [[-r * 0.8, r * 0.85], [-r * 0.4, -r * 0.35], [r * 0.4, -r * 0.35], [r * 0.8, r * 0.85]], '#1e4a44');
      poly(c, [[-r * 0.15, r * 0.85], [0, -r * 0.2], [r * 0.15, r * 0.85]], '#2d6b62');
      rond(c, 0, -r * 0.5, r * 0.38, '#efe8d4');
      rect(c, -r * 0.2, -r * 0.25, r * 0.4, r * 0.15, '#efe8d4');
      lueur(c, -r * 0.14, -r * 0.55, '#7fd3c4', r * 0.35, 0.9);
      lueur(c, r * 0.14, -r * 0.55, '#7fd3c4', r * 0.35, 0.9);
      rond(c, -r * 0.14, -r * 0.55, r * 0.08, '#e0fffa'); rond(c, r * 0.14, -r * 0.55, r * 0.08, '#e0fffa');
      poly(c, [[-r * 0.36, -r * 0.8], [-r * 0.36, -r * 1.1], [-r * 0.18, -r * 0.92], [0, -r * 1.18], [r * 0.18, -r * 0.92], [r * 0.36, -r * 1.1], [r * 0.36, -r * 0.8]], '#ffcc4d', '#a8740c', 1);
      c.strokeStyle = '#3a3a4a'; c.lineWidth = r * 0.07;
      c.beginPath(); c.moveTo(r * 0.75, r * 0.85); c.lineTo(r * 0.75, -r * 0.8); c.stroke();
      rond(c, r * 0.75, -r * 0.9, r * 0.14, '#efe8d4');
      break;
    }
    case 'dragon': {
      const aile = Math.sin(a * 6) * r * 0.35;
      poly(c, [[-r * 0.2, -r * 0.3], [-r * 1.3, -r * 1.25 - aile], [-r * 1.1, -r * 0.5 - aile * 0.5], [-r * 0.8, -r * 0.6], [-r * 0.6, -r * 0.1]], '#7a1d12');
      c.strokeStyle = '#d6402e'; c.lineWidth = r * 0.22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-r * 0.8, r * 0.2); c.quadraticCurveTo(-r * 1.4, r * 0.5, -r * 1.5, r * 0.05); c.stroke();
      poly(c, [[-r * 1.5, r * 0.05], [-r * 1.75, -r * 0.15], [-r * 1.45, -r * 0.2]], '#7a1d12');
      jambes(c, r, a, '#7a1d12', 0.4);
      ellipse(c, 0, r * 0.1, r * 0.95, r * 0.65, '#d6402e');
      ellipse(c, r * 0.1, r * 0.3, r * 0.6, r * 0.35, '#f2b84b');
      for (let i = 0; i < 4; i++) poly(c, [[-r * 0.6 + i * r * 0.35, -r * 0.5], [-r * 0.45 + i * r * 0.35, -r * 0.8], [-r * 0.3 + i * r * 0.35, -r * 0.5]], '#7a1d12');
      c.strokeStyle = '#d6402e'; c.lineWidth = r * 0.32;
      c.beginPath(); c.moveTo(r * 0.55, -r * 0.1); c.quadraticCurveTo(r * 0.85, -r * 0.5, r * 0.9, -r * 0.75); c.stroke();
      ellipse(c, r * 1.05, -r * 0.82, r * 0.38, r * 0.25, '#d6402e');
      poly(c, [[r * 0.85, -r * 1.0], [r * 0.7, -r * 1.35], [r * 0.98, -r * 1.05]], '#efe8d4');
      poly(c, [[r * 1.0, -r * 1.02], [r * 0.95, -r * 1.35], [r * 1.12, -r * 1.05]], '#efe8d4');
      rond(c, r * 1.08, -r * 0.9, r * 0.07, '#ffe14d');
      rond(c, r * 1.38, -r * 0.8, r * 0.04, '#2a0a06');
      poly(c, [[r * 0.25, -r * 0.3], [r * 1.0, -r * 1.35 - aile], [r * 0.95, -r * 0.65 - aile * 0.5], [r * 0.7, -r * 0.55], [r * 0.5, -r * 0.1]], '#a8281a');
      lueur(c, r * 1.45, -r * 0.75, '#ff8a3c', r * 0.4, 0.5 + 0.3 * Math.sin(temps * 8));
      break;
    }
  }
}

function dessinerMonstre(c, s) {
  const k = MONSTRES[s.type], b = s.boss ? BOSS[s.boss] : null, r = rayonDe(s);
  const temps = J ? J.temps : 0;
  const vole = k.volant ? 14 + Math.sin(s.anim * 4) * 3 : 0;
  const haut = (s.saut > 0 ? Math.sin(s.saut / 0.35 * Math.PI) * 16 : 0) + vole;
  const bob = s.type === 'chauve' || s.type === 'spectre' ? 0 : Math.abs(Math.sin(s.anim * 8)) * r * 0.08;
  const ecrase = s.ecrase || 0;
  s.ecrase = Math.max(0, ecrase - 0.12);
  const fantome = s.type === 'spectre' ? (s.cache > 0 ? 0.15 : 0.75) : 1;
  if (s.dx) s.face = s.dx;

  ellipse(c, s.x, s.y + r * 0.8, r * (0.85 - haut / 70), r * 0.28, 'rgba(0,0,0,' + (k.volant ? 0.2 : 0.3) + ')');
  c.save();
  c.globalAlpha = fantome;
  if (s.type === 'spectre') lueur(c, s.x, s.y - haut, '#cfe0ff', r * 2, 0.35);
  if (b) lueur(c, s.x, s.y - haut, b.couleur, r * 2, 0.25);
  c.translate(s.x, s.y - haut - bob);
  c.scale((s.face || 1) * (1 + ecrase * 0.12), 1 - ecrase * 0.1);
  corpsMonstre(c, s, r, temps);
  c.restore();

  // Touché : un éclair blanc ; ralenti : du givre
  if (s.flash > 0) lueur(c, s.x, s.y - haut, '#ffffff', r * 1.3, Math.min(1, s.flash / 0.08) * 0.55 * fantome);
  if (s.lent > 0) {
    ellipse(c, s.x, s.y - haut, r * 0.95, r * 0.85, 'rgba(170,225,255,.28)');
    for (let i = 0; i < 3; i++) rond(c, s.x + Math.cos(i * 2.1 + s.anim) * r * 0.7, s.y - haut + Math.sin(i * 2.1 + s.anim) * r * 0.5, 1.6, '#e9fbff');
  }
  if (s.bouclier > 0) {
    c.beginPath();
    c.arc(s.x, s.y - haut, r * 1.45 + Math.sin(temps * 10) * 2, 0, TAU);
    c.fillStyle = 'rgba(255,204,77,.12)'; c.fill();
    c.strokeStyle = 'rgba(255,204,77,.85)'; c.lineWidth = 2.5; c.stroke();
  }
  if (s.soinAnim > 0) {
    c.beginPath();
    c.arc(s.x, s.y, 75 * (1 - s.soinAnim / 0.5), 0, TAU);
    c.strokeStyle = rgba('#7bff9a', s.soinAnim);
    c.lineWidth = 2;
    c.stroke();
  }
  if (s.pv < s.max && fantome > 0.5) {
    const l = s.type === 'boss' ? r * 2.6 : r * 2, y = s.y - haut - r - (s.type === 'boss' ? 26 : 13);
    c.fillStyle = 'rgba(0,0,0,.65)';
    c.fillRect(s.x - l / 2 - 1, y - 1, l + 2, 6);
    c.fillStyle = s.pv / s.max > 0.4 ? '#8bd450' : '#e0523f';
    c.fillRect(s.x - l / 2, y, l * Math.max(0, s.pv / s.max), 4);
  }
  if (b && c === ctx && J && !J.demo) {
    c.font = '13px ' + POLICE_TITRE;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(0,0,0,.7)';
    c.fillText(b.court, s.x + 1, s.y - haut - r - 37);
    c.fillStyle = '#ffe9a8';
    c.fillText(b.court, s.x, s.y - haut - r - 38);
  }
}

// ==================== LA GROTTE ET LE CHÂTEAU ====================
function dessinerPortail(c, x, y, temps) {
  c.save();
  c.translate(x, y);
  ellipse(c, 2, 14, 24, 7, 'rgba(0,0,0,.3)');
  poly(c, [[-24, 14], [-22, -6], [-12, -20], [4, -24], [18, -16], [24, 0], [24, 14]], '#5d5a55');
  poly(c, [[-20, 12], [-18, -4], [-10, -16], [4, -20], [16, -13], [20, 0], [20, 12]], '#7a756b');
  poly(c, [[-12, -14], [-2, -19], [6, -17], [-4, -12]], '#9a958a');
  c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, 0); c.quadraticCurveTo(-12, -13, 0, -13); c.quadraticCurveTo(12, -13, 12, 0); c.lineTo(12, 14); c.closePath();
  c.fillStyle = '#0f0a12'; c.fill();
  // une lueur violette et des yeux qui clignent au fond de la grotte
  lueur(c, 0, 2, '#9b59d0', 20, 0.35 + 0.15 * Math.sin(temps * 3));
  const cligne = (Math.sin(temps * 1.7) + 1) % 2 > 0.15;
  if (cligne) { rond(c, -4, 0, 1.6, '#ff4040'); rond(c, 3, 0, 1.6, '#ff4040'); }
  if ((Math.sin(temps * 1.1 + 2) + 1) % 2 > 0.4) { rond(c, 5, 7, 1.3, '#ffcc33'); rond(c, 9, 7, 1.3, '#ffcc33'); }
  c.restore();
}

function dessinerCristal(c, x, y, sante, temps, eclat) {
  c.save();
  c.translate(x, y - 6);
  if (eclat > 0) lueur(c, 0, 0, '#ff5a4a', 46, eclat * 0.8);
  ellipse(c, 2, 20, 26, 7, 'rgba(0,0,0,.35)');
  const mur = (px, py, w, h, cl) => {
    rect(c, px, py, w, h, cl);
    for (let i = 0; i < Math.floor(w / 5); i++) rect(c, px + i * 5 + 0.5, py - 4, 3.2, 4, cl);
  };
  // les deux tours, puis le donjon au milieu
  mur(-22, -8, 11, 28, '#a8a293');
  mur(11, -8, 11, 28, '#a8a293');
  mur(-12, -2, 24, 22, '#bdb7a6');
  mur(-7, -20, 14, 18, '#c9c3b2');
  c.strokeStyle = 'rgba(70,60,50,.35)'; c.lineWidth = 1;
  c.beginPath();
  for (let j = 0; j < 5; j++) { c.moveTo(-22, -2 + j * 5); c.lineTo(22, -2 + j * 5); }
  c.stroke();
  poly(c, [[-24, -8], [-16.5, -22], [-9, -8]], '#3a5a9a');
  poly(c, [[9, -8], [16.5, -22], [24, -8]], '#3a5a9a');
  c.beginPath(); c.moveTo(-5, 20); c.lineTo(-5, 11); c.arc(0, 11, 5, Math.PI, TAU); c.lineTo(5, 20); c.closePath();
  c.fillStyle = '#4a2a18'; c.fill();
  rect(c, -2, -14, 4, 6, '#1e1410');
  rect(c, -19, 2, 3, 5, '#1e1410'); rect(c, 16, 2, 3, 5, '#1e1410');
  // le drapeau
  c.strokeStyle = '#4a2a18'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -40); c.stroke();
  c.beginPath(); c.moveTo(0, -40);
  for (let i = 0; i <= 5; i++) c.lineTo(i * 3, -40 + Math.sin(temps * 6 + i) * 1.4);
  for (let i = 5; i >= 0; i--) c.lineTo(i * 3, -32 + Math.sin(temps * 6 + i) * 1.4);
  c.closePath(); c.fillStyle = '#2f5fbf'; c.fill();
  rond(c, 7, -36 + Math.sin(temps * 6 + 2) * 1.4, 1.8, '#ffcc4d');
  // les dégâts : fissures, fumée puis flammes
  if (sante < 0.7) {
    c.strokeStyle = 'rgba(30,20,10,.75)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-8, -2); c.lineTo(-4, 6); c.lineTo(-7, 12);
    if (sante < 0.45) { c.moveTo(14, -6); c.lineTo(18, 4); c.lineTo(15, 10); }
    c.stroke();
  }
  if (sante < 0.45) {
    for (let i = 0; i < 3; i++) {
      const k = (temps * 0.5 + i / 3) % 1;
      c.fillStyle = 'rgba(60,55,55,' + (0.45 * (1 - k)).toFixed(3) + ')';
      c.beginPath(); c.arc(16 + Math.sin(k * 5) * 3, -12 - k * 30, 3 + k * 7, 0, TAU); c.fill();
    }
  }
  if (sante < 0.25) {
    lueur(c, -16, -10, '#ff7a1a', 16 + Math.sin(temps * 9) * 3, 0.9);
    poly(c, [[-20, -8], [-17, -18 - Math.sin(temps * 12) * 3], [-15, -8]], '#ffb347');
  }
  c.restore();
}

// Petites flèches qui avancent sur le chemin pour montrer le sens de marche
function dessinerFleches(c, t, temps) {
  c.save();
  c.strokeStyle = 'rgba(255,255,240,.22)';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const ecart = 44;
  for (const piste of t.pistes) {
    for (let d = (temps * 30) % ecart; d < piste.longueur - 20; d += ecart) {
      if (d < 44) continue;
      const p = positionSurChemin(piste, d);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(p.dy, p.dx));
      c.beginPath();
      c.moveTo(-4, -6); c.lineTo(3, 0); c.lineTo(-4, 6);
      c.stroke();
      c.restore();
    }
  }
  c.restore();
}

// ==================== LA PARTIE ====================
let J = null; // l'état de la partie en cours

function nouvellePartie(terrain, demo, diff) {
  preparerTerrain(terrain);
  const d = diff || DIFFICULTES[1];
  const vies = d.vies + (demo ? 0 : bonus('muraille') * 2);
  return {
    terrain, demo: !!demo, diff: d, viesMax: vies, vaguesMax: d.vagues,
    or: Math.round(terrain.or * d.or) + (demo ? 0 : bonus('tresor') * 25), vies, vague: 0, score: 0,
    slimes: [], tours: [], tirs: [], arcs: [], effets: [], textes: [], taches: [], pluie: [],
    file: [], tailleFile: 0, minuteur: 0, enCours: false, infini: false,
    restants: {}, compos: {}, compte: DELAI_AUTO, prochainePiste: 0,
    vitesse: 1, enPause: false, fini: false,
    choix: null, selection: null, survol: null,
    temps: 0, secousse: 0, flashCristal: 0, banniere: null,
    pouvoirs: { feu: 0, blizzard: 0, fleches: 0 }, visee: false, meteores: [], flashGel: 0, survolPx: null,
    vaguesTenues: 0, stats: { ennemis: 0, tours: 0, boss: 0, ameliorations: 0, pouvoirs: 0, or: 0 }
  };
}

// Plus la vague est avancée, plus les monstres ont de points de vie
function multiplicateur(n) {
  return (1 + 0.3 * (n - 1) + 0.026 * (n - 1) * (n - 1)) * J.terrain.pv * J.diff.pv;
}
const orGagne = (n) => Math.max(1, Math.round(n * J.diff.or));
const prixTour = (type) => Math.round(TOURS[type].cout * (1 - 0.05 * bonus('forge')));
const prixAmelioration = (t) => {
  const p = TOURS[t.type].ameliorations[t.niveau];
  return p === undefined ? undefined : Math.round(p * (1 - 0.05 * bonus('forge')));
};
const rechargePouvoir = (nom) => POUVOIRS[nom].recharge * (1 - 0.1 * bonus('grimoire'));
const pouvoirsDispo = () => Object.keys(POUVOIRS).filter((p) => p !== 'fleches' || bonus('fleches') > 0);

// Chaque vague a un « thème » tiré au hasard (mais toujours le même pour une carte donnée) :
// un type de monstre y est beaucoup plus fréquent, pour que les vagues ne se ressemblent pas.
const THEMES_VAGUE = {
  melange: { nom: '', favori: null },
  meute: { nom: 'La meute arrive !', favori: 'loup' },
  sauts: { nom: 'Ça saute !', favori: 'crapaud' },
  nuee: { nom: 'Nuée de chauves-souris', favori: 'chauve' },
  armure: { nom: 'Les chevaliers noirs', favori: 'chevalier' },
  brume: { nom: 'Brume de spectres', favori: 'spectre' },
  colere: { nom: 'Colère des orcs', favori: 'orc' },
  pierre: { nom: 'Les golems se réveillent', favori: 'golem' },
  morts: { nom: 'Les morts se relèvent', favori: 'squelette' }
};
// À partir de quelle vague chaque monstre peut apparaître
const APPARITION = { loup: 2, crapaud: 3, chauve: 4, chevalier: 5, spectre: 6, golem: 7, orc: 8, squelette: 9, chaman: 10 };

function themeVague(n) {
  if (n < 4 || n % 5 === 0) return 'melange';
  const rnd = hasard(J.terrain.graine * 7919 + n * 131 + 17);
  const favoris = J.terrain.monde.favoris;
  const choix = Object.keys(THEMES_VAGUE).filter((k) => {
    const f = THEMES_VAGUE[k].favori;
    return !f || n >= APPARITION[f] + 1;
  });
  // Les monstres préférés du monde reviennent plus souvent
  const prefs = choix.filter((k) => favoris.includes(THEMES_VAGUE[k].favori));
  const x = rnd();
  if (x < 0.25) return 'melange';
  if (prefs.length && x < 0.6) return prefs[Math.floor(rnd() * prefs.length)];
  return choix[Math.floor(rnd() * choix.length)];
}

// Liste des monstres d'une vague, dans l'ordre où ils sortent de la grotte (gardée en mémoire)
function compositionVague(n) {
  const cle = J.terrain.id + n;
  if (J.compos[cle]) return J.compos[cle];
  const rnd = hasard(J.terrain.graine * 104729 + n * 977 + 3);
  const theme = THEMES_VAGUE[themeVague(n)];
  const favoris = J.terrain.monde.favoris;
  const poids = [['gobelin', Math.max(1.2, 5 - n * 0.18)]];
  for (const type in APPARITION) {
    if (n < APPARITION[type]) continue;
    let w = type === 'loup' ? 1.5 : type === 'chevalier' ? 1 + n * 0.04 : type === 'chaman' ? 0.5 : 0.8;
    if (favoris.includes(type)) w += 0.8;
    if (theme.favori === type) w += ['chevalier', 'orc', 'golem'].includes(type) ? 2.5 : 5;
    poids.push([type, w]);
  }
  const somme = poids.reduce((a, [, w]) => a + w, 0);
  const liste = [], total = 9 + Math.round(n * 3) + (theme.favori === 'loup' || theme.favori === 'chauve' ? 6 : 0), rythme = Math.max(0.4, 0.85 - n * 0.022);
  for (let i = 0; i < total; i++) {
    let x = rnd() * somme, type = 'gobelin';
    for (const [t, w] of poids) { if ((x -= w) <= 0) { type = t; break; } }
    const ecart = type === 'loup' || type === 'chauve' ? 0.45 : type === 'chevalier' || type === 'orc' ? 1 : 0.75;
    liste.push({ type, ecart: ecart * rythme });
  }
  if (n % 5 === 0 || (!J.infini && n === J.vaguesMax)) {
    const boss = bossDeVague(n);
    liste.push({ type: 'boss', ecart: 1.6, geant: boss === 'dragon', boss });
  }
  liste.theme = theme.nom;
  return (J.compos[cle] = liste);
}

// vague = numéro de la vague du monstre (pour savoir quand elle est terminée), piste = par quelle grotte il arrive
function creerSlime(type, mult, d, geant, piste, vague, boss) {
  boss = type === 'boss' ? boss || 'troll' : null;
  const pv = Math.round(MONSTRES[type].pv * mult * (geant ? 2.2 : 1) * (boss ? BOSS[boss].pv : 1));
  const s = {
    type, pv, max: pv, mult, d, geant: !!geant, piste, vague, boss,
    armure: type === 'boss' ? (vague >= 10 ? 2 : 0) : MONSTRES[type].armure,
    x: 0, y: 0, dx: 1, dy: 0, face: 1, lent: 0, facteur: 1,
    anim: Math.random() * 6, flash: 0, soin: 1, soinAnim: 0,
    // minuteries des pouvoirs spéciaux (saut, invisibilité, appel, téléportation, bouclier)
    special: 1 + Math.random() * 2, saut: 0, cache: 0, bouclier: 0, paliers: 0, rage: false, tombe: 0, releve: false
  };
  placer(s);
  J.slimes.push(s);
  return s;
}
function placer(s) {
  const p = positionSurChemin(J.terrain.pistes[s.piste], s.d);
  s.x = p.x; s.y = p.y; s.dx = p.dx; s.dy = p.dy;
}

function peutConstruire(c, r) {
  return c >= 0 && r >= 0 && c < COLS && r < ROWS &&
    !J.terrain.cases.has(c + ',' + r) && !J.terrain.decor.has(c + ',' + r) &&
    !J.tours.some((t) => t.c === c && t.r === r);
}
function ajouterTour(type, c, r) {
  const tour = {
    type, c, r, x: c * T + T / 2, y: r * T + T / 2,
    niveau: 0, recharge: 0, angle: -0.6, depense: prixTour(type),
    cible: type === 'baliste' ? 'fort' : 'premier', recul: 0, eclat: 0, tues: 0,
    filon: type === 'mine' ? TOURS.mine.niveaux[0].filon : 0, extrait: 0
  };
  J.tours.push(tour);
  return tour;
}

// ==================== ACTIONS DU JOUEUR ====================
function nombreDe(type) {
  return J.tours.filter((t) => t.type === type).length;
}
function limiteAtteinte(type) {
  return TOURS[type].max !== undefined && nombreDe(type) >= TOURS[type].max;
}

function choisirTour(type) {
  if (!J || J.demo || J.fini) return;
  J.selection = null;
  J.visee = false;
  if (J.choix === type) { J.choix = null; return; }
  if (limiteAtteinte(type)) {
    Son.jouer('non');
    texte(TOURS[type].nom + ' : ' + TOURS[type].max + ' maximum, améliore-les !', W / 2, H / 2, '#ffcc4d', 20, 1.6);
    return;
  }
  if (J.or < prixTour(type)) { Son.jouer('non'); return; }
  J.choix = type;
  Son.jouer('clic');
}

function construire(c, r) {
  const prix = prixTour(J.choix);
  if (!peutConstruire(c, r) || J.or < prix || limiteAtteinte(J.choix)) { Son.jouer('non'); return; }
  J.or -= prix;
  const tour = ajouterTour(J.choix, c, r);
  J.stats.tours++;
  eclaboussure(tour.x, tour.y + 8, '#c8a467', 12);
  anneau(tour.x, tour.y, TOURS[J.choix].couleur, 30);
  Son.jouer('construire');
  if (J.or < prix || limiteAtteinte(J.choix)) J.choix = null;
}

function ameliorer() {
  const t = J && J.selection;
  if (!t || t.niveau >= TOURS[t.type].niveaux.length - 1) return;
  const prix = prixAmelioration(t);
  if (J.or < prix) { Son.jouer('non'); return; }
  J.or -= prix;
  t.depense += prix;
  t.niveau++;
  if (t.type === 'mine') {
    const ajout = TOURS.mine.niveaux[t.niveau].filon;
    t.filon += ajout;
    texte('Filon +' + ajout + ' or', t.x, t.y - 46, '#ffcc4d', 14, 1.4);
  }
  J.stats.ameliorations++;
  eclaboussure(t.x, t.y, '#ffcc4d', 16);
  anneau(t.x, t.y, '#ffcc4d', 40);
  texte('Niveau ' + (t.niveau + 1), t.x, t.y - 28, '#ffcc4d');
  Son.jouer('ameliorer');
}

// Une tour rend 50 % de son prix ; une Mine d'or aussi (25 % si son filon est vide)
function valeurVente(t) {
  return Math.floor(t.depense * (t.type === 'mine' && t.filon <= 0 ? 0.25 : 0.5));
}
function vendre() {
  const t = J && J.selection;
  if (!t) return;
  const rendu = valeurVente(t);
  J.or += rendu;
  J.tours = J.tours.filter((x) => x !== t);
  J.selection = null;
  eclaboussure(t.x, t.y, '#c8a467', 14);
  texte('+' + rendu, t.x, t.y - 20, '#ffcc4d');
  Son.jouer('vendre');
}

function changerCible() {
  const t = J && J.selection;
  if (!t || SOUTIEN.includes(t.type)) return;
  t.cible = CIBLES[(CIBLES.indexOf(t.cible) + 1) % CIBLES.length];
  Son.jouer('clic');
}

function annuler() {
  if (!J) return false;
  const avait = !!(J.choix || J.selection || J.visee);
  J.choix = null;
  J.selection = null;
  J.visee = false;
  return avait;
}

// ==================== LES VAGUES ====================
function vagueMax() {
  return !J.infini && J.vague >= J.vaguesMax;
}
function compteActif() {
  return sauvegarde.auto && !J.demo && !J.enCours && !J.fini && !vagueMax() ? J.compte : null;
}

function lancerVague(manuel) {
  if (!J || J.fini || J.enPause || J.enCours || vagueMax()) return;
  // Lancer la vague avant la fin du compte à rebours rapporte de l'or
  let extra = 0;
  if (manuel === true && !J.demo) {
    if (sauvegarde.auto) extra = Math.max(0, Math.round(J.compte * 0.5));
    else if (J.slimes.length) extra = 6 + J.vague;
  }
  J.vague++;
  if (!J.demo) {
    // Chaque Mine d'or rapporte de l'or au début de la vague, tant que son filon n'est pas vide
    for (const t of J.tours) {
      if (t.type !== 'mine') continue;
      const voulu = Math.round(TOURS.mine.niveaux[t.niveau].gain * (1 + 0.25 * bonus('prospecteurs')));
      const gain = Math.min(t.filon, voulu);
      if (gain <= 0) continue;
      t.filon -= gain;
      t.extrait += gain;
      t.eclat = 0.6;
      J.or += gain;
      J.stats.or += gain;
      texte('+' + gain, t.x, t.y - 24, '#ffcc4d', 16, 1.2);
      if (t.filon <= 0) texte('Filon épuisé !', t.x, t.y - 44, '#ff9a3c', 13, 2);
      eclaboussure(t.x, t.y - 10, '#ffcc4d', 6);
      Son.jouer('piece');
    }
  }
  J.file = compositionVague(J.vague).slice();
  J.file.theme = compositionVague(J.vague).theme;
  J.tailleFile = J.file.length;
  J.restants[J.vague] = J.file.length;
  J.minuteur = 0;
  J.enCours = true;
  J.compte = DELAI_AUTO;
  if (!J.demo) {
    if (extra) {
      J.or += extra;
      J.stats.or += extra;
      texte('Appel anticipé +' + extra + ' or', W / 2, H / 2 + 70, '#ffe9a8', 18, 1.6);
    }
    const boss = J.file.some((e) => e.boss);
    J.banniere = {
      titre: 'VAGUE ' + J.vague,
      sous: boss ? 'Boss : ' + BOSS[J.file.find((e) => e.boss).boss].nom + ' arrive !' : (J.file.theme ? J.file.theme + ' · ' : '') + resumeVague(J.vague),
      boss, vie: 2, max: 2
    };
    Son.jouer('vague');
  }
}

// Une vague est « tenue » quand tous ses monstres ont disparu (vaincus ou arrivés au Château)
function slimeRetire(s) {
  if (J.restants[s.vague] === undefined) return;
  if (--J.restants[s.vague] <= 0 && !(J.enCours && s.vague === J.vague)) {
    delete J.restants[s.vague];
    payerBonus(s.vague);
  }
}
function payerBonus(n) {
  const bonusOr = orGagne(8 + n * 1.5);
  J.or += bonusOr;
  J.stats.or += bonusOr;
  J.score += 100 * n;
  J.vaguesTenues++;
  if (!J.demo) texte('Vague ' + n + ' tenue ! +' + bonusOr + ' or', W / 2, H / 2 + 40, '#ffcc4d', 22, 1.6);
}

function apparitions(dt) {
  if (!J.enCours) {
    if (compteActif() === null) return;
    const avant = Math.ceil(J.compte);
    J.compte -= dt;
    if (J.compte <= 0) lancerVague(false);
    else if (Math.ceil(J.compte) !== avant && avant <= 3) Son.jouer('tic');
    return;
  }
  J.minuteur -= dt;
  while (J.minuteur <= 0 && J.file.length) {
    const e = J.file.shift();
    // Avec deux grottes, les monstres sortent une fois de chaque côté
    const piste = J.prochainePiste++ % J.terrain.pistes.length;
    creerSlime(e.type, multiplicateur(J.vague), 0, e.geant, piste, J.vague, e.boss);
    if (e.type === 'boss' && !J.demo) { secouer(6); Son.jouer('boss'); }
    J.minuteur += e.ecart;
  }
  if (!J.file.length) {
    J.enCours = false;
    J.compte = DELAI_AUTO;
    if (J.restants[J.vague] !== undefined && J.restants[J.vague] <= 0) {
      delete J.restants[J.vague];
      payerBonus(J.vague);
    }
  }
}

// Résumé court d'une vague : le boss d'abord, puis les 3 types de monstres les plus nombreux
function resumeVague(n) {
  const comptes = {};
  let boss = '';
  compositionVague(n).forEach((e) => { if (e.boss) boss = BOSS[e.boss].nom; else comptes[e.type] = (comptes[e.type] || 0) + 1; });
  const tri = Object.keys(comptes).sort((a, b) => comptes[b] - comptes[a]);
  const morceaux = tri.slice(0, 3).map((k) => comptes[k] + ' ' + (comptes[k] > 1 ? MONSTRES[k].pluriel : MONSTRES[k].nom.toLowerCase()));
  if (tri.length > 3) morceaux.push('…');
  return (boss ? boss + ' · ' : '') + morceaux.join(' · ');
}

// ==================== MISE À JOUR (60 fois par seconde) ====================
function miseAJour(dt) {
  J.temps += dt;
  J.secousse = Math.max(0, J.secousse - dt * 30);
  J.flashCristal = Math.max(0, J.flashCristal - dt * 2);
  if (J.banniere && (J.banniere.vie -= dt) <= 0) J.banniere = null;

  majPouvoirs(dt);
  apparitions(dt);
  deplacerSlimes(dt);
  tirsDesTours(dt);
  majProjectiles(dt);
  majEffets(dt);
  if (J.fini) return;

  if (vagueMax() && !J.enCours && !J.slimes.length && !Object.keys(J.restants).length) finPartie(true);
  if (J.demo && !J.enCours && !J.slimes.length) {
    if (J.vague >= 12) { J = partieDemo(); return; }
    lancerVague(false);
  }
}

function deplacerSlimes(dt) {
  for (const s of J.slimes) {
    const k = MONSTRES[s.type];
    s.anim += dt;
    s.flash = Math.max(0, s.flash - dt);
    s.soinAnim = Math.max(0, s.soinAnim - dt);
    if (s.lent > 0) s.lent -= dt;
    // Plus la partie avance, plus les monstres marchent vite (jusqu'à +25 %)
    let vitesse = k.vitesse * (s.lent > 0 ? s.facteur : 1) * (1 + Math.min(0.25, s.vague * 0.0125));
    if (s.type === 'orc' && s.rage) vitesse *= 2;
    if (s.saut > 0) { s.saut -= dt; vitesse *= 4.5; }
    if (s.bouclier > 0) { s.bouclier -= dt; vitesse = 0; }
    if (s.tombe > 0) { s.tombe -= dt; vitesse = 0; }
    s.d += vitesse * dt;
    placer(s);
    pouvoirSpecial(s, dt);
    if (s.type === 'chaman' && (s.soin -= dt) <= 0) { s.soin = 1; soigner(s); }
    if (s.pv > 0 && !s.arrive && s.d >= J.terrain.pistes[s.piste].longueur) atteindreCristal(s);
    if (J.fini) return;
  }
  J.slimes = J.slimes.filter((s) => s.pv > 0 && !s.arrive);
}

// Les talents des monstres spéciaux et des boss
function pouvoirSpecial(s, dt) {
  if (s.cache > 0) s.cache -= dt;
  if (s.x < 0 || s.pv <= 0) return;
  const t = s.type === 'boss' ? s.boss : s.type;
  if (!['crapaud', 'spectre', 'sorciere', 'liche'].includes(t)) return;
  if ((s.special -= dt) > 0) return;
  if (t === 'crapaud') {
    s.special = 2;
    s.saut = 0.35;
  } else if (t === 'spectre') {
    s.special = 3.5;
    s.cache = 1.3;
    anneau(s.x, s.y, '#e8f0ff', 22);
  } else if (t === 'sorciere') {
    s.special = 3;
    if (J.demo) return;
    for (const decalage of [-18, -32]) creerSlime('chauve', s.mult * 0.8, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
    anneau(s.x, s.y, '#9b59d0', 40);
  } else if (t === 'liche') {
    s.special = 4;
    const avant = { x: s.x, y: s.y };
    s.d = Math.min(J.terrain.pistes[s.piste].longueur - 60, s.d + 70);
    placer(s);
    J.arcs.push({ points: [avant, { x: s.x, y: s.y }], vie: 0.35, max: 0.35, couleur: '#7fd3c4' });
    eclaboussure(avant.x, avant.y, '#7fd3c4', 10);
    anneau(s.x, s.y, '#7fd3c4', 36);
    if (!J.demo) Son.jouer('teleport');
  }
}

function soigner(chaman) {
  let soigne = false;
  for (const s of J.slimes) {
    if (s === chaman || s.pv <= 0 || s.pv >= s.max) continue;
    if (Math.hypot(s.x - chaman.x, s.y - chaman.y) > 75) continue;
    s.pv = Math.min(s.max, s.pv + s.max * 0.08);
    soigne = true;
    J.effets.push({ x: s.x, y: s.y - rayonDe(s), vx: 0, vy: -30, vie: 0.5, max: 0.5, couleur: '#7bff9a', taille: 3 });
  }
  if (soigne) chaman.soinAnim = 0.5;
}

function atteindreCristal(s) {
  s.arrive = true;
  slimeRetire(s);
  if (J.demo) return;
  const degats = MONSTRES[s.type].degats;
  J.vies -= degats;
  J.flashCristal = 0.6;
  secouer(s.type === 'boss' ? 14 : 6);
  texte('-' + degats, J.terrain.cristal.x, J.terrain.cristal.y - 50, '#ff5a4a', 22);
  eclaboussure(J.terrain.cristal.x, J.terrain.cristal.y, '#9a958a', 14);
  Son.jouer('cristal');
  if (J.vies <= 0) { J.vies = 0; finPartie(false); }
}

// Choisit le monstre visé par une tour, selon son mode de visée
function choisirCible(tour, portee) {
  let meilleur = null, note = -Infinity;
  for (const s of J.slimes) {
    if (s.pv <= 0 || s.x < 0 || s.cache > 0 || s.tombe > 0) continue;
    if (tour.type === 'catapulte' && MONSTRES[s.type].volant) continue;
    const dist = Math.hypot(s.x - tour.x, s.y - tour.y);
    if (dist > portee) continue;
    let v;
    if (tour.cible === 'premier') v = s.d;
    else if (tour.cible === 'dernier') v = -s.d;
    else if (tour.cible === 'fort') v = s.pv + s.d / 1e5;
    else v = -dist;
    if (v > note) { note = v; meilleur = s; }
  }
  return meilleur;
}

// Bonus de dégâts : la meilleure Bannière à portée, et les Vétérans achetés dans la boutique
function bonusPhare(tour) {
  let b = 1;
  for (const p of J.tours) {
    if (p.type !== 'banniere') continue;
    const n = TOURS.banniere.niveaux[p.niveau];
    if (Math.hypot(p.x - tour.x, p.y - tour.y) <= n.portee) b = Math.max(b, 1 + n.bonus);
  }
  return b * (1 + (J.demo ? 0 : 0.1 * bonus('veterans')));
}

function tirsDesTours(dt) {
  for (const tour of J.tours) {
    const niv = TOURS[tour.type].niveaux[tour.niveau];
    tour.recharge -= dt;
    tour.recul = Math.max(0, tour.recul - dt * 3);
    tour.eclat = Math.max(0, tour.eclat - dt);
    if (SOUTIEN.includes(tour.type)) continue;
    const cible = choisirCible(tour, niv.portee);
    if (!cible) continue;
    tour.angle = Math.atan2(cible.y - tour.y, cible.x - tour.x);
    if (tour.recharge > 0) continue;
    tour.recharge = niv.cadence;
    if (tour.type === 'baliste') { tirBaliste(tour, cible, niv); continue; }
    const hy = tour.type === 'archer' ? -23 : tour.type === 'glace' ? -40 : 0;
    const x0 = tour.x + Math.cos(tour.angle) * 14, y0 = tour.y + hy + Math.sin(tour.angle) * 14;
    J.tirs.push({
      type: tour.type, tour, niv, cible, degats: niv.degats * bonusPhare(tour),
      x: x0, y: y0, x0, y0, cx: cible.x, cy: cible.y, vx: 0, vy: 0, angle: 0,
      vitesse: tour.type === 'archer' ? 640 : tour.type === 'catapulte' ? 300 : 440
    });
    tour.recul = 1;
    tour.eclat = 0.12;
    Son.jouer(tour.type);
  }
}

// La Baliste touche instantanément sa cible avec un énorme carreau qui perce l'armure
function tirBaliste(tour, cible, niv) {
  const depart = { x: tour.x + Math.cos(tour.angle) * 24, y: tour.y + Math.sin(tour.angle) * 24 };
  J.arcs.push({ points: [depart, { x: cible.x, y: cible.y }], vie: 0.25, max: 0.25, couleur: '#e9dcc0', carreau: true });
  eclaboussure(cible.x, cible.y, '#c8a467', 8);
  tour.recul = 1;
  tour.eclat = 0.15;
  toucher(cible, niv.degats * bonusPhare(tour), true, tour);
  Son.jouer('baliste');
}

function majProjectiles(dt) {
  for (const p of J.tirs) {
    if (p.cible.pv > 0 && !p.cible.arrive) { p.cx = p.cible.x; p.cy = p.cible.y; }
    const dx = p.cx - p.x, dy = p.cy - p.y, dist = Math.hypot(dx, dy), pas = p.vitesse * dt;
    if (dist <= pas + 4) { p.fini = true; impact(p); continue; }
    p.vx = dx / dist;
    p.vy = dy / dist;
    p.x += p.vx * pas;
    p.y += p.vy * pas;
    p.angle += dt * 12;
    if (p.type === 'glace' && Math.random() < 0.5) {
      J.effets.push({ x: p.x, y: p.y, vx: 0, vy: 0, vie: 0.25, max: 0.25, couleur: '#bfefff', taille: 2 });
    }
  }
  J.tirs = J.tirs.filter((p) => !p.fini);
}

function impact(p) {
  const niv = p.niv;
  if (p.type === 'catapulte') {
    for (const s of J.slimes) {
      if (MONSTRES[s.type].volant) continue;
      if (Math.hypot(s.x - p.cx, s.y - p.cy) <= niv.zone + rayonDe(s) * 0.5) toucher(s, p.degats, false, p.tour);
    }
    anneau(p.cx, p.cy, '#c8a467', niv.zone);
    eclaboussure(p.cx, p.cy, '#9a958a', 12);
    eclaboussure(p.cx, p.cy, '#c8a467', 6);
    J.taches.push({ x: p.cx, y: p.cy, r: niv.zone * 0.35, couleur: '#3a2a1a', vie: 3, max: 3, rot: Math.random() * TAU });
    secouer(1.5);
    Son.jouer('boum');
  } else if (p.type === 'glace') {
    const cibles = niv.zone
      ? J.slimes.filter((s) => Math.hypot(s.x - p.cx, s.y - p.cy) <= niv.zone)
      : (p.cible.pv > 0 ? [p.cible] : []);
    cibles.forEach((s) => {
      s.facteur = s.lent > 0 ? Math.min(s.facteur, niv.ralenti) : niv.ralenti;
      s.lent = Math.max(s.lent, niv.duree);
      toucher(s, p.degats, false, p.tour);
    });
    if (niv.zone) anneau(p.cx, p.cy, '#8fd8ff', niv.zone);
    eclaboussure(p.cx, p.cy, '#e9fbff', 5);
  } else if (p.cible.pv > 0) {
    toucher(p.cible, p.degats, false, p.tour);
    eclaboussure(p.cx, p.cy, '#d6c29a', 3);
  }
}

// Inflige des dégâts à un monstre (l'armure les réduit, sauf pour la Baliste et les pouvoirs)
function toucher(s, degats, percant, tour) {
  if (s.pv <= 0 || s.tombe > 0) return;
  if (s.bouclier > 0) { s.flash = 0.04; return; }
  const reel = percant ? degats : Math.max(1, degats - s.armure);
  s.pv -= reel;
  s.flash = 0.08;
  s.ecrase = 1;
  if (s.pv <= 0) {
    // Le squelette se relève une fois
    if (s.type === 'squelette' && !s.releve) {
      s.releve = true;
      s.pv = Math.round(s.max * 0.4);
      s.tombe = 1;
      eclaboussure(s.x, s.y, '#efe8d4', 8);
      if (!J.demo) texte('Il se relève !', s.x, s.y - 24, '#bfefff', 13, 1);
      return;
    }
    mortSlime(s, tour);
    return;
  }
  if (s.type === 'orc' && !s.rage && s.pv < s.max / 2) {
    s.rage = true;
    texte('GRAAH !', s.x, s.y - 22, '#ff6a3c', 14, 0.8);
  }
  // Le Dragon : à 2/3 et à 1/3 de sa vie, il se cache sous ses ailes et appelle des chevaliers
  if (s.boss === 'dragon' && s.paliers < 2 && s.pv < s.max * (2 - s.paliers) / 3) {
    s.paliers++;
    s.bouclier = 1.5;
    anneau(s.x, s.y, '#ffcc4d', 60);
    secouer(5);
    if (!J.demo) {
      texte('AUX ARMES !', s.x, s.y - 50, '#ffcc4d', 18, 1.2);
      for (const decalage of [-30, -55]) creerSlime('chevalier', s.mult * 0.6, Math.max(0, s.d + decalage), false, s.piste, s.vague);
      if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
      Son.jouer('boss');
    }
  }
}

// Prime des Mines d'or : un monstre qui meurt près d'une mine rapporte de l'or en plus (la meilleure mine compte)
function primeMine(s) {
  if (J.demo) return 0;
  let prime = 0;
  for (const t of J.tours) {
    if (t.type !== 'mine' || t.filon <= 0) continue;
    const n = TOURS.mine.niveaux[t.niveau];
    if (Math.hypot(t.x - s.x, t.y - s.y) <= n.portee) prime = Math.max(prime, n.prime);
  }
  return prime;
}

function mortSlime(s, tour) {
  const k = MONSTRES[s.type];
  const gain = orGagne((s.geant ? k.or * 2 : k.or) * 0.65) + primeMine(s);
  J.or += gain;
  J.score += gain * 10;
  J.stats.ennemis++;
  J.stats.or += gain;
  if (s.type === 'boss') J.stats.boss++;
  if (tour) tour.tues++;
  const coulMort = s.boss ? BOSS[s.boss].couleur : k.couleur;
  eclaboussure(s.x, s.y, coulMort, s.type === 'boss' ? 40 : 14);
  J.taches.push({ x: s.x, y: s.y, r: rayonDe(s) * (0.8 + Math.random() * 0.4), couleur: k.volant ? '#3a2a40' : '#5a2a1a', vie: 5, max: 5, rot: Math.random() * TAU });
  if (J.taches.length > 60) J.taches.shift();
  anneau(s.x, s.y, coulMort, rayonDe(s) * 1.6);
  if (!J.demo) texte('+' + gain, s.x, s.y - rayonDe(s), '#ffcc4d');
  if (s.type === 'golem') {
    for (const decalage of [-10, 10]) creerSlime('caillou', s.mult, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
  }
  if (s.boss === 'troll') {
    for (const decalage of [-24, -8, 8, 24]) creerSlime('gobelin', s.mult, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 4;
  }
  slimeRetire(s);
  if (s.type === 'boss') {
    anneau(s.x, s.y, coulMort, 90);
    secouer(12);
    Son.jouer('bossVaincu');
  } else {
    Son.jouer('pop');
  }
}

// ==================== LES POUVOIRS ====================
function activerPouvoir(nom) {
  if (!J || J.demo || J.fini || J.enPause) return;
  if (!pouvoirsDispo().includes(nom)) return;
  if (J.pouvoirs[nom] > 0) { Son.jouer('non'); return; }
  if (nom === 'feu') {
    // La boule de feu se vise : le prochain clic sur le plateau la fait tomber
    J.visee = !J.visee;
    J.choix = null;
    J.selection = null;
    Son.jouer('clic');
    return;
  }
  J.pouvoirs[nom] = rechargePouvoir(nom);
  J.stats.pouvoirs++;
  if (nom === 'blizzard') {
    for (const s of J.slimes) {
      s.lent = Math.max(s.lent, POUVOIRS.blizzard.duree);
      s.facteur = s.type === 'boss' ? 0.4 : 0.05;
    }
    J.flashGel = 0.7;
    texte('BLIZZARD !', W / 2, H / 2, '#bfefff', 36, 1.2);
    Son.jouer('gel');
  } else {
    // Volée de flèches : chaque monstre visible reçoit sa pluie de flèches
    const degats = 50 + 14 * J.vague;
    for (const s of J.slimes) {
      if (s.x < 0) continue;
      for (let i = 0; i < 5; i++) J.pluie.push({ x: s.x + (Math.random() - 0.5) * 30, y: s.y + (Math.random() - 0.5) * 20, t: 0.35 + Math.random() * 0.25 });
      toucher(s, degats, false, null);
    }
    for (let i = 0; i < 40; i++) J.pluie.push({ x: Math.random() * W, y: Math.random() * H, t: 0.3 + Math.random() * 0.4 });
    texte('VOLÉE DE FLÈCHES !', W / 2, H / 2, '#ffe9a8', 32, 1.2);
    Son.jouer('fleches');
  }
}

function lancerMeteore(x, y) {
  J.visee = false;
  J.pouvoirs.feu = rechargePouvoir('feu');
  J.stats.pouvoirs++;
  J.meteores.push({ x, y, t: 0.55, max: 0.55 });
  Son.jouer('sifflement');
}

function majPouvoirs(dt) {
  for (const k in J.pouvoirs) J.pouvoirs[k] = Math.max(0, J.pouvoirs[k] - dt);
  J.flashGel = Math.max(0, J.flashGel - dt);
  for (const p of J.pluie) p.t -= dt;
  J.pluie = J.pluie.filter((p) => p.t > -0.3);
  for (const m of J.meteores) {
    m.t -= dt;
    if (m.t > 0) continue;
    const degats = 100 + 24 * J.vague, R = POUVOIRS.feu.rayon;
    for (const s of J.slimes) if (Math.hypot(s.x - m.x, s.y - m.y) <= R + rayonDe(s) * 0.5) toucher(s, degats, true, null);
    anneau(m.x, m.y, '#ff9a3c', R);
    anneau(m.x, m.y, '#ffe08a', R * 0.6);
    eclaboussure(m.x, m.y, '#ff9a3c', 30);
    eclaboussure(m.x, m.y, '#ffe08a', 16);
    J.taches.push({ x: m.x, y: m.y, r: R * 0.55, couleur: '#1e0e08', vie: 6, max: 6, rot: Math.random() * TAU });
    secouer(12);
    Son.jouer('meteore');
  }
  J.meteores = J.meteores.filter((m) => m.t > 0);
}

// ==================== EFFETS VISUELS ====================
function eclaboussure(x, y, couleur, n) {
  if (mouvementReduit) n = Math.ceil(n / 2);
  for (let i = 0; i < n && J.effets.length < 500; i++) {
    const a = Math.random() * TAU, v = 40 + Math.random() * 110;
    J.effets.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.55, max: 0.55, couleur, taille: 2 + Math.random() * 2.5 });
  }
}
function anneau(x, y, couleur, rayon) {
  J.effets.push({ x, y, vx: 0, vy: 0, vie: 0.35, max: 0.35, couleur, anneau: rayon });
}
function texte(txt, x, y, couleur, taille, duree) {
  J.textes.push({ txt, x, y, couleur, taille: taille || 18, vie: duree || 0.9, max: duree || 0.9 });
}
function secouer(force) {
  if (!mouvementReduit) J.secousse = Math.max(J.secousse, force);
}
function majEffets(dt) {
  for (const f of J.effets) {
    f.vie -= dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 1 - 3 * dt;
    f.vy *= 1 - 3 * dt;
  }
  J.effets = J.effets.filter((f) => f.vie > 0);
  for (const t of J.textes) { t.vie -= dt; t.y -= 32 * dt; }
  J.textes = J.textes.filter((t) => t.vie > 0);
  for (const a of J.arcs) a.vie -= dt;
  J.arcs = J.arcs.filter((a) => a.vie > 0);
  for (const t of J.taches) t.vie -= dt;
  J.taches = J.taches.filter((t) => t.vie > 0);
}

function dessinerPouvoirs(c) {
  if (J.visee && J.survolPx) {
    const p = J.survolPx, R = POUVOIRS.feu.rayon;
    c.beginPath(); c.arc(p.x, p.y, R, 0, TAU);
    c.fillStyle = 'rgba(255,120,40,.14)'; c.fill();
    c.strokeStyle = '#ff9a3c'; c.lineWidth = 2;
    c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(p.x - 8, p.y); c.lineTo(p.x + 8, p.y); c.moveTo(p.x, p.y - 8); c.lineTo(p.x, p.y + 8); c.stroke();
  }
  for (const m of J.meteores) {
    const k = 1 - m.t / m.max, x = m.x + 170 * (1 - k), y = m.y - 280 * (1 - k);
    c.beginPath(); c.arc(m.x, m.y, POUVOIRS.feu.rayon * (0.4 + k * 0.6), 0, TAU);
    c.strokeStyle = rgba('#ff5a3c', 0.6); c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,170,80,.55)'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 50, y - 80); c.lineTo(x, y); c.stroke();
    lueur(c, x, y, '#ff9a3c', 36, 0.95);
    rond(c, x, y, 10, '#ffb347');
    rond(c, x - 2, y - 2, 5, '#fff2c0');
  }
  // La volée de flèches : chaque flèche tombe en biais puis se plante dans le sol
  for (const p of J.pluie) {
    const k = Math.max(0, p.t), x = p.x - k * 120, y = p.y - k * 300;
    c.strokeStyle = '#4a2a18'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y - 13); c.stroke();
    poly(c, [[x, y], [x - 3, y - 3], [x + 1.5, y - 3.5]], '#c8c8c8');
    if (p.t <= 0) { c.strokeStyle = 'rgba(255,255,255,' + (1 + p.t * 3).toFixed(2) + ')'; c.beginPath(); c.moveTo(x - 6, y + 1); c.lineTo(x + 6, y + 1); c.stroke(); }
  }
  if (J.flashGel > 0) {
    c.fillStyle = rgba('#d9f4ff', 0.35 * J.flashGel);
    c.fillRect(0, 0, W, H);
  }
}

// Ombres de nuages qui glissent lentement sur le terrain
const nuages = [];
let imageNuage = null;
function dessinerNuages(c, temps) {
  if (!nuages.length) for (let i = 0; i < 4; i++) nuages.push({ x: i * W / 4 + 60, y: 90 + ((i * 197) % (H - 180)), r: 120 + (i % 2) * 60, v: 7 + i * 2 });
  if (!imageNuage) {
    imageNuage = document.createElement('canvas');
    imageNuage.width = imageNuage.height = 200;
    const g = imageNuage.getContext('2d'), d = g.createRadialGradient(100, 100, 0, 100, 100, 100);
    d.addColorStop(0, 'rgba(10,20,10,.2)');
    d.addColorStop(1, 'rgba(10,20,10,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, 200, 200);
  }
  for (const n of nuages) {
    const x = ((n.x + temps * n.v) % (W + 2 * n.r)) - n.r;
    c.drawImage(imageNuage, x - n.r, n.y - n.r * 0.6, n.r * 2, n.r * 1.2);
  }
}

// Traces laissées au sol (sang de monstre, cratères de rochers et de boules de feu) qui s'effacent doucement
function dessinerTaches(c) {
  for (const t of J.taches) {
    const al = Math.min(1, t.vie / 2) * 0.35;
    c.save();
    c.translate(t.x, t.y + 4);
    c.rotate(t.rot);
    c.globalAlpha = al;
    c.fillStyle = t.couleur;
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, rr = t.r * (0.7 + 0.3 * Math.sin(i * 2.7 + t.rot * 3));
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.55);
    }
    c.closePath();
    c.fill();
    c.restore();
  }
}

// Jauge du filon sous chaque Mine d'or : quand elle est vide, la mine ne rapporte plus rien
function dessinerFilons(c) {
  if (J.demo) return;
  for (const t of J.tours) {
    if (t.type !== 'mine') continue;
    const total = t.filon + t.extrait, k = total ? t.filon / total : 0;
    const x = t.x - 15, y = t.y + 24;
    c.fillStyle = 'rgba(0,0,0,.7)';
    c.fillRect(x - 1, y - 1, 32, 5);
    c.fillStyle = k > 0.3 ? '#ffcc4d' : k > 0 ? '#ff9a3c' : '#6e6a62';
    c.fillRect(x, y, 30 * k, 3);
    if (t.filon <= 0) {
      c.font = 'bold 11px ' + POLICE_TEXTE;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = 'rgba(0,0,0,.7)';
      c.fillText('VIDE', t.x + 1, t.y - 25);
      c.fillStyle = '#ff9a3c';
      c.fillText('VIDE', t.x, t.y - 26);
    }
  }
}

// Bords rouges qui pulsent quand le Château est touché ou presque détruit
function dessinerAlerte(c) {
  if (J.demo || J.fini) return;
  const pulse = J.vies <= Math.ceil(J.viesMax / 3) ? 0.22 + 0.14 * Math.sin(J.temps * 5) : 0;
  const al = Math.max(pulse, J.flashCristal * 0.55);
  if (al <= 0.01) return;
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(200,30,20,0)');
  v.addColorStop(1, 'rgba(200,30,20,' + al.toFixed(3) + ')');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

// ==================== DESSIN DE L'IMAGE ====================
function dessiner() {
  const c = ctx;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!J) return;
  const t = J.terrain;
  c.save();
  if (J.secousse > 0) c.translate((Math.random() - 0.5) * J.secousse, (Math.random() - 0.5) * J.secousse);
  c.drawImage(t.fond, 0, 0, W, H);
  dessinerTaches(c);
  dessinerFleches(c, t, J.temps);
  dessinerAides(c);

  // Tours, monstres, grottes et château sont triés de haut en bas pour bien se chevaucher
  const objets = [];
  J.tours.forEach((tr) => objets.push({ y: tr.y, f: () => dessinerTour(c, tr.type, tr.x, tr.y, tr.angle, tr.niveau, J.temps, tr.recul, tr.eclat) }));
  J.slimes.forEach((s) => objets.push({ y: s.y, f: () => dessinerMonstre(c, s) }));
  t.pistes.forEach((p) => objets.push({ y: p.portail.y - 10, f: () => dessinerPortail(c, p.portail.x, p.portail.y, J.temps) }));
  objets.push({ y: t.cristal.y, f: () => dessinerCristal(c, t.cristal.x, t.cristal.y, J.vies / J.viesMax, J.temps, J.flashCristal) });
  objets.sort((a, b) => a.y - b.y).forEach((o) => o.f());
  dessinerFilons(c);
  dessinerFlechesAmelioration(c);

  for (const p of J.tirs) {
    if (p.type === 'archer') {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(p.vy, p.vx));
      c.strokeStyle = '#6b4423'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(-12, 0); c.lineTo(2, 0); c.stroke();
      poly(c, [[5, 0], [0, -2.5], [0, 2.5]], '#d8d8d8');
      poly(c, [[-12, 0], [-15, -3], [-10, 0], [-15, 3]], '#f2f2f2');
      c.restore();
    } else if (p.type === 'catapulte') {
      // le rocher suit une courbe : il monte puis retombe sur sa cible
      const total = Math.hypot(p.cx - p.x0, p.cy - p.y0) + Math.hypot(p.x - p.x0, p.y - p.y0) || 1;
      const k = Math.hypot(p.x - p.x0, p.y - p.y0) / total, h = Math.sin(k * Math.PI) * 36;
      ellipse(c, p.x, p.y + 4, 5, 2, 'rgba(0,0,0,.3)');
      c.save(); c.translate(p.x, p.y - h); c.rotate(p.angle);
      poly(c, [[-6, -2], [-3, -6], [3, -6], [6, -1], [4, 5], [-3, 6], [-6, 3]], '#8a857a', '#4a4640', 1.2);
      rond(c, -1.5, -2.5, 1.6, '#b5b0a5');
      c.restore();
    } else {
      lueur(c, p.x, p.y, '#8fd8ff', 11, 0.8);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      poly(c, [[0, -6], [3, 0], [0, 6], [-3, 0]], '#e9fbff', '#8fd8ff', 1);
      c.restore();
    }
  }

  c.save();
  c.lineJoin = 'round';
  for (const a of J.arcs) {
    const al = a.vie / a.max;
    if (a.carreau) {
      // le carreau de baliste : une longue traînée et sa pointe
      const [p1, p2] = a.points;
      c.strokeStyle = rgba('#fff2c0', 0.5 * al); c.lineWidth = 5;
      c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke();
      c.strokeStyle = rgba('#4a2a18', al); c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(p1.x + (p2.x - p1.x) * 0.6, p1.y + (p2.y - p1.y) * 0.6); c.lineTo(p2.x, p2.y); c.stroke();
      continue;
    }
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    a.points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.strokeStyle = rgba(a.couleur, 0.45 * al); c.lineWidth = 7; c.stroke();
    c.strokeStyle = rgba('#ffffff', al); c.lineWidth = 2; c.stroke();
    c.globalCompositeOperation = 'source-over';
  }
  for (const f of J.effets) {
    const al = Math.max(0, f.vie / f.max);
    if (f.anneau) {
      c.beginPath();
      c.arc(f.x, f.y, f.anneau * (1 - al) + 6, 0, TAU);
      c.strokeStyle = rgba(f.couleur, al);
      c.lineWidth = 3;
      c.stroke();
    } else {
      c.fillStyle = rgba(f.couleur, al);
      c.beginPath(); c.arc(f.x, f.y, f.taille * (0.4 + al * 0.6), 0, TAU); c.fill();
    }
  }
  c.restore();

  dessinerAmbiance(c, t, J.temps);
  dessinerNuages(c, J.temps);

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const tx of J.textes) {
    c.globalAlpha = Math.min(1, tx.vie / (tx.max * 0.4));
    c.font = tx.taille + 'px ' + POLICE_TITRE;
    c.fillStyle = 'rgba(30,15,5,.8)';
    c.fillText(tx.txt, tx.x + 1.5, tx.y + 2);
    c.fillStyle = tx.couleur;
    c.fillText(tx.txt, tx.x, tx.y);
  }
  c.globalAlpha = 1;
  dessinerPouvoirs(c);
  c.restore();
  dessinerAlerte(c);
  dessinerBanniere(c);
}

// Petite flèche dorée au-dessus des tours qu'on peut améliorer avec l'or qu'on a
function dessinerFlechesAmelioration(c) {
  if (J.demo || J.fini) return;
  for (const t of J.tours) {
    const prix = prixAmelioration(t);
    if (prix === undefined || J.or < prix) continue;
    const x = t.x + 15, y = t.y - 26 - Math.abs(Math.sin(J.temps * 4 + t.x)) * 3;
    lueur(c, x, y, '#ffcc4d', 10, 0.6);
    poly(c, [[x, y - 5], [x + 5, y + 1], [x + 2, y + 1], [x + 2, y + 5], [x - 2, y + 5], [x - 2, y + 1], [x - 5, y + 1]], '#ffcc4d', '#6b420c', 1);
  }
}

// Cases constructibles, cercle de portée et case visée pendant qu'on pose une tour, ou autour de la tour choisie
function dessinerAides(c) {
  const h = J.survol;
  if (J.choix) {
    c.fillStyle = 'rgba(255,240,180,' + (0.12 + 0.05 * Math.sin(J.temps * 4)).toFixed(3) + ')';
    for (let cc = 0; cc < COLS; cc++) {
      for (let rr = 0; rr < ROWS; rr++) if (peutConstruire(cc, rr)) c.fillRect(cc * T + 3, rr * T + 3, T - 6, T - 6);
    }
  }
  if (J.choix && h) {
    const ok = peutConstruire(h.c, h.r) && J.or >= prixTour(J.choix);
    const x = h.c * T + T / 2, y = h.r * T + T / 2, portee = TOURS[J.choix].niveaux[0].portee;
    const coul = ok ? '#fff2c0' : '#ff5a4a';
    if (portee) {
      c.beginPath(); c.arc(x, y, portee, 0, TAU);
      c.fillStyle = rgba(coul, 0.1); c.fill();
      c.strokeStyle = rgba(coul, 0.8); c.lineWidth = 1.5;
      c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
    }
    c.fillStyle = rgba(coul, 0.25);
    c.fillRect(h.c * T + 1, h.r * T + 1, T - 2, T - 2);
    if (ok) {
      c.globalAlpha = 0.6;
      dessinerTour(c, J.choix, x, y, -0.6, 0, J.temps, 0, 0);
      c.globalAlpha = 1;
    }
  }
  if (J.selection) {
    const t = J.selection, portee = TOURS[t.type].niveaux[t.niveau].portee;
    if (portee) {
      c.beginPath(); c.arc(t.x, t.y, portee, 0, TAU);
      c.fillStyle = 'rgba(255,204,77,.1)'; c.fill();
      c.strokeStyle = 'rgba(255,204,77,.85)'; c.lineWidth = 1.5;
      c.setLineDash([10, 6]); c.lineDashOffset = -J.temps * 20; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    }
    c.beginPath(); c.ellipse(t.x, t.y + 4, 21, 12, 0, 0, TAU);
    c.strokeStyle = '#ffcc4d'; c.lineWidth = 2; c.stroke();
  }
}

function dessinerBanniere(c) {
  const b = J.banniere;
  if (!b) return;
  const entree = Math.min(1, (b.max - b.vie) / 0.25), sortie = Math.min(1, b.vie / 0.4);
  const al = Math.min(entree, sortie);
  c.save();
  c.globalAlpha = al;
  // un parchemin déroulé au milieu de l'écran
  const l = Math.min(W - 80, 620) * (0.6 + 0.4 * entree), y0 = H / 2 - 58;
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(W / 2 - l / 2 + 4, y0 + 6, l, 104);
  const d = c.createLinearGradient(0, y0, 0, y0 + 104);
  d.addColorStop(0, '#f3e2b8'); d.addColorStop(1, '#d9bf86');
  c.fillStyle = d;
  c.fillRect(W / 2 - l / 2, y0, l, 104);
  rect(c, W / 2 - l / 2 - 8, y0 - 4, 16, 112, '#b08a4f');
  rect(c, W / 2 + l / 2 - 8, y0 - 4, 16, 112, '#b08a4f');
  c.strokeStyle = b.boss ? '#a8281a' : '#8a6438'; c.lineWidth = 2;
  c.strokeRect(W / 2 - l / 2 + 10, y0 + 8, l - 20, 88);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '42px ' + POLICE_TITRE;
  c.fillStyle = b.boss ? '#a8281a' : '#4a2a18';
  c.fillText(b.titre, W / 2 + (1 - entree) * -60, y0 + 38);
  c.font = '600 20px ' + POLICE_TEXTE;
  c.fillStyle = '#4a2a18';
  c.fillText(b.sous, W / 2, y0 + 76, l - 40);
  c.restore();
}

// ==================== LE SON (créé par le code) ====================
const Son = {
  ctx: null, maitre: null, tampon: null, derniers: {},
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.maitre = this.ctx.createGain();
      this.maitre.gain.value = 0.4;
      this.maitre.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  note(freq, duree, type, volume, freqFin, decalage) {
    const a = this.ctx, t0 = a.currentTime + (decalage || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (freqFin) o.frequency.exponentialRampToValueAtTime(freqFin, t0 + duree);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    o.connect(g);
    g.connect(this.maitre);
    o.start(t0);
    o.stop(t0 + duree + 0.02);
  },
  bruit(duree, volume, frequence, decalage) {
    const a = this.ctx, t0 = a.currentTime + (decalage || 0);
    if (!this.tampon) {
      this.tampon = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const d = this.tampon.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = this.tampon;
    f.type = 'lowpass';
    f.frequency.value = frequence;
    g.gain.setValueAtTime(volume, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    src.connect(f); f.connect(g); g.connect(this.maitre);
    src.start(t0);
    src.stop(t0 + duree);
  },
  jouer(nom) {
    if (!sauvegarde.son || !this.ctx || (J && J.demo)) return;
    const maintenant = performance.now();
    if (maintenant - (this.derniers[nom] || 0) < 55) return;
    this.derniers[nom] = maintenant;
    const n = (f, d, t, v, ff, dec) => this.note(f, d, t, v, ff, dec);
    switch (nom) {
      case 'archer': this.bruit(0.06, 0.06, 3000); n(520, 0.05, 'triangle', 0.03, 300); break;
      case 'catapulte': n(120, 0.15, 'triangle', 0.12, 60); this.bruit(0.1, 0.06, 800); break;
      case 'boum': this.bruit(0.3, 0.22, 500); n(80, 0.25, 'sine', 0.2, 40); break;
      case 'glace': n(1500, 0.09, 'triangle', 0.05, 2200); break;
      case 'baliste': this.bruit(0.12, 0.1, 2000); n(180, 0.2, 'sawtooth', 0.05, 90); break;
      case 'teleport': n(300, 0.2, 'sine', 0.07, 1400); break;
      case 'tic': n(1200, 0.04, 'triangle', 0.04); break;
      case 'piece': n(988, 0.06, 'square', 0.035); n(1319, 0.12, 'square', 0.035, 0, 0.06); break;
      case 'gel': this.bruit(0.6, 0.14, 5000); n(2200, 0.5, 'triangle', 0.07, 500); break;
      case 'fleches': for (let i = 0; i < 6; i++) this.bruit(0.08, 0.06, 3000, i * 0.05); break;
      case 'sifflement': n(1600, 0.5, 'sine', 0.06, 250); break;
      case 'meteore': this.bruit(0.9, 0.3, 400); n(60, 0.8, 'sine', 0.25, 30); break;
      case 'pop': n(320, 0.08, 'triangle', 0.07, 600); break;
      case 'cristal': this.bruit(0.25, 0.15, 600); n(200, 0.3, 'sawtooth', 0.08, 90); break;
      case 'construire': [0, 0.09, 0.18].forEach((d) => { this.bruit(0.05, 0.12, 1200, d); n(200, 0.05, 'square', 0.03, 0, d); }); break;
      case 'ameliorer': [523, 659, 784, 1046].forEach((f, i) => n(f, 0.1, 'triangle', 0.06, 0, i * 0.06)); break;
      case 'vendre': n(784, 0.08, 'triangle', 0.07); n(523, 0.12, 'triangle', 0.07, 0, 0.08); break;
      case 'clic': n(700, 0.03, 'triangle', 0.04); break;
      case 'non': n(150, 0.14, 'square', 0.05); break;
      case 'vague': [392, 392, 523, 659].forEach((f, i) => n(f, i === 3 ? 0.3 : 0.1, 'sawtooth', 0.04, 0, i * 0.12)); break;
      case 'boss': n(70, 0.9, 'sawtooth', 0.12, 45); this.bruit(0.8, 0.1, 300); break;
      case 'bossVaincu': this.bruit(0.6, 0.25, 900); [523, 659, 784, 1046, 1318].forEach((f, i) => n(f, 0.14, 'triangle', 0.08, 0, 0.1 + i * 0.07)); break;
      case 'victoire': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => n(f, 0.18, 'triangle', 0.09, 0, i * 0.13)); break;
      case 'defaite': [392, 330, 262, 196].forEach((f, i) => n(f, 0.3, 'sawtooth', 0.07, 0, i * 0.22)); break;
    }
  }
};

// ==================== FIN DE PARTIE ET RECORDS ====================
function finPartie(victoire) {
  J.fini = true;
  J.choix = null;
  J.selection = null;
  if (J.demo) return;
  const enInfini = J.infini;
  if (victoire) J.score += J.vies * 200;
  const rec = sauvegarde.terrains[J.terrain.id];
  const avantLvl = rec.etoiles, niveauAvant = niveauJoueur(sauvegarde.stats).niv;
  if (victoire && !enInfini) {
    rec.etoiles = Math.max(rec.etoiles, J.diff.lvl);
    const pts = J.diff.lvl * 10;
    sauvegarde.points += pts;
    J.pointsGagnes = (J.pointsGagnes || 0) + pts;
  }
  rec.meilleureVague = Math.max(rec.meilleureVague, J.vaguesTenues);
  const record = J.score > rec.meilleurScore;
  if (record) rec.meilleurScore = J.score;
  comptabiliser(victoire && !enInfini);
  const niveauApres = niveauJoueur(sauvegarde.stats).niv;

  $('finTitre').textContent = victoire && !enInfini ? 'VICTOIRE !' : enInfini ? 'FIN DU MODE INFINI' : 'LE CHÂTEAU EST TOMBÉ';
  const zone = $('finEtoiles');
  zone.hidden = !(victoire && !enInfini);
  zone.replaceChildren(el('span', { classe: 'badge-lvl l' + J.diff.lvl, texte: 'lvl ' + J.diff.lvl }), ' ' + J.diff.nom);
  $('finScore').textContent = J.score.toLocaleString('fr-FR');
  $('finRecord').hidden = !record;
  $('finVagues').textContent = J.vaguesTenues;
  $('finEnnemis').textContent = J.stats.ennemis;
  $('finTours').textContent = J.stats.tours;
  $('finVies').textContent = J.vies + ' / ' + J.viesMax;
  let note;
  if (victoire && !enInfini) {
    note = rec.etoiles > avantLvl ? 'Carte passée au lvl ' + rec.etoiles + ' !' : 'Le Château tient bon !';
    if (J.diff.lvl < 3) note += ' Essaie la difficulté ' + DIFFICULTES[J.diff.lvl].nom + ' pour monter au lvl ' + (J.diff.lvl + 1) + '.';
    const idx = MONDES.indexOf(J.terrain.monde);
    if (avantLvl === 0 && idx < MONDES.length - 1 && mondeOuvert(idx + 1) && MONDES[idx].cartes.filter((c) => lvlCarte(c.id) >= 1).length === 3) note += ' Nouveau monde débloqué : ' + MONDES[idx + 1].nom + ' !';
  } else note = enInfini ? 'Tu as tenu ' + J.vaguesTenues + ' vagues. Bien joué !' : ASTUCES[Math.floor(Math.random() * ASTUCES.length)];
  if (niveauApres > niveauAvant) note = 'Tu passes niveau ' + niveauApres + ' ! ' + note;
  $('finNote').textContent = note;
  $('finPoints').textContent = '+' + (J.pointsGagnes || 0) + ' pièces · tu en as ' + sauvegarde.points + ' pour la boutique';
  $('btnInfini').hidden = !(victoire && !enInfini);
  $('fin').hidden = false;
  $(victoire && !enInfini ? 'btnInfini' : 'btnRejouer').focus();
  Son.jouer(victoire ? 'victoire' : 'defaite');
}

const ASTUCES = [
  'Astuce : la Catapulte écrase les Chevaliers noirs, et la Baliste traverse leur armure.',
  'Astuce : clique sur une tour pour l’améliorer. Une flèche dorée apparaît quand tu as assez d’or.',
  'Astuce : une tour posée dans un virage tire bien plus longtemps sur chaque monstre.',
  'Astuce : vise les Chamans en premier, sinon ils soignent tout le groupe.',
  'Astuce : la Catapulte ne touche pas les chauves-souris. Garde des Archers pour elles.',
  'Astuce : le nombre de tours est limité, alors améliore-les plutôt que d’en chercher d’autres.',
  'Astuce : les bonus de la boutique (Trésor royal, Murailles…) restent pour toutes tes parties.',
  'Astuce : pose tes Mines d’or tôt et près du chemin, elles paient vite. Améliore-les pour remplir leur filon.'
];

function continuerInfini() {
  J.infini = true;
  J.fini = false;
  $('fin').hidden = true;
  J.banniere = { titre: 'MODE INFINI', sous: 'Les vagues ne s’arrêtent plus. Jusqu’où iras-tu ?', vie: 2.4, max: 2.4 };
}

// ==================== PROFIL, STATISTIQUES ET CLASSEMENT ====================
// Même compte que Pong, Esquive cosmique et Grand Saut (Firebase). Sans connexion, tout reste sur l'appareil.
const FIREBASE_CONFIG = { apiKey: 'AIzaSyBr4kWih_MQX67NtFTJ2hNZSeQ-cherHog', authDomain: 'jeux-matixxs.firebaseapp.com', projectId: 'jeux-matixxs', storageBucket: 'jeux-matixxs.firebasestorage.app', messagingSenderId: '996073941478', appId: '1:996073941478:web:cc76beddcd6949ae3ace27' };
const COLL = 'rempart_joueurs';
let auth = null, db = null, uid = null, pseudo = '', classement = [], partage = false, envoi = Promise.resolve(), pseudoEnAttente = null;
// Le pseudo sert d'identifiant : il est transformé en adresse technique, jamais affichée (même compte que les autres jeux)
const courriel = (p) => 'j-' + p.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '_') + '@joueurs.jeux-matixxs.fr';
const ERREURS = {
  'auth/invalid-credential': 'Pseudo ou mot de passe incorrect.', 'auth/wrong-password': 'Pseudo ou mot de passe incorrect.',
  'auth/user-not-found': 'Ce compte n’existe pas. Clique sur « Créer un compte ».', 'auth/email-already-in-use': 'Ce pseudo est déjà pris, choisis-en un autre.',
  'auth/weak-password': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/password-does-not-meet-requirements': 'Le mot de passe doit faire au moins 8 caractères.',
  'auth/too-many-requests': 'Trop d’essais. Attends un peu avant de réessayer.', 'auth/network-request-failed': 'Pas de connexion internet.'
};
const nombre = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)));
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const totalEtoiles = () => TERRAINS.reduce((s, t) => s + sauvegarde.terrains[t.id].etoiles, 0);
const totalScore = () => TERRAINS.reduce((s, t) => s + sauvegarde.terrains[t.id].meilleurScore, 0);
// Le classement en ligne contient les 12 cartes (les fiches de l'ancienne version sont ignorées)
const CARTES_EN_LIGNE = TERRAINS;
const DEBUT_V9 = Date.UTC(2026, 11, 8, 11, 0); // les anciennes progressions ne débloquent pas les nouvelles cartes
const etoilesEnLigne = (terrains) => CARTES_EN_LIGNE.reduce((s, t) => s + ((terrains[t.id] || {}).etoiles || 0), 0);
const scoreEnLigne = (terrains) => CARTES_EN_LIGNE.reduce((s, t) => s + ((terrains[t.id] || {}).meilleurScore || 0), 0);

// Ajoute la partie en cours aux statistiques (une seule fois par chose comptée, même en mode infini)
function comptabiliser(victoire) {
  if (!J || J.demo) return;
  const st = sauvegarde.stats;
  const d = J.dejaCompte || (J.dejaCompte = { partie: false, ennemis: 0, boss: 0, tours: 0, ameliorations: 0, pouvoirs: 0, or: 0, vagues: 0, temps: 0 });
  if (!d.partie && J.vague > 0) { st.parties++; d.partie = true; }
  if (!d.partie) return;
  if (victoire) st.victoires++;
  const points = (J.vaguesTenues - d.vagues) + (J.stats.boss - d.boss) * 5;
  sauvegarde.points += points;
  J.pointsGagnes = (J.pointsGagnes || 0) + points;
  for (const k of ['ennemis', 'boss', 'tours', 'ameliorations', 'pouvoirs', 'or']) { st[k] += J.stats[k] - d[k]; d[k] = J.stats[k]; }
  st.vagues += J.vaguesTenues - d.vagues;
  d.vagues = J.vaguesTenues;
  const temps = Math.floor(J.temps);
  st.temps += temps - d.temps;
  d.temps = temps;
  if (J.infini) st.infini = Math.max(st.infini, J.vaguesTenues);
  enregistrer();
  envoyer();
}

// Ce qui part en ligne : seulement des nombres bornés et le pseudo
function ligneEnLigne() {
  const terrains = {};
  TERRAINS.forEach((t) => { terrains[t.id] = { ...sauvegarde.terrains[t.id] }; });
  return { pseudo, etoiles: etoilesEnLigne(sauvegarde.terrains), total: scoreEnLigne(sauvegarde.terrains), terrains, stats: { ...sauvegarde.stats }, maj: Date.now() };
}
function envoyer() {
  if (!partage || !uid || !pseudo) return;
  const ligne = ligneEnLigne();
  envoi = envoi.then(() => db.doc(COLL + '/' + uid).set(ligne)).catch((e) => {
    console.error(e);
    msgCompte('Ta progression n’a pas pu être envoyée au classement.');
  });
}
// À la connexion : on garde le meilleur de l'appareil et du compte en ligne
function fusionner(v) {
  if (!v) return;
  if (Number(v.maj) >= DEBUT_V9) TERRAINS.forEach((t) => {
    const a = sauvegarde.terrains[t.id], b = (v.terrains || {})[t.id] || {};
    a.etoiles = Math.max(a.etoiles, nombre(b.etoiles, 3));
    a.meilleurScore = Math.max(a.meilleurScore, nombre(b.meilleurScore, 1e8));
    a.meilleureVague = Math.max(a.meilleureVague, nombre(b.meilleureVague, 1e4));
  });
  for (const k in STATS0) sauvegarde.stats[k] = Math.max(sauvegarde.stats[k], nombre((v.stats || {})[k], 1e9));
  enregistrer();
}

const msgCompte = (t) => { $('msgProfil').textContent = t; };
function majCompte() {
  $('formCompte').hidden = !!uid;
  $('compteConnecte').hidden = !uid;
  $('nomConnecte').textContent = pseudo;
}

async function seConnecter(inscription) {
  const p = $('pseudo').value.replace(/\s+/g, ' ').trim(), m = $('mdp').value;
  if (p.length < 2) { msgCompte('Ton pseudo doit faire au moins 2 caractères.'); return; }
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) { msgCompte('Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».'); return; }
  if (m.length < 8) { msgCompte('Le mot de passe doit faire au moins 8 caractères.'); return; }
  if (!auth) { msgCompte('Connexion impossible pour le moment. Vérifie ta connexion internet et recharge la page.'); return; }
  msgCompte(inscription ? 'Création du compte…' : 'Connexion…');
  try {
    if (inscription) {
      // 1 compte par personne : un seul compte peut être créé sur cet appareil (commun à tous les jeux)
      let deja = false;
      try { deja = localStorage.getItem('jeux.compteCree') === 'true'; } catch (e) { deja = false; }
      if (deja) { msgCompte('Un compte existe déjà sur cet appareil (1 compte par personne). Connecte-toi avec ton pseudo.'); return; }
      pseudoEnAttente = p;
      await auth.createUserWithEmailAndPassword(courriel(p), m);
      try { localStorage.setItem('jeux.compteCree', 'true'); } catch (e) { /* tant pis */ }
    } else {
      await auth.signInWithEmailAndPassword(courriel(p), m);
    }
    $('mdp').value = '';
  } catch (e) {
    pseudoEnAttente = null;
    msgCompte(ERREURS[e.code] || 'Erreur : ' + (e.code || e.message));
  }
}

function demarrerEnLigne() {
  if (!window.firebase) { $('noteClassement').textContent = 'Classement en ligne indisponible : seuls tes records de cet appareil sont affichés.'; return; }
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    db = firebase.firestore();
  } catch (e) { auth = null; return; }
  partage = true;
  db.collection(COLL).onSnapshot((snap) => {
    // Données des autres joueurs : nettoyées avant d'être affichées
    classement = snap.docs.map((d) => {
      const v = d.data() || {}, terrains = {}, st = v.stats || {};
      const recent = Number(v.maj) >= DEBUT_V9;
      TERRAINS.forEach((t) => {
        const r = (recent && (v.terrains || {})[t.id]) || {};
        terrains[t.id] = { etoiles: nombre(r.etoiles, 3), meilleurScore: nombre(r.meilleurScore, 1e8), meilleureVague: nombre(r.meilleureVague, 1e4) };
      });
      const stats = {};
      for (const k in STATS0) stats[k] = nombre(st[k], 1e9);
      const etoiles = etoilesEnLigne(terrains), total = scoreEnLigne(terrains);
      return { id: d.id, pseudo: String(v.pseudo || '').slice(0, 16), etoiles, total, terrains, infini: stats.infini, joueur: niveauJoueur(stats).niv };
    });
    if (!$('vClassement').hidden) afficherClassement();
  }, () => { partage = false; $('noteClassement').textContent = 'Le classement partagé n’est pas disponible pour le moment.'; });
  auth.onAuthStateChanged(async (user) => {
    if (!user) { uid = null; pseudo = ''; majCompte(); rafraichirMenus(); return; }
    let v = null;
    try { const s = await db.doc(COLL + '/' + user.uid).get(); if (s.exists) v = s.data(); } catch (e) { /* hors ligne */ }
    try { localStorage.setItem('jeux.compteCree', 'true'); } catch (e) { /* tant pis */ }
    uid = user.uid;
    pseudo = String((v && v.pseudo) || user.displayName || pseudoEnAttente || $('pseudo').value.replace(/\s+/g, ' ').trim()).slice(0, 16);
    if (!user.displayName && pseudo) user.updateProfile({ displayName: pseudo }).catch(() => {});
    pseudoEnAttente = null;
    fusionner(v);
    envoyer();
    msgCompte('Connecté ! Tes records et tes stats sont enregistrés sur ton compte.');
    majCompte();
    rafraichirMenus();
  });
}

function rafraichirMenus() {
  if (!$('vProfil').hidden) afficherProfil();
  if (!$('vClassement').hidden) afficherClassement();
  if (!$('vAccueil').hidden) montrerVue('vAccueil');
}

// Barre d'expérience du joueur (dans l'accueil et le profil)
function barreNiveau() {
  const n = niveauJoueur(sauvegarde.stats);
  return el('div', { classe: 'niveau-joueur' }, [
    el('span', { classe: 'badge-lvl joueur', texte: 'lvl ' + n.niv }),
    el('span', { classe: 'xp' }, [el('span', { classe: 'xp-rempli', style: 'width:' + Math.round(n.xp / n.besoin * 100) + '%' })]),
    el('small', { texte: n.xp + ' / ' + n.besoin + ' XP' })
  ]);
}

function afficherProfil() {
  majCompte();
  const st = sauvegarde.stats, gagnes = TERRAINS.filter((t) => sauvegarde.terrains[t.id].etoiles > 0).length;
  const meilleur = TERRAINS.reduce((m, t) => Math.max(m, sauvegarde.terrains[t.id].meilleurScore), 0);
  const min = Math.floor(st.temps / 60);
  $('niveauProfil').replaceChildren(barreNiveau());
  const cases = [
    ['Niveaux de cartes', totalEtoiles() + ' / ' + TERRAINS.length * 3], ['Cartes gagnées', gagnes + ' / ' + TERRAINS.length],
    ['Mondes ouverts', MONDES.filter((m, i) => mondeOuvert(i)).length + ' / ' + MONDES.length], ['Parties jouées', fmt(st.parties)],
    ['Victoires', fmt(st.victoires)], ['Vagues tenues', fmt(st.vagues)], ['Monstres vaincus', fmt(st.ennemis)], ['Boss vaincus', fmt(st.boss)],
    ['Tours construites', fmt(st.tours)], ['Améliorations', fmt(st.ameliorations)], ['Pouvoirs utilisés', fmt(st.pouvoirs)], ['Or gagné', fmt(st.or)],
    ['Temps de jeu', min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min' : min + ' min'],
    ['Meilleur score', fmt(meilleur)], ['Record mode infini', st.infini ? st.infini + ' vagues' : '—'],
    ['Taux de victoire', st.parties ? Math.round(st.victoires / st.parties * 100) + ' %' : '—']
  ];
  const g = $('grilleStats');
  g.replaceChildren();
  cases.forEach(([nom, val]) => g.append(el('div', { classe: 'stat' }, [el('b', { texte: String(val) }), el('span', { texte: nom })])));
}

const ONGLETS = {
  joueur: { nom: 'Niveau joueur', col: 'Niveau', val: (r) => r.joueur, affiche: (v) => 'lvl ' + v },
  etoiles: { nom: 'Cartes', col: 'lvl cartes', val: (r) => r.etoiles },
  total: { nom: 'Score total', col: 'Score', val: (r) => r.total },
  terrain: { nom: 'Par carte', col: 'Score', val: (r) => (r.terrains[CARTES_EN_LIGNE[ongletTerrain].id] || {}).meilleurScore || 0 },
  infini: { nom: 'Mode infini', col: 'Vagues', val: (r) => r.infini }
};
let onglet = 'joueur', ongletTerrain = 0;
function afficherClassement() {
  const bo = $('onglets');
  bo.replaceChildren();
  Object.entries(ONGLETS).forEach(([id, o]) => {
    bo.append(el('button', { type: 'button', classe: 'onglet', role: 'tab', 'aria-selected': String(id === onglet), texte: o.nom, onclick: () => { onglet = id; afficherClassement(); } }));
  });
  $('selTerrain').hidden = onglet !== 'terrain';
  $('nomTerrain').textContent = CARTES_EN_LIGNE[ongletTerrain].nom;
  const O = ONGLETS[onglet], moiId = uid || 'moi';
  const moi = { id: moiId, pseudo: pseudo || 'Toi', etoiles: etoilesEnLigne(sauvegarde.terrains), total: scoreEnLigne(sauvegarde.terrains), terrains: sauvegarde.terrains, infini: sauvegarde.stats.infini, joueur: niveauJoueur(sauvegarde.stats).niv };
  const source = partage ? classement.filter((r) => r.id !== moiId).concat(uid ? [moi] : []) : [moi];
  const liste = source.filter((r) => r.pseudo && O.val(r) > 0).sort((a, b) => O.val(b) - O.val(a) || b.total - a.total);
  const en = $('entete');
  en.replaceChildren(...['#', 'Joueur', O.col, onglet === 'joueur' ? 'lvl cartes' : 'Niveau'].map((t) => el('th', { texte: t })));
  const tb = $('lignes');
  tb.replaceChildren();
  if (!liste.length) {
    const td = el('td', { classe: 'vide', texte: onglet === 'terrain' ? 'Personne n’a encore de score sur cette carte.' : 'Personne n’est encore classé. Termine une partie pour apparaître ici !' });
    td.colSpan = 4;
    tb.append(el('tr', null, [td]));
  }
  liste.slice(0, 100).forEach((r, i) => {
    const v = O.val(r);
    tb.append(el('tr', r.id === moiId ? { classe: 'moi' } : null, [
      el('td', i < 3 ? { classe: 'rang' + (i + 1), texte: String(i + 1) } : { texte: String(i + 1) }),
      el('td', { texte: r.pseudo + (r.id === moiId ? ' (toi)' : '') }),
      el('td', { texte: O.affiche ? O.affiche(v) : fmt(v) }),
      el('td', { texte: onglet === 'joueur' ? String(r.etoiles) : 'lvl ' + r.joueur })
    ]));
  });
  $('noteClassement').textContent = partage
    ? (uid ? 'Classement partagé entre tous les joueurs, mis à jour à chaque fin de partie.' : 'Connecte-toi dans ton profil pour apparaître dans le classement.')
    : 'Classement de cet appareil : tes records restent dans ce navigateur.';
}

$('formCompte').addEventListener('submit', (e) => { e.preventDefault(); seConnecter(false); });
$('btnInscription').addEventListener('click', () => seConnecter(true));
$('btnDeconnexion').addEventListener('click', () => { if (auth) auth.signOut(); msgCompte('Tu es déconnecté.'); });
$('terrPrec').addEventListener('click', () => { ongletTerrain = (ongletTerrain - 1 + CARTES_EN_LIGNE.length) % CARTES_EN_LIGNE.length; afficherClassement(); });
$('terrSuiv').addEventListener('click', () => { ongletTerrain = (ongletTerrain + 1) % CARTES_EN_LIGNE.length; afficherClassement(); });

// ==================== MENUS ====================
function partieDemo() {
  J = nouvellePartie(TERRAINS[0], true, DIFFICULTES[0]);
  [['archer', 4, 5, 1], ['catapulte', 6, 10, 1], ['glace', 3, 9, 0], ['baliste', 11, 8, 1], ['archer', 9, 8, 2],
    ['catapulte', 14, 7, 3], ['archer', 16, 7, 1], ['glace', 18, 6, 1], ['baliste', 20, 5, 0], ['archer', 12, 5, 3], ['banniere', 8, 9, 1], ['mine', 13, 9, 2]]
    .forEach(([type, c, r, niveau]) => { if (peutConstruire(c, r)) ajouterTour(type, c, r).niveau = niveau; });
  return J;
}

function demarrer(terrain, diff) {
  if (J && !J.demo && !J.fini) comptabiliser(false);
  Son.init();
  $('menu').hidden = true;
  $('fin').hidden = true;
  $('pause').hidden = true;
  J = nouvellePartie(terrain, false, diff);
  J.banniere = { titre: terrain.nom.toUpperCase(), sous: diff.nom + ' · ' + diff.vagues + ' vagues · ' + (sauvegarde.auto ? 'la première vague part dans 30 s' : 'lance la vague quand tu es prêt (Espace)'), vie: 2.8, max: 2.8 };
  $('btnVague').focus();
}

function retourTerrains() {
  if (J && !J.demo && !J.fini) comptabiliser(false);
  partieDemo();
  $('pause').hidden = true;
  $('fin').hidden = true;
  $('menu').hidden = false;
  montrerVue('vCartes');
}

function basculerPause(force) {
  if (!J || J.demo || J.fini) return;
  J.enPause = force === undefined ? !J.enPause : force;
  $('pause').hidden = !J.enPause;
  if (J.enPause) $('btnReprendre').focus();
}

function montrerVue(id) {
  document.querySelectorAll('#menu .vue').forEach((v) => { v.hidden = v.id !== id; });
  if (id === 'vCartes') construireCartes();
  if (id === 'vProfil') afficherProfil();
  if (id === 'vClassement') afficherClassement();
  if (id === 'vBoutique') afficherBoutique();
  if (id === 'vAccueil') {
    $('niveauAccueil').replaceChildren(barreNiveau());
    const total = totalEtoiles();
    $('resumeProgres').textContent = [pseudo ? 'Connecté : ' + pseudo : '', 'Cartes : ' + total + ' / ' + TERRAINS.length * 3 + ' lvl', '🪙 ' + sauvegarde.points + ' pièces'].filter(Boolean).join(' · ');
  }
  const premier = document.querySelector('#' + id + ' button:not(:disabled)');
  if (premier) premier.focus({ preventScroll: true });
}

// ==================== LA BOUTIQUE (bonus permanents et fonds) ====================
let ongletBoutique = 'bonus';
function appliquerFond() {
  document.querySelector('.decor').className = 'decor f-' + sauvegarde.fond;
}
function afficherBoutique() {
  $('ptsBoutique').textContent = sauvegarde.points;
  const bo = $('ongletsBoutique');
  bo.replaceChildren(...[['bonus', 'Bonus permanents'], ['fonds', 'Fonds d’écran']].map(([id, nom]) =>
    el('button', { type: 'button', classe: 'onglet', role: 'tab', 'aria-selected': String(id === ongletBoutique), texte: nom, onclick: () => { ongletBoutique = id; $('msgBoutique').textContent = ''; afficherBoutique(); } })));
  const grille = $('grilleBoutique');
  grille.replaceChildren();
  grille.className = 'cartes boutique-grille ' + ongletBoutique;
  if (ongletBoutique === 'bonus') {
    BONUS.forEach((b) => {
      const niv = bonus(b.id), max = b.prix.length, prix = b.prix[niv];
      const crans = el('span', { classe: 'crans' });
      for (let i = 0; i < max; i++) crans.append(el('i', { classe: i < niv ? 'plein' : '' }));
      grille.append(el('button', { type: 'button', classe: 'carte achat' + (niv >= max ? ' fini' : ''), onclick: () => acheterBonus(b) }, [
        el('span', { classe: 'icone-bonus', texte: b.icone, 'aria-hidden': 'true' }),
        el('span', { classe: 'ligne' }, [el('b', { texte: b.nom }), el('span', { classe: 'prix' + (prix === undefined ? '' : sauvegarde.points >= prix ? ' dispo' : ' cher'), texte: prix === undefined ? 'Max ✓' : '🪙 ' + prix })]),
        crans,
        el('span', { classe: 'ligne petite', texte: niv ? 'Actuel : ' + b.info(niv) : b.info(1) + (max > 1 ? ' (niveau 1)' : '') })
      ]));
    });
  } else {
    FONDS.forEach((f) => {
      const possede = sauvegarde.fonds.includes(f.id), actif = sauvegarde.fond === f.id;
      const etat = actif ? '✓ Choisi' : possede ? 'Choisir' : '🪙 ' + f.prix;
      grille.append(el('button', { type: 'button', classe: 'carte fond' + (actif ? ' actif' : ''), onclick: () => choisirFond(f) }, [
        el('span', { classe: 'apercu-fond decor f-' + f.id, 'aria-hidden': 'true' }, [el('span', { classe: 'etoiles' }), el('span', { classe: 'sol' })]),
        el('span', { classe: 'ligne' }, [el('b', { texte: f.nom }), el('span', { classe: 'prix' + (possede ? '' : sauvegarde.points >= f.prix ? ' dispo' : ' cher'), texte: etat })]),
        el('span', { classe: 'ligne petite', texte: f.info })
      ]));
    });
  }
}
function acheterBonus(b) {
  Son.init();
  const niv = bonus(b.id), prix = b.prix[niv];
  if (prix === undefined) { $('msgBoutique').textContent = b.nom + ' est déjà au maximum.'; Son.jouer('clic'); return; }
  if (sauvegarde.points < prix) {
    $('msgBoutique').textContent = 'Il te manque ' + (prix - sauvegarde.points) + ' pièces pour « ' + b.nom + ' ». Joue encore un peu !';
    Son.jouer('non');
    return;
  }
  sauvegarde.points -= prix;
  sauvegarde.bonus[b.id] = niv + 1;
  enregistrer();
  $('msgBoutique').textContent = '« ' + b.nom + ' » acheté : ' + b.info(niv + 1) + '.';
  Son.jouer('ameliorer');
  afficherBoutique();
  majPouvoirsBoutons();
}
function choisirFond(f) {
  Son.init();
  if (!sauvegarde.fonds.includes(f.id)) {
    if (sauvegarde.points < f.prix) {
      $('msgBoutique').textContent = 'Il te manque ' + (f.prix - sauvegarde.points) + ' pièces pour « ' + f.nom + ' ». Joue encore un peu !';
      Son.jouer('non');
      return;
    }
    sauvegarde.points -= f.prix;
    sauvegarde.fonds.push(f.id);
    $('msgBoutique').textContent = '« ' + f.nom + ' » acheté !';
    Son.jouer('ameliorer');
  } else {
    $('msgBoutique').textContent = '';
    Son.jouer('clic');
  }
  sauvegarde.fond = f.id;
  enregistrer();
  appliquerFond();
  afficherBoutique();
}

// ==================== CHOIX DU MONDE, DE LA CARTE ET DE LA DIFFICULTÉ ====================
let mondeChoisi = 0;
function construireCartes() {
  // on ouvre directement le dernier monde débloqué
  if (!mondeOuvert(mondeChoisi)) mondeChoisi = 0;
  const om = $('ongletsMondes');
  om.replaceChildren();
  MONDES.forEach((m, i) => {
    const ouvert = mondeOuvert(i);
    const lvls = m.cartes.reduce((s, c) => s + lvlCarte(c.id), 0);
    om.append(el('button', {
      type: 'button', classe: 'onglet monde', role: 'tab', 'aria-selected': String(i === mondeChoisi),
      style: '--teinte:' + m.couleur, title: ouvert ? m.nom : 'Gagne les 3 cartes du monde précédent pour l’ouvrir',
      onclick: () => { if (!ouvert) { Son.init(); Son.jouer('non'); $('infoMonde').textContent = '🔒 ' + m.nom + ' : gagne les 3 cartes de ' + MONDES[i - 1].nom + ' (au moins en Facile) pour l’ouvrir.'; return; } mondeChoisi = i; construireCartes(); }
    }, [(ouvert ? '' : '🔒 ') + m.court, el('small', { texte: ouvert ? ' ' + lvls + '/9' : '' })]));
  });
  const m = MONDES[mondeChoisi];
  $('infoMonde').textContent = 'Monde ' + (mondeChoisi + 1) + ' · ' + m.nom;
  const grille = $('grilleCartes');
  grille.replaceChildren();
  m.cartes.forEach((t) => {
    preparerTerrain(t);
    const rec = sauvegarde.terrains[t.id];
    const apercu = el('canvas', { width: 480, height: 300, 'aria-hidden': 'true' });
    const g = apercu.getContext('2d');
    g.drawImage(t.fond, 0, 0, 480, 300);
    g.scale(0.5, 0.5);
    t.pistes.forEach((p) => dessinerPortail(g, p.portail.x, p.portail.y, 0.5));
    dessinerCristal(g, t.cristal.x, t.cristal.y, 1, 0.5, 0);
    const portails = t.pistes.length > 1 ? ' · ' + t.pistes.length + ' grottes' : '';
    const boutons = DIFFICULTES.map((d) => {
      const bloque = d.lvl === 3 && rec.etoiles < 1;
      return el('button', {
        type: 'button', classe: 'diff ' + d.id + (rec.etoiles >= d.lvl ? ' gagne' : ''),
        title: bloque ? 'Gagne cette carte une fois pour débloquer le mode Difficile' : d.vagues + ' vagues · ' + d.vies + ' points de vie',
        onclick: () => { if (bloque) { Son.init(); Son.jouer('non'); return; } demarrer(t, d); }
      }, [(bloque ? '🔒 ' : rec.etoiles >= d.lvl ? '✓ ' : '') + d.nom]);
    });
    grille.append(el('div', { classe: 'carte' }, [
      apercu,
      el('span', { classe: 'ligne' }, [el('b', { texte: t.nom }), el('span', { classe: 'badge-lvl l' + rec.etoiles, texte: rec.etoiles ? 'lvl ' + rec.etoiles : 'lvl 0' })]),
      el('span', { classe: 'ligne petite', texte: (rec.meilleureVague ? 'Record : vague ' + rec.meilleureVague : 'Pas encore jouée') + portails }),
      el('span', { classe: 'diffs' }, boutons)
    ]));
  });
}

function icone(taille, dessin) {
  const can = el('canvas', { width: taille * 2, height: taille * 2, 'aria-hidden': 'true' });
  const g = can.getContext('2d');
  g.scale(2, 2);
  dessin(g);
  return can;
}
function iconeMonstre(type, boss) {
  return icone(40, (g) => {
    const faux = { type, boss, geant: false, x: 20, y: 24, anim: 0, lent: 0, dx: 1, dy: 0, face: 1, pv: 1, max: 1, flash: 0, soinAnim: 0 };
    if (boss) { g.translate(20, 28); g.scale(0.55, 0.55); g.translate(-20, -24); }
    dessinerMonstre(g, faux);
  });
}

function construireAide() {
  const grille = $('grilleAide');
  grille.append(el('h4', { texte: 'LES MONDES' }));
  MONDES.forEach((m, i) => grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: (i + 1) + '. ' + m.nom }),
    'Monstres fréquents : ' + m.favoris.map((f) => MONSTRES[f].pluriel).join(', ') + '. ' + (i ? 'Se débloque en gagnant les 3 cartes du monde ' + i + '.' : 'Ouvert dès le début.')])])));
  grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: 'Difficultés et lvl' }),
    'Facile (15 vagues) passe la carte au lvl 1, Normal (20 vagues) au lvl 2, Difficile (25 vagues, moins de vie) au lvl 3. Le Difficile se débloque après une première victoire sur la carte.'])]));
  grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: 'Ton niveau de joueur' }),
    'Chaque vague tenue, chaque boss et chaque victoire te donnent de l’XP. Ton niveau apparaît dans ton profil et dans le classement.'])]));
  grille.append(el('h4', { texte: 'LES TOURS' }));
  ORDRE_TOURS.forEach((type) => {
    const d = TOURS[type];
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => { g.translate(20, 27); g.scale(0.66, 0.66); dessinerTour(g, type, 0, 0, -0.6, 0, 0, 0, 0); }),
      el('span', null, [el('b', { texte: d.nom + ' · ' + d.cout + ' or' }), d.info])
    ]));
  });
  grille.append(el('h4', { texte: 'LES POUVOIRS' }));
  Object.keys(POUVOIRS).forEach((nom) => {
    const d = POUVOIRS[nom];
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => { g.scale(40 / 46, 40 / 46); dessinerIconePouvoir(g, nom); }),
      el('span', null, [el('b', { texte: d.nom + ' · touche ' + d.touche + ' · recharge ' + d.recharge + ' s' }), d.info])
    ]));
  });
  grille.append(el('h4', { texte: 'LES MONSTRES' }));
  ['gobelin', 'loup', 'crapaud', 'chauve', 'chevalier', 'spectre', 'golem', 'orc', 'squelette', 'chaman'].forEach((type) => {
    grille.append(el('div', { classe: 'aide-carte' }, [iconeMonstre(type), el('span', null, [el('b', { texte: MONSTRES[type].nom }), MONSTRES[type].info])]));
  });
  grille.append(el('h4', { texte: 'LES BOSS' }));
  Object.keys(BOSS).forEach((nom) => {
    grille.append(el('div', { classe: 'aide-carte' }, [iconeMonstre('boss', nom), el('span', null, [el('b', { texte: BOSS[nom].court }), BOSS[nom].info])]));
  });
  grille.append(el('h4', { texte: 'ASTUCES' }));
  [
    ['Les virages', 'Une tour placée dans un virage tire bien plus longtemps sur chaque monstre.'],
    ['Vagues automatiques', 'Une nouvelle vague part toute seule 30 s après la précédente. Tu peux couper ça avec le bouton Auto (touche A).'],
    ['Appel anticipé', 'Lance la vague avant la fin du compte à rebours : tu gagnes de l’or en plus.'],
    ['Tours limitées', 'Chaque tour a un maximum : 6 Archers, 3 Catapultes, 3 Mages de glace, 2 Balistes, 2 Bannières et 3 Mines d’or.'],
    ['Le filon', 'Une Mine d’or rapporte de l’or à chaque vague et une prime quand un monstre meurt près d’elle, tant que son filon (la jauge sous la mine) n’est pas vide. Chaque amélioration le remplit.'],
    ['La visée', 'Dans la bulle d’une tour, le bouton 🎯 change sa cible : le premier, le dernier, le plus fort ou le plus proche.'],
    ['La boutique', 'Tes pièces achètent des bonus permanents (or de départ, murailles, forgerons…), le pouvoir Volée de flèches et des fonds d’écran.'],
    ['Vendre', 'Une tour vendue rend 50 % de ce qu’elle a coûté (25 % pour une Mine d’or au filon vide).']
  ].forEach(([titre, txt]) => grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: titre }), txt])])));
}

// ==================== INTERFACE (compteurs, tours, pouvoirs, panneau) ====================
const boutonsTours = {}, boutonsPouvoirs = {};
function construireBoutique() {
  ORDRE_TOURS.forEach((type, i) => {
    const d = TOURS[type];
    const b = el('button', { type: 'button', classe: 'tour', title: d.info, onclick: () => choisirTour(type) }, [
      icone(46, (g) => { g.translate(23, 31); g.scale(0.74, 0.74); dessinerTour(g, type, 0, 0, -0.6, 0, 0, 0, 0); }),
      el('span', null, [el('b', { texte: d.nom }), el('small', { texte: d.cout + ' or' })]),
      el('kbd', { texte: String(i + 1) })
    ]);
    $('boutique').append(b);
    boutonsTours[type] = b;
  });
  Object.keys(POUVOIRS).forEach((nom) => {
    const d = POUVOIRS[nom], etat = el('small', { texte: 'Prêt' });
    const b = el('button', { type: 'button', classe: 'tour pouvoir', title: d.info, onclick: () => activerPouvoir(nom) }, [
      icone(46, (g) => dessinerIconePouvoir(g, nom)),
      el('span', null, [el('b', { texte: d.nom }), etat]),
      el('kbd', { texte: d.touche })
    ]);
    $('pouvoirs').append(b);
    boutonsPouvoirs[nom] = { b, etat };
  });
  majPouvoirsBoutons();
}
function majPouvoirsBoutons() {
  const dispo = pouvoirsDispo();
  Object.keys(boutonsPouvoirs).forEach((nom) => { boutonsPouvoirs[nom].b.hidden = !dispo.includes(nom); });
  $('pouvoirs').classList.toggle('trois', dispo.length > 2);
}

function dessinerIconePouvoir(g, nom) {
  if (nom === 'feu') {
    g.strokeStyle = 'rgba(255,170,80,.7)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(38, 6); g.lineTo(22, 22); g.stroke();
    lueur(g, 20, 25, '#ff9a3c', 18, 0.9);
    rond(g, 20, 25, 8, '#ffb347');
    rond(g, 18, 23, 4, '#fff2c0');
  } else if (nom === 'blizzard') {
    lueur(g, 23, 23, '#bfefff', 20, 0.6);
    g.strokeStyle = '#e9fbff';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
      g.moveTo(23, 23); g.lineTo(23 + ca * 14, 23 + sa * 14);
      g.moveTo(23 + ca * 9, 23 + sa * 9); g.lineTo(23 + ca * 9 + Math.cos(a + 0.8) * 4, 23 + sa * 9 + Math.sin(a + 0.8) * 4);
      g.moveTo(23 + ca * 9, 23 + sa * 9); g.lineTo(23 + ca * 9 + Math.cos(a - 0.8) * 4, 23 + sa * 9 + Math.sin(a - 0.8) * 4);
    }
    g.stroke();
  } else {
    for (let i = 0; i < 4; i++) {
      const x = 12 + i * 7, y = 12 + (i % 2) * 8;
      g.strokeStyle = '#8a5a2b'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 18); g.stroke();
      poly(g, [[x + 7, y + 22], [x + 3.5, y + 16], [x + 8.5, y + 15.5]], '#d8d8d8');
      poly(g, [[x, y], [x - 3, y - 2], [x + 1, y + 3], [x + 3, y - 3]], '#f2f2f2');
    }
  }
}

const deja = {};
function ecrire(id, valeur) {
  const v = String(valeur);
  if (deja[id] !== v) { deja[id] = v; $(id).textContent = v; }
}

let clePanneau = '', dyn = {};
function majInterface() {
  const jeu = !!J && !J.demo;
  ecrire('hOr', jeu ? J.or : '—');
  ecrire('hVies', jeu ? J.vies : '—');
  ecrire('hVague', jeu ? J.vague + ' / ' + (J.infini ? '∞' : J.vaguesMax) : '—');
  ecrire('hScore', jeu ? J.score.toLocaleString('fr-FR') : '—');
  $('cVies').classList.toggle('alerte', jeu && J.vies <= Math.ceil(J.viesMax / 3));
  ecrire('btnVitesse', 'Vitesse ×' + (jeu ? J.vitesse : 1));
  ecrire('btnSon', 'Son : ' + (sauvegarde.son ? 'oui' : 'non'));
  $('btnSon').setAttribute('aria-pressed', String(!sauvegarde.son));
  $('btnPause').setAttribute('aria-pressed', String(jeu && J.enPause));

  ORDRE_TOURS.forEach((type) => {
    const b = boutonsTours[type];
    const plein = jeu && limiteAtteinte(type);
    b.disabled = !jeu || J.fini || plein || (J.or < prixTour(type) && J.choix !== type);
    const txt = prixTour(type) + ' or · ' + (jeu ? nombreDe(type) : 0) + '/' + TOURS[type].max;
    const sm = b.querySelector('small');
    if (sm.textContent !== txt) sm.textContent = txt;
    b.classList.toggle('choisie', jeu && J.choix === type);
  });
  Object.keys(POUVOIRS).forEach((nom) => {
    const { b, etat } = boutonsPouvoirs[nom], reste = jeu ? J.pouvoirs[nom] : 0;
    b.disabled = !jeu || J.fini || reste > 0;
    b.classList.toggle('choisie', jeu && nom === 'feu' && J.visee);
    b.style.setProperty('--recharge', jeu && reste > 0 ? (reste / rechargePouvoir(nom) * 100) + '%' : '0%');
    const t = !jeu ? '—' : reste > 0 ? Math.ceil(reste) + ' s' : nom === 'feu' && J.visee ? 'Vise !' : 'Prêt';
    if (etat.textContent !== t) etat.textContent = t;
  });

  ecrire('btnAuto', 'Auto : ' + (sauvegarde.auto ? 'oui' : 'non'));
  $('btnAuto').setAttribute('aria-pressed', String(sauvegarde.auto));

  const bv = $('btnVague');
  let txt = 'LANCER LA VAGUE 1', bloque = true, apercu = '';
  if (jeu) {
    const c = compteActif();
    if (J.fini) { txt = 'PARTIE TERMINÉE'; }
    else if (J.enCours) { txt = 'VAGUE ' + J.vague + ' EN COURS…'; apercu = 'Encore ' + J.file.length + ' monstre' + (J.file.length > 1 ? 's' : '') + ' à sortir'; }
    else if (vagueMax()) { txt = 'DERNIÈRE VAGUE !'; apercu = 'Élimine les derniers monstres'; }
    else if (c !== null) {
      bloque = false;
      const bonusOr = Math.max(0, Math.round(c * 0.5));
      txt = 'LANCER MAINTENANT' + (bonusOr ? ' +' + bonusOr + ' OR' : '');
      apercu = 'Vague ' + (J.vague + 1) + ' dans ' + Math.ceil(c) + ' s · ' + resumeVague(J.vague + 1);
    } else {
      bloque = false;
      txt = 'LANCER LA VAGUE ' + (J.vague + 1) + (J.slimes.length && J.vague ? ' +' + (6 + J.vague) + ' OR' : '');
      apercu = 'Prochaine : ' + resumeVague(J.vague + 1);
    }
  }
  ecrire('btnVague', txt);
  ecrire('apercuVague', apercu);
  bv.disabled = bloque;
  majProgression(jeu);
  majBulle(jeu);

  const cle = !jeu ? 'rien' : [J.fini, J.choix, J.visee, J.tours.indexOf(J.selection), J.selection && J.selection.niveau, J.selection && J.selection.cible, J.selection && J.selection.filon].join('|');
  if (cle !== clePanneau) { clePanneau = cle; construirePanneau(jeu); }
  if (dyn.vaincus) dyn.vaincus.textContent = J.selection ? J.selection.tues : 0;
}

// Barre de progression : une case par vague, une couronne sur les vagues de boss
let cleProgression = '';
function majProgression(jeu) {
  const boite = $('progression');
  boite.classList.toggle('vide', !jeu);
  if (!jeu) {
    ecrire('pTitre', 'Progression');
    ecrire('pCompte', 'Choisis une carte');
    $('pRempli').style.width = '0%';
    $('pAttente').style.width = '0%';
    if (cleProgression) { cleProgression = ''; $('pPiste').querySelectorAll('.cran, .boss').forEach((e) => e.remove()); }
    return;
  }
  const debut = J.infini ? Math.floor(Math.max(0, J.vague - 1) / 5) * 5 : 0;
  const total = J.infini ? 5 : J.vaguesMax;
  const cle = J.terrain.id + '|' + debut + '|' + total;
  if (cle !== cleProgression) {
    cleProgression = cle;
    const piste = $('pPiste');
    piste.querySelectorAll('.cran, .boss').forEach((e) => e.remove());
    for (let i = 1; i <= total; i++) {
      const n = debut + i;
      if (i < total) piste.append(el('span', { classe: 'cran', style: 'left:' + (i / total * 100) + '%' }));
      if (n % 5 === 0 || (!J.infini && n === J.vaguesMax)) piste.append(el('span', { classe: 'boss', style: 'left:' + ((i - 0.5) / total * 100) + '%', title: 'Boss (vague ' + n + ')', texte: '♛' }));
    }
  }
  const sortis = J.enCours && J.tailleFile ? 1 - J.file.length / J.tailleFile : 0;
  const avance = Math.min(total, Math.max(0, J.vague - debut - (J.enCours ? 1 - sortis : 0)));
  $('pRempli').style.width = (avance / total * 100) + '%';
  const c = compteActif();
  $('pAttente').style.width = c !== null ? (c / DELAI_AUTO * 100) + '%' : '0%';
  ecrire('pTitre', J.terrain.nom + ' · ' + J.diff.nom + (J.infini ? ' · mode infini, vague ' + J.vague : ' · vague ' + J.vague + ' / ' + J.vaguesMax));
  let etat;
  if (J.fini) etat = 'Partie terminée';
  else if (J.enCours) etat = J.file.some((e) => e.boss) || J.slimes.some((s) => s.boss) ? 'Boss en approche !' : 'Vague en cours';
  else if (vagueMax()) etat = 'Dernière vague : tiens bon !';
  else if (c !== null) etat = 'Prochaine vague dans ' + Math.ceil(c) + ' s';
  else etat = 'Lance la vague quand tu es prêt';
  ecrire('pCompte', etat);
}

// Bulle posée sur la tour choisie : améliorer ou vendre sans chercher le bouton en bas
function majBulle(jeu) {
  const bulle = $('bulle'), t = jeu && !J.fini && !J.enPause ? J.selection : null;
  bulle.hidden = !t;
  if (!t) return;
  const d = TOURS[t.type], prix = prixAmelioration(t), dessous = t.y < 175;
  bulle.style.left = Math.min(90, Math.max(10, t.x / W * 100)) + '%';
  bulle.style.top = ((dessous ? t.y + 30 : t.y - 32) / H * 100) + '%';
  bulle.classList.toggle('dessous', dessous);
  ecrire('bulleTitre', d.nom + ' · niv. ' + (t.niveau + 1));
  ecrire('bulleAmeliorer', prix !== undefined ? '▲ Niveau ' + (t.niveau + 2) + ' · ' + prix + ' or' : 'Niveau max ★');
  $('bulleAmeliorer').disabled = prix === undefined || J.or < prix;
  ecrire('bulleVendre', 'Vendre +' + valeurVente(t));
  const soutien = SOUTIEN.includes(t.type);
  $('bulleCible').hidden = soutien;
  if (!soutien) ecrire('bulleCible', '🎯 Vise ' + LIBELLES_CIBLE[t.cible]);
}

function construirePanneau(jeu) {
  const p = $('panneau');
  p.replaceChildren();
  dyn = {};
  const bouton = (texte, action, classe) => el('button', { type: 'button', classe: 'outil' + (classe ? ' ' + classe : ''), texte, onclick: action });
  if (!jeu) { p.append(el('span', { texte: 'Choisis une carte pour défendre le Château.' })); return; }
  const t = J.selection;
  if (t) {
    const d = TOURS[t.type], n = d.niveaux[t.niveau], prix = prixAmelioration(t);
    const soutien = SOUTIEN.includes(t.type);
    const infos = [['Niveau', (t.niveau + 1) + '/' + d.niveaux.length]];
    if (t.type === 'banniere') infos.push(['Portée', n.portee], ['Bonus de dégâts', '+' + Math.round(n.bonus * 100) + ' %']);
    else if (t.type === 'mine') infos.push(['Or par vague', '+' + Math.min(Math.round(n.gain * (1 + 0.25 * bonus('prospecteurs'))), t.filon)], ['Prime par monstre proche', '+' + (t.filon > 0 ? n.prime : 0)], ['Filon restant', t.filon + ' or'], ['Déjà extrait', t.extrait + ' or']);
    else {
      infos.push(['Dégâts', n.degats], ['Portée', n.portee], ['Tirs/s', (1 / n.cadence).toFixed(1).replace('.', ',')]);
      if (t.type === 'catapulte') infos.push(['Zone', n.zone]);
      if (n.ralenti) infos.push(['Ralentit', Math.round((1 - n.ralenti) * 100) + ' %']);
      const b = bonusPhare(t);
      if (b > 1) infos.push(['Bonus', '+' + Math.round((b - 1) * 100) + ' %']);
    }
    p.append(el('span', { classe: 'titre-tour', texte: d.nom }));
    infos.forEach(([a, b]) => p.append(el('span', null, [a + ' ', el('b', { texte: String(b) })])));
    if (!soutien) {
      dyn.vaincus = el('b', { texte: '0' });
      p.append(el('span', null, ['Vaincus ', dyn.vaincus]));
    }
    if (prix !== undefined) p.append(el('span', { classe: 'suivant' }, ['Niveau suivant : ', el('b', { texte: prix + ' or' })]));
    else p.append(el('span', { classe: 'suivant', texte: 'Niveau max ★' }));
  } else if (J.visee) {
    p.append(el('span', null, [el('b', { texte: 'Pluie de feu' }), ' : clique sur le plateau là où elle doit tomber.']));
    p.append(el('div', { classe: 'actions' }, [bouton('Annuler', annuler)]));
  } else if (J.choix) {
    p.append(el('span', null, ['Pose : ', el('b', { texte: TOURS[J.choix].nom }), '. Clique sur une case claire à côté du chemin.']));
    p.append(el('div', { classe: 'actions' }, [bouton('Annuler', annuler)]));
  } else if (J.fini) {
    p.append(el('span', { texte: 'Partie terminée.' }));
  } else {
    p.append(el('span', { texte: 'Choisis une tour en bas, puis clique sur une case libre. Clique sur une tour posée pour l’améliorer.' }));
  }
}

// ==================== CLAVIER, SOURIS, TACTILE ====================
function pointSous(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function caseSous(e) {
  const p = pointSous(e);
  return { c: Math.floor(p.x / T), r: Math.floor(p.y / T) };
}
cv.addEventListener('pointermove', (e) => { if (J) { J.survol = caseSous(e); J.survolPx = pointSous(e); } });
cv.addEventListener('pointerleave', () => { if (J) { J.survol = null; J.survolPx = null; } });
cv.addEventListener('contextmenu', (e) => { e.preventDefault(); annuler(); });
cv.addEventListener('pointerdown', (e) => {
  if (!J || J.demo || J.fini || J.enPause || e.button === 2) return;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (J.visee) { lancerMeteore(pointSous(e).x, pointSous(e).y); return; }
  const k = caseSous(e);
  J.survol = k;
  const tour = J.tours.find((t) => t.c === k.c && t.r === k.r);
  if (J.choix && !tour) { construire(k.c, k.r); return; }
  J.choix = null;
  J.selection = tour || null;
  if (tour) Son.jouer('clic');
});
document.addEventListener('pointerdown', () => Son.init());

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const touche = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const enJeu = J && !J.demo && !J.fini;
  if (touche === 'm') { basculerSon(); return; }
  if (!enJeu) return;
  if (touche === ' ') { e.preventDefault(); if (!e.repeat && !J.enPause) lancerVague(true); return; }
  if (touche === 'Escape') { if (!annuler()) basculerPause(); return; }
  if (touche === 'p') { basculerPause(); return; }
  if (J.enPause) return;
  if (touche >= '1' && touche <= String(ORDRE_TOURS.length)) choisirTour(ORDRE_TOURS[+touche - 1]);
  else if (touche === 'f') activerPouvoir('feu');
  else if (touche === 'g') activerPouvoir('blizzard');
  else if (touche === 'h') activerPouvoir('fleches');
  else if (touche === 'u') ameliorer();
  else if (touche === 's') vendre();
  else if (touche === 't') changerCible();
  else if (touche === 'v') changerVitesse();
  else if (touche === 'a') basculerAuto();
});

function basculerSon() {
  sauvegarde.son = !sauvegarde.son;
  enregistrer();
  if (sauvegarde.son) { Son.init(); Son.jouer('clic'); }
}
function basculerAuto() {
  sauvegarde.auto = !sauvegarde.auto;
  enregistrer();
  if (J) J.compte = DELAI_AUTO;
  Son.jouer('clic');
}
function changerVitesse() {
  if (!J || J.demo) return;
  J.vitesse = J.vitesse === 1 ? 2 : J.vitesse === 2 ? 3 : 1;
  Son.jouer('clic');
}

$('btnVague').addEventListener('click', () => lancerVague(true));
$('btnAuto').addEventListener('click', basculerAuto);
$('bulleAmeliorer').addEventListener('click', ameliorer);
$('bulleVendre').addEventListener('click', vendre);
$('bulleCible').addEventListener('click', changerCible);
$('btnVitesse').addEventListener('click', changerVitesse);
$('btnPause').addEventListener('click', () => basculerPause());
$('btnSon').addEventListener('click', basculerSon);
$('btnReprendre').addEventListener('click', () => basculerPause(false));
$('btnRecommencer').addEventListener('click', () => demarrer(J.terrain, J.diff));
$('btnQuitter').addEventListener('click', retourTerrains);
$('btnRejouer').addEventListener('click', () => demarrer(J.terrain, J.diff));
$('btnTerrains').addEventListener('click', retourTerrains);
$('btnInfini').addEventListener('click', continuerInfini);
document.querySelectorAll('[data-aller]').forEach((b) => b.addEventListener('click', () => montrerVue(b.dataset.aller)));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && J && !J.demo && !J.fini && !J.enPause) basculerPause(true);
});

// ==================== BOUCLE DE JEU ====================
// Le temps écoulé s'accumule dans une réserve, puis on fait autant de pas de 1/60 s que nécessaire :
// le jeu va donc à la même vitesse sur un écran 60 Hz ou 144 Hz.
let dernier = performance.now(), reserve = 0;
function boucle(maintenant) {
  const dt = Math.min(0.25, (maintenant - dernier) / 1000);
  dernier = maintenant;
  if (J && !J.enPause && !J.fini) {
    reserve += dt * J.vitesse;
    let pas = 0;
    while (reserve >= PAS && pas++ < 60) {
      miseAJour(PAS);
      reserve -= PAS;
      if (J.fini) { reserve = 0; break; }
    }
  } else {
    reserve = 0;
  }
  dessiner();
  majInterface();
  requestAnimationFrame(boucle);
}

// Le dernier monde ouvert est proposé en premier
for (let i = MONDES.length - 1; i >= 0; i--) if (mondeOuvert(i)) { mondeChoisi = i; break; }
appliquerFond();
construireBoutique();
construireAide();
demarrerEnLigne();
partieDemo();
montrerVue('vAccueil');
requestAnimationFrame(boucle);
})();
