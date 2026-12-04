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
const VIES_DEPART = 20;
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
    id: 'vallee', nom: 'La Vallée', niveau: 'facile', vagues: 20, or: 240, pv: 0.8, graine: 11,
    teinte: '#46f2ff', sol: ['#101b40', '#0a1230'],
    chemins: [[[-1, 2], [5, 2], [5, 7], [2, 7], [2, 12], [10, 12], [10, 4], [15, 4], [15, 10], [19, 10], [19, 2], [23, 2]]]
  },
  {
    id: 'marais', nom: 'Les Marais', niveau: 'facile', vagues: 20, or: 230, pv: 1.05, graine: 5,
    teinte: '#5dff9b', sol: ['#0b2a2c', '#06181b'],
    chemins: [[[-1, 1], [21, 1], [21, 4], [2, 4], [2, 7], [21, 7], [21, 10], [2, 10], [2, 13], [22, 13]]]
  },
  {
    id: 'canyon', nom: 'Le Canyon', niveau: 'normal', vagues: 20, or: 220, pv: 1.2, graine: 29,
    teinte: '#ff9a3c', sol: ['#2a1236', '#180a22'],
    chemins: [[[-1, 7], [4, 7], [4, 2], [9, 2], [9, 12], [14, 12], [14, 5], [18, 5], [18, 12], [22, 12], [22, 8]]]
  },
  {
    id: 'jumeaux', nom: 'Les Jumeaux', niveau: 'normal', vagues: 20, or: 230, pv: 1.1, graine: 61,
    teinte: '#9d7bff', sol: ['#1a1442', '#0d0a26'],
    chemins: [
      [[-1, 2], [5, 2], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]],
      [[-1, 12], [5, 12], [5, 7], [10, 7], [10, 2], [15, 2], [15, 12], [20, 12], [20, 7], [23, 7]]
    ]
  },
  {
    id: 'breche', nom: 'La Brèche', niveau: 'difficile', vagues: 20, or: 240, pv: 1.15, graine: 47,
    teinte: '#ff4fb8', sol: ['#1d1040', '#0c0722'],
    chemins: [[[-1, 12], [7, 12], [7, 2], [13, 2], [13, 9], [18, 9], [18, 4], [22, 4]]]
  },
  {
    id: 'volcan', nom: 'Le Volcan', niveau: 'expert', vagues: 20, or: 250, pv: 1.4, graine: 83,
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
    nom: 'Laser', cout: 50, ameliorations: [45, 85], couleur: '#46f2ff',
    info: 'Tire très vite sur un seul slime. Pas cher : idéal pour commencer.',
    niveaux: [
      { degats: 7, portee: 120, cadence: 0.4 },
      { degats: 12, portee: 135, cadence: 0.33 },
      { degats: 20, portee: 150, cadence: 0.26 }
    ]
  },
  canon: {
    nom: 'Canon', cout: 90, ameliorations: [80, 130], couleur: '#ff9a3c',
    info: 'Un boulet explosif qui touche tout un groupe. Parfait contre les Blindés.',
    niveaux: [
      { degats: 24, portee: 105, cadence: 1.3, zone: 48 },
      { degats: 40, portee: 115, cadence: 1.15, zone: 56 },
      { degats: 66, portee: 125, cadence: 1.0, zone: 66 }
    ]
  },
  givre: {
    nom: 'Givre', cout: 70, ameliorations: [60, 100], couleur: '#9fe8ff',
    info: 'Ralentit les slimes touchés. Au niveau 3, gèle toute une zone.',
    niveaux: [
      { degats: 3, portee: 100, cadence: 0.8, ralenti: 0.55, duree: 1.5 },
      { degats: 6, portee: 110, cadence: 0.7, ralenti: 0.45, duree: 1.8 },
      { degats: 10, portee: 125, cadence: 0.6, ralenti: 0.35, duree: 2.2, zone: 50 }
    ]
  },
  eclair: {
    nom: 'Éclair', cout: 120, ameliorations: [100, 160], couleur: '#c77dff',
    info: 'La foudre saute d’un slime à l’autre et traverse les armures.',
    niveaux: [
      { degats: 16, portee: 110, cadence: 1.1, chaine: 3 },
      { degats: 26, portee: 120, cadence: 1.0, chaine: 4 },
      { degats: 40, portee: 135, cadence: 0.85, chaine: 6 }
    ]
  },
  rail: {
    nom: 'Rail', cout: 140, ameliorations: [110, 170], couleur: '#5dff9b',
    info: 'Tireur d’élite : très longue portée, gros dégâts, perce les armures. Vise le plus fort.',
    niveaux: [
      { degats: 45, portee: 190, cadence: 2.2 },
      { degats: 80, portee: 215, cadence: 2.0 },
      { degats: 130, portee: 240, cadence: 1.7 }
    ]
  }
};
const ORDRE_TOURS = ['laser', 'canon', 'givre', 'eclair', 'rail'];
const CIBLES = ['premier', 'dernier', 'fort', 'proche'];
const LIBELLES_CIBLE = { premier: 'le premier', dernier: 'le dernier', fort: 'le plus fort', proche: 'le plus proche' };

// ==================== LES SLIMES ====================
const SLIMES = {
  slime:    { nom: 'Slime', pluriel: 'slimes', pv: 30, vitesse: 55, rayon: 13, or: 5, degats: 1, armure: 0, couleur: '#5dff9b', sombre: '#1f9a58', info: 'Le slime de base. Il arrive en nombre.' },
  rapide:   { nom: 'Rapide', pluriel: 'rapides', pv: 18, vitesse: 100, rayon: 10, or: 4, degats: 1, armure: 0, couleur: '#ffe14d', sombre: '#c79a0b', info: 'Fragile mais deux fois plus rapide.' },
  blinde:   { nom: 'Blindé', pluriel: 'blindés', pv: 90, vitesse: 38, rayon: 16, or: 10, degats: 2, armure: 4, couleur: '#9d7bff', sombre: '#5a3fb0', info: 'Son casque retire 4 dégâts à chaque coup reçu.' },
  soigneur: { nom: 'Soigneur', pluriel: 'soigneurs', pv: 55, vitesse: 48, rayon: 14, or: 9, degats: 1, armure: 0, couleur: '#ff7ac8', sombre: '#b8327f', info: 'Soigne les slimes autour de lui. À éliminer en premier !' },
  diviseur: { nom: 'Diviseur', pluriel: 'diviseurs', pv: 60, vitesse: 50, rayon: 15, or: 6, degats: 1, armure: 0, couleur: '#46d9ff', sombre: '#1a7fa8', info: 'Se coupe en deux petits slimes quand il est vaincu.' },
  mini:     { nom: 'Mini', pluriel: 'minis', pv: 16, vitesse: 78, rayon: 9, or: 2, degats: 1, armure: 0, couleur: '#46d9ff', sombre: '#1a7fa8', info: '' },
  boss:     { nom: 'Slime géant', pluriel: 'boss', pv: 450, vitesse: 30, rayon: 26, or: 60, degats: 6, armure: 0, couleur: '#ff5a6a', sombre: '#a8233a', info: 'Arrive toutes les 5 vagues. Casqué à partir de la vague 10. Le dernier est le Roi des slimes.' }
};

// ==================== SAUVEGARDE ====================
const CLE = 'dernierRempart.v1';
const sauvegarde = chargerSauvegarde();

function chargerSauvegarde() {
  let brut = {};
  try { brut = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { brut = {}; }
  const propre = { son: brut.son !== false, auto: brut.auto !== false, terrains: {} };
  TERRAINS.forEach((t) => {
    const r = (brut.terrains && brut.terrains[t.id]) || {};
    propre.terrains[t.id] = {
      etoiles: Math.min(3, Math.max(0, Number(r.etoiles) || 0)),
      meilleurScore: Math.max(0, Number(r.meilleurScore) || 0),
      meilleureVague: Math.max(0, Number(r.meilleureVague) || 0)
    };
  });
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

  // Décor (cristaux, rochers, arbres) placé au hasard, mais toujours au même endroit grâce à la graine
  const rnd = hasard(t.graine);
  t.decor = new Map();
  const surPiste = (c, r) => t.cases.has(c + ',' + r);
  let essais = 0;
  while (t.decor.size < 18 && essais++ < 3000) {
    const c = Math.floor(rnd() * COLS), r = Math.floor(rnd() * ROWS), k = c + ',' + r;
    if (surPiste(c, r) || t.decor.has(k)) continue;
    if (surPiste(c + 1, r) || surPiste(c - 1, r) || surPiste(c, r + 1) || surPiste(c, r - 1)) continue;
    const v = rnd();
    t.decor.set(k, v < 0.42 ? 'cristal' : v < 0.72 ? 'roc' : 'arbre');
  }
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

  for (const [k, type] of t.decor) {
    const [c, r] = k.split(',').map(Number);
    dessinerDecor(g, type, c * T + T / 2, r * T + T / 2, rnd, t.teinte);
  }

  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.9);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  return f;
}

function dessinerDecor(g, type, x, y, rnd, teinte) {
  ellipse(g, x + 2, y + 12, 15, 5, 'rgba(0,0,0,.35)');
  if (type === 'cristal') {
    const coul = rnd() < 0.5 ? '#46f2ff' : '#ff4fb8';
    g.save();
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
    g.restore();
  } else if (type === 'roc') {
    ellipse(g, x, y + 4, 15, 11, '#1e1a44');
    ellipse(g, x - 2, y, 12, 8, '#2e2966');
    ellipse(g, x - 5, y - 3, 5, 3, '#4a4396');
    g.beginPath();
    g.ellipse(x, y + 4, 15, 11, 0, Math.PI * 1.05, Math.PI * 1.95);
    g.strokeStyle = rgba(teinte, 0.35);
    g.lineWidth = 1.5;
    g.stroke();
  } else {
    g.fillStyle = '#2a1f3f';
    g.fillRect(x - 2.5, y, 5, 12);
    g.save();
    g.shadowColor = '#3ef0c8';
    g.shadowBlur = 10;
    [[0, -8, 12, '#1f8a7a'], [-8, -1, 8, '#1f8a7a'], [8, -1, 8, '#1f8a7a'], [-3, -11, 6, '#3ef0c8']].forEach(([dx, dy, r, col]) => {
      g.beginPath();
      g.arc(x + dx, y + dy, r, 0, TAU);
      g.fillStyle = col;
      g.fill();
    });
    g.restore();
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
  c.fillStyle = '#1c1748';
  c.fill();
  c.strokeStyle = rgba(coul, 0.9);
  c.lineWidth = 2;
  c.stroke();
  hexagone(c, x, y, 11.5);
  c.fillStyle = '#261f5e';
  c.fill();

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
  } else {
    c.strokeStyle = coul;
    c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(0, 6 - i * 5, 8 - i, 3, 0, 0, TAU);
      c.stroke();
    }
    lueur(c, 0, -10, coul, 16 + Math.sin(temps * 6) * 2, 0.9);
    c.beginPath(); c.arc(0, -10, 5.5, 0, TAU);
    c.fillStyle = '#f6e9ff'; c.fill();
    if (eclat > 0) {
      c.strokeStyle = '#f6e9ff';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * TAU;
        c.moveTo(0, -10);
        c.lineTo(Math.cos(a) * 8 + (Math.random() - 0.5) * 4, -10 + Math.sin(a) * 8);
        c.lineTo(Math.cos(a) * 14, -10 + Math.sin(a) * 14);
      }
      c.stroke();
    }
  }
  c.restore();

  for (let i = 0; i <= niveau; i++) {
    const px = x + (i - niveau / 2) * 8, py = y + 20;
    c.beginPath();
    c.moveTo(px, py - 3.5); c.lineTo(px + 3.5, py); c.lineTo(px, py + 3.5); c.lineTo(px - 3.5, py);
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
  const k = SLIMES[s.type], r = rayonDe(s), bob = Math.sin(s.anim * 8);
  const coul = s.lent > 0 ? '#b5f0ff' : k.couleur;
  ellipse(c, s.x, s.y + r * 0.8, r * 0.95, r * 0.32, 'rgba(0,0,0,.4)');
  lueur(c, s.x, s.y, coul, r * 2.1, 0.32);

  c.save();
  c.translate(s.x, s.y);
  c.scale(1 + bob * 0.06, 1 - bob * 0.06);
  ellipse(c, 0, 2, r, r * 0.9, k.sombre);
  ellipse(c, 0, 0, r, r * 0.85, coul);
  c.save();
  c.rotate(-0.5);
  ellipse(c, -r * 0.2, -r * 0.5, r * 0.3, r * 0.17, 'rgba(255,255,255,.55)');
  c.restore();

  if (s.type === 'diviseur') {
    c.setLineDash([3, 3]);
    c.strokeStyle = 'rgba(255,255,255,.6)';
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, -r * 0.85); c.lineTo(0, r * 0.85); c.stroke();
    c.setLineDash([]);
  }
  // les yeux regardent dans la direction de la marche
  const lx = s.dx * r * 0.22, ly = s.dy * r * 0.18;
  for (const cote of [-1, 1]) {
    c.beginPath(); c.arc(cote * r * 0.32 + lx, -r * 0.08 + ly, r * 0.24, 0, TAU);
    c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(cote * r * 0.32 + lx * 1.5, -r * 0.08 + ly * 1.5, r * 0.12, 0, TAU);
    c.fillStyle = '#130b26'; c.fill();
  }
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
  } else if (s.type === 'boss') {
    c.strokeStyle = '#130b26';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-r * 0.55, -r * 0.42); c.lineTo(-r * 0.15, -r * 0.28);
    c.moveTo(r * 0.55, -r * 0.42); c.lineTo(r * 0.15, -r * 0.28);
    c.stroke();
    c.beginPath();
    c.moveTo(-r * 0.55, -r * 0.62); c.lineTo(-r * 0.55, -r * 1.15); c.lineTo(-r * 0.27, -r * 0.88);
    c.lineTo(0, -r * 1.3); c.lineTo(r * 0.27, -r * 0.88); c.lineTo(r * 0.55, -r * 1.15); c.lineTo(r * 0.55, -r * 0.62);
    c.closePath();
    c.fillStyle = '#ffd166'; c.fill();
    c.strokeStyle = '#a86a0c'; c.lineWidth = 1.5; c.stroke();
    if (s.geant) {
      c.fillStyle = '#ff4fb8';
      c.beginPath(); c.arc(0, -r * 0.85, 3, 0, TAU); c.fill();
    }
  }
  if (s.flash > 0) {
    c.globalAlpha = Math.min(1, s.flash / 0.08) * 0.7;
    ellipse(c, 0, 0, r, r * 0.85, '#ffffff');
    c.globalAlpha = 1;
  }
  c.restore();

  if (s.soinAnim > 0) {
    c.beginPath();
    c.arc(s.x, s.y, 75 * (1 - s.soinAnim / 0.5), 0, TAU);
    c.strokeStyle = rgba('#5dff9b', s.soinAnim);
    c.lineWidth = 2;
    c.stroke();
  }
  if (s.pv < s.max) {
    const l = s.type === 'boss' ? r * 2.6 : r * 2, y = s.y - r - (s.type === 'boss' ? 22 : 12);
    c.fillStyle = 'rgba(0,0,0,.65)';
    c.fillRect(s.x - l / 2 - 1, y - 1, l + 2, 6);
    c.fillStyle = s.pv / s.max > 0.4 ? '#5dff9b' : '#ff5a6a';
    c.fillRect(s.x - l / 2, y, l * Math.max(0, s.pv / s.max), 4);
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
    or: terrain.or, vies: VIES_DEPART, vague: 0, score: 0,
    slimes: [], tours: [], tirs: [], arcs: [], effets: [], textes: [],
    file: [], tailleFile: 0, minuteur: 0, enCours: false, infini: false,
    restants: {}, compte: DELAI_AUTO, prochainePiste: 0,
    vitesse: 1, enPause: false, fini: false,
    choix: null, selection: null, survol: null,
    temps: 0, secousse: 0, flashCristal: 0, banniere: null,
    vaguesTenues: 0, stats: { ennemis: 0, tours: 0 }
  };
}

// Plus la vague est avancée, plus les slimes ont de points de vie
function multiplicateur(n) {
  return (1 + 0.2 * (n - 1) + 0.016 * (n - 1) * (n - 1)) * J.terrain.pv;
}

// Liste des slimes d'une vague, dans l'ordre où ils sortent du portail
function compositionVague(n) {
  const liste = [], total = 6 + n * 2, rythme = Math.max(0.55, 1 - n * 0.02);
  for (let i = 0; i < total; i++) {
    let type = 'slime';
    if (n >= 3 && i % 3 === 1) type = 'rapide';
    if (n >= 5 && i % 5 === 3) type = 'blinde';
    if (n >= 7 && i % 6 === 4) type = 'diviseur';
    if (n >= 9 && i % 7 === 5) type = 'soigneur';
    if (n >= 12 && i > total * 0.6 && i % 2 === 0) type = 'blinde';
    const ecart = type === 'rapide' ? 0.45 : type === 'blinde' ? 1 : 0.75;
    liste.push({ type, ecart: ecart * rythme });
  }
  if (n % 5 === 0) liste.push({ type: 'boss', ecart: 1.6, geant: n % 20 === 0 });
  return liste;
}

// vague = numéro de la vague du slime (pour savoir quand elle est terminée), piste = par quel portail il arrive
function creerSlime(type, mult, d, geant, piste, vague) {
  const pv = Math.round(SLIMES[type].pv * mult * (geant ? 2.2 : 1));
  const s = {
    type, pv, max: pv, mult, d, geant: !!geant, piste, vague,
    armure: type === 'boss' ? (vague >= 10 ? 2 : 0) : SLIMES[type].armure,
    x: 0, y: 0, dx: 1, dy: 0, lent: 0, facteur: 1,
    anim: Math.random() * 6, flash: 0, soin: 1, soinAnim: 0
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
    cible: type === 'rail' ? 'fort' : 'premier', recul: 0, eclat: 0, tues: 0
  };
  J.tours.push(tour);
  return tour;
}

// ==================== ACTIONS DU JOUEUR ====================
function choisirTour(type) {
  if (!J || J.demo || J.fini) return;
  J.selection = null;
  if (J.choix === type) { J.choix = null; return; }
  if (J.or < TOURS[type].cout) { Son.jouer('non'); return; }
  J.choix = type;
  Son.jouer('clic');
}

function construire(c, r) {
  const def = TOURS[J.choix];
  if (!peutConstruire(c, r) || J.or < def.cout) { Son.jouer('non'); return; }
  J.or -= def.cout;
  const tour = ajouterTour(J.choix, c, r);
  J.stats.tours++;
  eclaboussure(tour.x, tour.y + 8, def.couleur, 12);
  anneau(tour.x, tour.y, def.couleur, 30);
  Son.jouer('construire');
  if (J.or < def.cout) J.choix = null;
}

function ameliorer() {
  const t = J && J.selection;
  if (!t || t.niveau >= 2) return;
  const prix = TOURS[t.type].ameliorations[t.niveau];
  if (J.or < prix) { Son.jouer('non'); return; }
  J.or -= prix;
  t.depense += prix;
  t.niveau++;
  eclaboussure(t.x, t.y, '#ffd166', 16);
  anneau(t.x, t.y, '#ffd166', 40);
  texte('Niveau ' + (t.niveau + 1), t.x, t.y - 26, '#ffd166');
  Son.jouer('ameliorer');
}

function vendre() {
  const t = J && J.selection;
  if (!t) return;
  const rendu = Math.floor(t.depense * 0.7);
  J.or += rendu;
  J.tours = J.tours.filter((x) => x !== t);
  J.selection = null;
  eclaboussure(t.x, t.y, TOURS[t.type].couleur, 14);
  texte('+' + rendu, t.x, t.y - 20, '#ffd166');
  Son.jouer('vendre');
}

function changerCible() {
  const t = J && J.selection;
  if (!t) return;
  t.cible = CIBLES[(CIBLES.indexOf(t.cible) + 1) % CIBLES.length];
  Son.jouer('clic');
}

function annuler() {
  if (!J) return false;
  const avait = !!(J.choix || J.selection);
  J.choix = null;
  J.selection = null;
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
    if (sauvegarde.auto) extra = Math.max(0, Math.round(J.compte * 0.8));
    else if (J.slimes.length) extra = 10 + J.vague;
  }
  J.vague++;
  J.file = compositionVague(J.vague);
  J.tailleFile = J.file.length;
  J.restants[J.vague] = J.file.length;
  J.minuteur = 0;
  J.enCours = true;
  J.compte = DELAI_AUTO;
  if (!J.demo) {
    if (extra) {
      J.or += extra;
      texte('Appel anticipé +' + extra + ' or', W / 2, H / 2 + 70, '#46f2ff', 18, 1.6);
    }
    const boss = J.vague % 5 === 0;
    J.banniere = {
      titre: 'VAGUE ' + J.vague,
      sous: boss ? (J.vague % 20 === 0 ? 'Le Roi des slimes arrive…' : 'Un slime géant approche !') : resumeVague(J.vague),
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
  const bonus = 20 + n * 3;
  J.or += bonus;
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
    creerSlime(e.type, multiplicateur(J.vague), 0, e.geant, piste, J.vague);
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

function resumeVague(n) {
  const comptes = {};
  compositionVague(n).forEach((e) => { const k = e.geant ? 'roi' : e.type; comptes[k] = (comptes[k] || 0) + 1; });
  return Object.keys(comptes).map((k) => {
    if (k === 'roi') return 'le Roi des slimes';
    const s = SLIMES[k];
    return comptes[k] + ' ' + (k === 'boss' ? 'boss' : comptes[k] > 1 ? s.pluriel : s.nom.toLowerCase());
  }).join(' · ');
}

// ==================== MISE À JOUR (60 fois par seconde) ====================
function miseAJour(dt) {
  J.temps += dt;
  J.secousse = Math.max(0, J.secousse - dt * 30);
  J.flashCristal = Math.max(0, J.flashCristal - dt * 2);
  if (J.banniere && (J.banniere.vie -= dt) <= 0) J.banniere = null;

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
    s.d += k.vitesse * (s.lent > 0 ? s.facteur : 1) * dt;
    placer(s);
    if (s.type === 'soigneur' && (s.soin -= dt) <= 0) { s.soin = 1; soigner(s); }
    if (s.pv > 0 && !s.arrive && s.d >= J.terrain.pistes[s.piste].longueur) atteindreCristal(s);
    if (J.fini) return;
  }
  J.slimes = J.slimes.filter((s) => s.pv > 0 && !s.arrive);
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
    if (s.pv <= 0 || s.x < 0) continue;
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

function tirsDesTours(dt) {
  for (const tour of J.tours) {
    const niv = TOURS[tour.type].niveaux[tour.niveau];
    tour.recharge -= dt;
    tour.recul = Math.max(0, tour.recul - dt * 4);
    tour.eclat = Math.max(0, tour.eclat - dt);
    const cible = choisirCible(tour, niv.portee);
    if (!cible) continue;
    tour.angle = Math.atan2(cible.y - tour.y, cible.x - tour.x);
    if (tour.recharge > 0) continue;
    tour.recharge = niv.cadence;
    if (tour.type === 'eclair') { lancerEclair(tour, cible, niv); continue; }
    if (tour.type === 'rail') { tirRail(tour, cible, niv); continue; }
    J.tirs.push({
      type: tour.type, tour, niv, cible,
      x: tour.x + Math.cos(tour.angle) * 16, y: tour.y + Math.sin(tour.angle) * 16,
      cx: cible.x, cy: cible.y, vx: 0, vy: 0, angle: 0,
      vitesse: tour.type === 'laser' ? 720 : tour.type === 'canon' ? 330 : 440
    });
    tour.recul = 1;
    Son.jouer(tour.type);
  }
}

// Le Rail touche instantanément sa cible avec un rayon qui perce l'armure
function tirRail(tour, cible, niv) {
  const depart = { x: tour.x + Math.cos(tour.angle) * 22, y: tour.y + Math.sin(tour.angle) * 22 };
  J.arcs.push({ points: [depart, { x: cible.x, y: cible.y }], vie: 0.3, max: 0.3, couleur: '#5dff9b' });
  eclaboussure(cible.x, cible.y, '#5dff9b', 8);
  tour.recul = 1;
  toucher(cible, niv.degats, true, tour);
  Son.jouer('rail');
}

// La foudre touche une première cible puis saute vers le slime le plus proche
function lancerEclair(tour, premiere, niv) {
  const touches = [premiere];
  let derniere = premiere;
  while (touches.length < niv.chaine) {
    let proche = null, dmin = 90;
    for (const s of J.slimes) {
      if (s.pv <= 0 || touches.includes(s)) continue;
      const d = Math.hypot(s.x - derniere.x, s.y - derniere.y);
      if (d < dmin) { dmin = d; proche = s; }
    }
    if (!proche) break;
    touches.push(proche);
    derniere = proche;
  }
  const points = [{ x: tour.x, y: tour.y - 10 }].concat(touches.map((s) => ({ x: s.x, y: s.y })));
  J.arcs.push({ points: zigzag(points), vie: 0.2, max: 0.2 });
  touches.forEach((s, i) => toucher(s, niv.degats * Math.pow(0.85, i), true, tour));
  tour.eclat = 0.2;
  Son.jouer('eclair');
}
function zigzag(points) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], n = 5;
    const nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1;
    for (let k = 1; k < n; k++) {
      const e = (Math.random() - 0.5) * 14;
      out.push({ x: a.x + (b.x - a.x) * k / n + nx / l * e, y: a.y + (b.y - a.y) * k / n + ny / l * e });
    }
    out.push(b);
  }
  return out;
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
      if (Math.hypot(s.x - p.cx, s.y - p.cy) <= niv.zone + rayonDe(s) * 0.5) toucher(s, niv.degats, false, p.tour);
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
      toucher(s, niv.degats, false, p.tour);
    });
    if (niv.zone) anneau(p.cx, p.cy, '#9fe8ff', niv.zone);
    eclaboussure(p.cx, p.cy, '#c8f4ff', 5);
  } else if (p.cible.pv > 0) {
    toucher(p.cible, niv.degats, false, p.tour);
    eclaboussure(p.cx, p.cy, '#46f2ff', 3);
  }
}

// Inflige des dégâts à un slime (l'armure les réduit, sauf pour la foudre)
function toucher(s, degats, percant, tour) {
  if (s.pv <= 0) return;
  const reel = percant ? degats : Math.max(1, degats - s.armure);
  s.pv -= reel;
  s.flash = 0.08;
  if (s.pv <= 0) mortSlime(s, tour);
}

function mortSlime(s, tour) {
  const k = SLIMES[s.type];
  const gain = s.geant ? k.or * 2 : k.or;
  J.or += gain;
  J.score += gain * 10;
  J.stats.ennemis++;
  if (tour) tour.tues++;
  eclaboussure(s.x, s.y, k.couleur, s.type === 'boss' ? 40 : 12);
  if (!J.demo) texte('+' + gain, s.x, s.y - rayonDe(s), '#ffd166');
  if (s.type === 'diviseur') {
    for (const decalage of [-10, 10]) creerSlime('mini', s.mult, Math.max(0, s.d + decalage), false, s.piste, s.vague);
    if (J.restants[s.vague] !== undefined) J.restants[s.vague] += 2;
  }
  slimeRetire(s);
  if (s.type === 'boss') {
    anneau(s.x, s.y, '#ff5a6a', 90);
    secouer(12);
    Son.jouer('bossVaincu');
  } else {
    Son.jouer('pop');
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
  dessinerFleches(c, t, J.temps);
  t.pistes.forEach((p) => dessinerPortail(c, p.portail.x, p.portail.y, J.temps, p.portail.angle));
  dessinerCristal(c, t.cristal.x, t.cristal.y, J.vies / VIES_DEPART, J.temps, J.flashCristal);
  dessinerAides(c);

  [...J.tours].sort((a, b) => a.y - b.y).forEach((tr) => dessinerTour(c, tr.type, tr.x, tr.y, tr.angle, tr.niveau, J.temps, tr.recul, tr.eclat));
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
  c.restore();
  dessinerBanniere(c);
}

// Cercle de portée et case visée pendant qu'on pose une tour, ou autour de la tour choisie
function dessinerAides(c) {
  const h = J.survol;
  if (J.choix && h) {
    const ok = peutConstruire(h.c, h.r) && J.or >= TOURS[J.choix].cout;
    const x = h.c * T + T / 2, y = h.r * T + T / 2, portee = TOURS[J.choix].niveaux[0].portee;
    const coul = ok ? TOURS[J.choix].couleur : '#ff5a6a';
    c.beginPath(); c.arc(x, y, portee, 0, TAU);
    c.fillStyle = rgba(coul, 0.08); c.fill();
    c.strokeStyle = rgba(coul, 0.7); c.lineWidth = 1.5;
    c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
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
    c.beginPath(); c.arc(t.x, t.y, portee, 0, TAU);
    c.fillStyle = 'rgba(255,209,102,.08)'; c.fill();
    c.strokeStyle = 'rgba(255,209,102,.75)'; c.lineWidth = 1.5; c.stroke();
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
  g.addColorStop(0, '#46f2ff'); g.addColorStop(0.5, '#9d7bff'); g.addColorStop(1, '#ff4fb8');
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
      case 'eclair': this.bruit(0.14, 0.12, 3500); n(220, 0.1, 'sawtooth', 0.05, 1400); break;
      case 'rail': n(1800, 0.18, 'sawtooth', 0.05, 200); this.bruit(0.1, 0.08, 5000); break;
      case 'tic': n(1200, 0.04, 'triangle', 0.04); break;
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
  return vies >= VIES_DEPART ? 3 : vies >= 10 ? 2 : 1;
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
  if (victoire) rec.etoiles = Math.max(rec.etoiles, etoiles);
  rec.meilleureVague = Math.max(rec.meilleureVague, J.vaguesTenues);
  const record = J.score > rec.meilleurScore;
  if (record) rec.meilleurScore = J.score;
  enregistrer();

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
  $('btnInfini').hidden = !victoire;
  $('fin').hidden = false;
  $(victoire ? 'btnInfini' : 'btnRejouer').focus();
  Son.jouer(victoire ? 'victoire' : 'defaite');
}

const ASTUCES = [
  'Astuce : le Canon est parfait contre les Blindés, et l’Éclair traverse leur armure.',
  'Astuce : une tour posée dans un virage tire bien plus longtemps sur chaque slime.',
  'Astuce : vise les Soigneurs en premier, sinon ils soignent tout le groupe.',
  'Astuce : le Givre ralentit les slimes, les autres tours ont donc plus de temps pour tirer.',
  'Astuce : améliorer une tour coûte souvent moins cher qu’en construire une nouvelle.'
];

function continuerInfini() {
  J.infini = true;
  J.fini = false;
  $('fin').hidden = true;
  J.banniere = { titre: 'MODE INFINI', sous: 'Les vagues ne s’arrêtent plus. Jusqu’où iras-tu ?', vie: 2.4, max: 2.4 };
}

// ==================== MENUS ====================
function partieDemo() {
  J = nouvellePartie(TERRAINS[0], true);
  [['laser', 4, 5, 1], ['canon', 6, 10, 1], ['givre', 3, 9, 0], ['eclair', 11, 8, 1], ['laser', 9, 8, 2],
    ['canon', 14, 7, 0], ['laser', 16, 7, 1], ['givre', 18, 6, 1], ['eclair', 20, 5, 0], ['laser', 12, 5, 0]]
    .forEach(([type, c, r, niveau]) => { if (peutConstruire(c, r)) ajouterTour(type, c, r).niveau = niveau; });
  return J;
}

function demarrer(terrain) {
  Son.init();
  $('menu').hidden = true;
  $('fin').hidden = true;
  $('pause').hidden = true;
  J = nouvellePartie(terrain, false);
  J.banniere = { titre: terrain.nom.toUpperCase(), sous: sauvegarde.auto ? 'Pose tes tours : la première vague part dans 30 s.' : 'Pose tes premières tours, puis lance la vague (Espace).', vie: 2.6, max: 2.6 };
  $('btnVague').focus();
}

function retourTerrains() {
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
  if (id === 'vAccueil') {
    const total = TERRAINS.reduce((s, t) => s + sauvegarde.terrains[t.id].etoiles, 0);
    $('resumeProgres').textContent = total ? 'Étoiles gagnées : ' + total + ' / ' + TERRAINS.length * 3 : '';
  }
  const premier = document.querySelector('#' + id + ' button');
  if (premier) premier.focus({ preventScroll: true });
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
  grille.append(el('h4', { texte: 'LES SLIMES' }));
  ['slime', 'rapide', 'blinde', 'soigneur', 'diviseur', 'boss'].forEach((type) => {
    const k = SLIMES[type];
    const faux = { type, x: 20, y: 22, anim: 0, lent: 0, dx: 1, dy: 0, pv: 1, max: 1, flash: 0, soinAnim: 0 };
    grille.append(el('div', { classe: 'aide-carte' }, [
      icone(40, (g) => { if (type === 'boss') { g.translate(20, 26); g.scale(0.62, 0.62); g.translate(-20, -22); } dessinerSlime(g, faux); }),
      el('span', null, [el('b', { texte: k.nom }), k.info])
    ]));
  });
  grille.append(el('h4', { texte: 'ASTUCES' }));
  [
    ['Les virages', 'Une tour placée dans un virage tire bien plus longtemps sur chaque slime.'],
    ['Vagues automatiques', 'Une nouvelle vague part toute seule 30 s après la précédente. Tu peux couper ça avec le bouton Auto (touche A).'],
    ['Appel anticipé', 'Lance la vague avant la fin du compte à rebours : tu gagnes de l’or en plus.'],
    ['Les boss', 'Le Rail est fait pour eux : il vise le plus fort et perce les armures. Le Givre les ralentit.'],
    ['La visée', 'Chaque tour peut viser le premier, le dernier, le plus fort ou le plus proche (touche T).'],
    ['Vendre', 'Une tour vendue rend 70 % de ce qu’elle a coûté, améliorations comprises.']
  ].forEach(([titre, txt]) => grille.append(el('div', { classe: 'aide-carte' }, [el('span', null, [el('b', { texte: titre }), txt])])));
}

// ==================== INTERFACE (compteurs, boutique, panneau) ====================
const boutonsTours = {};
function construireBoutique() {
  ORDRE_TOURS.forEach((type, i) => {
    const d = TOURS[type];
    const b = el('button', { type: 'button', classe: 'tour', title: d.info, onclick: () => choisirTour(type) }, [
      icone(46, (g) => dessinerTour(g, type, 23, 21, -0.6, 0, 0, 0, 0)),
      el('span', null, [el('b', { texte: d.nom }), el('small', { texte: d.cout + ' or' })]),
      el('kbd', { texte: String(i + 1) })
    ]);
    $('boutique').append(b);
    boutonsTours[type] = b;
  });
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
    b.disabled = !jeu || J.fini || (J.or < TOURS[type].cout && J.choix !== type);
    b.classList.toggle('choisie', jeu && J.choix === type);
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
      const bonus = Math.max(0, Math.round(c * 0.8));
      txt = 'LANCER MAINTENANT' + (bonus ? ' +' + bonus + ' OR' : '');
      apercu = 'Vague ' + (J.vague + 1) + ' dans ' + Math.ceil(c) + ' s · ' + resumeVague(J.vague + 1);
    } else {
      bloque = false;
      txt = 'LANCER LA VAGUE ' + (J.vague + 1) + (J.slimes.length && J.vague ? ' +' + (10 + J.vague) + ' OR' : '');
      apercu = 'Prochaine : ' + resumeVague(J.vague + 1);
    }
  }
  ecrire('btnVague', txt);
  ecrire('apercuVague', apercu);
  bv.disabled = bloque;
  majProgression(jeu);

  const cle = !jeu ? 'rien' : [J.fini, J.choix, J.tours.indexOf(J.selection), J.selection && J.selection.niveau, J.selection && J.selection.cible].join('|');
  if (cle !== clePanneau) { clePanneau = cle; construirePanneau(jeu); }
  if (dyn.vaincus) dyn.vaincus.textContent = J.selection ? J.selection.tues : 0;
  if (dyn.ameliorer && J.selection) dyn.ameliorer.disabled = J.or < TOURS[J.selection.type].ameliorations[J.selection.niveau];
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

function construirePanneau(jeu) {
  const p = $('panneau');
  p.replaceChildren();
  dyn = {};
  const bouton = (texte, action, classe) => el('button', { type: 'button', classe: 'outil' + (classe ? ' ' + classe : ''), texte, onclick: action });
  if (!jeu) { p.append(el('span', { texte: 'Choisis un terrain pour commencer à défendre le Cristal.' })); return; }
  const t = J.selection;
  if (t) {
    const d = TOURS[t.type], n = d.niveaux[t.niveau], prix = d.ameliorations[t.niveau];
    const infos = [['Niveau', (t.niveau + 1) + '/3'], ['Dégâts', n.degats], ['Portée', n.portee], ['Tirs/s', (1 / n.cadence).toFixed(1).replace('.', ',')]];
    if (t.type === 'canon') infos.push(['Zone', n.zone]);
    if (n.ralenti) infos.push(['Ralentit', Math.round((1 - n.ralenti) * 100) + ' %']);
    if (n.chaine) infos.push(['Chaîne', n.chaine]);
    p.append(el('span', { classe: 'titre-tour', texte: d.nom }));
    infos.forEach(([a, b]) => p.append(el('span', null, [a + ' ', el('b', { texte: String(b) })])));
    dyn.vaincus = el('b', { texte: '0' });
    p.append(el('span', null, ['Vaincus ', dyn.vaincus]));
    const actions = el('div', { classe: 'actions' });
    if (prix !== undefined) { dyn.ameliorer = bouton('Améliorer · ' + prix + ' or', ameliorer, 'or'); actions.append(dyn.ameliorer); }
    else actions.append(el('span', { texte: 'Niveau max' }));
    actions.append(bouton('Vise ' + LIBELLES_CIBLE[t.cible], changerCible));
    actions.append(bouton('Vendre · +' + Math.floor(t.depense * 0.7), vendre));
    const fermer = bouton('✕', annuler);
    fermer.setAttribute('aria-label', 'Fermer');
    actions.append(fermer);
    p.append(actions);
  } else if (J.choix) {
    p.append(el('span', null, ['Pose une tour ', el('b', { texte: TOURS[J.choix].nom }), ' : clique sur une case libre à côté de la piste.']));
    p.append(el('div', { classe: 'actions' }, [bouton('Annuler', annuler)]));
  } else if (J.fini) {
    p.append(el('span', { texte: 'Partie terminée.' }));
  } else {
    p.append(el('span', { texte: 'Choisis une tour dans la boutique, puis clique sur le plateau. Clique sur une tour déjà posée pour l’améliorer, changer sa visée ou la vendre.' }));
  }
}

// ==================== CLAVIER, SOURIS, TACTILE ====================
function caseSous(e) {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  return { c: Math.floor(x / T), r: Math.floor(y / T) };
}
cv.addEventListener('pointermove', (e) => { if (J) J.survol = caseSous(e); });
cv.addEventListener('pointerleave', () => { if (J) J.survol = null; });
cv.addEventListener('contextmenu', (e) => { e.preventDefault(); annuler(); });
cv.addEventListener('pointerdown', (e) => {
  if (!J || J.demo || J.fini || J.enPause || e.button === 2) return;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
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
  const touche = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const enJeu = J && !J.demo && !J.fini;
  if (touche === 'm') { basculerSon(); return; }
  if (!enJeu) return;
  if (touche === ' ') { e.preventDefault(); if (!e.repeat && !J.enPause) lancerVague(true); return; }
  if (touche === 'Escape') { if (!annuler()) basculerPause(); return; }
  if (touche === 'p') { basculerPause(); return; }
  if (J.enPause) return;
  if (touche >= '1' && touche <= '5') choisirTour(ORDRE_TOURS[+touche - 1]);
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

construireBoutique();
construireAide();
partieDemo();
montrerVue('vAccueil');
requestAnimationFrame(boucle);
})();
