/* =====================================================================
   DERNIER REMPART — tower defense en JavaScript pur (Canvas 2D + Web Audio)
   ---------------------------------------------------------------------
   Les slimes sortent du portail à gauche et suivent la piste jusqu'au
   Cristal. Le joueur pose des tours à côté de la piste pour les arrêter.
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
const VIES_DEPART = 15;
const DPR = Math.min(2, window.devicePixelRatio || 1);
const mouvementReduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const cv = $('jeu');
const ctx = cv.getContext('2d');
cv.width = W * DPR;
cv.height = H * DPR;

// ==================== LES TERRAINS ====================
// Chaque terrain = une ou plusieurs pistes (listes de points en cases) + une difficulté.
// Le premier point d'une piste est hors du plateau (un portail), le dernier est le Cristal.
// Quand il y a deux portails, les deux pistes se rejoignent et finissent au même Cristal.
const TERRAINS = [
  {
    id: 'vallee', nom: 'La Vallée', niveau: 'facile', vagues: 20, or: 240, pv: 0.8, graine: 11, theme: 'vallee',
    teinte: '#46f2ff', sol: ['#101b40', '#0a1230'],
    chemins: [[[-1, 2], [5, 2], [5, 7], [2, 7], [2, 12], [10, 12], [10, 4], [15, 4], [15, 10], [19, 10], [19, 2], [23, 2]]]
  },
  {
    id: 'marais', nom: 'Les Marais', niveau: 'facile', vagues: 20, or: 230, pv: 1.05, graine: 5, theme: 'marais',
    teinte: '#5dff9b', sol: ['#0b2a2c', '#06181b'],
    chemins: [[[-1, 1], [21, 1], [21, 4], [2, 4], [2, 7], [21, 7], [21, 10], [2, 10], [2, 13], [22, 13]]]
  },
  {
    id: 'canyon', nom: 'Le Canyon', niveau: 'normal', vagues: 20, or: 220, pv: 1.2, graine: 29, theme: 'canyon',
    teinte: '#ff9a3c', sol: ['#2a1236', '#180a22'],
    chemins: [[[-1, 7], [4, 7], [4, 2], [9, 2], [9, 12], [14, 12], [14, 5], [18, 5], [18, 12], [22, 12], [22, 8]]]
  },
  {
    id: 'jumeaux', nom: 'Les Jumeaux', niveau: 'normal', vagues: 20, or: 230, pv: 1.1, graine: 61, theme: 'ruines',
    teinte: '#9d7bff', sol: ['#1a1442', '#0d0a26'],
    chemins: [
      [[-1, 2], [5, 2], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]],
      [[-1, 12], [5, 12], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]]
    ]
  },
  {
    id: 'breche', nom: 'La Brèche', niveau: 'difficile', vagues: 20, or: 240, pv: 1.15, graine: 47, theme: 'breche',
    teinte: '#ff4fb8', sol: ['#1d1040', '#0c0722'],
    chemins: [[[-1, 12], [7, 12], [7, 2], [13, 2], [13, 9], [18, 9], [18, 4], [22, 4]]]
  },
  {
    id: 'volcan', nom: 'Le Volcan', niveau: 'expert', vagues: 20, or: 250, pv: 1.4, graine: 83, theme: 'volcan',
    teinte: '#ff6a3c', sol: ['#2c0c12', '#160608'],
    chemins: [
      [[6, -1], [6, 3], [2, 3], [2, 7], [11, 7], [11, 3], [17, 3], [17, 11], [22, 11], [22, 7]],
      [[6, 15], [6, 11], [2, 11], [2, 7], [11, 7], [11, 3], [17, 3], [17, 11], [22, 11], [22, 7]]
    ]
  }
];
const DELAI_AUTO = 30; // secondes entre deux vagues en mode automatique

// ==================== LES TOURS ====================
const TOURS = {
  laser: {
    nom: 'Laser', cout: 55, ameliorations: [55, 110, 185], couleur: '#46f2ff', max: 6,
    info: 'Tire très vite sur un seul slime. Pas cher : idéal pour commencer. 6 maximum.',
    niveaux: [
      { degats: 7, portee: 120, cadence: 0.4 },
      { degats: 13, portee: 135, cadence: 0.32 },
      { degats: 22, portee: 150, cadence: 0.25 },
      { degats: 36, portee: 170, cadence: 0.19 }
    ]
  },
  canon: {
    nom: 'Canon', cout: 100, ameliorations: [95, 165, 260], couleur: '#ff9a3c', max: 3,
    info: 'Un boulet explosif qui touche tout un groupe. Parfait contre les Blindés. 3 maximum : place-les bien !',
    niveaux: [
      { degats: 24, portee: 105, cadence: 1.3, zone: 48 },
      { degats: 42, portee: 115, cadence: 1.15, zone: 56 },
      { degats: 72, portee: 128, cadence: 1.0, zone: 68 },
      { degats: 120, portee: 140, cadence: 0.85, zone: 80 }
    ]
  },
  givre: {
    nom: 'Givre', cout: 75, ameliorations: [70, 125, 200], couleur: '#9fe8ff', max: 3,
    info: 'Ralentit les slimes touchés. À partir du niveau 3, gèle toute une zone. 3 maximum.',
    niveaux: [
      { degats: 3, portee: 100, cadence: 0.8, ralenti: 0.55, duree: 1.5 },
      { degats: 6, portee: 110, cadence: 0.7, ralenti: 0.45, duree: 1.8 },
      { degats: 10, portee: 125, cadence: 0.6, ralenti: 0.35, duree: 2.2, zone: 50 },
      { degats: 18, portee: 140, cadence: 0.5, ralenti: 0.25, duree: 2.8, zone: 62 }
    ]
  },
  rail: {
    nom: 'Rail', cout: 150, ameliorations: [130, 210, 320], couleur: '#5dff9b', max: 2,
    info: 'Tireur d’élite : très longue portée, gros dégâts, perce les armures. Vise le plus fort. 2 maximum.',
    niveaux: [
      { degats: 45, portee: 190, cadence: 2.2 },
      { degats: 85, portee: 215, cadence: 1.9 },
      { degats: 145, portee: 240, cadence: 1.6 },
      { degats: 240, portee: 270, cadence: 1.35 }
    ]
  },
  phare: {
    nom: 'Phare', cout: 110, ameliorations: [95, 150, 240], couleur: '#ffd166', max: 2,
    info: 'Ne tire pas, mais renforce les tours autour de lui : elles font plus de dégâts. 2 maximum.',
    niveaux: [
      { portee: 95, bonus: 0.2 },
      { portee: 110, bonus: 0.3 },
      { portee: 125, bonus: 0.45 },
      { portee: 145, bonus: 0.65 }
    ]
  },
  mine: {
    nom: 'Mine d’or', cout: 130, ameliorations: [100, 150, 210, 280], couleur: '#ffb347', max: 2,
    info: 'Ne tire pas : creuse son filon et rapporte de l’or au début de chaque vague. Quand le filon est vide, elle s’arrête. Chaque amélioration augmente le gain et remplit le filon. 2 mines maximum.',
    // gain = or par vague ; filon = or ajouté au filon quand la mine atteint ce niveau
    niveaux: [
      { gain: 20, filon: 250 },
      { gain: 32, filon: 220 },
      { gain: 46, filon: 260 },
      { gain: 62, filon: 300 },
      { gain: 80, filon: 340 }
    ]
  }
};
const ORDRE_TOURS = ['laser', 'canon', 'givre', 'rail', 'phare', 'mine'];
const SOUTIEN = ['phare', 'mine']; // tours qui ne tirent pas

// ==================== LES POUVOIRS ====================
const POUVOIRS = {
  meteore: { nom: 'Météore', touche: 'F', recharge: 60, rayon: 75, info: 'Clique sur le plateau : une énorme explosion touche tous les slimes de la zone.' },
  gel: { nom: 'Gel', touche: 'G', recharge: 80, duree: 2.5, info: 'Fige presque tous les slimes pendant 2,5 secondes (les boss sont seulement ralentis).' }
};
const CIBLES = ['premier', 'dernier', 'fort', 'proche'];
const LIBELLES_CIBLE = { premier: 'le premier', dernier: 'le dernier', fort: 'le plus fort', proche: 'le plus proche' };

// ==================== LES SLIMES ====================
const SLIMES = {
  slime:    { nom: 'Slime', pluriel: 'slimes', pv: 30, vitesse: 55, rayon: 13, or: 5, degats: 1, armure: 0, couleur: '#5dff9b', sombre: '#1f9a58', info: 'Le slime de base. Il arrive en nombre.' },
  rapide:   { nom: 'Rapide', pluriel: 'rapides', pv: 18, vitesse: 100, rayon: 10, or: 4, degats: 1, armure: 0, couleur: '#ffe14d', sombre: '#c79a0b', info: 'Fragile mais deux fois plus rapide.' },
  sauteur:  { nom: 'Sauteur', pluriel: 'sauteurs', pv: 34, vitesse: 48, rayon: 12, or: 5, degats: 1, armure: 0, couleur: '#b6ff4d', sombre: '#5f9a12', info: 'Fait de grands bonds en avant toutes les 2 secondes.' },
  blinde:   { nom: 'Blindé', pluriel: 'blindés', pv: 90, vitesse: 38, rayon: 16, or: 10, degats: 2, armure: 4, couleur: '#9d7bff', sombre: '#5a3fb0', info: 'Son casque retire 4 dégâts à chaque coup reçu.' },
  fantome:  { nom: 'Fantôme', pluriel: 'fantômes', pv: 34, vitesse: 62, rayon: 13, or: 7, degats: 1, armure: 0, couleur: '#e6e2ff', sombre: '#8d86c9', info: 'Devient invisible par moments : les tours ne peuvent plus le viser (le Canon le touche quand même).' },
  rageur:   { nom: 'Rageur', pluriel: 'rageurs', pv: 70, vitesse: 40, rayon: 15, or: 8, degats: 2, armure: 1, couleur: '#ff8a3d', sombre: '#b3421a', info: 'Quand il lui reste moins de la moitié de sa vie, il s’énerve et fonce deux fois plus vite.' },
  soigneur: { nom: 'Soigneur', pluriel: 'soigneurs', pv: 55, vitesse: 48, rayon: 14, or: 9, degats: 1, armure: 0, couleur: '#ff7ac8', sombre: '#b8327f', info: 'Soigne les slimes autour de lui. À éliminer en premier !' },
  diviseur: { nom: 'Diviseur', pluriel: 'diviseurs', pv: 60, vitesse: 50, rayon: 15, or: 6, degats: 1, armure: 0, couleur: '#46d9ff', sombre: '#1a7fa8', info: 'Se coupe en deux petits slimes quand il est vaincu.' },
  mini:     { nom: 'Mini', pluriel: 'minis', pv: 16, vitesse: 78, rayon: 9, or: 2, degats: 1, armure: 0, couleur: '#46d9ff', sombre: '#1a7fa8', info: '' },
  boss:     { nom: 'Boss', pluriel: 'boss', pv: 450, vitesse: 30, rayon: 26, or: 60, degats: 6, armure: 0, couleur: '#ff5a6a', sombre: '#a8233a', info: '' }
};

// Un boss différent toutes les 5 vagues (et le Roi à chaque vague 20, 40…)
const BOSS = {
  gluant:  { nom: 'le Gros Gluant', court: 'Gros Gluant', couleur: '#7dff5d', sombre: '#2b8f1c', pv: 1, info: 'Vague 5. Énorme et lent : quand il éclate, il libère quatre slimes.' },
  reine:   { nom: 'la Reine Rose', court: 'Reine Rose', couleur: '#ff7ac8', sombre: '#a8236e', pv: 1, info: 'Vague 10. Pond des minis derrière elle en marchant.' },
  spectre: { nom: 'le Spectre', court: 'Spectre', couleur: '#b48cff', sombre: '#4d2f9e', pv: 0.95, info: 'Vague 15. Se téléporte un peu plus loin sur la piste toutes les 4 secondes.' },
  roi:     { nom: 'le Roi des slimes', court: 'Roi des slimes', couleur: '#ff5a6a', sombre: '#a8233a', pv: 1, info: 'Vague 20. Le plus gros de tous : deux fois, il se protège avec un bouclier et appelle deux blindés.' }
};
function bossDeVague(n) {
  return n % 20 === 0 ? 'roi' : ['gluant', 'reine', 'spectre'][(n / 5 - 1) % 4 % 3];
}

// ==================== SAUVEGARDE ====================
const CLE = 'dernierRempart.v1';
const STATS0 = { parties: 0, victoires: 0, vagues: 0, ennemis: 0, boss: 0, tours: 0, ameliorations: 0, pouvoirs: 0, or: 0, temps: 0, infini: 0 };
// Les fonds d'écran qu'on achète avec les points gagnés en jouant
const FONDS = [
  { id: 'neon', nom: 'Grille néon', prix: 0, info: 'Le fond de départ.' },
  { id: 'aurore', nom: 'Aurore boréale', prix: 40, info: 'Des voiles verts et bleus dans le ciel.' },
  { id: 'coucher', nom: 'Coucher de soleil', prix: 90, info: 'Un grand soleil rétro à l’horizon.' },
  { id: 'ocean', nom: 'Abysses', prix: 150, info: 'Le fond de l’océan, avec ses bulles.' },
  { id: 'galaxie', nom: 'Galaxie', prix: 240, info: 'Une nébuleuse pleine d’étoiles.' },
  { id: 'braise', nom: 'Terre de feu', prix: 350, info: 'Un ciel rouge de volcan.' },
  { id: 'tresor', nom: 'Salle du trésor', prix: 500, info: 'De l’or partout. Pour les meilleurs défenseurs.' }
];
const sauvegarde = chargerSauvegarde();

function chargerSauvegarde() {
  let brut = {};
  try { brut = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { brut = {}; }
  const propre = { son: brut.son !== false, auto: brut.auto !== false, terrains: {}, stats: {}, points: 0, fonds: ['neon'], fond: 'neon' };
  for (const k in STATS0) propre.stats[k] = Math.max(0, Math.floor(Number(brut.stats && brut.stats[k]) || 0));
  TERRAINS.forEach((t) => {
    const r = (brut.terrains && brut.terrains[t.id]) || {};
    propre.terrains[t.id] = {
      etoiles: Math.min(3, Math.max(0, Number(r.etoiles) || 0)),
      meilleurScore: Math.max(0, Number(r.meilleurScore) || 0),
      meilleureVague: Math.max(0, Number(r.meilleureVague) || 0)
    };
  });
  // Points : la première fois, on offre des points pour ce qui a déjà été joué
  if (brut.points === undefined) {
    propre.points = TERRAINS.reduce((s, t) => s + propre.terrains[t.id].etoiles, 0) * 10 + propre.stats.vagues + propre.stats.boss * 5;
  } else {
    propre.points = Math.max(0, Math.floor(Number(brut.points) || 0));
  }
  if (Array.isArray(brut.fonds)) propre.fonds = ['neon', ...brut.fonds.filter((id) => id !== 'neon' && FONDS.some((f) => f.id === id))];
  if (propre.fonds.includes(brut.fond)) propre.fond = brut.fond;
  return propre;
}
function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* navigation privée : tant pis */ }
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
function hexagone(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
}
function ellipse(c, x, y, rx, ry, couleur) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = couleur;
  c.fill();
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
  c.globalAlpha = alpha;
  c.drawImage(img, x - r, y - r, r * 2, r * 2);
  c.restore();
}

// ==================== PRÉPARATION D'UN TERRAIN ====================
function preparerTerrain(t) {
  if (t.pret) return t;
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
    // Le portail est posé au bord du plateau, à l'entrée de la piste
    const a = piste.points[0], b = piste.points[1], l = piste.segments[0];
    piste.portail = { x: a.x + (b.x - a.x) / l * 28, y: a.y + (b.y - a.y) / l * 28, angle: Math.atan2(b.y - a.y, b.x - a.x) };
    return piste;
  });
  const fin = t.pistes[0].points;
  t.cristal = fin[fin.length - 1];

  // Décors : placés au hasard, mais toujours au même endroit grâce à la graine
  const rnd = hasard(t.graine);
  const theme = THEMES[t.theme];
  const surPiste = (c, r) => t.cases.has(c + ',' + r);
  t.decor = new Map();
  const libre = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && !surPiste(c, r) && !t.decor.has(c + ',' + r);
  // Le village à protéger : deux maisons et un puits tout près du Cristal
  const cx = Math.floor(t.cristal.x / T), cy = Math.floor(t.cristal.y / T), proches = [];
  for (let c = cx - 3; c <= cx + 3; c++) {
    for (let r = cy - 3; r <= cy + 3; r++) {
      const d = Math.hypot(c - cx, r - cy);
      if (d >= 1.4 && libre(c, r)) proches.push([d + rnd() * 0.6, c, r]);
    }
  }
  proches.sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, c, r], i) => t.decor.set(c + ',' + r, i < 2 ? 'maison' : 'puits'));
  // Les gros décors du thème (jamais collés à la piste, pour garder les bonnes places aux tours)
  let essais = 0;
  while (t.decor.size < 31 && essais++ < 5000) {
    const c = Math.floor(rnd() * COLS), r = Math.floor(rnd() * ROWS);
    if (!libre(c, r)) continue;
    if (surPiste(c + 1, r) || surPiste(c - 1, r) || surPiste(c, r + 1) || surPiste(c, r - 1)) continue;
    t.decor.set(c + ',' + r, theme.gros[Math.floor(rnd() * theme.gros.length)]);
  }
  // Les petits détails : juste dessinés, on peut construire par-dessus
  t.details = [];
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = rnd() * H, c = Math.floor(x / T), r = Math.floor(y / T);
    if (!surPiste(c, r) && !t.decor.has(c + ',' + r)) t.details.push({ x, y, v: rnd() });
  }
  // Ce qui bouge : lanternes, mares, lave, fumée… et les particules d'ambiance
  t.animes = [];
  for (const [k, type] of t.decor) {
    if (!DECORS_ANIMES.includes(type)) continue;
    const [c, r] = k.split(',').map(Number);
    t.animes.push({ type, x: c * T + T / 2, y: r * T + T / 2, phase: rnd() * 6 });
  }
  t.particules = Array.from({ length: 18 }, () => ({ x: rnd() * W, y: rnd() * H, phase: rnd() * 6, vitesse: 0.4 + rnd() * 0.6 }));
  t.fond = dessinerFond(t, rnd);
  t.pret = true;
  return t;
}

// Position d'un slime qui a parcouru la distance d sur une piste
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

// ==================== DESSIN DU FOND (une seule fois par terrain) ====================
function dessinerFond(t, rnd) {
  const f = document.createElement('canvas');
  f.width = W * DPR;
  f.height = H * DPR;
  const g = f.getContext('2d');
  g.scale(DPR, DPR);

  const sol = g.createLinearGradient(0, 0, 0, H);
  sol.addColorStop(0, t.sol[0]);
  sol.addColorStop(1, t.sol[1]);
  g.fillStyle = sol;
  g.fillRect(0, 0, W, H);

  const neb = g.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, W * 0.6);
  neb.addColorStop(0, rgba(t.teinte, 0.12));
  neb.addColorStop(1, rgba(t.teinte, 0));
  g.fillStyle = neb;
  g.fillRect(0, 0, W, H);

  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      if ((c + r) % 2) { g.fillStyle = 'rgba(255,255,255,.018)'; g.fillRect(c * T, r * T, T, T); }
    }
  }
  g.strokeStyle = 'rgba(140,130,255,.07)';
  g.lineWidth = 1;
  g.beginPath();
  for (let c = 1; c < COLS; c++) { g.moveTo(c * T + 0.5, 0); g.lineTo(c * T + 0.5, H); }
  for (let r = 1; r < ROWS; r++) { g.moveTo(0, r * T + 0.5); g.lineTo(W, r * T + 0.5); }
  g.stroke();

  for (let i = 0; i < 140; i++) {
    g.fillStyle = rgba(i % 3 ? t.teinte : '#ffffff', 0.12 + rnd() * 0.18);
    g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
  }

  for (const d of t.details) dessinerDetail(g, THEMES[t.theme].detail, d.x, d.y, d.v, t.teinte);

  // La piste : une ombre, un contour néon, puis le revêtement (toutes les pistes dans un seul tracé)
  const trace = () => {
    g.beginPath();
    t.pistes.forEach((piste) => piste.points.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))));
  };
  g.lineJoin = 'round';
  g.lineCap = 'round';
  trace(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 48; g.stroke();
  g.save();
  g.shadowColor = t.teinte;
  g.shadowBlur = 22;
  trace(); g.strokeStyle = rgba(t.teinte, 0.6); g.lineWidth = 38; g.stroke();
  g.restore();
  trace(); g.strokeStyle = '#100d2c'; g.lineWidth = 34; g.stroke();
  trace(); g.strokeStyle = '#1b1746'; g.lineWidth = 28; g.stroke();
  g.setLineDash([2, 16]);
  trace(); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2; g.stroke();
  g.setLineDash([]);

  // Les décors du haut sont dessinés d'abord, pour que ceux du bas passent devant
  [...t.decor].map(([k, type]) => { const [c, r] = k.split(',').map(Number); return { type, x: c * T + T / 2, y: r * T + T / 2 }; })
    .sort((a, b) => a.y - b.y)
    .forEach((d) => dessinerDecor(g, d.type, d.x, d.y, rnd, t.teinte));

  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.9);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  return f;
}

// ==================== LES DÉCORS ====================
// Chaque terrain a son thème. Les gros décors occupent une case (on ne peut pas construire dessus),
// les petits détails sont seulement dessinés sur le sol.
const THEMES = {
  vallee: { gros: ['arbre', 'arbre', 'champignons', 'lanterne', 'roc', 'fleurs', 'arbre', 'fleurs', 'buisson', 'souche', 'buisson'], detail: 'herbe', ambiance: 'lucioles' },
  marais: { gros: ['mare', 'mare', 'roseaux', 'tronc', 'champignons', 'roseaux', 'arbre', 'souche', 'buisson'], detail: 'roseau', ambiance: 'lucioles' },
  canyon: { gros: ['roc', 'roc', 'cactus', 'cactus', 'cristal', 'tronc', 'stalagmite', 'geode'], detail: 'cailloux', ambiance: 'poussiere' },
  ruines: { gros: ['colonne', 'colonne', 'statue', 'mur', 'arbre', 'lanterne', 'buisson', 'souche'], detail: 'dalles', ambiance: 'lucioles' },
  breche: { gros: ['cristal', 'cristal', 'mur', 'roc', 'statue', 'champignons', 'geode', 'geode'], detail: 'eclats', ambiance: 'etincelles' },
  volcan: { gros: ['lave', 'lave', 'fumerolle', 'obsidienne', 'roc', 'fumerolle', 'stalagmite'], detail: 'braises', ambiance: 'braises' }
};
const DECORS_ANIMES = ['lanterne', 'mare', 'lave', 'fumerolle', 'statue', 'maison', 'champignons', 'geode'];

function dessinerDetail(g, type, x, y, v, teinte) {
  g.save();
  g.lineCap = 'round';
  if (type === 'herbe') {
    g.strokeStyle = 'rgba(93,220,140,.32)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x - 2, y - 6);
    g.moveTo(x + 2, y); g.lineTo(x + 3, y - 7);
    g.moveTo(x + 4, y); g.lineTo(x + 7, y - 5);
    g.stroke();
    if (v < 0.25) {
      g.fillStyle = v < 0.12 ? 'rgba(255,122,200,.8)' : 'rgba(255,225,77,.8)';
      g.beginPath(); g.arc(x + 3, y - 8, 1.8, 0, TAU); g.fill();
    }
  } else if (type === 'roseau') {
    g.strokeStyle = 'rgba(93,200,140,.35)';
    g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1, y - 9); g.moveTo(x + 3, y); g.lineTo(x + 4, y - 7); g.stroke();
    if (v < 0.4) { g.fillStyle = 'rgba(160,110,60,.7)'; g.fillRect(x - 2, y - 12, 2, 4); }
  } else if (type === 'cailloux') {
    ellipse(g, x, y, 3 + v * 3, 2 + v * 2, 'rgba(20,10,30,.45)');
    ellipse(g, x - 0.5, y - 0.8, 2 + v * 2, 1.2 + v, 'rgba(255,190,140,.12)');
  } else if (type === 'dalles') {
    g.translate(x, y);
    g.rotate((v - 0.5) * 0.5);
    g.strokeStyle = 'rgba(200,190,255,.08)';
    g.lineWidth = 1;
    g.strokeRect(-8, -6, 16, 12);
    if (v < 0.5) { g.beginPath(); g.moveTo(-3, -6); g.lineTo(0, 0); g.lineTo(-2, 6); g.stroke(); }
  } else if (type === 'eclats') {
    g.translate(x, y);
    g.rotate(v * 3);
    g.fillStyle = rgba(v < 0.5 ? teinte : '#46f2ff', 0.35);
    g.beginPath(); g.moveTo(0, -4); g.lineTo(2, 0); g.lineTo(0, 4); g.lineTo(-2, 0); g.closePath(); g.fill();
  } else if (type === 'braises') {
    ellipse(g, x, y, 4, 2.5, 'rgba(10,4,6,.45)');
    g.fillStyle = v < 0.5 ? 'rgba(255,106,26,.55)' : 'rgba(255,200,80,.45)';
    g.beginPath(); g.arc(x + 1, y - 1, 1.4, 0, TAU); g.fill();
  }
  g.restore();
}

function dessinerDecor(g, type, x, y, rnd, teinte) {
  if (type !== 'mare' && type !== 'lave') ellipse(g, x + 2, y + 12, 15, 5, 'rgba(0,0,0,.35)');
  g.save();
  if (type === 'cristal') {
    const coul = rnd() < 0.5 ? '#46f2ff' : '#ff4fb8';
    g.shadowColor = coul;
    g.shadowBlur = 14;
    [[-7, 8, 6, 20, -0.25], [6, 9, 5, 15, 0.3], [0, 10, 7, 26, 0]].forEach(([dx, dy, l, h, a]) => {
      g.save();
      g.translate(x + dx, y + dy);
      g.rotate(a);
      g.beginPath();
      g.moveTo(0, -h); g.lineTo(l, -h * 0.35); g.lineTo(0, 0); g.lineTo(-l, -h * 0.35);
      g.closePath();
      const d = g.createLinearGradient(-l, -h, l, 0);
      d.addColorStop(0, '#ffffff');
      d.addColorStop(0.45, coul);
      d.addColorStop(1, rgba(coul, 0.35));
      g.fillStyle = d;
      g.fill();
      g.restore();
    });
  } else if (type === 'roc') {
    ellipse(g, x, y + 4, 15, 11, '#1e1a44');
    ellipse(g, x - 2, y, 12, 8, '#2e2966');
    ellipse(g, x - 5, y - 3, 5, 3, '#4a4396');
    g.beginPath();
    g.ellipse(x, y + 4, 15, 11, 0, Math.PI * 1.05, Math.PI * 1.95);
    g.strokeStyle = rgba(teinte, 0.35);
    g.lineWidth = 1.5;
    g.stroke();
  } else if (type === 'arbre') {
    g.fillStyle = '#2a1f3f';
    g.fillRect(x - 2.5, y, 5, 12);
    g.shadowColor = '#3ef0c8';
    g.shadowBlur = 10;
    [[0, -8, 12, '#1f8a7a'], [-8, -1, 8, '#1f8a7a'], [8, -1, 8, '#1f8a7a'], [-3, -11, 6, '#3ef0c8']].forEach(([dx, dy, r, col]) => {
      g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fillStyle = col; g.fill();
    });
  } else if (type === 'maison') {
    g.fillStyle = '#2b2350';
    g.fillRect(x - 13, y - 4, 26, 18);
    g.fillStyle = '#3a3070';
    g.fillRect(x - 13, y - 4, 26, 3);
    g.beginPath();
    g.moveTo(x - 17, y - 3); g.lineTo(x, y - 18); g.lineTo(x + 17, y - 3);
    g.closePath();
    g.fillStyle = rnd() < 0.5 ? '#c0395a' : '#3a6fd0';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.25)';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - 17, y - 3); g.lineTo(x, y - 18); g.lineTo(x + 17, y - 3); g.stroke();
    g.fillStyle = '#140f2a';
    g.fillRect(x - 8, y + 4, 6, 10);
    g.fillStyle = '#ffd166';
    g.fillRect(x + 3, y + 1, 6, 6);
    g.fillStyle = '#2b2350';
    g.fillRect(x + 5.5, y + 1, 1, 6);
  } else if (type === 'lanterne') {
    g.fillStyle = '#3a3360';
    g.fillRect(x - 5, y + 9, 10, 4);
    g.fillRect(x - 1.5, y - 12, 3, 22);
    g.fillStyle = '#2a2340';
    g.fillRect(x - 5.5, y - 21, 11, 2);
    g.fillStyle = '#ffd166';
    g.shadowColor = '#ffd166';
    g.shadowBlur = 12;
    g.fillRect(x - 4, y - 19, 8, 8);
  } else if (type === 'champignons') {
    [[-7, 4, 6, '#46f2ff'], [5, 7, 5, '#ff4fb8'], [0, -3, 8, '#9d7bff']].forEach(([dx, dy, r, col]) => {
      g.fillStyle = '#e8e4ff';
      g.fillRect(x + dx - r * 0.25, y + dy - r * 0.2, r * 0.5, r * 1.1);
      g.save();
      g.shadowColor = col;
      g.shadowBlur = 12;
      g.beginPath(); g.ellipse(x + dx, y + dy - r * 0.2, r, r * 0.7, 0, Math.PI, TAU); g.closePath();
      g.fillStyle = col; g.fill();
      g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.beginPath(); g.arc(x + dx - r * 0.35, y + dy - r * 0.55, r * 0.15, 0, TAU); g.arc(x + dx + r * 0.3, y + dy - r * 0.45, r * 0.12, 0, TAU); g.fill();
    });
  } else if (type === 'fleurs') {
    g.strokeStyle = '#2f9e5a';
    g.lineWidth = 1.5;
    const fl = [[-9, 2, '#ff7ac8'], [-2, -6, '#ffe14d'], [6, 0, '#46f2ff'], [0, 7, '#ff7ac8'], [9, 8, '#ffe14d'], [-8, 10, '#c77dff']];
    fl.forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx, y + dy + 6); g.stroke(); });
    fl.forEach(([dx, dy, col]) => {
      g.fillStyle = col;
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5;
        g.beginPath(); g.arc(x + dx + Math.cos(a) * 2.4, y + dy + Math.sin(a) * 2.4, 1.9, 0, TAU); g.fill();
      }
      g.fillStyle = '#fff6c8';
      g.beginPath(); g.arc(x + dx, y + dy, 1.5, 0, TAU); g.fill();
    });
  } else if (type === 'mare') {
    const d = g.createRadialGradient(x - 3, y - 2, 2, x, y, 18);
    d.addColorStop(0, '#2a8fb0');
    d.addColorStop(1, '#0c3550');
    g.beginPath(); g.ellipse(x, y + 2, 18, 13, 0, 0, TAU);
    g.fillStyle = d; g.fill();
    g.strokeStyle = 'rgba(140,240,255,.35)'; g.lineWidth = 1.5; g.stroke();
    [[-7, -1, 5], [6, 5, 4]].forEach(([dx, dy, r]) => {
      g.beginPath(); g.moveTo(x + dx, y + dy); g.arc(x + dx, y + dy, r, 0.4, TAU - 0.2); g.closePath();
      g.fillStyle = '#2fae6a'; g.fill();
    });
    g.fillStyle = '#ff9ed6';
    g.beginPath(); g.arc(x - 7, y - 2, 1.8, 0, TAU); g.fill();
  } else if (type === 'roseaux') {
    for (let i = 0; i < 7; i++) {
      const dx = -10 + i * 3.3, h = 14 + ((i * 7) % 5) * 3;
      g.strokeStyle = '#3f9a5a';
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x + dx, y + 10); g.quadraticCurveTo(x + dx + 2, y + 10 - h / 2, x + dx + (i % 2 ? 2 : -1), y + 10 - h); g.stroke();
      if (i % 2 === 0) ellipse(g, x + dx - 0.5, y + 10 - h + 1, 1.8, 4, '#8a5a2b');
    }
  } else if (type === 'tronc') {
    g.translate(x, y + 4);
    g.rotate(-0.15);
    g.fillStyle = '#4a2f25';
    g.fillRect(-15, -6, 26, 12);
    g.fillStyle = '#5e3c2c';
    g.fillRect(-15, -6, 26, 4);
    g.beginPath(); g.ellipse(11, 0, 4.5, 6, 0, 0, TAU); g.fillStyle = '#b38455'; g.fill();
    g.strokeStyle = '#6b4226'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(11, 0, 2.5, 3.5, 0, 0, TAU); g.stroke();
    g.fillStyle = '#2fae6a';
    g.beginPath(); g.arc(-8, -6, 2.5, 0, TAU); g.arc(-3, -7, 2, 0, TAU); g.fill();
  } else if (type === 'cactus') {
    g.shadowColor = '#5dff9b';
    g.shadowBlur = 8;
    g.fillStyle = '#2b9a5e';
    const tige = (px, py, w, h) => { g.beginPath(); g.roundRect ? g.roundRect(px, py, w, h, w / 2) : g.rect(px, py, w, h); g.fill(); };
    tige(x - 4, y - 16, 8, 28);
    tige(x - 12, y - 8, 6, 12);
    tige(x - 12, y - 1, 10, 5);
    tige(x + 6, y - 12, 6, 10);
    tige(x + 2, y - 4, 10, 5);
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,.45)';
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 1 + (i % 2) * 2, y - 12 + i * 5, 0.8, 0, TAU); g.fill(); }
    g.fillStyle = '#ff7ac8';
    g.beginPath(); g.arc(x, y - 17, 2.5, 0, TAU); g.fill();
  } else if (type === 'colonne') {
    const casse = rnd() < 0.4, h = casse ? 16 : 28;
    g.fillStyle = '#3a3570';
    g.fillRect(x - 9, y + 6, 18, 5);
    const d = g.createLinearGradient(x - 6, 0, x + 6, 0);
    d.addColorStop(0, '#a29dd0'); d.addColorStop(1, '#5a5590');
    g.fillStyle = d;
    g.fillRect(x - 6, y + 6 - h, 12, h);
    g.strokeStyle = 'rgba(30,20,60,.4)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x - 2, y + 6 - h); g.lineTo(x - 2, y + 6); g.moveTo(x + 2, y + 6 - h); g.lineTo(x + 2, y + 6); g.stroke();
    if (casse) {
      g.fillStyle = '#5a5590';
      g.beginPath(); g.moveTo(x - 6, y - 10); g.lineTo(x - 1, y - 14); g.lineTo(x + 2, y - 9); g.lineTo(x + 6, y - 12); g.lineTo(x + 6, y - 10); g.closePath(); g.fill();
      ellipse(g, x + 11, y + 9, 3.5, 2.5, '#5a5590');
    } else {
      g.fillStyle = '#b6b1e0';
      g.fillRect(x - 8, y - 24, 16, 4);
    }
  } else if (type === 'statue') {
    g.fillStyle = '#2a2550';
    g.fillRect(x - 9, y + 6, 18, 6);
    g.beginPath(); g.moveTo(x - 7, y + 6); g.lineTo(x - 5, y - 16); g.lineTo(x, y - 22); g.lineTo(x + 5, y - 16); g.lineTo(x + 7, y + 6); g.closePath();
    g.fillStyle = '#4a4580'; g.fill();
    g.strokeStyle = rgba(teinte, 0.9); g.lineWidth = 1.6;
    g.shadowColor = teinte; g.shadowBlur = 8;
    g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x, y - 2); g.moveTo(x - 3, y - 10); g.lineTo(x + 3, y - 6); g.moveTo(x + 3, y - 10); g.lineTo(x - 3, y - 6); g.stroke();
  } else if (type === 'mur') {
    g.fillStyle = '#3b3570';
    const hauts = [12, 18, 9, 15, 6];
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < hauts[i] / 6; j++) {
        g.fillStyle = (i + j) % 2 ? '#4a4380' : '#3b3570';
        g.fillRect(x - 15 + i * 6, y + 8 - (j + 1) * 6, 5.5, 5.5);
      }
    }
    ellipse(g, x + 12, y + 10, 3, 2, '#4a4380');
    ellipse(g, x - 14, y + 11, 2.5, 1.8, '#4a4380');
  } else if (type === 'lave') {
    g.beginPath(); g.ellipse(x, y + 2, 18, 13, 0, 0, TAU);
    g.fillStyle = '#2a0c08'; g.fill();
    const d = g.createRadialGradient(x, y + 1, 1, x, y + 2, 15);
    d.addColorStop(0, '#ffe08a'); d.addColorStop(0.45, '#ff7a1a'); d.addColorStop(1, '#a8200a');
    g.beginPath(); g.ellipse(x, y + 2, 15, 10, 0, 0, TAU);
    g.fillStyle = d; g.fill();
    g.fillStyle = 'rgba(40,10,6,.7)';
    [[-6, -1, 4, 2.5], [5, 5, 3.5, 2], [7, -3, 2.5, 1.5]].forEach(([dx, dy, rx, ry]) => { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0.4, 0, TAU); g.fill(); });
  } else if (type === 'fumerolle') {
    g.beginPath(); g.moveTo(x - 15, y + 10); g.quadraticCurveTo(x - 6, y - 8, x, y - 9); g.quadraticCurveTo(x + 6, y - 8, x + 15, y + 10); g.closePath();
    g.fillStyle = '#2a1a1e'; g.fill();
    g.strokeStyle = 'rgba(255,106,60,.35)'; g.lineWidth = 1.2; g.stroke();
    ellipse(g, x, y - 7, 5, 2.2, '#ff6a1a');
  } else if (type === 'buisson') {
    [[-7, 3, 8], [6, 4, 8], [0, -3, 9]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fillStyle = '#1d6f5a'; g.fill(); });
    [[-8, 0, 4], [3, -6, 4], [7, 2, 3]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fillStyle = '#2fae7a'; g.fill(); });
    g.fillStyle = '#ff5a6a';
    [[-3, 3], [5, -1], [1, 7], [-7, -3]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx, y + dy, 1.6, 0, TAU); g.fill(); });
  } else if (type === 'souche') {
    ellipse(g, x, y + 7, 11, 5, '#3a2618');
    g.fillStyle = '#4a2f25';
    g.fillRect(x - 11, y - 2, 22, 9);
    ellipse(g, x, y - 2, 11, 5, '#b38455');
    g.strokeStyle = '#6b4226';
    g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y - 2, 6, 2.6, 0, 0, TAU); g.stroke();
    g.beginPath(); g.ellipse(x, y - 2, 2.5, 1.1, 0, 0, TAU); g.stroke();
    g.fillStyle = '#e8e4ff';
    g.fillRect(x + 9, y + 2, 2, 4);
    g.beginPath(); g.ellipse(x + 10, y + 2, 3.5, 2.4, 0, Math.PI, TAU); g.fillStyle = '#ff7ac8'; g.fill();
  } else if (type === 'puits') {
    ellipse(g, x, y + 7, 13, 6, '#3b3570');
    ellipse(g, x, y + 4, 13, 6, '#5a5590');
    ellipse(g, x, y + 4, 9, 4, '#0a1630');
    g.fillStyle = '#6b4226';
    g.fillRect(x - 12, y - 16, 3, 20);
    g.fillRect(x + 9, y - 16, 3, 20);
    g.beginPath(); g.moveTo(x - 15, y - 15); g.lineTo(x, y - 23); g.lineTo(x + 15, y - 15); g.closePath();
    g.fillStyle = '#c0395a'; g.fill();
    g.strokeStyle = '#d6c9a8'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y - 15); g.lineTo(x, y - 4); g.stroke();
    g.fillStyle = '#8a5a2b';
    g.fillRect(x - 2.5, y - 5, 5, 4);
  } else if (type === 'geode') {
    ellipse(g, x, y + 4, 14, 10, '#2a2050');
    ellipse(g, x, y + 3, 10, 7, '#140c2a');
    g.shadowColor = '#c77dff';
    g.shadowBlur = 10;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU, px = x + Math.cos(a) * 6, py = y + 3 + Math.sin(a) * 4;
      g.beginPath(); g.moveTo(px, py - 4); g.lineTo(px + 2, py); g.lineTo(px, py + 2); g.lineTo(px - 2, py); g.closePath();
      g.fillStyle = i % 2 ? '#c77dff' : '#ff4fb8'; g.fill();
    }
  } else if (type === 'stalagmite') {
    [[-7, 10, 5, 16], [5, 10, 6, 24], [0, 12, 4, 12]].forEach(([dx, dy, l, h]) => {
      g.beginPath(); g.moveTo(x + dx - l, y + dy); g.lineTo(x + dx, y + dy - h); g.lineTo(x + dx + l, y + dy); g.closePath();
      const d = g.createLinearGradient(x + dx - l, 0, x + dx + l, 0);
      d.addColorStop(0, '#8a6a7a'); d.addColorStop(1, '#3a2a3a');
      g.fillStyle = d; g.fill();
    });
  } else if (type === 'obsidienne') {
    [[-6, 8, 5, 18, -0.2], [5, 9, 4, 13, 0.35], [0, 10, 6, 22, 0.05]].forEach(([dx, dy, l, h, a]) => {
      g.save();
      g.translate(x + dx, y + dy);
      g.rotate(a);
      g.beginPath(); g.moveTo(0, -h); g.lineTo(l, -h * 0.4); g.lineTo(0, 0); g.lineTo(-l, -h * 0.4); g.closePath();
      g.fillStyle = '#140a1c'; g.fill();
      g.strokeStyle = '#9d7bff'; g.lineWidth = 1.2; g.stroke();
      g.restore();
    });
  }
  g.restore();
}

// Les décors vivants, dessinés à chaque image : lumières, rides sur l'eau, fumée, lucioles…
function dessinerAmbiance(c, t, temps) {
  for (const a of t.animes) {
    const s = Math.sin(temps * 2.4 + a.phase);
    if (a.type === 'lanterne') lueur(c, a.x, a.y - 15, '#ffd166', 28 + s * 3, 0.5);
    else if (a.type === 'maison') lueur(c, a.x + 6, a.y + 4, '#ffd166', 14, 0.55 + s * 0.15);
    else if (a.type === 'champignons') lueur(c, a.x, a.y, '#9d7bff', 22, 0.25 + s * 0.1);
    else if (a.type === 'statue') lueur(c, a.x, a.y - 8, t.teinte, 20, 0.3 + s * 0.2);
    else if (a.type === 'geode') lueur(c, a.x, a.y + 3, '#c77dff', 18, 0.25 + s * 0.15);
    else if (a.type === 'lave') {
      lueur(c, a.x, a.y + 2, '#ff6a1a', 30 + s * 4, 0.45);
      const k = (temps * 0.7 + a.phase) % 1;
      c.fillStyle = rgba('#ffe08a', 0.8 * (1 - k));
      c.beginPath(); c.arc(a.x + Math.sin(a.phase * 7) * 6, a.y + 2, 1.5 + k * 2.5, 0, TAU); c.fill();
    } else if (a.type === 'mare') {
      const k = (temps * 0.45 + a.phase) % 1;
      c.strokeStyle = rgba('#b5f0ff', 0.4 * (1 - k));
      c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(a.x + 4, a.y + 1, 3 + k * 9, (3 + k * 9) * 0.6, 0, 0, TAU); c.stroke();
    } else if (a.type === 'fumerolle') {
      lueur(c, a.x, a.y - 7, '#ff6a1a', 14, 0.5);
      for (let i = 0; i < 3; i++) {
        const k = (temps * 0.35 + a.phase + i / 3) % 1;
        c.fillStyle = 'rgba(140,120,140,' + (0.3 * (1 - k)).toFixed(3) + ')';
        c.beginPath(); c.arc(a.x + Math.sin(k * 5 + a.phase) * 4, a.y - 10 - k * 36, 3 + k * 8, 0, TAU); c.fill();
      }
    }
  }
  const style = THEMES[t.theme].ambiance;
  for (const p of t.particules) {
    if (style === 'lucioles') {
      const x = p.x + Math.sin(temps * p.vitesse + p.phase) * 30, y = p.y + Math.cos(temps * p.vitesse * 0.8 + p.phase) * 20;
      const al = 0.3 + 0.35 * Math.sin(temps * 3 + p.phase * 4);
      if (al > 0.05) lueur(c, x, y, '#d9ff7a', 7, al);
    } else if (style === 'poussiere') {
      const x = (p.x + temps * 14 * p.vitesse) % W, y = p.y + Math.sin(temps + p.phase) * 8;
      c.fillStyle = 'rgba(255,207,154,.18)';
      c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill();
    } else if (style === 'etincelles') {
      const al = Math.max(0, Math.sin(temps * 2 + p.phase * 5));
      if (al > 0.6) lueur(c, p.x, p.y, t.teinte, 6, (al - 0.6) * 2);
    } else if (style === 'braises') {
      const y = ((p.y - temps * 22 * p.vitesse) % H + H) % H, x = p.x + Math.sin(temps * 2 + p.phase) * 6;
      lueur(c, x, y, '#ff8a3c', 4, 0.7);
    }
  }
}

// ==================== DESSIN DES TOURS ====================
function dessinerTour(c, type, x, y, angle, niveau, temps, recul, eclat) {
  const coul = TOURS[type].couleur;
  ellipse(c, x + 2, y + 14, 17, 6, 'rgba(0,0,0,.4)');
  lueur(c, x, y, coul, 30, 0.2 + niveau * 0.07);
  hexagone(c, x, y + 3, 17);
  c.fillStyle = '#0b0a22';
  c.fill();
  hexagone(c, x, y, 17);
  const plaque = c.createLinearGradient(x, y - 17, x, y + 17);
  plaque.addColorStop(0, '#2f2878');
  plaque.addColorStop(1, '#130f36');
  c.fillStyle = plaque;
  c.fill();
  c.strokeStyle = rgba(coul, 0.9);
  c.lineWidth = 2;
  c.stroke();
  hexagone(c, x, y, 11.5);
  c.fillStyle = '#261f5e';
  c.fill();
  // Petits rivets lumineux aux coins du socle
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    c.beginPath(); c.arc(x + Math.cos(a) * 14.5, y + Math.sin(a) * 14.5, 1.3, 0, TAU);
    c.fillStyle = rgba(coul, 0.55 + 0.45 * Math.sin(temps * 3 + i)); c.fill();
  }
  // Au niveau 3, la tour gagne un anneau doré, et un deuxième au niveau 4 (le maximum)
  if (niveau >= 2) {
    hexagone(c, x, y, 20.5);
    c.strokeStyle = rgba('#ffd166', 0.85);
    c.lineWidth = 1.6;
    c.stroke();
  }
  if (niveau >= 3) {
    lueur(c, x, y, '#ffd166', 34, 0.22);
    hexagone(c, x, y, 23.5);
    c.strokeStyle = rgba('#ffd166', 0.45);
    c.lineWidth = 1.2;
    c.stroke();
  }

  c.save();
  c.translate(x, y);
  if (type === 'laser') {
    c.rotate(angle);
    c.fillStyle = '#d8fbff';
    c.fillRect(2, -2.5, 16 - recul * 3, 5);
    c.fillStyle = coul;
    c.fillRect(14 - recul * 3, -3.5, 5, 7);
    c.beginPath(); c.arc(0, 0, 7.5, 0, TAU);
    c.fillStyle = '#2b2470'; c.fill();
    c.strokeStyle = coul; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.arc(0, 0, 3.2, 0, TAU);
    c.fillStyle = coul; c.fill();
  } else if (type === 'canon') {
    c.rotate(angle);
    c.translate(-recul * 5, 0);
    c.fillStyle = '#3b3556'; c.fillRect(0, -6, 18, 12);
    c.fillStyle = coul; c.fillRect(6, -6, 3, 12);
    c.fillStyle = '#211d33'; c.fillRect(16, -7, 4, 14);
    c.beginPath(); c.arc(0, 0, 9.5, 0, TAU);
    c.fillStyle = '#2e2845'; c.fill();
    c.strokeStyle = coul; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.arc(-2, -2, 4, 0, TAU);
    c.fillStyle = '#4a4370'; c.fill();
  } else if (type === 'givre') {
    c.rotate(temps * 0.8);
    c.strokeStyle = '#e4f9ff';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
      c.moveTo(0, 0); c.lineTo(ca * 11, sa * 11);
      const bx = ca * 7, by = sa * 7;
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + 0.8) * 3.5, by + Math.sin(a + 0.8) * 3.5);
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - 0.8) * 3.5, by + Math.sin(a - 0.8) * 3.5);
    }
    c.stroke();
    c.beginPath(); c.arc(0, 0, 3.6, 0, TAU);
    c.fillStyle = coul; c.fill();
  } else if (type === 'phare') {
    c.save();
    c.rotate(temps * 1.2);
    const faisceau = c.createLinearGradient(0, 0, 34, 0);
    faisceau.addColorStop(0, rgba(coul, 0.55));
    faisceau.addColorStop(1, rgba(coul, 0));
    c.fillStyle = faisceau;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(34, -9); c.lineTo(34, 9); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = '#e8e2ff';
    c.beginPath(); c.moveTo(-6, 9); c.lineTo(-4, -8); c.lineTo(4, -8); c.lineTo(6, 9); c.closePath(); c.fill();
    c.fillStyle = '#c0395a';
    c.fillRect(-5, 1, 10, 3);
    c.fillRect(-4.5, -5, 9, 2.5);
    lueur(c, 0, -11, coul, 14 + Math.sin(temps * 4) * 2, 0.9);
    c.beginPath(); c.arc(0, -11, 3.5, 0, TAU);
    c.fillStyle = '#fff6c8'; c.fill();
  } else if (type === 'mine') {
    c.fillStyle = '#3a2a1e';
    c.beginPath(); c.moveTo(-10, 8); c.lineTo(-7, -4); c.lineTo(7, -4); c.lineTo(10, 8); c.closePath(); c.fill();
    c.fillStyle = '#140f22';
    c.beginPath(); c.arc(0, 4, 5, Math.PI, TAU); c.lineTo(5, 8); c.lineTo(-5, 8); c.closePath(); c.fill();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-7, -4); c.lineTo(7, -4); c.stroke();
    const saut = Math.abs(Math.sin(temps * 3)) * 3;
    c.fillStyle = coul;
    c.beginPath(); c.ellipse(0, -9 - saut, 4.5, 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = '#a8600c'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#a8600c';
    c.font = "bold 7px 'Arial Black', sans-serif";
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('$', 0, -8.6 - saut);
  } else if (type === 'rail') {
    c.rotate(angle);
    c.translate(-recul * 4, 0);
    c.fillStyle = '#2b2550';
    c.fillRect(-7, -6, 14, 12);
    c.fillStyle = '#d6ffe6';
    c.fillRect(0, -4.5, 23, 2.5);
    c.fillRect(0, 2, 23, 2.5);
    c.fillStyle = rgba(coul, 0.8 - recul * 0.5);
    c.fillRect(2, -1.5, 19, 3);
    c.strokeStyle = coul;
    c.lineWidth = 1.5;
    c.strokeRect(-7, -6, 14, 12);
    c.beginPath(); c.arc(0, 0, 3, 0, TAU);
    c.fillStyle = coul; c.fill();
  }
  c.restore();

  // Éclair au bout du canon au moment du tir, et pluie de pièces pour la Mine
  if (eclat > 0 && !SOUTIEN.includes(type)) {
    const l = type === 'rail' ? 25 : type === 'canon' ? 21 : 19;
    lueur(c, x + Math.cos(angle) * l, y + Math.sin(angle) * l, type === 'givre' ? '#e4f9ff' : coul, 14 + eclat * 70, Math.min(1, eclat * 8));
  }
  if (type === 'mine' && eclat > 0) lueur(c, x, y - 9, '#ffd166', 30, eclat);

  for (let i = 0; i <= niveau; i++) {
    const ecart = niveau > 3 ? 5.5 : 7, px = x + (i - niveau / 2) * ecart, py = y + 20;
    c.beginPath();
    const q = niveau > 3 ? 2.6 : 3.2;
    c.moveTo(px, py - q); c.lineTo(px + q, py); c.lineTo(px, py + q); c.lineTo(px - q, py);
    c.closePath();
    c.fillStyle = '#ffd166'; c.fill();
    c.strokeStyle = '#6b420c'; c.lineWidth = 1; c.stroke();
  }
}

// ==================== DESSIN DES SLIMES ====================
function rayonDe(s) {
  return SLIMES[s.type].rayon * (s.geant ? 1.3 : 1);
}
function dessinerSlime(c, s) {
  const k = SLIMES[s.type], b = s.boss ? BOSS[s.boss] : null, r = rayonDe(s);
  const enRage = s.type === 'rageur' && s.rage;
  const base = b ? b.couleur : enRage ? '#ff4a3d' : k.couleur, sombre = b ? b.sombre : enRage ? '#a8201a' : k.sombre;
  const coul = s.lent > 0 ? '#b5f0ff' : base;
  const bob = Math.sin(s.anim * (enRage ? 16 : 8));
  const haut = s.saut > 0 ? Math.sin(s.saut / 0.35 * Math.PI) * 16 : 0; // hauteur du bond du Sauteur
  const ecrase = s.ecrase || 0;
  s.ecrase = Math.max(0, ecrase - 0.12);
  const fantome = s.type === 'fantome' ? (s.cache > 0 ? 0.18 : 0.8) : 1;

  ellipse(c, s.x, s.y + r * 0.8, r * (0.95 - haut / 60), r * 0.32, 'rgba(0,0,0,.4)');
  c.save();
  c.globalAlpha = fantome;
  lueur(c, s.x, s.y - haut, coul, r * 2.1, b ? 0.45 : 0.3);
  c.translate(s.x, s.y - haut);
  c.scale(1 + bob * 0.06 + ecrase * 0.12, 1 - bob * 0.06 - ecrase * 0.1);

  // Le corps : un dégradé arrondi, un contour sombre et un reflet
  const corps = (rx, ry) => {
    c.beginPath();
    if (s.type === 'fantome') {
      c.moveTo(-rx, 0); c.arc(0, 0, rx, Math.PI, TAU); c.lineTo(rx, ry * 0.9);
      for (let i = 0; i < 4; i++) { const x0 = rx - (i + 0.5) * rx / 2; c.quadraticCurveTo(x0, ry * (0.55 + 0.25 * Math.sin(s.anim * 6 + i)), x0 - rx / 4, ry * 0.9); }
      c.closePath();
    } else {
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
    }
  };
  corps(r + 1.5, r * 0.85 + 1.5);
  c.fillStyle = 'rgba(10,6,30,.75)'; c.fill();
  const d = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  d.addColorStop(0, '#ffffff');
  d.addColorStop(0.18, coul);
  d.addColorStop(1, sombre);
  corps(r, r * 0.85);
  c.fillStyle = d; c.fill();
  c.save();
  c.rotate(-0.5);
  ellipse(c, -r * 0.2, -r * 0.55, r * 0.28, r * 0.14, 'rgba(255,255,255,.6)');
  c.restore();

  if (s.type === 'diviseur') {
    c.setLineDash([3, 3]);
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, -r * 0.85); c.lineTo(0, r * 0.85); c.stroke();
    c.setLineDash([]);
  }
  if (s.type === 'sauteur') {
    // deux petits ressorts sous le corps
    c.strokeStyle = sombre; c.lineWidth = 2;
    for (const cote of [-1, 1]) {
      c.beginPath();
      for (let i = 0; i <= 4; i++) c.lineTo(cote * r * 0.45 + (i % 2 ? 3 : -3), r * 0.7 + i * (2 + haut / 8));
      c.stroke();
    }
  }

  // Les yeux regardent dans la direction de la marche
  const lx = s.dx * r * 0.22, ly = s.dy * r * 0.18;
  const oeil = b && s.boss === 'spectre' ? '#f3e8ff' : '#fff';
  for (const cote of [-1, 1]) {
    c.beginPath(); c.arc(cote * r * 0.32 + lx, -r * 0.08 + ly, r * 0.24, 0, TAU);
    c.fillStyle = oeil; c.fill();
    c.beginPath(); c.arc(cote * r * 0.32 + lx * 1.5, -r * 0.08 + ly * 1.5, r * 0.12, 0, TAU);
    c.fillStyle = s.boss === 'spectre' ? '#7a2cff' : enRage ? '#ff2020' : '#130b26'; c.fill();
  }
  const sourcils = (pente) => {
    c.strokeStyle = '#130b26'; c.lineWidth = Math.max(1.5, r * 0.09); c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-r * 0.55, -r * 0.38 - pente); c.lineTo(-r * 0.12, -r * 0.3 + pente);
    c.moveTo(r * 0.55, -r * 0.38 - pente); c.lineTo(r * 0.12, -r * 0.3 + pente);
    c.stroke();
  };

  if (s.type === 'blinde') {
    c.beginPath();
    c.arc(0, -r * 0.18, r * 0.92, Math.PI * 1.06, Math.PI * 1.94);
    c.closePath();
    c.fillStyle = '#7b75a8'; c.fill();
    c.strokeStyle = '#d4cfff'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#d4cfff';
    for (const dx of [-0.5, 0, 0.5]) { c.beginPath(); c.arc(dx * r, -r * 0.62 + Math.abs(dx) * r * 0.25, 1.6, 0, TAU); c.fill(); }
  } else if (s.type === 'soigneur') {
    c.fillStyle = '#fff';
    c.fillRect(-2, -r * 1.05, 4, 10);
    c.fillRect(-5, -r * 1.05 + 3, 10, 4);
  } else if (s.type === 'rageur') {
    sourcils(enRage ? 3 : 1.5);
    c.fillStyle = '#ffe3c4';
    for (const cote of [-1, 1]) {
      c.beginPath(); c.moveTo(cote * r * 0.45, -r * 0.62); c.lineTo(cote * r * 0.75, -r * 1.15); c.lineTo(cote * r * 0.15, -r * 0.78); c.closePath(); c.fill();
    }
  } else if (s.boss === 'gluant') {
    sourcils(2);
    c.fillStyle = coul;
    for (const [dx, l] of [[-0.6, 0.5], [0.1, 0.7], [0.55, 0.4]]) {
      c.beginPath(); c.ellipse(dx * r, r * 0.75, r * 0.1, r * l * (0.8 + 0.2 * Math.sin(s.anim * 3 + dx * 5)), 0, 0, TAU); c.fill();
    }
    c.beginPath(); c.arc(0, r * 0.35, r * 0.22, 0, Math.PI); c.fillStyle = '#130b26'; c.fill();
  } else if (s.boss === 'reine') {
    c.strokeStyle = '#130b26'; c.lineWidth = 1.5;
    for (const cote of [-1, 1]) for (let i = 0; i < 3; i++) {
      c.beginPath(); c.moveTo(cote * (r * 0.32 + (i - 1) * r * 0.12), -r * 0.3); c.lineTo(cote * (r * 0.32 + (i - 1) * r * 0.2), -r * 0.45); c.stroke();
    }
    c.beginPath();
    c.moveTo(-r * 0.5, -r * 0.7); c.quadraticCurveTo(0, -r * 1.05, r * 0.5, -r * 0.7);
    c.lineTo(r * 0.3, -r * 0.95); c.lineTo(0, -r * 1.25); c.lineTo(-r * 0.3, -r * 0.95); c.closePath();
    c.fillStyle = '#ffe9a8'; c.fill(); c.strokeStyle = '#c08a1c'; c.stroke();
    c.beginPath(); c.arc(0, -r * 1.02, 3.5, 0, TAU); c.fillStyle = '#ff4fb8'; c.fill();
  } else if (s.boss === 'spectre') {
    c.fillStyle = sombre;
    c.beginPath();
    c.moveTo(-r * 1.02, r * 0.1); c.quadraticCurveTo(-r * 0.9, -r * 1.3, 0, -r * 1.35); c.quadraticCurveTo(r * 0.9, -r * 1.3, r * 1.02, r * 0.1);
    c.quadraticCurveTo(r * 0.7, -r * 0.85, 0, -r * 0.88); c.quadraticCurveTo(-r * 0.7, -r * 0.85, -r * 1.02, r * 0.1);
    c.fill();
    lueur(c, -r * 0.32, -r * 0.08, '#b48cff', 10, 0.8);
    lueur(c, r * 0.32, -r * 0.08, '#b48cff', 10, 0.8);
  } else if (s.boss === 'roi') {
    sourcils(1.5);
    c.beginPath();
    c.moveTo(-r * 0.55, -r * 0.62); c.lineTo(-r * 0.55, -r * 1.15); c.lineTo(-r * 0.27, -r * 0.88);
    c.lineTo(0, -r * 1.3); c.lineTo(r * 0.27, -r * 0.88); c.lineTo(r * 0.55, -r * 1.15); c.lineTo(r * 0.55, -r * 0.62);
    c.closePath();
    c.fillStyle = '#ffd166'; c.fill();
    c.strokeStyle = '#a86a0c'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#ff4fb8';
    c.beginPath(); c.arc(0, -r * 0.85, 3, 0, TAU); c.fill();
  }
  if (s.flash > 0) {
    c.globalAlpha = fantome * Math.min(1, s.flash / 0.08) * 0.7;
    corps(r, r * 0.85);
    c.fillStyle = '#ffffff'; c.fill();
  }
  c.restore();

  if (s.bouclier > 0) {
    c.beginPath();
    c.arc(s.x, s.y, r * 1.45 + Math.sin(J.temps * 10) * 2, 0, TAU);
    c.fillStyle = 'rgba(255,209,102,.12)'; c.fill();
    c.strokeStyle = 'rgba(255,209,102,.85)'; c.lineWidth = 2.5; c.stroke();
  }
  if (s.soinAnim > 0) {
    c.beginPath();
    c.arc(s.x, s.y, 75 * (1 - s.soinAnim / 0.5), 0, TAU);
    c.strokeStyle = rgba('#5dff9b', s.soinAnim);
    c.lineWidth = 2;
    c.stroke();
  }
  if (s.pv < s.max && fantome > 0.5) {
    const l = s.type === 'boss' ? r * 2.6 : r * 2, y = s.y - haut - r - (s.type === 'boss' ? 24 : 12);
    c.fillStyle = 'rgba(0,0,0,.65)';
    c.fillRect(s.x - l / 2 - 1, y - 1, l + 2, 6);
    c.fillStyle = s.pv / s.max > 0.4 ? '#5dff9b' : '#ff5a6a';
    c.fillRect(s.x - l / 2, y, l * Math.max(0, s.pv / s.max), 4);
  }
  if (b && c === ctx && J && !J.demo) {
    c.font = "11px Audiowide, 'Arial Black', sans-serif";
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(0,0,0,.7)';
    c.fillText(b.court, s.x + 1, s.y - haut - r - 35);
    c.fillStyle = b.couleur;
    c.fillText(b.court, s.x, s.y - haut - r - 36);
  }
}

// ==================== DESSIN DU PORTAIL ET DU CRISTAL ====================
function dessinerPortail(c, x, y, temps, angle) {
  lueur(c, x, y, '#ff4fb8', 48, 0.55);
  c.save();
  c.translate(x, y);
  c.rotate(angle || 0);
  ['#ff4fb8', '#9d7bff', '#46f2ff'].forEach((coul, i) => {
    c.save();
    c.rotate(temps * (i % 2 ? -1.4 : 1.1) + i);
    c.beginPath();
    c.ellipse(0, 0, 9 + i * 4, 20 + i * 5, 0, 0, TAU);
    c.strokeStyle = coul;
    c.globalAlpha = 0.9 - i * 0.2;
    c.lineWidth = 2.5;
    c.setLineDash([10, 6]);
    c.stroke();
    c.restore();
  });
  for (let i = 0; i < 8; i++) {
    const k = (temps * 0.8 + i / 8) % 1, a = i * 2.4 + temps * 2;
    c.fillStyle = rgba(i % 2 ? '#ff4fb8' : '#46f2ff', k);
    c.beginPath(); c.arc(Math.cos(a) * 26 * (1 - k), Math.sin(a) * 34 * (1 - k), 1.8, 0, TAU); c.fill();
  }
  ellipse(c, 0, 0, 7, 16, '#05030f');
  c.restore();
}

function dessinerCristal(c, x, y, sante, temps, eclat) {
  const coul = sante > 0.5 ? '#ffd166' : sante > 0.25 ? '#ff9a3c' : '#ff5a6a';
  lueur(c, x, y, coul, 62 * (1 + Math.sin(temps * 3) * 0.06), 0.45 + eclat);
  ellipse(c, x, y + 16, 18, 6, 'rgba(0,0,0,.5)');
  hexagone(c, x, y + 13, 14);
  c.fillStyle = '#1c1748'; c.fill();
  c.strokeStyle = rgba(coul, 0.8); c.lineWidth = 1.5; c.stroke();

  c.save();
  c.translate(x, y - 8 + Math.sin(temps * 2) * 2);
  c.beginPath();
  c.moveTo(0, -24); c.lineTo(13, -5); c.lineTo(0, 18); c.lineTo(-13, -5);
  c.closePath();
  const d = c.createLinearGradient(-13, -24, 13, 18);
  d.addColorStop(0, '#fffbe8');
  d.addColorStop(0.5, coul);
  d.addColorStop(1, rgba(coul, 0.55));
  c.fillStyle = d;
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(-13, -5); c.lineTo(13, -5);
  c.moveTo(0, -24); c.lineTo(-4, -5); c.lineTo(0, 18);
  c.moveTo(0, -24); c.lineTo(4, -5); c.lineTo(0, 18);
  c.stroke();
  if (sante < 0.7) {
    c.strokeStyle = 'rgba(20,8,30,.75)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-3, -16); c.lineTo(2, -9); c.lineTo(-2, -2);
    if (sante < 0.4) { c.moveTo(6, -3); c.lineTo(2, 4); c.lineTo(5, 10); }
    c.stroke();
  }
  c.restore();
  // Trois éclats qui tournent autour du Cristal
  for (let i = 0; i < 3; i++) {
    const a = temps * 1.6 + i * TAU / 3, ox = x + Math.cos(a) * 26, oy = y - 8 + Math.sin(a) * 9;
    lueur(c, ox, oy, coul, 10, 0.6);
    c.save();
    c.translate(ox, oy);
    c.rotate(a * 2);
    c.beginPath(); c.moveTo(0, -4.5); c.lineTo(2.5, 0); c.lineTo(0, 4.5); c.lineTo(-2.5, 0); c.closePath();
    c.fillStyle = '#fffbe8'; c.fill();
    c.restore();
  }
}

// Petites flèches qui avancent sur la piste pour montrer le sens de marche
function dessinerFleches(c, t, temps) {
  c.save();
  c.strokeStyle = rgba(t.teinte, 0.25);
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

function nouvellePartie(terrain, demo) {
  preparerTerrain(terrain);
  return {
    terrain, demo: !!demo,
    or: Math.round(terrain.or * 0.8), vies: VIES_DEPART, vague: 0, score: 0,
    slimes: [], tours: [], tirs: [], arcs: [], effets: [], textes: [], taches: [],
    file: [], tailleFile: 0, minuteur: 0, enCours: false, infini: false,
    restants: {}, compos: {}, compte: DELAI_AUTO, prochainePiste: 0,
    vitesse: 1, enPause: false, fini: false,
    choix: null, selection: null, survol: null,
    temps: 0, secousse: 0, flashCristal: 0, banniere: null,
    pouvoirs: { meteore: 0, gel: 0 }, visee: false, meteores: [], flashGel: 0, survolPx: null,
    vaguesTenues: 0, stats: { ennemis: 0, tours: 0, boss: 0, ameliorations: 0, pouvoirs: 0, or: 0 }
  };
}

// Plus la vague est avancée, plus les slimes ont de points de vie
function multiplicateur(n) {
  return (1 + 0.24 * (n - 1) + 0.022 * (n - 1) * (n - 1)) * J.terrain.pv;
}

// Chaque vague a un « thème » tiré au hasard (mais toujours le même pour un terrain donné) :
// un type de slime y est beaucoup plus fréquent, pour que les vagues ne se ressemblent pas.
const THEMES_VAGUE = {
  melange:  { nom: '', favori: null },
  essaim:   { nom: 'Essaim !', favori: 'rapide' },
  sauts:    { nom: 'Ça saute !', favori: 'sauteur' },
  blindes:  { nom: 'Vague blindée', favori: 'blinde' },
  brume:    { nom: 'Brume de fantômes', favori: 'fantome' },
  colere:   { nom: 'Colère des rageurs', favori: 'rageur' },
  coupures: { nom: 'Ils se divisent !', favori: 'diviseur' }
};
// À partir de quelle vague chaque slime peut apparaître
const APPARITION = { rapide: 2, sauteur: 3, blinde: 5, fantome: 6, diviseur: 7, soigneur: 9, rageur: 8 };

function themeVague(n) {
  if (n < 4 || n % 5 === 0) return 'melange';
  const rnd = hasard(J.terrain.graine * 7919 + n * 131 + 17);
  const choix = Object.keys(THEMES_VAGUE).filter((k) => {
    const f = THEMES_VAGUE[k].favori;
    return !f || n >= APPARITION[f] + 1;
  });
  return rnd() < 0.3 ? 'melange' : choix[Math.floor(rnd() * choix.length)];
}

// Liste des slimes d'une vague, dans l'ordre où ils sortent du portail (gardée en mémoire)
function compositionVague(n) {
  const cle = J.terrain.id + n;
  if (J.compos[cle]) return J.compos[cle];
  const rnd = hasard(J.terrain.graine * 104729 + n * 977 + 3);
  const theme = THEMES_VAGUE[themeVague(n)];
  const poids = [['slime', Math.max(1.2, 5 - n * 0.18)]];
  for (const type in APPARITION) {
    if (n < APPARITION[type]) continue;
    let w = type === 'rapide' ? 1.6 : type === 'blinde' ? 1 + n * 0.04 : type === 'soigneur' ? 0.5 : 0.8;
    if (theme.favori === type) w += type === 'blinde' || type === 'rageur' || type === 'diviseur' ? 2.5 : 5;
    poids.push([type, w]);
  }
  const somme = poids.reduce((a, [, w]) => a + w, 0);
  const liste = [], total = 7 + Math.round(n * 2.4) + (theme.favori === 'rapide' ? 5 : 0), rythme = Math.max(0.5, 0.95 - n * 0.022);
  for (let i = 0; i < total; i++) {
    let x = rnd() * somme, type = 'slime';
    for (const [t, w] of poids) { if ((x -= w) <= 0) { type = t; break; } }
    const ecart = type === 'rapide' ? 0.45 : type === 'blinde' || type === 'rageur' ? 1 : 0.75;
    liste.push({ type, ecart: ecart * rythme });
  }
  if (n % 5 === 0) liste.push({ type: 'boss', ecart: 1.6, geant: n % 20 === 0, boss: bossDeVague(n) });
  liste.theme = theme.nom;
  return (J.compos[cle] = liste);
}

// vague = numéro de la vague du slime (pour savoir quand elle est terminée), piste = par quel portail il arrive
function creerSlime(type, mult, d, geant, piste, vague, boss) {
  boss = type === 'boss' ? boss || (geant ? 'roi' : 'gluant') : null;
  const pv = Math.round(SLIMES[type].pv * mult * (geant ? 2.2 : 1) * (boss ? BOSS[boss].pv : 1));
  const s = {
    type, pv, max: pv, mult, d, geant: !!geant, piste, vague, boss,
    armure: type === 'boss' ? (vague >= 10 ? 2 : 0) : SLIMES[type].armure,
    x: 0, y: 0, dx: 1, dy: 0, lent: 0, facteur: 1,
    anim: Math.random() * 6, flash: 0, soin: 1, soinAnim: 0,
    // minuteries des pouvoirs spéciaux (saut, invisibilité, ponte, téléportation, bouclier)
    special: 1 + Math.random() * 2, saut: 0, cache: 0, bouclier: 0, paliers: 0, rage: false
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
    niveau: 0, recharge: 0, angle: -0.6, depense: TOURS[type].cout,
    cible: type === 'rail' ? 'fort' : 'premier', recul: 0, eclat: 0, tues: 0,
    filon: type === 'mine' ? TOURS.mine.niveaux[0].filon : 0, extrait: 0
  };
  J.tours.push(tour);
  return tour;
}

// ==================== ACTIONS DU JOUEUR ====================
// Nombre de tours de ce type déjà posées, et si on a atteint la limite (3 Mines d'or)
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
    texte(TOURS[type].nom + ' : ' + TOURS[type].max + ' maximum, améliore-les !', W / 2, H / 2, '#ffb347', 20, 1.6);
    return;
  }
  if (J.or < TOURS[type].cout) { Son.jouer('non'); return; }
  J.choix = type;
  Son.jouer('clic');
}

function construire(c, r) {
  const def = TOURS[J.choix];
  if (!peutConstruire(c, r) || J.or < def.cout || limiteAtteinte(J.choix)) { Son.jouer('non'); return; }
  J.or -= def.cout;
  const tour = ajouterTour(J.choix, c, r);
  J.stats.tours++;
  eclaboussure(tour.x, tour.y + 8, def.couleur, 12);
  anneau(tour.x, tour.y, def.couleur, 30);
  Son.jouer('construire');
  if (J.or < def.cout || limiteAtteinte(J.choix)) J.choix = null;
}

function ameliorer() {
  const t = J && J.selection;
  if (!t || t.niveau >= TOURS[t.type].niveaux.length - 1) return;
  const prix = TOURS[t.type].ameliorations[t.niveau];
  if (J.or < prix) { Son.jouer('non'); return; }
  J.or -= prix;
  t.depense += prix;
  t.niveau++;
  if (t.type === 'mine') {
    const ajout = TOURS.mine.niveaux[t.niveau].filon;
    t.filon += ajout;
    texte('Filon +' + ajout + ' or', t.x, t.y - 46, '#ffb347', 14, 1.4);
  }
  J.stats.ameliorations++;
  eclaboussure(t.x, t.y, '#ffd166', 16);
  anneau(t.x, t.y, '#ffd166', 40);
  texte('Niveau ' + (t.niveau + 1), t.x, t.y - 26, '#ffd166');
  Son.jouer('ameliorer');
}

// Une tour rend 60 % de son prix ; une Mine d'or seulement 40 % (20 % si son filon est vide)
function valeurVente(t) {
  return Math.floor(t.depense * (t.type === 'mine' ? (t.filon > 0 ? 0.4 : 0.2) : 0.6));
}

function vendre() {
  const t = J && J.selection;
  if (!t) return;
  const rendu = valeurVente(t);
  J.or += rendu;
  J.tours = J.tours.filter((x) => x !== t);
  J.selection = null;
  eclaboussure(t.x, t.y, TOURS[t.type].couleur, 14);
  texte('+' + rendu, t.x, t.y - 20, '#ffd166');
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
  return !J.infini && J.vague >= J.terrain.vagues;
}

// Temps restant avant la vague automatique (null s'il n'y a pas de compte à rebours)
function compteActif() {
  return sauvegarde.auto && !J.demo && !J.enCours && !J.fini && !vagueMax() ? J.compte : null;
}

function lancerVague(manuel) {
  if (!J || J.fini || J.enPause || J.enCours || vagueMax()) return;
  // Lancer la vague avant la fin du compte à rebours (ou avant que la précédente soit finie) rapporte de l'or
  let extra = 0;
  if (manuel === true && !J.demo) {
    if (sauvegarde.auto) extra = Math.max(0, Math.round(J.compte * 0.5));
    else if (J.slimes.length) extra = 6 + J.vague;
  }
  J.vague++;
  if (!J.demo) {
    // Chaque Mine d'or rapporte de l'or au début de la vague
    for (const t of J.tours) {
      if (t.type !== 'mine') continue;
      const gain = Math.min(t.filon, TOURS.mine.niveaux[t.niveau].gain);
      if (gain <= 0) continue;
      t.filon -= gain;
      t.extrait += gain;
      t.eclat = 0.6;
      J.or += gain;
      J.stats.or += gain;
      texte('+' + gain, t.x, t.y - 24, '#ffd166', 16, 1.2);
      if (t.filon <= 0) texte('Filon épuisé !', t.x, t.y - 44, '#ff9a3c', 13, 2);
      eclaboussure(t.x, t.y - 10, '#ffd166', 6);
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
      texte('Appel anticipé +' + extra + ' or', W / 2, H / 2 + 70, '#46f2ff', 18, 1.6);
    }
    const boss = J.vague % 5 === 0;
    J.banniere = {
      titre: 'VAGUE ' + J.vague,
      sous: boss ? 'Boss : ' + BOSS[bossDeVague(J.vague)].nom + ' arrive !' : (J.file.theme ? J.file.theme + ' · ' : '') + resumeVague(J.vague),
      boss,
      vie: 2, max: 2
    };
    Son.jouer('vague');
  }
}

// Une vague est « tenue » quand tous ses slimes ont disparu (vaincus ou arrivés au Cristal)
function slimeRetire(s) {
  if (J.restants[s.vague] === undefined) return;
  if (--J.restants[s.vague] <= 0 && !(J.enCours && s.vague === J.vague)) {
    delete J.restants[s.vague];
    payerBonus(s.vague);
  }
}

function payerBonus(n) {
  const bonus = 12 + n * 2;
  J.or += bonus;
  J.stats.or += bonus;
  J.score += 100 * n;
  J.vaguesTenues++;
  if (!J.demo) texte('Vague ' + n + ' tenue ! +' + bonus + ' or', W / 2, H / 2 + 40, '#ffd166', 22, 1.6);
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
    // Avec deux portails, les slimes sortent une fois à gauche, une fois à droite
    const piste = J.prochainePiste++ % J.terrain.pistes.length;
    creerSlime(e.type, multiplicateur(J.vague), 0, e.geant, piste, J.vague, e.boss);
    if (e.type === 'boss' && !J.demo) { secouer(6); Son.jouer('boss'); }
    J.minuteur += e.ecart;
  }
  if (!J.file.length) {
    J.enCours = false;
    J.compte = DELAI_AUTO;
    // Cas rare : tous les slimes de la vague sont déjà vaincus au moment où le dernier sort
    if (J.restants[J.vague] !== undefined && J.restants[J.vague] <= 0) {
      delete J.restants[J.vague];
      payerBonus(J.vague);
    }
  }
}

// Résumé court d'une vague : le boss d'abord, puis les 3 types de slimes les plus nombreux
function resumeVague(n) {
  const comptes = {};
  let boss = '';
  compositionVague(n).forEach((e) => { if (e.boss) boss = BOSS[e.boss].nom; else comptes[e.type] = (comptes[e.type] || 0) + 1; });
  const tri = Object.keys(comptes).sort((a, b) => comptes[b] - comptes[a]);
  const morceaux = tri.slice(0, 3).map((k) => comptes[k] + ' ' + (comptes[k] > 1 ? SLIMES[k].pluriel : SLIMES[k].nom.toLowerCase()));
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
    const k = SLIMES[s.type];
    s.anim += dt;
    s.flash = Math.max(0, s.flash - dt);
    s.soinAnim = Math.max(0, s.soinAnim - dt);
    if (s.lent > 0) s.lent -= dt;
    // Plus la partie avance, plus les slimes marchent vite (jusqu'à +25 %)
  let vitesse = k.vitesse * (s.lent > 0 ? s.facteur : 1) * (1 + Math.min(0.25, s.vague * 0.0125));
    if (s.type === 'rageur' && s.rage) vitesse *= 2;
    if (s.saut > 0) { s.saut -= dt; vitesse *= 4.5; }
    if (s.bouclier > 0) { s.bouclier -= dt; vitesse = 0; }
    s.d += vitesse * dt;
    placer(s);
    pouvoirSpecial(s, dt);
    if (s.type === 'soigneur' && (s.soin -= dt) <= 0) { s.soin = 1; soigner(s); }
    if (s.pv > 0 && !s.arrive && s.d >= J.terrain.pistes[s.piste].longueur) atteindreCristal(s);
    if (J.fini) return;
  }
  J.slimes = J.slimes.filter((s) => s.pv > 0 && !s.arrive);
}

// Les talents des slimes spéciaux et des boss
function pouvoirSpecial(s, dt) {
  if (s.cache > 0) s.cache -= dt;
  if (s.x < 0 || s.pv <= 0) return;
  const t = s.type === 'boss' ? s.boss : s.type;
  if (!['sauteur', 'fantome', 'reine', 'spectre'].includes(t)) return;
  if ((s.special -= dt) > 0) return;
  if (t === 'sauteur') {
    s.special = 2;
    s.saut = 0.35;
  } else if (t === 'fantome') {
    s.special = 3.5;
    s.cache = 1.3;
    anneau(s.x, s.y, '#e6e2ff', 22);
  } else if (t === 'reine') {
    s.special = 3;
    if (J.demo) return;
    for (const decalage of [-18, -32]) creerSlime('mini', s.mult * 0.8, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
    anneau(s.x, s.y, '#ff7ac8', 40);
  } else if (t === 'spectre') {
    s.special = 4;
    const avant = { x: s.x, y: s.y };
    s.d = Math.min(J.terrain.pistes[s.piste].longueur - 60, s.d + 70);
    placer(s);
    J.arcs.push({ points: [avant, { x: s.x, y: s.y }], vie: 0.35, max: 0.35, couleur: '#b48cff' });
    eclaboussure(avant.x, avant.y, '#b48cff', 10);
    anneau(s.x, s.y, '#b48cff', 36);
    if (!J.demo) Son.jouer('teleport');
  }
}

function soigner(soigneur) {
  let soigne = false;
  for (const s of J.slimes) {
    if (s === soigneur || s.pv <= 0 || s.pv >= s.max) continue;
    if (Math.hypot(s.x - soigneur.x, s.y - soigneur.y) > 75) continue;
    s.pv = Math.min(s.max, s.pv + s.max * 0.08);
    soigne = true;
    J.effets.push({ x: s.x, y: s.y - rayonDe(s), vx: 0, vy: -30, vie: 0.5, max: 0.5, couleur: '#5dff9b', taille: 3 });
  }
  if (soigne) soigneur.soinAnim = 0.5;
}

function atteindreCristal(s) {
  s.arrive = true;
  slimeRetire(s);
  if (J.demo) return;
  const degats = SLIMES[s.type].degats;
  J.vies -= degats;
  J.flashCristal = 0.6;
  secouer(s.type === 'boss' ? 14 : 6);
  texte('-' + degats, J.terrain.cristal.x, J.terrain.cristal.y - 40, '#ff5a6a', 22);
  eclaboussure(J.terrain.cristal.x, J.terrain.cristal.y, '#ff5a6a', 14);
  Son.jouer('cristal');
  if (J.vies <= 0) { J.vies = 0; finPartie(false); }
}

// Choisit le slime visé par une tour, selon son mode de visée
function choisirCible(tour, portee) {
  let meilleur = null, note = -Infinity;
  for (const s of J.slimes) {
    if (s.pv <= 0 || s.x < 0 || s.cache > 0) continue;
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

// Bonus de dégâts donné par le meilleur Phare à portée (1 = pas de bonus)
function bonusPhare(tour) {
  let b = 1;
  for (const p of J.tours) {
    if (p.type !== 'phare') continue;
    const n = TOURS.phare.niveaux[p.niveau];
    if (Math.hypot(p.x - tour.x, p.y - tour.y) <= n.portee) b = Math.max(b, 1 + n.bonus);
  }
  return b;
}

function tirsDesTours(dt) {
  for (const tour of J.tours) {
    const niv = TOURS[tour.type].niveaux[tour.niveau];
    tour.recharge -= dt;
    tour.recul = Math.max(0, tour.recul - dt * 4);
    tour.eclat = Math.max(0, tour.eclat - dt);
    if (SOUTIEN.includes(tour.type)) continue;
    const cible = choisirCible(tour, niv.portee);
    if (!cible) continue;
    tour.angle = Math.atan2(cible.y - tour.y, cible.x - tour.x);
    if (tour.recharge > 0) continue;
    tour.recharge = niv.cadence;
    if (tour.type === 'rail') { tirRail(tour, cible, niv); continue; }
    const bonus = bonusPhare(tour);
    J.tirs.push({
      type: tour.type, tour, niv, cible, degats: niv.degats * bonus,
      x: tour.x + Math.cos(tour.angle) * 16, y: tour.y + Math.sin(tour.angle) * 16,
      cx: cible.x, cy: cible.y, vx: 0, vy: 0, angle: 0,
      vitesse: tour.type === 'laser' ? 720 : tour.type === 'canon' ? 330 : 440
    });
    tour.recul = 1;
    tour.eclat = 0.12;
    Son.jouer(tour.type);
  }
}

// Le Rail touche instantanément sa cible avec un rayon qui perce l'armure
function tirRail(tour, cible, niv) {
  const depart = { x: tour.x + Math.cos(tour.angle) * 22, y: tour.y + Math.sin(tour.angle) * 22 };
  J.arcs.push({ points: [depart, { x: cible.x, y: cible.y }], vie: 0.3, max: 0.3, couleur: '#5dff9b' });
  eclaboussure(cible.x, cible.y, '#5dff9b', 8);
  tour.recul = 1;
  tour.eclat = 0.15;
  toucher(cible, niv.degats * bonusPhare(tour), true, tour);
  Son.jouer('rail');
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
    if (p.type === 'canon' && Math.random() < 0.6) {
      J.effets.push({ x: p.x, y: p.y, vx: 0, vy: 0, vie: 0.25, max: 0.25, couleur: '#ff9a3c', taille: 2.5 });
    }
  }
  J.tirs = J.tirs.filter((p) => !p.fini);
}

function impact(p) {
  const niv = p.niv;
  if (p.type === 'canon') {
    for (const s of J.slimes) {
      if (Math.hypot(s.x - p.cx, s.y - p.cy) <= niv.zone + rayonDe(s) * 0.5) toucher(s, p.degats, false, p.tour);
    }
    anneau(p.cx, p.cy, '#ff9a3c', niv.zone);
    eclaboussure(p.cx, p.cy, '#ffb347', 10);
    secouer(1.5);
    Son.jouer('boum');
  } else if (p.type === 'givre') {
    const cibles = niv.zone
      ? J.slimes.filter((s) => Math.hypot(s.x - p.cx, s.y - p.cy) <= niv.zone)
      : (p.cible.pv > 0 ? [p.cible] : []);
    cibles.forEach((s) => {
      s.facteur = s.lent > 0 ? Math.min(s.facteur, niv.ralenti) : niv.ralenti;
      s.lent = Math.max(s.lent, niv.duree);
      toucher(s, p.degats, false, p.tour);
    });
    if (niv.zone) anneau(p.cx, p.cy, '#9fe8ff', niv.zone);
    eclaboussure(p.cx, p.cy, '#c8f4ff', 5);
  } else if (p.cible.pv > 0) {
    toucher(p.cible, p.degats, false, p.tour);
    eclaboussure(p.cx, p.cy, '#46f2ff', 3);
  }
}

// Inflige des dégâts à un slime (l'armure les réduit, sauf pour la foudre)
function toucher(s, degats, percant, tour) {
  if (s.pv <= 0) return;
  if (s.bouclier > 0) { s.flash = 0.04; return; }
  const reel = percant ? degats : Math.max(1, degats - s.armure);
  s.pv -= reel;
  s.flash = 0.08;
  s.ecrase = 1;
  if (s.pv <= 0) { mortSlime(s, tour); return; }
  if (s.type === 'rageur' && !s.rage && s.pv < s.max / 2) {
    s.rage = true;
    texte('GRR !', s.x, s.y - 22, '#ff8a3d', 14, 0.8);
  }
  // Le Roi : à 2/3 et à 1/3 de sa vie, il se met sous bouclier et appelle des blindés
  if (s.boss === 'roi' && s.paliers < 2 && s.pv < s.max * (2 - s.paliers) / 3) {
    s.paliers++;
    s.bouclier = 1.5;
    anneau(s.x, s.y, '#ffd166', 60);
    secouer(5);
    if (!J.demo) {
      texte('BOUCLIER !', s.x, s.y - 50, '#ffd166', 18, 1.2);
      for (const decalage of [-30, -55]) creerSlime('blinde', s.mult * 0.6, Math.max(0, s.d + decalage), false, s.piste, s.vague);
      if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
      Son.jouer('boss');
    }
  }
}

function mortSlime(s, tour) {
  const k = SLIMES[s.type];
  const gain = Math.max(1, Math.round((s.geant ? k.or * 2 : k.or) * 0.8));
  J.or += gain;
  J.score += gain * 10;
  J.stats.ennemis++;
  J.stats.or += gain;
  if (s.type === 'boss') J.stats.boss++;
  if (tour) tour.tues++;
  const coulMort = s.boss ? BOSS[s.boss].couleur : k.couleur;
  eclaboussure(s.x, s.y, coulMort, s.type === 'boss' ? 40 : 14);
  J.taches.push({ x: s.x, y: s.y, r: rayonDe(s) * (0.9 + Math.random() * 0.5), couleur: coulMort, vie: 6, max: 6, rot: Math.random() * TAU });
  if (J.taches.length > 60) J.taches.shift();
  anneau(s.x, s.y, coulMort, rayonDe(s) * 1.6);
  if (!J.demo) texte('+' + gain, s.x, s.y - rayonDe(s), '#ffd166');
  if (s.type === 'diviseur') {
    for (const decalage of [-10, 10]) creerSlime('mini', s.mult, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
  }
  if (s.boss === 'gluant') {
    for (const decalage of [-24, -8, 8, 24]) creerSlime('slime', s.mult, Math.max(0, s.d + decalage), false, s.piste, s.vague);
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

// ==================== LES POUVOIRS (MÉTÉORE ET GEL) ====================
function activerPouvoir(nom) {
  if (!J || J.demo || J.fini || J.enPause) return;
  if (J.pouvoirs[nom] > 0) { Son.jouer('non'); return; }
  if (nom === 'meteore') {
    // Le météore se vise : le prochain clic sur le plateau le fait tomber
    J.visee = !J.visee;
    J.choix = null;
    J.selection = null;
    Son.jouer('clic');
    return;
  }
  for (const s of J.slimes) {
    s.lent = Math.max(s.lent, POUVOIRS.gel.duree);
    s.facteur = s.type === 'boss' ? 0.4 : 0.05;
  }
  J.pouvoirs.gel = POUVOIRS.gel.recharge;
  J.flashGel = 0.7;
  J.stats.pouvoirs++;
  texte('GEL !', W / 2, H / 2, '#9fe8ff', 36, 1.2);
  Son.jouer('gel');
}

function lancerMeteore(x, y) {
  J.visee = false;
  J.pouvoirs.meteore = POUVOIRS.meteore.recharge;
  J.stats.pouvoirs++;
  J.meteores.push({ x, y, t: 0.55, max: 0.55 });
  Son.jouer('sifflement');
}

function majPouvoirs(dt) {
  for (const k in J.pouvoirs) J.pouvoirs[k] = Math.max(0, J.pouvoirs[k] - dt);
  J.flashGel = Math.max(0, J.flashGel - dt);
  for (const m of J.meteores) {
    m.t -= dt;
    if (m.t > 0) continue;
    const degats = 100 + 24 * J.vague, R = POUVOIRS.meteore.rayon;
    for (const s of J.slimes) if (Math.hypot(s.x - m.x, s.y - m.y) <= R + rayonDe(s) * 0.5) toucher(s, degats, true, null);
    anneau(m.x, m.y, '#ff9a3c', R);
    anneau(m.x, m.y, '#ffe08a', R * 0.6);
    eclaboussure(m.x, m.y, '#ff9a3c', 30);
    eclaboussure(m.x, m.y, '#ffe08a', 16);
    secouer(12);
    Son.jouer('meteore');
  }
  J.meteores = J.meteores.filter((m) => m.t > 0);
}

function dessinerPouvoirs(c) {
  if (J.visee && J.survolPx) {
    const p = J.survolPx, R = POUVOIRS.meteore.rayon;
    c.beginPath(); c.arc(p.x, p.y, R, 0, TAU);
    c.fillStyle = 'rgba(255,154,60,.12)'; c.fill();
    c.strokeStyle = '#ff9a3c'; c.lineWidth = 2;
    c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(p.x - 8, p.y); c.lineTo(p.x + 8, p.y); c.moveTo(p.x, p.y - 8); c.lineTo(p.x, p.y + 8); c.stroke();
  }
  for (const m of J.meteores) {
    const k = 1 - m.t / m.max, x = m.x + 170 * (1 - k), y = m.y - 280 * (1 - k);
    c.beginPath(); c.arc(m.x, m.y, POUVOIRS.meteore.rayon * (0.4 + k * 0.6), 0, TAU);
    c.strokeStyle = rgba('#ff5a3c', 0.6); c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,200,120,.6)'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 50, y - 80); c.lineTo(x, y); c.stroke();
    lueur(c, x, y, '#ff9a3c', 34, 0.9);
    c.beginPath(); c.arc(x, y, 10, 0, TAU);
    c.fillStyle = '#3a1a10'; c.fill();
    c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.stroke();
  }
  if (J.flashGel > 0) {
    c.fillStyle = rgba('#9fe8ff', 0.3 * J.flashGel);
    c.fillRect(0, 0, W, H);
  }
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

// ==================== DESSIN DE L'IMAGE ====================
function dessiner() {
  const c = ctx;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!J) return;
  const t = J.terrain;
  c.save();
  if (J.secousse > 0) c.translate((Math.random() - 0.5) * J.secousse, (Math.random() - 0.5) * J.secousse);
  c.drawImage(t.fond, 0, 0, W, H);
  dessinerAmbiance(c, t, J.temps);
  dessinerNuages(c, J.temps);
  dessinerTaches(c);
  dessinerFleches(c, t, J.temps);
  t.pistes.forEach((p) => dessinerPortail(c, p.portail.x, p.portail.y, J.temps, p.portail.angle));
  dessinerCristal(c, t.cristal.x, t.cristal.y, J.vies / VIES_DEPART, J.temps, J.flashCristal);
  dessinerAides(c);

  [...J.tours].sort((a, b) => a.y - b.y).forEach((tr) => dessinerTour(c, tr.type, tr.x, tr.y, tr.angle, tr.niveau, J.temps, tr.recul, tr.eclat));
  dessinerFilons(c);
  dessinerFlechesAmelioration(c);
  [...J.slimes].sort((a, b) => a.y - b.y).forEach((s) => dessinerSlime(c, s));

  for (const p of J.tirs) {
    if (p.type === 'laser') {
      c.strokeStyle = '#c8fbff';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(p.x - p.vx * 16, p.y - p.vy * 16); c.lineTo(p.x, p.y); c.stroke();
      lueur(c, p.x, p.y, '#46f2ff', 12, 0.8);
    } else if (p.type === 'canon') {
      lueur(c, p.x, p.y, '#ff9a3c', 14, 0.7);
      c.beginPath(); c.arc(p.x, p.y, 5, 0, TAU);
      c.fillStyle = '#2a2440'; c.fill();
      c.strokeStyle = '#ffb347'; c.lineWidth = 1.5; c.stroke();
    } else {
      lueur(c, p.x, p.y, '#9fe8ff', 11, 0.8);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.beginPath(); c.moveTo(0, -5); c.lineTo(3, 0); c.lineTo(0, 5); c.lineTo(-3, 0); c.closePath();
      c.fillStyle = '#e4f9ff'; c.fill();
      c.restore();
    }
  }

  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  for (const a of J.arcs) {
    const al = a.vie / a.max;
    c.beginPath();
    a.points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.strokeStyle = rgba(a.couleur || '#c77dff', 0.45 * al); c.lineWidth = 7; c.stroke();
    c.strokeStyle = rgba(a.couleur ? '#e9fff1' : '#f6e9ff', al); c.lineWidth = 2; c.stroke();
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

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const tx of J.textes) {
    c.globalAlpha = Math.min(1, tx.vie / (tx.max * 0.4));
    c.font = tx.taille + "px Audiowide, 'Arial Black', sans-serif";
    c.fillStyle = 'rgba(0,0,0,.7)';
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

// Ombres de nuages qui glissent lentement sur le terrain
const nuages = [];
let imageNuage = null;
function dessinerNuages(c, temps) {
  if (!nuages.length) for (let i = 0; i < 4; i++) nuages.push({ x: i * W / 4 + 60, y: 90 + ((i * 197) % (H - 180)), r: 120 + (i % 2) * 60, v: 7 + i * 2 });
  if (!imageNuage) {
    imageNuage = document.createElement('canvas');
    imageNuage.width = imageNuage.height = 200;
    const g = imageNuage.getContext('2d'), d = g.createRadialGradient(100, 100, 0, 100, 100, 100);
    d.addColorStop(0, 'rgba(0,0,12,.24)');
    d.addColorStop(1, 'rgba(0,0,12,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, 200, 200);
  }
  for (const n of nuages) {
    const x = ((n.x + temps * n.v) % (W + 2 * n.r)) - n.r;
    c.drawImage(imageNuage, x - n.r, n.y - n.r * 0.6, n.r * 2, n.r * 1.2);
  }
}

// Flaques de gelée laissées par les slimes vaincus (elles s'effacent doucement)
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
    c.beginPath();
    c.arc(t.r * 0.95, 0, t.r * 0.14, 0, TAU);
    c.arc(-t.r * 0.85, t.r * 0.2, t.r * 0.1, 0, TAU);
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
    const x = t.x - 15, y = t.y + 26;
    c.fillStyle = 'rgba(0,0,0,.7)';
    c.fillRect(x - 1, y - 1, 32, 5);
    c.fillStyle = k > 0.3 ? '#ffd166' : k > 0 ? '#ff9a3c' : '#5a5590';
    c.fillRect(x, y, 30 * k, 3);
    if (t.filon <= 0) {
      c.font = "bold 10px Rajdhani, 'Segoe UI', sans-serif";
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = 'rgba(0,0,0,.7)';
      c.fillText('VIDE', t.x + 1, t.y - 23);
      c.fillStyle = '#ff9a3c';
      c.fillText('VIDE', t.x, t.y - 24);
    }
  }
}

// Bords rouges qui pulsent quand le Cristal est touché ou presque détruit
function dessinerAlerte(c) {
  if (J.demo || J.fini) return;
  const pulse = J.vies <= 5 ? 0.22 + 0.14 * Math.sin(J.temps * 5) : 0;
  const al = Math.max(pulse, J.flashCristal * 0.55);
  if (al <= 0.01) return;
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(255,40,70,0)');
  v.addColorStop(1, 'rgba(255,40,70,' + al.toFixed(3) + ')');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

// Petite flèche dorée au-dessus des tours qu'on peut améliorer avec l'or qu'on a
function dessinerFlechesAmelioration(c) {
  if (J.demo || J.fini) return;
  for (const t of J.tours) {
    const prix = TOURS[t.type].ameliorations[t.niveau];
    if (prix === undefined || J.or < prix) continue;
    const x = t.x + 14, y = t.y - 24 - Math.abs(Math.sin(J.temps * 4 + t.x)) * 3;
    lueur(c, x, y, '#ffd166', 10, 0.6);
    c.beginPath();
    c.moveTo(x, y - 5); c.lineTo(x + 5, y + 1); c.lineTo(x + 2, y + 1); c.lineTo(x + 2, y + 5); c.lineTo(x - 2, y + 5); c.lineTo(x - 2, y + 1); c.lineTo(x - 5, y + 1);
    c.closePath();
    c.fillStyle = '#ffd166'; c.fill();
    c.strokeStyle = '#6b420c'; c.lineWidth = 1; c.stroke();
  }
}

// Cercle de portée et case visée pendant qu'on pose une tour, ou autour de la tour choisie
function dessinerAides(c) {
  const h = J.survol;
  if (J.choix) {
    // Toutes les cases où l'on peut construire s'allument doucement
    c.fillStyle = rgba(TOURS[J.choix].couleur, 0.05 + 0.03 * Math.sin(J.temps * 4));
    for (let cc = 0; cc < COLS; cc++) {
      for (let rr = 0; rr < ROWS; rr++) if (peutConstruire(cc, rr)) c.fillRect(cc * T + 3, rr * T + 3, T - 6, T - 6);
    }
  }
  if (J.choix && h) {
    const ok = peutConstruire(h.c, h.r) && J.or >= TOURS[J.choix].cout;
    const x = h.c * T + T / 2, y = h.r * T + T / 2, portee = TOURS[J.choix].niveaux[0].portee;
    const coul = ok ? TOURS[J.choix].couleur : '#ff5a6a';
    if (portee) {
      c.beginPath(); c.arc(x, y, portee, 0, TAU);
      c.fillStyle = rgba(coul, 0.08); c.fill();
      c.strokeStyle = rgba(coul, 0.7); c.lineWidth = 1.5;
      c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
    }
    c.fillStyle = rgba(coul, 0.18);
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
      c.fillStyle = 'rgba(255,209,102,.08)'; c.fill();
      c.strokeStyle = 'rgba(255,209,102,.75)'; c.lineWidth = 1.5;
      c.setLineDash([10, 6]); c.lineDashOffset = -J.temps * 20; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    }
    hexagone(c, t.x, t.y, 21);
    c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.stroke();
  }
}

function dessinerBanniere(c) {
  const b = J.banniere;
  if (!b) return;
  const entree = Math.min(1, (b.max - b.vie) / 0.25), sortie = Math.min(1, b.vie / 0.4);
  const al = Math.min(entree, sortie);
  c.save();
  c.globalAlpha = al;
  c.fillStyle = 'rgba(5,4,13,.55)';
  c.fillRect(0, H / 2 - 62, W, 104);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = "46px Audiowide, 'Arial Black', sans-serif";
  const g = c.createLinearGradient(W / 2 - 200, 0, W / 2 + 200, 0);
  if (b.boss) { g.addColorStop(0, '#ffd166'); g.addColorStop(0.5, '#ff5a6a'); g.addColorStop(1, '#ff4fb8'); }
  else { g.addColorStop(0, '#46f2ff'); g.addColorStop(0.5, '#9d7bff'); g.addColorStop(1, '#ff4fb8'); }
  c.fillStyle = g;
  c.fillText(b.titre, W / 2 + (1 - entree) * -60, H / 2 - 22);
  c.font = "600 21px Rajdhani, 'Segoe UI', sans-serif";
  c.fillStyle = '#eef0ff';
  c.fillText(b.sous, W / 2, H / 2 + 20);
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
      case 'laser': n(1100, 0.06, 'square', 0.035, 700); break;
      case 'canon': n(160, 0.12, 'triangle', 0.12, 70); break;
      case 'boum': this.bruit(0.3, 0.22, 700); n(90, 0.25, 'sine', 0.2, 40); break;
      case 'givre': n(1500, 0.09, 'triangle', 0.05, 2200); break;
      case 'rail': n(1800, 0.18, 'sawtooth', 0.05, 200); this.bruit(0.1, 0.08, 5000); break;
      case 'teleport': n(300, 0.2, 'sine', 0.07, 1400); break;
      case 'tic': n(1200, 0.04, 'triangle', 0.04); break;
      case 'piece': n(988, 0.06, 'square', 0.035); n(1319, 0.12, 'square', 0.035, 0, 0.06); break;
      case 'gel': this.bruit(0.5, 0.12, 6000); n(2200, 0.5, 'triangle', 0.07, 500); break;
      case 'sifflement': n(1600, 0.5, 'sine', 0.06, 250); break;
      case 'meteore': this.bruit(0.9, 0.3, 400); n(60, 0.8, 'sine', 0.25, 30); break;
      case 'pop': n(420, 0.08, 'triangle', 0.08, 900); break;
      case 'cristal': n(260, 0.35, 'sawtooth', 0.12, 110); break;
      case 'construire': n(523, 0.07, 'square', 0.05); n(784, 0.1, 'square', 0.05, 0, 0.07); break;
      case 'ameliorer': [523, 659, 784, 1046].forEach((f, i) => n(f, 0.1, 'square', 0.045, 0, i * 0.06)); break;
      case 'vendre': n(784, 0.08, 'triangle', 0.07); n(523, 0.12, 'triangle', 0.07, 0, 0.08); break;
      case 'clic': n(900, 0.03, 'square', 0.025); break;
      case 'non': n(150, 0.14, 'square', 0.05); break;
      case 'vague': [392, 523, 659].forEach((f, i) => n(f, 0.12, 'square', 0.05, 0, i * 0.09)); break;
      case 'boss': n(70, 0.9, 'sawtooth', 0.12, 45); this.bruit(0.8, 0.1, 300); break;
      case 'bossVaincu': this.bruit(0.6, 0.25, 900); [523, 659, 784, 1046, 1318].forEach((f, i) => n(f, 0.14, 'triangle', 0.08, 0, 0.1 + i * 0.07)); break;
      case 'victoire': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => n(f, 0.18, 'triangle', 0.09, 0, i * 0.13)); break;
      case 'defaite': [392, 330, 262, 196].forEach((f, i) => n(f, 0.3, 'sawtooth', 0.07, 0, i * 0.22)); break;
    }
  }
};

// ==================== FIN DE PARTIE ET RECORDS ====================
function etoilesPour(vies) {
  return vies >= VIES_DEPART ? 3 : vies >= 8 ? 2 : 1;
}

function finPartie(victoire) {
  J.fini = true;
  J.choix = null;
  J.selection = null;
  if (J.demo) return;
  const enInfini = J.infini;
  if (victoire) J.score += J.vies * 200;
  const rec = sauvegarde.terrains[J.terrain.id];
  const etoiles = victoire ? etoilesPour(J.vies) : 0;
  if (victoire) {
    rec.etoiles = Math.max(rec.etoiles, etoiles);
    sauvegarde.points += etoiles * 10;
    J.pointsGagnes = (J.pointsGagnes || 0) + etoiles * 10;
  }
  rec.meilleureVague = Math.max(rec.meilleureVague, J.vaguesTenues);
  const record = J.score > rec.meilleurScore;
  if (record) rec.meilleurScore = J.score;
  comptabiliser(victoire);

  $('finTitre').textContent = victoire ? 'VICTOIRE !' : enInfini ? 'FIN DU MODE INFINI' : 'LE CRISTAL EST TOMBÉ';
  const zoneEtoiles = $('finEtoiles');
  zoneEtoiles.replaceChildren();
  zoneEtoiles.hidden = !victoire;
  for (let i = 0; i < 3; i++) zoneEtoiles.append(i < etoiles ? '★' : el('i', { texte: '★' }));
  $('finScore').textContent = J.score.toLocaleString('fr-FR');
  $('finRecord').hidden = !record;
  $('finVagues').textContent = J.vaguesTenues;
  $('finEnnemis').textContent = J.stats.ennemis;
  $('finTours').textContent = J.stats.tours;
  $('finVies').textContent = J.vies + ' / ' + VIES_DEPART;
  $('finNote').textContent = victoire
    ? (etoiles < 3 ? 'Le Cristal tient bon ! Pour 3 étoiles, ne laisse passer aucun slime.' : 'Défense parfaite, aucun slime n’est passé !') + ' Le mode infini continue avec des vagues toujours plus fortes.'
    : enInfini ? 'Tu as tenu ' + J.vaguesTenues + ' vagues. Bien joué !' : ASTUCES[Math.floor(Math.random() * ASTUCES.length)];
  $('finPoints').textContent = '+' + (J.pointsGagnes || 0) + ' points · tu en as ' + sauvegarde.points + ' pour la boutique de fonds';
  $('btnInfini').hidden = !victoire;
  $('fin').hidden = false;
  $(victoire ? 'btnInfini' : 'btnRejouer').focus();
  Son.jouer(victoire ? 'victoire' : 'defaite');
}

const ASTUCES = [
  'Astuce : le Canon est parfait contre les Blindés, et le Rail traverse leur armure.',
  'Astuce : clique sur une tour pour l’améliorer. Une flèche dorée apparaît quand tu as assez d’or.',
  'Astuce : une tour posée dans un virage tire bien plus longtemps sur chaque slime.',
  'Astuce : vise les Soigneurs en premier, sinon ils soignent tout le groupe.',
  'Astuce : le Givre ralentit les slimes, les autres tours ont donc plus de temps pour tirer.',
  'Astuce : le nombre de tours est limité, alors améliore-les plutôt que d’en chercher d’autres.',
  'Astuce : une Mine d’or s’épuise. Améliore-la pour remplir son filon, ou garde ton or pour les tours.'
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
  return { pseudo, etoiles: totalEtoiles(), total: totalScore(), terrains, stats: { ...sauvegarde.stats }, maj: Date.now() };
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
  TERRAINS.forEach((t) => {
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
      const v = d.data() || {}, terrains = {};
      TERRAINS.forEach((t) => {
        const r = (v.terrains || {})[t.id] || {};
        terrains[t.id] = { etoiles: nombre(r.etoiles, 3), meilleurScore: nombre(r.meilleurScore, 1e8), meilleureVague: nombre(r.meilleureVague, 1e4) };
      });
      return { id: d.id, pseudo: String(v.pseudo || '').slice(0, 16), etoiles: nombre(v.etoiles, 99), total: nombre(v.total, 1e9), terrains, infini: nombre((v.stats || {}).infini, 1e4) };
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

function afficherProfil() {
  majCompte();
  const st = sauvegarde.stats, gagnes = TERRAINS.filter((t) => sauvegarde.terrains[t.id].etoiles > 0).length;
  const meilleur = TERRAINS.reduce((m, t) => Math.max(m, sauvegarde.terrains[t.id].meilleurScore), 0);
  const min = Math.floor(st.temps / 60);
  const cases = [
    ['Étoiles', totalEtoiles() + ' / ' + TERRAINS.length * 3], ['Terrains gagnés', gagnes + ' / ' + TERRAINS.length],
    ['Parties jouées', fmt(st.parties)], ['Victoires', fmt(st.victoires)],
    ['Vagues tenues', fmt(st.vagues)], ['Slimes vaincus', fmt(st.ennemis)], ['Boss vaincus', fmt(st.boss)], ['Tours construites', fmt(st.tours)],
    ['Améliorations', fmt(st.ameliorations)], ['Pouvoirs utilisés', fmt(st.pouvoirs)], ['Or gagné', fmt(st.or)],
    ['Temps de jeu', min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min' : min + ' min'],
    ['Meilleur score', fmt(meilleur)], ['Score total', fmt(totalScore())], ['Record mode infini', st.infini ? st.infini + ' vagues' : '—'],
    ['Taux de victoire', st.parties ? Math.round(st.victoires / st.parties * 100) + ' %' : '—']
  ];
  const g = $('grilleStats');
  g.replaceChildren();
  cases.forEach(([nom, val]) => g.append(el('div', { classe: 'stat' }, [el('b', { texte: String(val) }), el('span', { texte: nom })])));
}

const ONGLETS = {
  etoiles: { nom: 'Étoiles', col: 'Étoiles', val: (r) => r.etoiles },
  total: { nom: 'Score total', col: 'Score', val: (r) => r.total },
  terrain: { nom: 'Par terrain', col: 'Score', val: (r) => r.terrains[TERRAINS[ongletTerrain].id].meilleurScore },
  infini: { nom: 'Mode infini', col: 'Vagues', val: (r) => r.infini }
};
let onglet = 'etoiles', ongletTerrain = 0;
function afficherClassement() {
  const bo = $('onglets');
  bo.replaceChildren();
  Object.entries(ONGLETS).forEach(([id, o]) => {
    bo.append(el('button', { type: 'button', classe: 'onglet', role: 'tab', 'aria-selected': String(id === onglet), texte: o.nom, onclick: () => { onglet = id; afficherClassement(); } }));
  });
  $('selTerrain').hidden = onglet !== 'terrain';
  $('nomTerrain').textContent = TERRAINS[ongletTerrain].nom;
  const O = ONGLETS[onglet], moiId = uid || 'moi';
  const moi = { id: moiId, pseudo: pseudo || 'Toi', etoiles: totalEtoiles(), total: totalScore(), terrains: sauvegarde.terrains, infini: sauvegarde.stats.infini };
  const source = partage ? classement.filter((r) => r.id !== moiId).concat(uid ? [moi] : []) : [moi];
  const liste = source.filter((r) => r.pseudo && O.val(r) > 0).sort((a, b) => O.val(b) - O.val(a) || b.total - a.total);
  const en = $('entete');
  en.replaceChildren(...['#', 'Joueur', O.col, onglet === 'etoiles' ? 'Score total' : 'Étoiles'].map((t) => el('th', { texte: t })));
  const tb = $('lignes');
  tb.replaceChildren();
  if (!liste.length) {
    const td = el('td', { classe: 'vide', texte: onglet === 'terrain' ? 'Personne n’a encore de score sur ce terrain.' : 'Personne n’est encore classé. Termine une partie pour apparaître ici !' });
    td.colSpan = 4;
    tb.append(el('tr', null, [td]));
  }
  liste.slice(0, 100).forEach((r, i) => {
    const tr = el('tr', r.id === moiId ? { classe: 'moi' } : null, [
      el('td', i < 3 ? { classe: 'rang' + (i + 1), texte: String(i + 1) } : { texte: String(i + 1) }),
      el('td', { texte: r.pseudo + (r.id === moiId ? ' (toi)' : '') }),
      el('td', { texte: fmt(O.val(r)) }),
      el('td', { texte: onglet === 'etoiles' ? fmt(r.total) : r.etoiles + ' ★' })
    ]);
    tb.append(tr);
  });
  $('noteClassement').textContent = partage
    ? (uid ? 'Classement partagé entre tous les joueurs, mis à jour à chaque fin de partie.' : 'Connecte-toi dans ton profil pour apparaître dans le classement.')
    : 'Classement de cet appareil : tes records restent dans ce navigateur.';
}

$('formCompte').addEventListener('submit', (e) => { e.preventDefault(); seConnecter(false); });
$('btnInscription').addEventListener('click', () => seConnecter(true));
$('btnDeconnexion').addEventListener('click', () => { if (auth) auth.signOut(); msgCompte('Tu es déconnecté.'); });
$('terrPrec').addEventListener('click', () => { ongletTerrain = (ongletTerrain - 1 + TERRAINS.length) % TERRAINS.length; afficherClassement(); });
$('terrSuiv').addEventListener('click', () => { ongletTerrain = (ongletTerrain + 1) % TERRAINS.length; afficherClassement(); });

// ==================== MENUS ====================
function partieDemo() {
  J = nouvellePartie(TERRAINS[0], true);
  [['laser', 4, 5, 1], ['canon', 6, 10, 1], ['givre', 3, 9, 0], ['rail', 11, 8, 1], ['laser', 9, 8, 2],
    ['canon', 14, 7, 3], ['laser', 16, 7, 1], ['givre', 18, 6, 1], ['rail', 20, 5, 0], ['laser', 12, 5, 3], ['phare', 8, 9, 1], ['mine', 13, 9, 2]]
    .forEach(([type, c, r, niveau]) => { if (peutConstruire(c, r)) ajouterTour(type, c, r).niveau = niveau; });
  return J;
}

function demarrer(terrain) {
  if (J && !J.demo && !J.fini) comptabiliser(false);
  Son.init();
  $('menu').hidden = true;
  $('fin').hidden = true;
  $('pause').hidden = true;
  J = nouvellePartie(terrain, false);
  J.banniere = { titre: terrain.nom.toUpperCase(), sous: sauvegarde.auto ? 'Pose tes tours : la première vague part dans 30 s.' : 'Pose tes premières tours, puis lance la vague (Espace).', vie: 2.6, max: 2.6 };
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
  if (id === 'vFonds') afficherFonds();
  if (id === 'vAccueil') {
    const total = totalEtoiles();
    $('resumeProgres').textContent = [pseudo ? 'Connecté : ' + pseudo : '', total ? 'Étoiles : ' + total + ' / ' + TERRAINS.length * 3 : '', '◆ ' + sauvegarde.points + ' points'].filter(Boolean).join(' · ');
  }
  const premier = document.querySelector('#' + id + ' button');
  if (premier) premier.focus({ preventScroll: true });
}

// ==================== BOUTIQUE DE FONDS ====================
function appliquerFond() {
  document.querySelector('.decor').className = 'decor f-' + sauvegarde.fond;
}
function afficherFonds() {
  ecrire('ptsFonds', sauvegarde.points);
  const grille = $('grilleFonds');
  grille.replaceChildren();
  FONDS.forEach((f) => {
    const possede = sauvegarde.fonds.includes(f.id), actif = sauvegarde.fond === f.id;
    const etat = actif ? '✓ Choisi' : possede ? 'Choisir' : '◆ ' + f.prix;
    const b = el('button', { type: 'button', classe: 'carte fond' + (actif ? ' actif' : ''), onclick: () => choisirFond(f) }, [
      el('span', { classe: 'apercu-fond decor f-' + f.id, 'aria-hidden': 'true' }, [el('span', { classe: 'etoiles' }), el('span', { classe: 'sol' })]),
      el('span', { classe: 'ligne' }, [el('b', { texte: f.nom }), el('span', { classe: 'prix' + (possede ? '' : sauvegarde.points >= f.prix ? ' dispo' : ' cher'), texte: etat })]),
      el('span', { classe: 'ligne', texte: f.info })
    ]);
    grille.append(b);
  });
}
function choisirFond(f) {
  if (!sauvegarde.fonds.includes(f.id)) {
    if (sauvegarde.points < f.prix) {
      $('msgFonds').textContent = 'Il te manque ' + (f.prix - sauvegarde.points) + ' points pour « ' + f.nom + ' ». Joue encore un peu !';
      Son.init(); Son.jouer('non');
      return;
    }
    sauvegarde.points -= f.prix;
    sauvegarde.fonds.push(f.id);
    $('msgFonds').textContent = '« ' + f.nom + ' » acheté !';
    Son.init(); Son.jouer('ameliorer');
  } else {
    $('msgFonds').textContent = '';
    Son.init(); Son.jouer('clic');
  }
  sauvegarde.fond = f.id;
  enregistrer();
  appliquerFond();
  afficherFonds();
}

function noteEtoiles(n) {
  const s = el('span', { classe: 'etoiles-note', 'aria-label': n + ' étoile' + (n > 1 ? 's' : '') + ' sur 3' });
  for (let i = 0; i < 3; i++) s.append(i < n ? '★' : el('i', { texte: '★' }));
  return s;
}

function construireCartes() {
  const grille = $('grilleCartes');
  grille.replaceChildren();
  TERRAINS.forEach((t) => {
    preparerTerrain(t);
    const rec = sauvegarde.terrains[t.id];
    const apercu = el('canvas', { width: 480, height: 300, 'aria-hidden': 'true' });
    const g = apercu.getContext('2d');
    g.drawImage(t.fond, 0, 0, 480, 300);
    g.scale(0.5, 0.5);
    t.pistes.forEach((p) => dessinerPortail(g, p.portail.x, p.portail.y, 0.5, p.portail.angle));
    dessinerCristal(g, t.cristal.x, t.cristal.y, 1, 0.5, 0);
    const niveaux = { facile: 'Facile', normal: 'Normal', difficile: 'Difficile', expert: 'Expert' };
    const portails = t.pistes.length > 1 ? ' · ' + t.pistes.length + ' portails' : '';
    grille.append(el('button', { type: 'button', classe: 'carte', onclick: () => demarrer(t) }, [
      apercu,
      el('span', { classe: 'ligne' }, [el('b', { texte: t.nom }), el('span', { classe: 'niv ' + t.niveau, texte: niveaux[t.niveau] })]),
      el('span', { classe: 'ligne' }, [
        el('span', { texte: (rec.meilleureVague ? 'Record : vague ' + rec.meilleureVague : 'Pas encore joué') + portails }),
        noteEtoiles(rec.etoiles)
      ])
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

function construireAide() {
  const grille = $('grilleAide');
  grille.append(el('h4', { texte: 'LES TOURS' }));
  ORDRE_TOURS.forEach((type) => {
    const d = TOURS[type];
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => dessinerTour(g, type, 20, 19, -0.6, 0, 0, 0, 0)),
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
  grille.append(el('h4', { texte: 'LES SLIMES' }));
  ['slime', 'rapide', 'sauteur', 'blinde', 'fantome', 'rageur', 'soigneur', 'diviseur'].forEach((type) => {
    const k = SLIMES[type];
    const faux = { type, x: 20, y: 22, anim: 0, lent: 0, dx: 1, dy: 0, pv: 1, max: 1, flash: 0, soinAnim: 0 };
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => dessinerSlime(g, faux)),
      el('span', null, [el('b', { texte: k.nom }), k.info])
    ]));
  });
  grille.append(el('h4', { texte: 'LES BOSS' }));
  Object.keys(BOSS).forEach((nom) => {
    const faux = { type: 'boss', boss: nom, geant: nom === 'roi', x: 20, y: 22, anim: 0, lent: 0, dx: 1, dy: 0, pv: 1, max: 1, flash: 0, soinAnim: 0 };
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => { g.translate(20, 26); g.scale(nom === 'roi' ? 0.5 : 0.62, nom === 'roi' ? 0.5 : 0.62); g.translate(-20, -22); dessinerSlime(g, faux); }),
      el('span', null, [el('b', { texte: BOSS[nom].court }), BOSS[nom].info])
    ]));
  });
  grille.append(el('h4', { texte: 'ASTUCES' }));
  [
    ['Les virages', 'Une tour placée dans un virage tire bien plus longtemps sur chaque slime.'],
    ['Vagues automatiques', 'Une nouvelle vague part toute seule 30 s après la précédente. Tu peux couper ça avec le bouton Auto (touche A).'],
    ['Appel anticipé', 'Lance la vague avant la fin du compte à rebours : tu gagnes de l’or en plus.'],
    ['Les boss', 'Le Rail est fait pour eux : il vise le plus fort et perce les armures. Le Givre les ralentit.'],
    ['La visée', 'Dans la bulle d’une tour, le bouton 🎯 change sa cible : le premier, le dernier, le plus fort ou le plus proche.'],
    ['Les fantômes', 'Quand un Fantôme devient invisible, seul le Canon peut encore le toucher avec son explosion.'],
    ['Améliorer', 'Clique sur une tour posée : une bulle s’ouvre pour l’améliorer (jusqu’au niveau 4, et 5 pour la Mine d’or), changer sa visée ou la vendre. La flèche dorée ▲ montre les tours que tu peux payer.'],
    ['Tours limitées', 'Chaque tour a un maximum : 6 Lasers, 3 Canons, 3 Givres, 2 Rails, 2 Phares et 2 Mines d’or. Choisis bien où les poser.'],
    ['Le filon', 'Une Mine d’or ne rapporte que ce qu’il reste dans son filon (la jauge sous la mine). Chaque amélioration le remplit.'],
    ['Vendre', 'Une tour vendue rend 60 % de ce qu’elle a coûté, améliorations comprises (40 % pour une Mine d’or, 20 % si son filon est vide).']
  ].forEach(([titre, txt]) => grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: titre }), txt])])));
}

// ==================== INTERFACE (compteurs, boutique, panneau) ====================
const boutonsTours = {}, boutonsPouvoirs = {};
function construireBoutique() {
  ORDRE_TOURS.forEach((type, i) => {
    const d = TOURS[type];
    const b = el('button', { type: 'button', classe: 'tour', title: d.info, onclick: () => choisirTour(type) }, [
      icone(46, (g) => dessinerTour(g, type, 23, 21, -0.6, 0, 0, 0, 0)),
      el('span', null, [el('b', { texte: d.nom }), el('small', { texte: d.cout + ' or', 'data-cout': '' })]),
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
}

function dessinerIconePouvoir(g, nom) {
  if (nom === 'meteore') {
    g.strokeStyle = 'rgba(255,200,120,.7)';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(38, 6); g.lineTo(22, 22); g.stroke();
    lueur(g, 20, 25, '#ff9a3c', 18, 0.9);
    g.beginPath(); g.arc(20, 25, 8, 0, TAU);
    g.fillStyle = '#3a1a10'; g.fill();
    g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.stroke();
  } else {
    lueur(g, 23, 23, '#9fe8ff', 20, 0.6);
    g.strokeStyle = '#e4f9ff';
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
  ecrire('hVague', jeu ? J.vague + ' / ' + (J.infini ? '∞' : J.terrain.vagues) : '—');
  ecrire('hScore', jeu ? J.score.toLocaleString('fr-FR') : '—');
  $('cVies').classList.toggle('alerte', jeu && J.vies <= 5);
  ecrire('btnVitesse', 'Vitesse ×' + (jeu ? J.vitesse : 1));
  ecrire('btnSon', 'Son : ' + (sauvegarde.son ? 'oui' : 'non'));
  $('btnSon').setAttribute('aria-pressed', String(!sauvegarde.son));
  $('btnPause').setAttribute('aria-pressed', String(jeu && J.enPause));

  ORDRE_TOURS.forEach((type) => {
    const b = boutonsTours[type];
    const plein = jeu && limiteAtteinte(type);
    b.disabled = !jeu || J.fini || plein || (J.or < TOURS[type].cout && J.choix !== type);
    if (TOURS[type].max !== undefined) {
      const txt = TOURS[type].cout + ' or · ' + (jeu ? nombreDe(type) : 0) + '/' + TOURS[type].max;
      const sm = b.querySelector('small');
      if (sm.textContent !== txt) sm.textContent = txt;
    }
    b.classList.toggle('choisie', jeu && J.choix === type);
  });
  Object.keys(POUVOIRS).forEach((nom) => {
    const { b, etat } = boutonsPouvoirs[nom], reste = jeu ? J.pouvoirs[nom] : 0;
    b.disabled = !jeu || J.fini || reste > 0;
    b.classList.toggle('choisie', jeu && nom === 'meteore' && J.visee);
    b.style.setProperty('--recharge', jeu && reste > 0 ? (reste / POUVOIRS[nom].recharge * 100) + '%' : '0%');
    const t = !jeu ? '—' : reste > 0 ? Math.ceil(reste) + ' s' : nom === 'meteore' && J.visee ? 'Vise !' : 'Prêt';
    if (etat.textContent !== t) etat.textContent = t;
  });

  ecrire('btnAuto', 'Auto : ' + (sauvegarde.auto ? 'oui' : 'non'));
  $('btnAuto').setAttribute('aria-pressed', String(sauvegarde.auto));

  const bv = $('btnVague');
  let txt = 'LANCER LA VAGUE 1', bloque = true, apercu = '';
  if (jeu) {
    const c = compteActif();
    if (J.fini) { txt = 'PARTIE TERMINÉE'; }
    else if (J.enCours) { txt = 'VAGUE ' + J.vague + ' EN COURS…'; apercu = 'Encore ' + J.file.length + ' slime' + (J.file.length > 1 ? 's' : '') + ' à sortir'; }
    else if (vagueMax()) { txt = 'DERNIÈRE VAGUE !'; apercu = 'Élimine les derniers slimes'; }
    else if (c !== null) {
      bloque = false;
      const bonus = Math.max(0, Math.round(c * 0.5));
      txt = 'LANCER MAINTENANT' + (bonus ? ' +' + bonus + ' OR' : '');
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

// Barre de progression : une case par vague, une couronne sur les vagues de boss.
// En mode infini, elle montre le bloc de 5 vagues en cours (jusqu'au prochain boss).
let cleProgression = '';
function majProgression(jeu) {
  const boite = $('progression');
  boite.classList.toggle('vide', !jeu);
  if (!jeu) {
    ecrire('pTitre', 'Progression');
    ecrire('pCompte', 'Choisis un terrain');
    $('pRempli').style.width = '0%';
    $('pAttente').style.width = '0%';
    return;
  }
  const debut = J.infini ? Math.floor(Math.max(0, J.vague - 1) / 5) * 5 : 0;
  const total = J.infini ? 5 : J.terrain.vagues;
  const cle = J.terrain.id + '|' + debut + '|' + total;
  if (cle !== cleProgression) {
    cleProgression = cle;
    const piste = $('pPiste');
    piste.querySelectorAll('.cran, .boss').forEach((e) => e.remove());
    for (let i = 1; i <= total; i++) {
      const n = debut + i;
      if (i < total) piste.append(el('span', { classe: 'cran', style: 'left:' + (i / total * 100) + '%' }));
      if (n % 5 === 0) piste.append(el('span', { classe: 'boss', style: 'left:' + ((i - 0.5) / total * 100) + '%', title: 'Boss (vague ' + n + ')', texte: '♛' }));
    }
  }
  const sortis = J.enCours && J.tailleFile ? 1 - J.file.length / J.tailleFile : 0;
  const avance = Math.min(total, Math.max(0, J.vague - debut - (J.enCours ? 1 - sortis : 0)));
  $('pRempli').style.width = (avance / total * 100) + '%';
  const c = compteActif();
  $('pAttente').style.width = c !== null ? (c / DELAI_AUTO * 100) + '%' : '0%';
  ecrire('pTitre', J.infini ? 'Mode infini · vague ' + J.vague : 'Vague ' + J.vague + ' / ' + J.terrain.vagues);
  let etat;
  if (J.fini) etat = 'Partie terminée';
  else if (J.enCours) etat = J.vague % 5 === 0 ? 'Boss en approche !' : 'Vague en cours';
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
  const d = TOURS[t.type], prix = d.ameliorations[t.niveau], dessous = t.y < 175;
  bulle.style.left = Math.min(90, Math.max(10, t.x / W * 100)) + '%';
  bulle.style.top = ((dessous ? t.y + 30 : t.y - 28) / H * 100) + '%';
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
  if (!jeu) { p.append(el('span', { texte: 'Choisis un terrain pour commencer à défendre le Cristal.' })); return; }
  const t = J.selection;
  if (t) {
    const d = TOURS[t.type], n = d.niveaux[t.niveau], prix = d.ameliorations[t.niveau];
    const soutien = SOUTIEN.includes(t.type);
    const infos = [['Niveau', (t.niveau + 1) + '/' + d.niveaux.length]];
    if (t.type === 'phare') infos.push(['Portée', n.portee], ['Bonus de dégâts', '+' + Math.round(n.bonus * 100) + ' %']);
    else if (t.type === 'mine') infos.push(['Or par vague', '+' + Math.min(n.gain, t.filon)], ['Filon restant', t.filon + ' or'], ['Déjà extrait', t.extrait + ' or']);
    else {
      infos.push(['Dégâts', n.degats], ['Portée', n.portee], ['Tirs/s', (1 / n.cadence).toFixed(1).replace('.', ',')]);
      if (t.type === 'canon') infos.push(['Zone', n.zone]);
      if (n.ralenti) infos.push(['Ralentit', Math.round((1 - n.ralenti) * 100) + ' %']);
      const b = bonusPhare(t);
      if (b > 1) infos.push(['Phare', '+' + Math.round((b - 1) * 100) + ' %']);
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
    p.append(el('span', null, [el('b', { texte: 'Météore' }), ' : clique sur le plateau là où il doit tomber.']));
    p.append(el('div', { classe: 'actions' }, [bouton('Annuler', annuler)]));
  } else if (J.choix) {
    p.append(el('span', null, ['Pose une tour ', el('b', { texte: TOURS[J.choix].nom }), ' : clique sur une case libre à côté de la piste.']));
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
  else if (touche === 'f') activerPouvoir('meteore');
  else if (touche === 'g') activerPouvoir('gel');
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
$('btnRecommencer').addEventListener('click', () => demarrer(J.terrain));
$('btnQuitter').addEventListener('click', retourTerrains);
$('btnRejouer').addEventListener('click', () => demarrer(J.terrain));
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

appliquerFond();
construireBoutique();
construireAide();
demarrerEnLigne();
partieDemo();
montrerVue('vAccueil');
requestAnimationFrame(boucle);
})();
