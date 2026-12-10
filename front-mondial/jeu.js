/* =====================================================================
   FRONT MONDIAL — conquête du monde d'aujourd'hui, en JavaScript pur (Canvas 2D + Web Audio)
   ---------------------------------------------------------------------
   Inspiré d'OpenFront : chaque nation part d'un petit territoire et s'étend case par case.
   On s'étend dans les terres libres, on attaque ses voisins avec une partie de ses troupes,
   on traverse la mer en bateau, on construit villes, ports, bases, centres de données, silos
   et défenses antimissile, on fait du commerce, on noue (et on rompt) des alliances.
   Les autres pays sont joués par l'ordinateur.
   ===================================================================== */
(function () {
'use strict';

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const PAS = 0.1;                       // la logique avance par pas de 0,1 s
const POLICE = "'Barlow', 'Segoe UI', system-ui, sans-serif";
const POLICE_T = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const VICTOIRE = 0.8;                  // part des terres à posséder pour gagner

// ==================== ICÔNES (servent à la fois dans la page et sur la carte) ====================
const ICONES = {
  ville: 'M3 21V11l5-3v13M8 21V4h8v17M16 21v-9l5 2v7M11 8h2M11 12h2M11 16h2M2 21h20',
  port: 'M14 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M12 7v14M8 11h8M4 14c0 4 4 7 8 7s8-3 8-7M4 14l-2 2M20 14l2 2',
  base: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  data: 'M4 4h16v6H4zM4 14h16v6H4zM7 7h.01M7 17h.01M11 7h6M11 17h6',
  silo: 'M12 2c3 3 4 7 4 11l-4 3-4-3c0-4 1-8 4-11zM8 13l-3 4h4M16 13l3 4h-4M10 19l2 3 2-3M12 8v2',
  sam: 'M4 20h16M12 20v-6M6 8a6 6 0 0 0 6 6M12 14l5-5M15 4a5 5 0 0 1 5 5M15 7a2 2 0 0 1 2 2',
  navire: 'M2 15h20l-3 5H5zM6 15v-4h12v4M9 11V7h5v4M14 9h5',
  bombeA: 'M12 9.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5M12 9L9 3.6a9 9 0 0 1 6 0zM9.8 13.3H3.6a9 9 0 0 0 3 5.2zM14.2 13.3l3.2 5.2a9 9 0 0 0 3-5.2z',
  bombeH: 'M12 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4M12 9.5L10 5.5a7 7 0 0 1 4 0zM10 13H5.5a7 7 0 0 0 2 3.6zM14 13l2.5 3.6a7 7 0 0 0 2-3.6zM12 1.5a10.5 10.5 0 1 1 0 21a10.5 10.5 0 1 1 0-21',
  attaque: 'M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2',
  bateau: 'M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0M4 16l2-5h12l2 5M12 11V3M12 3l5 4h-5',
  alliance: 'M9 15l6-6M10 6l1.5-1.5a4 4 0 0 1 6 6L16 12M14 18l-1.5 1.5a4 4 0 0 1-6-6L8 12',
  rompre: 'M10 6l1.5-1.5a4 4 0 0 1 6 6L16 12M14 18l-1.5 1.5a4 4 0 0 1-6-6L8 12M4 4l16 16',
  troupes: 'M9 4a3 3 0 1 1 0 6a3 3 0 1 1 0-6M3 20c0-3.5 3-6 6-6s6 2.5 6 6M17 6a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5M17 14c2.5 0 4 2 4 5',
  or: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 7v10M15 9.5c0-1.4-1.4-2-3-2s-3 .7-3 2 1.5 1.8 3 2.2 3 .9 3 2.3-1.4 2-3 2-3-.6-3-2',
  construire: 'M14 6a4 4 0 0 0-5 5l-6 6 4 4 6-6a4 4 0 0 0 5-5l-3 3-3-1-1-3z',
  fermer: 'M6 6l12 12M18 6L6 18',
  retour: 'M15 6l-6 6 6 6',
  pause: 'M8 5v14M16 5v14',
  lecture: 'M7 4l13 8-13 8z',
  son: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  muet: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',
  centrer: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  quitter: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  maison: 'M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5',
  cible: 'M12 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16M12 8.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7M12 1v5M12 18v5M1 12h5M18 12h5',
  emoji: 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M8.5 14.5c1 1.4 2.2 2.1 3.5 2.1s2.5-.7 3.5-2.1M9 9.5h.01M15 9.5h.01'
};
const CHEMINS = {};
const chemin = (n) => CHEMINS[n] || (CHEMINS[n] = new Path2D(ICONES[n]));
function svg(n, plein) {
  return '<svg class="ico' + (plein ? ' plein' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONES[n] + '"/></svg>';
}

// ==================== TERRAINS ====================
// code 0 = eau ; 1 à 12 = 3 reliefs (plaine, collines, montagnes) × 4 climats (tempéré, désert, toundra, glace)
const relief = (c) => (c - 1) % 3, climat = (c) => ((c - 1) / 3) | 0;
const NOMS_TERRAIN = [
  ['Plaine', 'Collines', 'Montagnes'],
  ['Désert', 'Plateau désertique', 'Montagnes arides'],
  ['Toundra', 'Collines de toundra', 'Sommets enneigés'],
  ['Glacier', 'Calotte glaciaire', 'Pics glacés']
];
const COUT = new Float32Array(13), VIT = new Float32Array(13), VALEUR = new Float32Array(13);
for (let c = 1; c <= 12; c++) {
  const r = relief(c), b = climat(c);
  COUT[c] = [1, 1.45, 2.2][r] * [1, 1.05, 1.15, 1.35][b];
  VIT[c] = [1, 0.68, 0.42][r] * [1, 0.95, 0.85, 0.62][b];
  VALEUR[c] = [1, 0.75, 0.6, 0.3][b];
}
const nomTerrain = (c) => c ? NOMS_TERRAIN[climat(c)][relief(c)] : 'Océan';

// ==================== LES NATIONS ====================
const MICRO_NOMS = ['République du Wi-Fi', 'Principauté du Télétravail', 'Empire du Café', 'Duché du Streaming', 'Royaume du Scroll',
  'État des Trottinettes', 'Fédération des Podcasts', 'Collectif Avocado', 'Union des Influenceurs', 'Ligue du Brunch',
  'Commune des Mèmes', 'Zone 5G', 'Coloc’ Libre', 'Grand-Duché du Cloud', 'Cité des Livreurs', 'Territoire du Gaming',
  'Clan du Vélo électrique', 'Start-up Nation', 'Comté du Bubble Tea', 'Archipel des Selfies', 'Marche des Youtubeurs',
  'Pays du Mode avion', 'Canton des Notifs', 'Baronnie du Batch Cooking', 'Province du Covoiturage', 'Fief des Fans de K-pop',
  'Émirat du Wifi gratuit', 'Ordre des Développeurs', 'République du Recyclage', 'Confédération du Drive', 'Hameau du Hashtag',
  'Sultanat du Smartphone', 'Atoll des Abonnés', 'Bourg des Bobos', 'Cité du Coworking', 'Seigneurie du Sans-gluten',
  'Plateau de la Fibre', 'Vallée des Vlogueurs', 'Contrée des Codes promo', 'Enclave des Écouteurs'];
// Les bots : de toutes petites bandes très faibles qui remplissent les terres vides (comme dans OpenFront)
const BOT_DEBUT = ['Clan', 'Tribu', 'Bande', 'Coloc', 'Squad', 'Commune', 'Collectif', 'Club', 'Amicale', 'Gang'];
const BOT_FIN = ['des Pigeons', 'du Lundi', 'des Chaussettes', 'de la Sieste', 'du Wi-Fi lent', 'des Trottinettes', 'du Kebab', 'des Mèmes',
  'de la Batterie à 1 %', 'des Bouchons', 'du Micro-ondes', 'des Raviolis', 'du Bus en retard', 'des Tongs', 'du Canapé', 'des Notifs',
  'de la Pizza froide', 'des Câbles USB', 'du Réveil', 'des Selfies', 'du Goûter', 'des Mots de passe', 'du Frigo vide', 'des Lunettes'];
const COULEURS = ['#e63946', '#3a86ff', '#2ec4b6', '#ff9f1c', '#8338ec', '#06d6a0', '#ff006e', '#8ac926',
  '#fb5607', '#4361ee', '#f72585', '#00b4d8', '#ffbe0b', '#7209b7', '#43aa8b', '#f94144',
  '#577590', '#f3722c', '#90be6d', '#4d908e', '#c77dff', '#ef476f', '#118ab2', '#e9c46a',
  '#2a9d8f', '#e76f51', '#9b5de5', '#00bbf9', '#f15bb5', '#fee440', '#00f5d4', '#a7c957',
  '#bc4749', '#6a4c93', '#1982c4', '#ff595e', '#ffca3a', '#8ac4ff', '#c1121f', '#669bbc'];
const COULEURS_JOUEUR = ['#3a86ff', '#e63946', '#06d6a0', '#ff9f1c', '#8338ec', '#ff006e', '#00b4d8', '#ffbe0b', '#f72585', '#8ac926', '#ffffff', '#fb5607'];

const DIFFICULTES = {
  facile: { nom: 'Facile', info: '18 pays, 14 micro-États et 30 bots, calmes', nations: 18, micros: 14, bots: 30, croissance: 0.85, or: 0.85, agress: 0.6, reflexion: 2.4, repit: 1.2, surJoueur: 1, treve: 90, bombes: false, tempsBombe: 1e9, chanceBombe: 0, trahison: 0 },
  normal: { nom: 'Normal', info: '32 pays, 24 micro-États et 45 bots', nations: 32, micros: 24, bots: 45, croissance: 1, or: 1, agress: 1, reflexion: 1.7, repit: 0.6, surJoueur: 2, treve: 60, bombes: true, tempsBombe: 600, chanceBombe: 0.06, trahison: 0.004 },
  difficile: { nom: 'Difficile', info: 'Tous les pays, 60 bots, plus agressifs, trahisons', nations: 60, micros: 32, bots: 60, croissance: 1.12, or: 1.15, agress: 1.4, reflexion: 1.15, repit: 0.15, surJoueur: 3, treve: 45, bombes: true, tempsBombe: 360, chanceBombe: 0.12, trahison: 0.012 }
};

// ==================== BÂTIMENTS ET ARMES ====================
const OBJETS = {
  ville: { nom: 'Ville', touche: '1', prix: 1000, hausse: 1.45, plafond: 40, info: '+25 000 troupes maximum par niveau.' },
  port: { nom: 'Port', touche: '2', prix: 900, hausse: 1.45, plafond: 25, info: 'Sur la côte : envoie des navires de commerce (de l’or pour les deux pays) et construit les navires de guerre.' },
  base: { nom: 'Base militaire', court: 'Base', touche: '3', prix: 450, hausse: 1.25, plafond: 20, info: 'Triple le coût des attaques et les ralentit fortement à moins de 14 cases (plus fort et plus large à chaque niveau).' },
  data: { nom: 'Centre de données', court: 'Data center', touche: '4', prix: 1200, hausse: 1.45, plafond: 30, info: '+20 or par seconde par niveau.' },
  silo: { nom: 'Silo à missiles', court: 'Silo', touche: '5', prix: 4000, hausse: 1.6, plafond: 10, info: 'Permet de lancer des bombes A et H (une toutes les 20 s par silo, plus vite à chaque niveau).' },
  sam: { nom: 'Défense antimissile', court: 'Antimissile', touche: '6', prix: 2500, hausse: 1.5, plafond: 12, info: 'Intercepte les bombes qui visent une zone à moins de 26 cases (une toutes les 12 s ; portée et cadence montent avec le niveau).' },
  navire: { nom: 'Navire de guerre', court: 'Navire', touche: '7', prix: 1500, hausse: 1.25, plafond: 8, info: 'Part de ton port, patrouille et coule les bateaux ennemis.', unite: true },
  bombeA: { nom: 'Bombe A', touche: '8', prix: 5000, hausse: 1, info: 'Rase une petite zone (rayon 9).', arme: true, rayon: 9 },
  bombeH: { nom: 'Bombe H', touche: '9', prix: 15000, hausse: 1, info: 'Rase une grande zone (rayon 22).', arme: true, rayon: 22 }
};
const ORDRE = ['ville', 'port', 'base', 'data', 'silo', 'sam', 'navire', 'bombeA', 'bombeH'];
const BATIMENTS = ['ville', 'port', 'base', 'data', 'silo', 'sam'];
const RAYON_BASE = 14, RAYON_SAM = 26;
const NIV_MAX = 10;                     // un bâtiment se monte jusqu'au niveau 10 en reconstruisant dessus
const niv = (b) => (b && b.niv) || 1;
// effets d'un niveau : plus de portée et des recharges plus courtes
const rayonBase = (n) => RAYON_BASE + 3 * (n - 1), rayonSam = (n) => RAYON_SAM + 4 * (n - 1);
const rechargeSilo = (n) => 20 / (1 + 0.5 * (n - 1)), rechargeSam = (n) => 12 / (1 + 0.5 * (n - 1));
const PETIT_PAYS = 30;                  // un pays plus petit que ça tombe d'un coup face à une armée supérieure
const PLURIELS = { ville: ['ville', 'villes'], port: ['port', 'ports'], base: ['base', 'bases'], data: ['data center', 'data centers'], silo: ['silo', 'silos'], sam: ['antimissile', 'antimissiles'] };

// ==================== SAUVEGARDE ====================
const CLE = 'frontMondial.v1';
const sauvegarde = (() => {
  let b = {};
  try { b = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { b = {}; }
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  const s = b.stats || {};
  return {
    nom: typeof b.nom === 'string' ? b.nom.slice(0, 20) : '',
    couleur: COULEURS_JOUEUR.includes(b.couleur) ? b.couleur : COULEURS_JOUEUR[0],
    carte: ['monde', 'europe', 'amerique'].includes(b.carte) ? b.carte : 'monde',
    difficulte: DIFFICULTES[b.difficulte] ? b.difficulte : 'normal',
    bombes: b.bombes !== false,
    son: b.son !== false,
    stats: { parties: n(s.parties), victoires: n(s.victoires), meilleur: n(s.meilleur), vaincus: n(s.vaincus) }
  };
})();
function enregistrer() { try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* tant pis */ } }

// ==================== OUTILS ====================
function hasard(graine) {
  let s = graine >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
function hslEnHex(h, s, l) {
  s /= 100; l /= 100;
  const f = (n) => { const k = (n + h / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
const hexEnRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgba = (rgb, a) => 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const court = (n) => { n = Math.max(0, n); return n >= 1e9 ? (n / 1e9).toFixed(2).replace('.', ',') + ' Md' : n >= 1e6 ? (n / 1e6).toFixed(2).replace('.', ',') + ' M' : n >= 1e5 ? Math.round(n / 1000) + ' k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + ' k' : String(Math.round(n)); };
const pct = (v) => (v * 100).toFixed(v < 0.1 ? 1 : 0).replace('.', ',') + ' %';
const duree = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const borne = (v, a, b) => v < a ? a : v > b ? b : v;
function el(tag, props, enfants) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    if (k === 'texte') e.textContent = props[k];
    else if (k === 'classe') e.className = props[k];
    else if (k === 'html') e.innerHTML = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else e.setAttribute(k, props[k]);
  }
  (enfants || []).forEach((c) => c && e.append(c));
  return e;
}

// ==================== LA CARTE ====================
// Décodage, distances à la côte, continents (pour savoir ce qui est relié par la terre) et couleurs du sol
function chanfrein(L, H, source) {
  const N = L * H, d = new Float32Array(N);
  for (let k = 0; k < N; k++) d[k] = source(k) ? 0 : 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const k = y * L + x; let v = d[k];
    if (!v) continue;
    if (x > 0) v = Math.min(v, d[k - 1] + 1);
    if (y > 0) { v = Math.min(v, d[k - L] + 1); if (x > 0) v = Math.min(v, d[k - L - 1] + 1.41); if (x < L - 1) v = Math.min(v, d[k - L + 1] + 1.41); }
    d[k] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) {
    const k = y * L + x; let v = d[k];
    if (!v) continue;
    if (x < L - 1) v = Math.min(v, d[k + 1] + 1);
    if (y < H - 1) { v = Math.min(v, d[k + L] + 1); if (x < L - 1) v = Math.min(v, d[k + L + 1] + 1.41); if (x > 0) v = Math.min(v, d[k + L - 1] + 1.41); }
    d[k] = v;
  }
  return d;
}

// Couleurs de la carte : des dégradés doux selon l'altitude et le climat, un relief ombré, un peu de grain
const hexs = (l) => l.map(hexEnRgb);
// [altitude, couleur] du plus bas au plus haut
const DEG_TEMPERE = [[0, '#5e9c4f'], [0.3, '#76a754'], [0.55, '#9aa863'], [0.72, '#a39472'], [0.86, '#877d70'], [1, '#9c958b']];
const DEG_TROPICAL = [[0, '#3f8c41'], [0.35, '#4f8e3e'], [0.6, '#7d9152'], [0.78, '#8c7d64'], [1, '#978f84']];
const DEG_BOREAL = [[0, '#4f7d57'], [0.35, '#5f8558'], [0.6, '#7e8a68'], [0.8, '#827d72'], [1, '#9d9a93']];
const DEG_DESERT = [[0, '#e8d29d'], [0.3, '#ddbd82'], [0.55, '#cba06a'], [0.78, '#a9805c'], [1, '#9c8678']];
const DEG_TOUNDRA = [[0, '#98a585'], [0.4, '#a3a48c'], [0.7, '#aaa79b'], [1, '#cfd1cf']];
const DEG_GLACE = [[0, '#eef3f8'], [0.5, '#e3eaf3'], [1, '#d2deeb']];
const preparerDeg = (d) => d.map(([v, c]) => [v, hexEnRgb(c)]);
const DEGS = [DEG_TEMPERE, DEG_TROPICAL, DEG_BOREAL, DEG_DESERT, DEG_TOUNDRA, DEG_GLACE].map(preparerDeg);
function couleurDeg(deg, v, out) {
  let i = 1;
  while (i < deg.length - 1 && v > deg[i][0]) i++;
  const [v0, a] = deg[i - 1], [v1, b] = deg[i], t = borne((v - v0) / (v1 - v0), 0, 1);
  out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}
const EAU_LARGE = hexEnRgb('#0d2745'), EAU_MOYEN = hexEnRgb('#17406a'), EAU_COTE = hexEnRgb('#2c6f9f'), ECUME = hexEnRgb('#8fcbe3');
const SABLE = hexEnRgb('#e3d3a3'), NEIGE = hexEnRgb('#f4f7fa');
// Flou rapide (moyenne glissante horizontale puis verticale)
function flou(src, L, H, r) {
  const N = L * H, tmp = new Float32Array(N), out = new Float32Array(N), w = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    const o = y * L; let s = 0;
    for (let x = -r; x <= r; x++) s += src[o + borne(x, 0, L - 1)];
    for (let x = 0; x < L; x++) { tmp[o + x] = s / w; s += src[o + Math.min(L - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < L; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[borne(y, 0, H - 1) * L + x];
    for (let y = 0; y < H; y++) { out[y * L + x] = s / w; s += tmp[Math.min(H - 1, y + r + 1) * L + x] - tmp[Math.max(0, y - r) * L + x]; }
  }
  return out;
}
// Bruit de valeur lissé (pour le grain du sol et de la mer), toujours le même pour une carte
function bruit(x, y, e) {
  const h = (i, j) => { let n = (i * 374761393 + j * 668265263 + e * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function preparerCarte(id) {
  const src = window.CARTES_BRUTES[id];
  if (src.pret) return src;
  const L = src.l, H = src.h, N = L * H;
  const ter = new Uint8Array(N);
  let i = 0, m;
  const re = /([A-M])(\d*)/g;
  while ((m = re.exec(src.data))) {
    const c = m[1].charCodeAt(0) - 65, n = m[2] ? +m[2] : 1;
    if (c) ter.fill(c, i, i + n);
    i += n;
  }
  const dist = chanfrein(L, H, (k) => !ter[k]);   // pour la terre : distance à la mer
  const large = chanfrein(L, H, (k) => ter[k]);   // pour la mer : distance à la terre
  // côtes et continents (cases de terre reliées par un côté)
  const cote = new Uint8Array(N), masse = new Int32Array(N).fill(-1), tailles = [];
  const cotes = [];
  const file = new Int32Array(N);
  for (let k = 0; k < N; k++) {
    if (!ter[k]) continue;
    const x = k % L;
    if ((x > 0 && !ter[k - 1]) || (x < L - 1 && !ter[k + 1]) || (k >= L && !ter[k - L]) || (k < N - L && !ter[k + L])) { cote[k] = 1; cotes.push(k); }
    if (masse[k] >= 0) continue;
    const id2 = tailles.length;
    let t = 0, q = 0;
    file[q++] = k; masse[k] = id2;
    while (t < q) {
      const c = file[t++], cx = c % L;
      const essai = (v) => { if (ter[v] && masse[v] < 0) { masse[v] = id2; file[q++] = v; } };
      if (cx > 0) essai(c - 1);
      if (cx < L - 1) essai(c + 1);
      if (c >= L) essai(c - L);
      if (c < N - L) essai(c + L);
    }
    tailles.push(q);
  }
  // masses d'eau (pour ne relier que des ports qui partagent la même mer)
  const eauId = new Int32Array(N).fill(-1);
  let nbEau = 0;
  for (let k = 0; k < N; k++) {
    if (ter[k] || eauId[k] >= 0) continue;
    let t = 0, q = 0;
    file[q++] = k; eauId[k] = nbEau;
    while (t < q) {
      const c = file[t++], cx = c % L;
      const essai = (v) => { if (!ter[v] && eauId[v] < 0) { eauId[v] = nbEau; file[q++] = v; } };
      if (cx > 0) essai(c - 1);
      if (cx < L - 1) essai(c + 1);
      if (c >= L) essai(c - L);
      if (c < N - L) essai(c + L);
    }
    nbEau++;
  }
  // couleurs du sol : altitude lissée, climats fondus les uns dans les autres, relief ombré par une lumière du nord-ouest
  const fond = new Uint8ClampedArray(N * 4);
  const lat0 = src.lat[0], lat1 = src.lat[1];
  const alt0 = new Float32Array(N), wDes = new Float32Array(N), wFroid = new Float32Array(N), wGlace = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const c = ter[k];
    if (!c) continue;
    const rl = relief(c), cl = climat(c);
    alt0[k] = rl === 0 ? 0.12 : rl === 1 ? 0.5 : 1;
    if (cl === 1) wDes[k] = 1; else if (cl === 2) wFroid[k] = 1; else if (cl === 3) wGlace[k] = 1;
  }
  // relief net : l'altitude n'est presque plus floutée, et les montagnes reçoivent des crêtes (bruit « en arêtes »)
  // au lieu d'une grosse traînée grise
  const altB = flou(alt0, L, H, 1);
  const alt = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const c = ter[k];
    if (!c) continue;
    const x = k % L, y = (k - x) / L, rl = relief(c);
    let h = alt0[k] * 0.6 + altB[k] * 0.4;
    if (rl === 2) {
      const a1 = 1 - Math.abs(bruit(x / 3.4, y / 3.4, 11) * 2 - 1), a2 = 1 - Math.abs(bruit(x / 1.5, y / 1.5, 13) * 2 - 1);
      h += (a1 * 0.7 + a2 * 0.3 - 0.55) * 0.4;
    } else if (rl === 1) h += (bruit(x / 2.6, y / 2.6, 17) - 0.5) * 0.22;
    alt[k] = h;
  }
  const fDes = flou(wDes, L, H, 2), fFroid = flou(wFroid, L, H, 2), fGlace = flou(wGlace, L, H, 1);
  const tmp = [0, 0, 0], acc = [0, 0, 0];
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(src.lats ? src.lats[Math.min(src.lats.length - 1, y >> 3)] : lat0 - (y + 0.5) / H * (lat0 - lat1));
    const trop = borne((26 - lat) / 14, 0, 1), bor = borne((lat - 44) / 14, 0, 1);
    for (let x = 0; x < L; x++) {
      const k = y * L + x, c = ter[k], o = k * 4;
      const grain = bruit(x / 6, y / 6, 3) * 0.6 + bruit(x / 1.7, y / 1.7, 7) * 0.4;
      let r, g, b;
      if (!c) {
        // la mer : plus claire près des côtes, plus sombre au large, avec de légères vagues
        const d = large[k];
        const t = 1 - Math.exp(-(d - 1) / 6), t2 = 1 - Math.exp(-(d - 1) / 35);
        r = EAU_COTE[0] + (EAU_MOYEN[0] - EAU_COTE[0]) * t; g = EAU_COTE[1] + (EAU_MOYEN[1] - EAU_COTE[1]) * t; b = EAU_COTE[2] + (EAU_MOYEN[2] - EAU_COTE[2]) * t;
        r += (EAU_LARGE[0] - r) * t2; g += (EAU_LARGE[1] - g) * t2; b += (EAU_LARGE[2] - b) * t2;
        if (d <= 1.01) { r = r * 0.55 + ECUME[0] * 0.45; g = g * 0.55 + ECUME[1] * 0.45; b = b * 0.55 + ECUME[2] * 0.45; }
        const v = 1 + (grain - 0.5) * 0.08;
        r *= v; g *= v; b *= v;
      } else {
        const a = borne(alt[k] + (grain - 0.5) * 0.08, 0, 1.15);
        // climat tempéré, qui devient tropical près de l'équateur et boréal vers les pôles
        couleurDeg(DEGS[0], a, acc);
        if (trop > 0) { couleurDeg(DEGS[1], a, tmp); for (let i = 0; i < 3; i++) acc[i] += (tmp[i] - acc[i]) * trop; }
        if (bor > 0) { couleurDeg(DEGS[2], a, tmp); for (let i = 0; i < 3; i++) acc[i] += (tmp[i] - acc[i]) * bor; }
        const wd = fDes[k], wf = fFroid[k], wg = fGlace[k];
        if (wd > 0) { couleurDeg(DEGS[3], a, tmp); for (let i = 0; i < 3; i++) acc[i] += (tmp[i] - acc[i]) * wd; }
        if (wf > 0) { couleurDeg(DEGS[4], a, tmp); for (let i = 0; i < 3; i++) acc[i] += (tmp[i] - acc[i]) * wf; }
        if (wg > 0) { couleurDeg(DEGS[5], a, tmp); for (let i = 0; i < 3; i++) acc[i] += (tmp[i] - acc[i]) * Math.min(1, wg * 1.3); }
        r = acc[0]; g = acc[1]; b = acc[2];
        // neiges éternelles sur les plus hauts sommets (hors tropiques)
        const neige = relief(c) === 2 ? borne((a - 1.0) / 0.1, 0, 0.8) * borne((lat - 38) / 14, 0, 1) : 0;
        if (neige > 0) { r += (NEIGE[0] - r) * neige; g += (NEIGE[1] - g) * neige; b += (NEIGE[2] - b) * neige; }
        // plages
        if (cote[k] && relief(c) === 0 && climat(c) < 2) { r = r * 0.45 + SABLE[0] * 0.55; g = g * 0.45 + SABLE[1] * 0.55; b = b * 0.45 + SABLE[2] * 0.55; }
        // relief ombré : pente calculée sur l'altitude lissée, lumière venant du nord-ouest
        const ax = (x > 0 ? alt[k - 1] : alt[k]) - (x < L - 1 ? alt[k + 1] : alt[k]);
        const ay = (y > 0 ? alt[k - L] : alt[k]) - (y < H - 1 ? alt[k + L] : alt[k]);
        const ombre = borne(1 + (ax + ay) * 0.95, 0.78, 1.16) * (1 + (grain - 0.5) * 0.06);
        r *= ombre; g *= ombre; b *= ombre;
      }
      fond[o] = r; fond[o + 1] = g; fond[o + 2] = b; fond[o + 3] = 255;
    }
  }
  let terres = 0;
  for (let k = 0; k < N; k++) if (ter[k]) terres++;
  Object.assign(src, { L, H, N, ter, dist, large, cote, cotes, masse, tailles, eauId, fond, terres, pret: true });
  return src;
}

// ==================== LA PARTIE ====================
let G = null;

function nouvellePartie(opts) {
  const c = preparerCarte(opts.carte);
  const d = DIFFICULTES[opts.difficulte];
  const N = c.N;
  G = {
    opts, carte: c, L: c.L, H: c.H, N, ter: c.ter, own: new Int16Array(N).fill(-1), irr: new Uint8Array(N),
    diff: d, j: [], bat: new Map(), unites: [], effets: [], routes: new Map(),
    temps: 0, phase: 'depart', compte: 20, fini: false, libre: false, pause: false, vitesse: 1, demo: !!opts.demo,
    ratio: 0.2, mode: null, survol: -1, surligne: -1, rnd: hasard((Date.now() & 0xffffff) + 17),
    sale: new Uint8Array(N), file: new Int32Array(N), nbSale: 0, toutRepeindre: true,
    dBord: new Float32Array(N), etiquettes: [],
    marque: new Int32Array(N), tampon: 1, compteur: new Uint8Array(N), prec: new Int32Array(N),
    alliances: new Map(), demandes: [], irrListe: [], chronos: { etiq: 0, enclaves: 2, relations: 0, fin: 0 },
    stats: { conquises: 0, vaincus: 0, bateaux: 0, bombes: 0, commerce: 0, pic: 0 }, dernierAvert: {},
    emojis: [], histo: [], chronoHisto: 0, cible: -1, mission: 0, eclat: new Float32Array(N), eclatType: new Uint8Array(N), eclats: [], iEclat: 0
  };
  const P = 1 + d.nations + d.micros + d.bots;
  G.rel = new Float32Array(P * P);
  G.aff = new Float32Array(P * P);
  G.conflit = new Float32Array(P * P).fill(-1e9);
  ajouterJoueur(opts.nom || 'Ma nation', opts.couleur, 'humain');
  const libres = COULEURS.filter((x) => x.toLowerCase() !== opts.couleur.toLowerCase());
  const nations = c.nations.slice(0, d.nations);
  nations.forEach((n, i) => { const r = ajouterJoueur(n[0], libres[i % libres.length], 'nation'); r.origine = n[2] * G.L + n[1]; });
  const noms = MICRO_NOMS.slice().sort(() => G.rnd() - 0.5);
  for (let i = 0; i < d.micros; i++) ajouterJoueur(noms[i % noms.length], libres[(i + nations.length) % libres.length], 'micro');
  // les bots : couleurs ternes pour qu'on les distingue des vrais pays ; ils apparaissent au début de la partie
  const nomsBots = [];
  for (const a of BOT_DEBUT) for (const b of BOT_FIN) nomsBots.push(a + ' ' + b);
  nomsBots.sort(() => G.rnd() - 0.5);
  for (let i = 0; i < d.bots; i++) {
    const h = Math.floor(G.rnd() * 360), sat = 18 + G.rnd() * 22, lum = 42 + G.rnd() * 18;
    ajouterJoueur(nomsBots[i % nomsBots.length], hslEnHex(h, sat, lum), 'bot');
  }
  // chaque pays a des sympathies et des antipathies de départ
  const Pj = G.j.length;
  for (let a = 0; a < Pj; a++) for (let b = a + 1; b < Pj; b++) {
    const micro = G.j[a].type === 'micro' || G.j[b].type === 'micro', bot = G.j[a].type === 'bot' || G.j[b].type === 'bot';
    const v = (G.rnd() * 70 - 25) - (micro ? 15 : 0) - (bot ? 30 : 0);
    G.aff[a * Pj + b] = v + G.rnd() * 10; G.aff[b * Pj + a] = v + G.rnd() * 10;
  }
  G.rel.set(G.aff);
  // les pays apparaissent tout de suite à leur vraie place, les micro-États au hasard
  for (const r of G.j) if (r.type === 'nation') { const k = caseLibrePres(r.origine, 7); if (k >= 0) fonder(r, k); }
  const ecart = Math.max(9, Math.round(Math.sqrt(c.terres / (P * 3))));
  for (const r of G.j) if (r.type === 'micro') {
    let k = caseDeDepart(ecart);
    if (k < 0) k = caseDeDepart(ecart / 2);
    if (k >= 0) fonder(r, k); else r.vivant = false;
  }
  return G;
}

function ajouterJoueur(nom, couleur, type) {
  const rgb = hexEnRgb(couleur);
  const r = {
    id: G.j.length, nom, couleur, rgb, type, humain: type === 'humain',
    bordRgb: rgb.map((v) => Math.round(v * 0.55)),
    clairRgb: rgb.map((v) => Math.round(v + (255 - v) * 0.55)),
    troupes: 0, max: 1, or: 0, cases: 0, valeur: 0, sx: 0, sy: 0,
    bord: new Set(), bordListe: [], bordSale: true, attaques: [],
    vivant: true, place: false, capitale: -1, origine: -1,
    nb: { ville: 0, port: 0, base: 0, data: 0, silo: 0, sam: 0, navire: 0, transport: 0 },
    reflexion: 0.5 + G.rnd() * 2, caractere: 0.7 + G.rnd() * 0.6, traitreJusque: -1, mortA: -1, tueur: -1,
    derniereDemande: {}, dernierEmoji: -99, dernierMot: -99
  };
  G.j.push(r);
  return r;
}

const voisins = (k, f) => {
  const L = G.L, x = k % L;
  if (x > 0) f(k - 1);
  if (x < L - 1) f(k + 1);
  if (k >= L) f(k - L);
  if (k < G.N - L) f(k + L);
};
const xy = (k) => [k % G.L, (k / G.L) | 0];
const dist2 = (a, b) => { const ax = a % G.L, bx = b % G.L, dx = ax - bx, dy = ((a - ax) - (b - bx)) / G.L; return dx * dx + dy * dy; };

function salir(k) { if (!G.sale[k]) { G.sale[k] = 1; G.file[G.nbSale++] = k; } }

// Une case de bord a au moins une case de terre voisine qui n'est pas au même propriétaire
function estBord(k) {
  const p = G.own[k];
  let b = false;
  voisins(k, (v) => { if (G.ter[v] && G.own[v] !== p) b = true; });
  return b;
}
function majBord(k) {
  const p = G.own[k];
  if (p < 0) return;
  const r = G.j[p];
  if (estBord(k)) { if (!r.bord.has(k)) { r.bord.add(k); r.bordSale = true; } }
  else if (r.bord.delete(k)) r.bordSale = true;
}
function listeBord(r) {
  if (r.bordSale) { r.bordListe = Array.from(r.bord); r.bordSale = false; }
  return r.bordListe;
}

// Change le propriétaire d'une case et tient à jour compteurs, bords et bâtiments
function donnerCase(k, id) {
  const ancien = G.own[k];
  if (ancien === id) return;
  const L = G.L, x = k % L, y = (k - x) / L, v = VALEUR[G.ter[k]];
  if (ancien >= 0) {
    const a = G.j[ancien];
    a.cases--; a.valeur -= v; a.sx -= x; a.sy -= y;
    if (a.bord.delete(k)) a.bordSale = true;
  }
  G.own[k] = id;
  if (id >= 0) { const r = G.j[id]; r.cases++; r.valeur += v; r.sx += x; r.sy += y; }
  const b = G.bat.get(k);
  if (b) {
    if (ancien >= 0) G.j[ancien].nb[b.type] -= niv(b);
    if (id >= 0) { G.j[id].nb[b.type] += niv(b); b.recharge = Math.max(b.recharge, 8); }
    else G.bat.delete(k);
  }
  // les cases que tu gagnes (ou perds) scintillent un instant
  if ((id === 0 || ancien === 0) && G.phase === 'jeu' && !G.demo) {
    G.eclat[k] = G.temps + 0.7; G.eclatType[k] = id === 0 ? 1 : 2; G.eclats.push(k);
  }
  salir(k);
  majBord(k);
  voisins(k, (w) => { salir(w); if (G.own[w] >= 0) majBord(w); });
  if (ancien >= 0 && G.j[ancien].capitale === k && G.phase === 'jeu') capitaleTombee(G.j[ancien], id);
  // la rangée intérieure de la frontière se colore à deux cases de distance
  if (x > 1) salir(k - 2); if (x < L - 2) salir(k + 2); if (y > 1) salir(k - 2 * L); if (y < G.H - 2) salir(k + 2 * L);
  if (ancien >= 0 && G.j[ancien].cases <= 0) eliminer(G.j[ancien], id);
}

// ==================== LES MISSIONS ====================
// Une suite d'objectifs, un à la fois, avec de l'or en récompense
const MISSIONS = [
  { txt: 'Atteins 1 % des terres', or: 400, val: (m) => m.cases / G.carte.terres, but: 0.01, pct: true },
  { txt: 'Construis une ville', or: 500, val: (m) => m.nb.ville, but: 1 },
  { txt: 'Construis un port', or: 500, val: (m) => m.nb.port, but: 1 },
  { txt: 'Signe une alliance', or: 700, val: (m) => G.j.some((o) => allies(0, o.id)) ? 1 : 0, but: 1 },
  { txt: 'Construis un centre de données', or: 900, val: (m) => m.nb.data, but: 1 },
  { txt: 'Raye une nation de la carte', or: 1500, val: () => G.stats.vaincus, but: 1 },
  { txt: 'Atteins 5 % des terres', or: 2000, val: (m) => m.cases / G.carte.terres, but: 0.05, pct: true },
  { txt: 'Atteins 3 niveaux de ville (nouvelles villes ou améliorations)', or: 2500, val: (m) => m.nb.ville, but: 3 },
  { txt: 'Raye 3 nations de la carte', or: 4000, val: () => G.stats.vaincus, but: 3 },
  { txt: 'Atteins 15 % des terres', or: 6000, val: (m) => m.cases / G.carte.terres, but: 0.15, pct: true },
  { txt: 'Deviens 1er du classement', or: 8000, val: (m) => rang(m) === 0 ? 1 : 0, but: 1 },
  { txt: 'Atteins 40 % des terres', or: 15000, val: (m) => m.cases / G.carte.terres, but: 0.4, pct: true }
];
function verifierMission() {
  const moi = G.j[0], m = MISSIONS[G.mission];
  if (!m || !moi.vivant || !moi.place) return;
  if (m.val(moi) < m.but) return;
  moi.or += m.or;
  G.mission++;
  annonce('Mission réussie : ' + m.txt.toLowerCase() + ' ! +' + fmt(m.or) + ' or', 'or', false, null, 6);
  Son.jouer('victoireCourte');
  const zone = $('mission');
  if (zone) { zone.classList.remove('reussie'); void zone.offsetWidth; zone.classList.add('reussie'); }
}

// ==================== LES CAPITALES ====================
// Perdre sa capitale coûte un quart de ses troupes ; une nouvelle capitale est choisie au cœur du pays
function capitaleTombee(a, parId) {
  a.capitale = -1;
  if (a.cases <= 1 || !a.vivant) return;
  a.troupes *= 0.75;
  const e = G.etiquettes[a.id];
  a.capitale = e && G.own[e.k] === a.id ? e.k : trouverCase(a, null);
  const par = parId >= 0 ? G.j[parId] : null;
  if (G.demo || a.type === 'bot' || (a.cases < 25 && !a.humain)) return; // un pays presque rayé : pas la peine d'en faire une annonce
  if (a.humain) { annonce('Ta capitale est tombée' + (par ? ' aux mains de ' + par.nom : '') + ' ! Tu perds un quart de tes troupes.', 'mal', true); Son.jouer('alerte'); }
  else if (par && par.humain) { annonce('Tu as pris la capitale de ' + a.nom + ' : ses troupes s’effondrent !', 'bon'); emoji(a.id, hasardDe(['😱', '😭', '🏳️']), 0, true); Son.jouer('victoireCourte'); }
  if (a.capitale >= 0) effet(a.capitale, a.rgb, 1);
}

// ==================== NAISSANCE DES NATIONS ====================
function fonder(r, centre) {
  const L = G.L, cx = centre % L, cy = (centre - cx) / L, R = r.type === 'bot' ? 2 : 4;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R + 2) continue;
    const x = cx + dx, y = cy + dy;
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const k = y * L + x;
    if (G.ter[k] && G.own[k] < 0) donnerCase(k, r.id);
  }
  r.capitale = centre;
  r.place = true;
  if (r.humain) { r.casesDepart = []; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < L && y < G.H && G.own[y * L + x] === r.id) r.casesDepart.push(y * L + x); } }
  r.vivant = true;
  r.troupes = r.humain ? 6000 : r.type === 'bot' ? 1200 : 5000;
  r.or = r.type === 'bot' ? 0 : 250;
  r.max = maxTroupes(r);
}
function defaire(r) {
  r.place = false; // d'abord : sinon, en retirant sa dernière case, la nation est considérée comme « tombée »
  const l = r.casesDepart || [];
  for (const k of l) if (G.own[k] === r.id) donnerCase(k, -1);
  if (r.cases > 0) for (let k = 0; k < G.N; k++) if (G.own[k] === r.id) donnerCase(k, -1);
  r.vivant = true;
  r.capitale = -1;
}
// La case libre la plus proche d'un point, à au moins `ecart` cases des autres capitales
function caseLibrePres(k0, ecart) {
  const L = G.L, x0 = k0 % L, y0 = (k0 - x0) / L;
  for (let R = 0; R < 40; R++) {
    let best = -1, bd = 1e9;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== R) continue;
      const x = x0 + dx, y = y0 + dy;
      if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
      const k = y * L + x;
      if (!G.ter[k] || G.own[k] >= 0 || G.carte.tailles[G.carte.masse[k]] < 30) continue;
      if (loinDesCapitales(k, ecart) && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = k; }
    }
    if (best >= 0) return best;
  }
  return -1;
}
function loinDesCapitales(k, ecart) {
  for (const r of G.j) if (r.place && dist2(r.capitale, k) < ecart * ecart) return false;
  return true;
}
// Une bonne case de départ au hasard : sur une vraie terre (pas la glace), loin des autres
function caseDeDepart(ecart) {
  const c = G.carte;
  for (let essai = 0; essai < 5000; essai++) {
    const k = Math.floor(G.rnd() * G.N), t = G.ter[k];
    if (!t || climat(t) === 3 || c.dist[k] < 2 || G.own[k] >= 0 || c.tailles[c.masse[k]] < 400) continue;
    if (loinDesCapitales(k, ecart)) return k;
  }
  return -1;
}

function placerJoueur(k) {
  if (!G || G.phase !== 'depart' || !G.ter[k]) return 'Choisis une case de terre.';
  if (G.own[k] >= 0 && G.own[k] !== 0) return 'Cette terre appartient déjà à ' + G.j[G.own[k]].nom + '.';
  const moi = G.j[0];
  if (moi.place) defaire(moi);
  fonder(moi, k);
  // le nom et le repère « TOI » suivent tout de suite (sans attendre le recalcul des étiquettes)
  G.etiquettes[0] = { k, d: 4 };
  etiquettesAJour = true;
  return '';
}

function commencer() {
  if (G.phase !== 'depart') return;
  const moi = G.j[0];
  if (!moi.place && !G.demo) {
    const k = caseDeDepart(8);
    if (k >= 0) { fonder(moi, k); viserCase(k, 3); voirMoiJusque = horloge + 4; annonce('Ta capitale a été posée pour toi : la voici (repère « TOI »).', 'info'); }
  }
  if (G.demo) { moi.vivant = false; moi.place = false; }
  placerBots();
  G.phase = 'jeu';
  if (!G.demo) {
    annonce('La partie commence : ' + (G.j.filter((r) => r.vivant && r.place && r.type !== 'bot').length - 1) + ' nations face à toi (et ' + G.j.filter((r) => r.place && r.type === 'bot').length + ' petits bots) sur ' + G.carte.nom.replace(/^L[ae’]\s?/, (s) => s.toLowerCase()) + '.', 'info');
    annonce('Trêve de ' + G.diff.treve + ' s : personne ne peut encore attaquer une nation. Étends-toi vite !', 'or');
    Son.jouer('debut');
  }
}

// Les bots se posent dans les terres encore vides, loin des capitales (et surtout pas sur toi)
function placerBots() {
  const bots = G.j.filter((r) => r.type === 'bot' && !r.place);
  if (!bots.length) return;
  const ecart = Math.max(6, Math.round(Math.sqrt(G.carte.terres / (G.j.length * 4))));
  for (const r of bots) {
    let k = caseDeDepart(ecart);
    if (k < 0) k = caseDeDepart(ecart * 0.6);
    if (k >= 0) fonder(r, k); else r.vivant = false;
  }
  etiquettesAJour = true;
}

// ==================== ÉCONOMIE ====================
const maxTroupes = (r) => Math.round((6000 + 950 * Math.pow(Math.max(0, r.valeur), 0.6) + 25000 * r.nb.ville) * (r.type === 'bot' ? 0.35 : 1));
const multBot = (r, cle) => r.humain ? 1 : r.type === 'bot' ? (cle === 'or' ? 0.2 : 0.45) : r.type === 'micro' ? G.diff[cle] * 0.8 : G.diff[cle];
function croissance(r) {
  if (r.troupes >= r.max) return -(r.troupes - r.max) * 0.03;
  return (40 + 0.95 * Math.pow(r.troupes, 0.72)) * (1 - r.troupes / r.max) * multBot(r, 'croissance');
}
const revenu = (r) => (10 + 0.5 * Math.sqrt(Math.max(0, r.valeur)) + 20 * r.nb.data) * multBot(r, 'or');

function economie(dt) {
  for (const r of G.j) {
    if (!r.vivant || !r.place) continue;
    r.max = maxTroupes(r);
    r.troupes = Math.max(0, r.troupes + croissance(r) * dt);
    r.or += revenu(r) * dt;
  }
}

// ==================== RELATIONS ET ALLIANCES ====================
const P_ = () => G.j.length;
const rel = (a, b) => G.rel[a * P_() + b];
function changerRel(a, b, v) { const i = a * P_() + b; G.rel[i] = borne(G.rel[i] + v, -100, 100); }
function marquerConflit(a, b) { const P = P_(); G.conflit[a * P + b] = G.temps; G.conflit[b * P + a] = G.temps; }
const enConflit = (a, b, s) => G.temps - G.conflit[a * P_() + b] < (s || 120);
const cleAl = (a, b) => a < b ? a + '-' + b : b + '-' + a;
const allies = (a, b) => a !== b && a >= 0 && b >= 0 && G.alliances.has(cleAl(a, b));
const traitre = (r) => G.temps < r.traitreJusque;
const enTreve = () => G.phase === 'jeu' && G.temps < G.diff.treve;
function hostile(a, b) { return a !== b && a >= 0 && b >= 0 && !allies(a, b) && (enConflit(a, b) || rel(a, b) < -40); }

function allier(a, b) {
  G.alliances.set(cleAl(a, b), G.temps + 300);
  changerRel(a, b, 30); changerRel(b, a, 30);
  // on arrête de se battre
  for (const [x, y] of [[a, b], [b, a]]) {
    const r = G.j[x];
    r.attaques = r.attaques.filter((t) => { if (t.cible === y) { r.troupes += t.troupes; return false; } return true; });
  }
  const A = G.j[a], B = G.j[b];
  if (A.humain || B.humain) { annonce('Alliance avec ' + (A.humain ? B : A).nom + ' pour 5 minutes.', 'bon'); Son.jouer('alliance'); emoji(A.humain ? b : a, '🤝', 0, true); }
  else if ((rang(A) < 4 && rang(B) < 8) || voisinDe(G.j[0], a) || voisinDe(G.j[0], b)) annonce(A.nom + ' et ' + B.nom + ' signent une alliance.', 'info');
}
function rompre(a, b, silencieux) {
  if (!G.alliances.delete(cleAl(a, b))) return;
  const A = G.j[a];
  A.traitreJusque = G.temps + 45;
  for (const r of G.j) if (!r.humain && r.id !== a) changerRel(r.id, a, r.id === b ? -70 : -20);
  if (!silencieux) {
    if (A.humain) annonce('Tu romps ton alliance avec ' + G.j[b].nom + '. Les autres pays te traitent de traître (défense réduite pendant 45 s).', 'mal');
    else if (G.j[b].humain) { annonce(A.nom + ' rompt votre alliance ! Méfie-toi d’une attaque.', 'mal', true); Son.jouer('alerte'); emoji(a, '🗡️', 0, true); }
    if (A.humain) emoji(b, hasardDe(['😱', '😡', '💔']), 0.6, true);
  }
}
// Un pays de l'ordinateur accepte-t-il l'alliance proposée par « a » ?
function accepte(b, a) {
  const B = G.j[b], A = G.j[a];
  if (!B.vivant || !A.vivant || allies(a, b)) return false;
  if (enConflit(a, b, 60) || traitre(A)) return false;
  if (B.type === 'bot') return false;
  if (B.type === 'micro') return G.rnd() < 0.4;
  const ennemiCommun = G.j.some((e) => e.vivant && e.id !== a && e.id !== b && hostile(b, e.id) && hostile(a, e.id));
  const plusFort = A.cases > B.cases * 3 && A.cases > 300;
  const note = rel(b, a) / 40 + (plusFort ? 0.5 : 0) + (ennemiCommun ? 0.6 : 0) + (G.diff.agress < 1 ? 0.4 : 0)
    - (A.humain && rang(A) === 0 && A.cases > G.carte.terres * 0.3 ? 0.8 : 0) + G.rnd() * 0.7 - 0.25;
  return note > 0.2;
}
function proposer(a, b) {
  const A = G.j[a], B = G.j[b];
  if (allies(a, b)) return 'Vous êtes déjà alliés.';
  if (G.temps - (A.derniereDemande[b] || -1e9) < 60) return 'Attends un peu avant de redemander.';
  A.derniereDemande[b] = G.temps;
  if (B.humain) {
    if (!G.demo) demandeAlliance(a);
    return '';
  }
  G.demandes.push({ de: a, a: b, t: G.temps + 1 + G.rnd() * 2 });
  return '';
}
function traiterDemandes() {
  G.demandes = G.demandes.filter((d) => {
    if (G.temps < d.t) return true;
    const ok = accepte(d.a, d.de);
    if (ok) allier(d.de, d.a);
    else if (G.j[d.de].humain) { annonce(G.j[d.a].nom + ' refuse ton alliance.', 'mal'); changerRel(d.a, d.de, -3); emoji(d.a, hasardDe(['🙅', '👎', '🤨']), 0, true); }
    return false;
  });
}
function majRelations(dt) {
  const P = P_();
  for (let i = 0; i < P * P; i++) {
    const v = G.rel[i], cible = G.aff[i], e = v - cible;
    if (e) G.rel[i] = Math.abs(e) < 0.4 * dt ? cible : v - Math.sign(e) * 0.4 * dt;
  }
  for (const [cle, fin] of G.alliances) {
    const [a, b] = cle.split('-').map(Number);
    changerRel(a, b, 0.6 * dt); changerRel(b, a, 0.6 * dt);
    if (!G.j[a].vivant || !G.j[b].vivant) { G.alliances.delete(cle); continue; }
    if (G.temps >= fin) {
      G.alliances.delete(cle);
      const A = G.j[a], B = G.j[b];
      if (A.humain || B.humain) {
        const autre = A.humain ? B : A;
        if (!G.demo) annonce('Ton alliance avec ' + autre.nom + ' a pris fin.', 'info', false, autre.vivant ? [{ texte: 'Renouveler', oui: true, fn: () => { const e = proposer(0, autre.id); if (e) annonce(e, 'mal'); } }] : null);
      } else if (rel(a, b) > 15 && rel(b, a) > 15) G.alliances.set(cle, G.temps + 300);
    }
  }
}

// ==================== ÉMOJIS (comme dans OpenFront) ====================
// Une bulle s'affiche au-dessus du nom d'un pays pendant quelques secondes
const EMOJIS_JOUEUR = [['👍', 'Pouce', 3], ['❤️', 'Cœur', 5], ['🤝', 'Paix', 4], ['😂', 'Rire', 0], ['😎', 'Classe', 0], ['🥳', 'Fête', 2],
  ['😭', 'Pleure', 1], ['🤔', 'Hmm', 0], ['👋', 'Salut', 2], ['🔥', 'Feu', 0], ['😡', 'Colère', -6], ['💀', 'Menace', -8]];
// Émoji lancé « à tout le monde » (bouton 😀 ou touche J) : il s'affiche sur ta nation et tes voisins réagissent
function emojiPourTous(i) {
  if (!G || G.demo || G.phase !== 'jeu' || !G.j[0].vivant || !G.j[0].place) return;
  const [txt, , effetRel] = EMOJIS_JOUEUR[i];
  emoji(0, txt, 0, true);
  const voisinsListe = [...contactsDe(G.j[0]).keys()].filter((o) => o > 0 && G.j[o].vivant).sort(() => G.rnd() - 0.5).slice(0, 3);
  voisinsListe.forEach((o, n) => {
    const r = G.j[o];
    if (G.temps - r.dernierMot < 4) return;
    r.dernierMot = G.temps;
    if (effetRel) changerRel(o, 0, effetRel / 2);
    const v = rel(o, 0);
    const reponse = effetRel < 0 ? hasardDe(['😒', '🙄', '😤', '🤬']) : v > 25 ? hasardDe(['❤️', '😊', '👍', txt]) : v < -30 ? hasardDe(['🙄', '😒', '😑']) : hasardDe(['🙂', '👍', '🤔', txt]);
    emoji(o, reponse, 0.8 + n * 0.5, true);
  });
}
const hasardDe = (l) => l[Math.floor(G.rnd() * l.length)];
function emoji(id, txt, delai, force) {
  const r = G.j[id];
  if (!r || !r.vivant || G.demo || r.type === 'bot') return;
  if (!force && G.temps - r.dernierEmoji < 5) return;
  r.dernierEmoji = G.temps;
  G.emojis = G.emojis.filter((e) => e.id !== id || e.debut > G.temps + (delai || 0));
  G.emojis.push({ id, txt, debut: G.temps + (delai || 0), fin: G.temps + (delai || 0) + 4 });
}
// Le joueur envoie un émoji à un pays : ça change un peu ce qu'il pense de toi, et il répond
function envoyerEmoji(p, i) {
  const r = G.j[p], [txt, , effetRel] = EMOJIS_JOUEUR[i];
  emoji(0, txt, 0, true);
  if (G.temps - r.dernierMot < 4) return;
  r.dernierMot = G.temps;
  if (effetRel) changerRel(p, 0, effetRel);
  const v = rel(p, 0);
  const reponse = effetRel < 0 ? (v < -40 ? hasardDe(['🤬', '💀', '😈']) : hasardDe(['😒', '🙄', '😤']))
    : effetRel > 0 ? (v > 25 ? hasardDe(['❤️', '😊', '🤝']) : v < -30 ? hasardDe(['🙄', '😒']) : hasardDe(['👍', '🙂', '🤔']))
      : hasardDe(['😂', '🤣', '😅', '🤨']);
  emoji(p, reponse, 1.2, true);
}

// ==================== LES ATTAQUES ====================
function lancerAttaque(r, cible, troupes, gratuit) {
  if (!r.vivant || cible === r.id || troupes < 1) return false;
  if (cible >= 0) {
    const c = G.j[cible];
    if (!c.vivant || allies(r.id, cible) || enTreve()) return false;
  }
  if (!gratuit) { if (troupes > r.troupes) troupes = r.troupes; r.troupes -= troupes; }
  if (cible >= 0) {
    const c = G.j[cible];
    // contre-attaque : les deux armées se rencontrent d'abord
    const inverse = c.attaques.find((a) => a.cible === r.id);
    if (inverse) {
      const m = Math.min(inverse.troupes, troupes);
      inverse.troupes -= m; troupes -= m;
    }
    marquerConflit(r.id, cible);
    changerRel(cible, r.id, -22);
    if (c.humain) emoji(r.id, hasardDe(['😈', '⚔️', '😤', '💪']));
    else if (r.humain) emoji(cible, hasardDe(['😡', '😠', '🤬', '😱']));
    for (const o of G.j) if (o.id !== cible && allies(o.id, cible)) changerRel(o.id, r.id, -8);
    if (c.humain && !G.demo && troupes > 0 && G.temps - (G.dernierAvert[r.id] || -99) > 25) {
      G.dernierAvert[r.id] = G.temps;
      annonce(r.nom + ' t’attaque avec ' + court(troupes) + ' troupes !', 'mal', true);
      Son.jouer('alerte');
    }
  }
  if (troupes <= 0) return true;
  const deja = r.attaques.find((a) => a.cible === cible);
  if (deja) deja.troupes += troupes;
  else r.attaques.push({ cible, troupes, vide: 0, debut: G.temps });
  return true;
}
function retraite(r, i) {
  const a = r.attaques[i];
  if (!a) return;
  r.troupes += a.troupes * 0.75;
  r.attaques.splice(i, 1);
}

// Les bases militaires du défenseur triplent le coût de conquête tout autour
function basesDe(id) {
  const c = G.cacheBases || (G.cacheBases = { t: -1, l: new Map() });
  if (c.t !== G.temps) { c.t = G.temps; c.l.clear(); }
  let l = c.l.get(id);
  if (!l) {
    l = [];
    if (G.j[id].nb.base) for (const [kb, b] of G.bat) if (b.type === 'base' && G.own[kb] === id) l.push(kb);
    c.l.set(id, l);
  }
  return l;
}
function protection(k, id) {
  const r = G.j[id];
  const f = traitre(r) ? 0.6 : 1;
  if (!r.nb.base) return f;
  let m = 1;
  for (const kb of basesDe(id)) { const n = niv(G.bat.get(kb)), R = rayonBase(n); if (dist2(kb, k) <= R * R) m = Math.max(m, 2 + n); }
  return f * m;
}

function avancerAttaques() {
  const own = G.own, ter = G.ter, marque = G.marque, compteur = G.compteur;
  for (const r of G.j) {
    if (!r.vivant || !r.attaques.length) continue;
    const idx = G.idxAtt || (G.idxAtt = new Int16Array(G.j.length + 1));
    const listes = r.attaques.map(() => []);
    r.attaques.forEach((a, i) => { idx[a.cible + 1] = i + 1; });
    const tampon = ++G.tampon, L = G.L, N = G.N, moi = r.id;
    const bord = listeBord(r);
    for (let i = 0; i < bord.length; i++) {
      const b = bord[i], x = b % L;
      for (let d = 0; d < 4; d++) {
        const v = d === 0 ? (x > 0 ? b - 1 : -1) : d === 1 ? (x < L - 1 ? b + 1 : -1) : d === 2 ? b - L : b + L;
        if (v < 0 || v >= N || !ter[v]) continue;
        const o = own[v];
        if (o === moi) continue;
        const ai = idx[o + 1];
        if (!ai) continue;
        if (marque[v] !== tampon) { marque[v] = tampon; compteur[v] = 1; listes[ai - 1].push(v); } else compteur[v]++;
      }
    }
    r.attaques.forEach((a) => { idx[a.cible + 1] = 0; });
    for (let ia = 0; ia < r.attaques.length; ia++) {
      const a = r.attaques[ia];
      const cible = a.cible >= 0 ? G.j[a.cible] : null;
      if (cible && (!cible.vivant || allies(r.id, a.cible))) { a.fini = true; continue; }
      const liste = listes[ia];
      if (!liste.length) { if (++a.vide > 8) a.fini = true; continue; }
      a.vide = 0;
      const dens = cible ? cible.troupes / Math.max(1, cible.cases) : 0;
      const coutN = 2.5 + 0.1 * Math.sqrt(Math.max(0, r.valeur));
      const elan = cible ? borne(Math.sqrt(a.troupes / (dens * liste.length * 3 + 50)), 0.3, 1.7) : 1;
      const base = cible ? 0.075 * elan : 0.13;
      // plus l'armée attaquante est grosse face au défenseur, moins chaque case lui coûte (×0,8 à ×1,3)
      const rapport = cible ? 0.8 + 0.25 * (borne(cible.troupes / Math.max(1, a.troupes), 0.6, 2.6) - 0.6) : 1;
      const n = liste.length, debut = Math.floor(G.rnd() * n);
      let fx = 0, fy = 0, fn = 0;
      for (let i = 0; i < n; i++) {
        const k = liste[(debut + i) % n], t = ter[k];
        if (own[k] !== a.cible) continue;
        const irr = G.irr[k] ? 1 + G.irr[k] / 255 : 1;
        if (G.rnd() > base * VIT[t] * (0.35 + 0.33 * compteur[k]) / irr) continue;
        const prot = cible ? protection(k, a.cible) : 1;
        if (prot > 1 && G.rnd() < 0.66) continue;
        const cout = cible ? COUT[t] * prot * (4 + dens * 1.6) * rapport : COUT[t] * coutN * irr;
        if (a.troupes < cout) { a.fini = true; break; }
        a.troupes -= cout;
        if (cible) cible.troupes = Math.max(0, cible.troupes - Math.min(cible.troupes, dens * 1.05 + 0.5));
        donnerCase(k, r.id);
        fx += k % L; fy += (k / L) | 0; fn++;
        if (r.humain) G.stats.conquises++;
        if (!r.vivant || (cible && !cible.vivant)) break;
        // un pays minuscule face à une armée bien plus forte se rend (le joueur, lui, se bat jusqu'au bout)
        const seuil = !cible || cible.humain ? PETIT_PAYS : Math.max(PETIT_PAYS, r.cases * 0.03);
        if (cible && cible.cases <= seuil && a.troupes > cible.troupes * 1.2) { a.troupes -= cible.troupes; capituler(cible, r); a.fini = true; break; }
      }
      // le « front » : là où l'armée avance en ce moment (sert à afficher l'attaque sur la carte)
      // moyenne glissante sur environ 2 secondes de toutes les cases prises : le point ne saute plus d'un bout à l'autre du front
      a.sx = (a.sx || 0) * 0.95 + fx; a.sy = (a.sy || 0) * 0.95 + fy; a.sn = (a.sn || 0) * 0.95 + fn;
      if (fn) a.vu = G.temps;
      if (a.sn > 0.5) {
        const px = a.sx / a.sn, py = a.sy / a.sn;
        if (a.fx === undefined) { a.fx = px; a.fy = py; } else { a.fx += (px - a.fx) * 0.08; a.fy += (py - a.fy) * 0.08; }
      }
    }
    if (r.attaques.some((a) => a.fini || a.troupes < 1)) {
      r.attaques = r.attaques.filter((a) => {
        if (a.fini || a.troupes < 1) { r.troupes += Math.max(0, a.troupes); return false; }
        return true;
      });
    }
  }
}

// Un pays minuscule face à une armée plus forte se rend : toutes ses cases changent de main d'un coup
function capituler(perd, gagne) {
  const own = G.own, id = perd.id, l = [];
  for (let k = 0; k < G.N; k++) if (own[k] === id) l.push(k);
  for (const k of l) { donnerCase(k, gagne.id); if (gagne.humain) G.stats.conquises++; }
  if (l.length) effet(l[0], gagne.rgb, 1.2);
}

function eliminer(r, parId) {
  if (!r.vivant || !r.place) return;
  r.vivant = false;
  r.attaques = [];
  r.troupes = 0;
  r.mortA = G.temps;
  r.tueur = parId;
  for (const [cle] of G.alliances) { const [a, b] = cle.split('-').map(Number); if (a === r.id || b === r.id) G.alliances.delete(cle); }
  for (const u of G.unites) if (u.j === r.id && u.type !== 'bombe') u.mort = true;
  const par = parId >= 0 ? G.j[parId] : null;
  if (par) par.or += r.or * 0.6;
  r.or = 0;
  if (G.demo) return;
  if (r.type === 'bot') { if (par && par.humain) Son.jouer('clic'); return; }
  if (par && par.humain) { G.stats.vaincus++; Son.jouer('victoireCourte'); }
  if (r.humain) { annonce('Ta nation est tombée…', 'mal'); finPartie(false); }
  else {
    // on ne raconte que ce qui compte pour le joueur : ses voisins, ses alliés, les grandes puissances
    const moi = G.j[0], proche = par && moi.vivant && (voisinDe(moi, par.id) || allies(0, par.id));
    if (par && par.humain) annonce(r.nom + ' a été rayé de la carte par toi !', 'bon');
    else if (proche || allies(0, r.id) || (r.type === 'nation' && (!par || rang(par) < 3 || !moi.vivant))) {
      annonce(r.nom + ' a été rayé de la carte' + (par ? ' par ' + par.nom : '') + '.', 'info', !!proche);
    }
  }
}

// ==================== LA MER ====================
// Recherche A* sur l'eau (8 directions, sans couper les coins de terre), guidée vers le point (bx, by).
// Renvoie le chemin du but jusqu'à la source.
function aEtoile(sources, estBut, bx, by, limite) {
  const N = G.N, L = G.L, ter = G.ter, prec = G.prec;
  const gs = G.gs || (G.gs = new Float32Array(N)), ferme = G.ferme || (G.ferme = new Int32Array(N));
  const vu = G.marque, t = ++G.tampon;
  let tasK = G.tasK || (G.tasK = new Int32Array(1 << 16)), tasF = G.tasF || (G.tasF = new Float32Array(1 << 16)), n = 0;
  const h = (k) => { const x = k % L, y = (k - x) / L, dx = Math.abs(x - bx), dy = Math.abs(y - by); return (dx + dy - 0.59 * Math.min(dx, dy)) * 1.15; };
  const pousser = (k, f) => {
    if (n >= tasK.length) {
      const k2 = new Int32Array(tasK.length * 2), f2 = new Float32Array(tasK.length * 2);
      k2.set(tasK); f2.set(tasF); G.tasK = tasK = k2; G.tasF = tasF = f2;
    }
    let i = n++;
    while (i > 0) { const pa = (i - 1) >> 1; if (tasF[pa] <= f) break; tasK[i] = tasK[pa]; tasF[i] = tasF[pa]; i = pa; }
    tasK[i] = k; tasF[i] = f;
  };
  const tirer = () => {
    const k = tasK[0], dk = tasK[--n], df = tasF[n];
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && tasF[c + 1] < tasF[c]) c++;
      if (tasF[c] >= df) break;
      tasK[i] = tasK[c]; tasF[i] = tasF[c]; i = c;
    }
    tasK[i] = dk; tasF[i] = df;
    return k;
  };
  for (const s of sources) if (!ter[s] && vu[s] !== t) { vu[s] = t; gs[s] = 0; prec[s] = -1; pousser(s, h(s)); }
  let compte = 0;
  limite = limite || 200000;
  while (n > 0) {
    const k = tirer();
    if (ferme[k] === t) continue;
    ferme[k] = t;
    if (estBut(k)) {
      const ch = [];
      for (let c = k; c >= 0; c = prec[c]) ch.push(c);
      return ch;
    }
    if (++compte > limite) break;
    const x = k % L, g0 = gs[k], ga = x > 0, dr = x < L - 1, ha = k >= L, ba = k < N - L;
    const essai = (v, c) => { if (ter[v] || ferme[v] === t) return; const ng = g0 + c; if (vu[v] !== t || ng < gs[v]) { vu[v] = t; gs[v] = ng; prec[v] = k; pousser(v, ng + h(v)); } };
    if (ga) essai(k - 1, 1);
    if (dr) essai(k + 1, 1);
    if (ha) essai(k - L, 1);
    if (ba) essai(k + L, 1);
    if (ha && ga && !ter[k - 1] && !ter[k - L]) essai(k - L - 1, 1.41);
    if (ha && dr && !ter[k + 1] && !ter[k - L]) essai(k - L + 1, 1.41);
    if (ba && ga && !ter[k - 1] && !ter[k + L]) essai(k + L - 1, 1.41);
    if (ba && dr && !ter[k + 1] && !ter[k + L]) essai(k + L + 1, 1.41);
  }
  return null;
}
function cheminEau(sources, estBut, limite) {
  const N = G.N, L = G.L, ter = G.ter, prec = G.prec, file = G.file2 || (G.file2 = new Int32Array(N));
  const marque = G.marque, tampon = ++G.tampon;
  let tete = 0, q = 0;
  for (const s of sources) if (!ter[s] && marque[s] !== tampon) { marque[s] = tampon; prec[s] = -1; file[q++] = s; }
  limite = limite || N;
  while (tete < q && tete < limite) {
    const k = file[tete++];
    if (estBut(k)) {
      const ch = [];
      for (let c = k; c >= 0; c = prec[c]) ch.push(c);
      return ch;
    }
    const x = k % L, g = x > 0, d = x < L - 1, h = k >= L, b = k < N - L;
    const essai = (v) => { if (!ter[v] && marque[v] !== tampon) { marque[v] = tampon; prec[v] = k; file[q++] = v; } };
    if (g) essai(k - 1);
    if (d) essai(k + 1);
    if (h) essai(k - L);
    if (b) essai(k + L);
    if (h && g && !ter[k - 1] && !ter[k - L]) essai(k - L - 1);
    if (h && d && !ter[k + 1] && !ter[k - L]) essai(k - L + 1);
    if (b && g && !ter[k - 1] && !ter[k + L]) essai(k + L - 1);
    if (b && d && !ter[k + 1] && !ter[k + L]) essai(k + L + 1);
  }
  return null;
}
const eauAutour = (k) => { const l = []; voisins(k, (v) => { if (!G.ter[v]) l.push(v); }); return l; };

// Où débarquer quand on vise la case k : la côte la plus proche, du même propriétaire et du même continent
function plage(k) {
  const c = G.carte;
  if (c.cote[k]) return k;
  const L = G.L, x0 = k % L, y0 = (k - x0) / L, p = G.own[k], m = c.masse[k];
  let best = -1, bd = 1e9, secours = -1, sd = 1e9;
  for (let dy = -45; dy <= 45; dy++) for (let dx = -45; dx <= 45; dx++) {
    const x = x0 + dx, y = y0 + dy;
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const v = y * L + x, d = dx * dx + dy * dy;
    if (!c.cote[v] || c.masse[v] !== m) continue;
    if (G.own[v] === p && d < bd) { bd = d; best = v; }
    if (d < sd) { sd = d; secours = v; }
  }
  return best >= 0 ? best : secours;
}

function envoyerBateau(r, kVise, troupes) {
  if (!r.vivant) return 'Ta nation est tombée.';
  if (r.nb.transport >= 3) return 'Tu as déjà 3 bateaux en mer.';
  const k = plage(kVise);
  if (k < 0) return 'Aucune côte où débarquer par ici.';
  const p = G.own[k];
  if (p === r.id) return 'C’est déjà chez toi.';
  if (p >= 0 && allies(r.id, p)) return G.j[p].nom + ' est ton allié.';
  if (p >= 0 && enTreve()) return 'C’est encore la trêve : on ne peut pas attaquer une nation.';
  troupes = Math.floor(Math.min(troupes, r.troupes));
  if (troupes < 50) return 'Pas assez de troupes.';
  const id = r.id;
  const ch = aEtoile(eauAutour(k), (w) => { let ok = false; voisins(w, (v) => { if (G.own[v] === id) ok = true; }); return ok; }, r.sx / r.cases, r.sy / r.cases, 150000);
  if (!ch) return 'Aucune route maritime depuis tes côtes.';
  if (ch.length < 2) ch.push(ch[0]);
  r.troupes -= troupes;
  r.nb.transport++;
  G.unites.push({ type: 'transport', num: (G.numUnite = (G.numUnite || 0) + 1), j: id, chemin: ch, pos: 0, vitesse: 11, troupes, cible: k });
  if (r.humain) { G.stats.bateaux++; Son.jouer('bateau'); }
  if (p >= 0) {
    marquerConflit(id, p);
    changerRel(p, id, -15);
    if (G.j[p].humain && !G.demo) { annonce('Un bateau de ' + r.nom + ' (' + court(troupes) + ' troupes) fonce vers tes côtes !', 'mal', true); Son.jouer('alerte'); }
  }
  return '';
}

// Le bateau fait demi-tour par le chemin déjà parcouru ; les troupes rentrent à quai
function rappelerBateau(u) {
  if (!u || u.mort || u.retour || u.type !== 'transport') return;
  const i = Math.floor(u.pos), f = u.pos - i;
  u.chemin = u.chemin.slice(0, Math.min(u.chemin.length, i + 2)).reverse();
  u.pos = u.chemin.length > i + 1 ? 1 - f : 0;
  u.retour = true;
  u.sillage = null;
}

function debarquer(u) {
  const r = G.j[u.j];
  r.nb.transport--;
  if (!r.vivant) return;
  const k = u.cible, p = G.own[k];
  let t = u.troupes;
  if (p === r.id || (p >= 0 && allies(r.id, p))) { r.troupes += t; return; }
  const c = p >= 0 ? G.j[p] : null;
  const dens = c ? c.troupes / Math.max(1, c.cases) : 0;
  const cout = c ? COUT[G.ter[k]] * protection(k, p) * (4 + dens * 1.6) : COUT[G.ter[k]] * 3;
  if (t <= cout) { if (r.humain) annonce('Ton débarquement a échoué : pas assez de troupes.', 'mal'); return; }
  t -= cout;
  if (c) c.troupes = Math.max(0, c.troupes - dens);
  donnerCase(k, r.id);
  effet(k, r.rgb, 1);
  if (!r.vivant) return;
  if (c && !c.vivant) { r.troupes += t; return; }
  lancerAttaque(r, p, t, true);
}

// ---- Commerce : des navires partent des ports vers les ports des autres pays ----
function routeCommerce(a, b) {
  const cle = a + '>' + b;
  if (G.routes.has(cle)) return G.routes.get(cle);
  const [bx, by] = xy(b);
  const ch = aEtoile(eauAutour(a), (w) => { let ok = false; voisins(w, (v) => { if (v === b) ok = true; }); return ok; }, bx, by, 120000);
  const res = ch ? ch.reverse() : null;
  if (G.routes.size > 400) G.routes.clear();
  G.routes.set(cle, res);
  return res;
}
function commerce(dt) {
  let nbCommerce = 0;
  for (const u of G.unites) if (u.type === 'commerce') nbCommerce++;
  if (nbCommerce >= 70) return;
  for (const [k, b] of G.bat) {
    if (b.type !== 'port') continue;
    b.prochain = (b.prochain === undefined ? 4 + G.rnd() * 10 : b.prochain) - dt;
    if (b.prochain > 0) continue;
    b.prochain = (10 + G.rnd() * 12) / (1 + 0.6 * (niv(b) - 1));
    const j = G.own[k];
    if (j < 0) continue;
    const mer = merDe(k), ports = [];
    for (const [k2, b2] of G.bat) if (b2.type === 'port' && G.own[k2] >= 0 && G.own[k2] !== j && merDe(k2) === mer && !hostile(j, G.own[k2]) && !hostile(G.own[k2], j)) ports.push(k2);
    if (!ports.length) continue;
    ports.sort((u, v) => dist2(u, k) - dist2(v, k));
    const dest = ports[Math.floor(G.rnd() * Math.min(ports.length, 7))];
    const ch = routeCommerce(k, dest);
    if (!ch || ch.length < 6) continue;
    G.unites.push({ type: 'commerce', j, chemin: ch, pos: 0, vitesse: 7, depart: k, arrivee: dest, valeur: 30 + ch.length * 0.55 });
    if (++nbCommerce >= 70) return;
  }
}

function merDe(k) {
  let best = -1, t = 0;
  voisins(k, (v) => { if (!G.ter[v]) { const id = G.carte.eauId[v]; if (best < 0 || id < best) { best = id; t++; } } });
  return best;
}

// ---- Navires de guerre ----
function construireNavire(r) {
  const ports = [];
  for (const [k, b] of G.bat) if (b.type === 'port' && G.own[k] === r.id) ports.push(k);
  if (!ports.length) return 'Il te faut un port.';
  const prix = prixDe(r, 'navire');
  if (r.or < prix) return 'Pas assez d’or.';
  const port = ports[Math.floor(G.rnd() * ports.length)];
  const eau = eauAutour(port);
  if (!eau.length) return 'Ce port n’a pas d’accès à la mer.';
  r.or -= prix;
  r.nb.navire++;
  G.unites.push({ type: 'navire', j: r.id, k: eau[0], chemin: null, pos: 0, vitesse: 9, pv: 100, recharge: 0, port, cible: null, repense: 0 });
  if (r.humain) { Son.jouer('construire'); effet(port, r.rgb, 1); }
  return '';
}
function victimePour(n) {
  let best = null, bd = 14 * 14;
  for (const u of G.unites) {
    if (u.mort || u.j === n.j || u.type === 'bombe' || allies(n.j, u.j)) continue;
    const vise = u.type === 'transport' && G.own[u.cible] === n.j;
    if (!vise && !enConflit(n.j, u.j, 150)) continue;
    const d = dist2(caseUnite(u), n.k);
    const prio = vise ? d * 0.4 : u.type === 'navire' ? d * 0.7 : d;
    if (prio < bd) { bd = prio; best = u; }
  }
  return best;
}
const caseUnite = (u) => u.type === 'navire' ? u.k : u.chemin[Math.min(u.chemin.length - 1, Math.floor(u.pos))];
function avancerNavire(n, dt) {
  n.recharge -= dt;
  n.repense -= dt;
  if (n.repense <= 0) {
    n.repense = 0.8 + G.rnd() * 0.4;
    n.cible = victimePour(n);
    let but = -1;
    if (n.cible) but = caseUnite(n.cible);
    else if (!n.chemin || n.pos >= n.chemin.length - 1) {
      // patrouille autour du port
      const L = G.L, c = n.port >= 0 && G.own[n.port] === n.j ? n.port : n.k, cx = c % L, cy = (c - cx) / L;
      for (let e = 0; e < 12 && but < 0; e++) {
        const x = cx + Math.round((G.rnd() * 2 - 1) * 20), y = cy + Math.round((G.rnd() * 2 - 1) * 20);
        if (x >= 0 && y >= 0 && x < L && y < G.H && !G.ter[y * L + x]) but = y * L + x;
      }
    }
    if (but >= 0) {
      const [bx, by] = xy(but);
      const ch = aEtoile([n.k], (w) => w === but, bx, by, 6000);
      if (ch) { n.chemin = ch.reverse(); n.pos = 0; }
    }
  }
  if (n.chemin && n.pos < n.chemin.length - 1) {
    n.pos = Math.min(n.chemin.length - 1, n.pos + n.vitesse * dt);
    n.k = n.chemin[Math.floor(n.pos)];
  }
  const v = n.cible;
  if (v && !v.mort && n.recharge <= 0 && dist2(caseUnite(v), n.k) <= 16) {
    n.recharge = 1.1;
    G.effets.push({ type: 'tir', a: n.k, b: caseUnite(v), vie: 0.25, max: 0.25 });
    marquerConflit(n.j, v.j);
    if (v.type === 'navire') { v.pv -= 34; if (v.pv <= 0) couler(v, n.j); }
    else couler(v, n.j);
  }
}
function couler(u, par) {
  u.mort = true;
  const proprio = G.j[u.j], chasseur = G.j[par];
  effet(caseUnite(u), [255, 200, 90], 0.7);
  if (u.type === 'transport') {
    proprio.nb.transport--;
    if (proprio.humain) annonce('Ton bateau de ' + court(u.troupes) + ' troupes a été coulé par ' + chasseur.nom + '.', 'mal');
    else if (chasseur.humain) annonce('Ton navire coule un bateau de ' + proprio.nom + ' (' + court(u.troupes) + ' troupes).', 'bon');
  } else if (u.type === 'commerce') {
    chasseur.or += u.valeur;
    if (chasseur.humain) annonce('Ton navire capture un cargo de ' + proprio.nom + ' : +' + fmt(u.valeur) + ' or.', 'or');
  } else if (u.type === 'navire') {
    proprio.nb.navire--;
    if (proprio.humain) annonce('Un de tes navires de guerre a été coulé par ' + chasseur.nom + '.', 'mal');
  }
  if (chasseur.humain || proprio.humain) Son.jouer('tir');
}

// ---- Bombes ----
function siloPret(r, k) {
  let best = -1, bd = 1e18;
  for (const [kb, b] of G.bat) if (b.type === 'silo' && G.own[kb] === r.id && b.recharge <= 0) { const d = dist2(kb, k); if (d < bd) { bd = d; best = kb; } }
  return best;
}
function lancerBombe(r, type, k) {
  if (!G.opts.bombes) return 'Les armes nucléaires sont désactivées dans cette partie.';
  if (enTreve()) return 'Pas de bombe pendant la trêve.';
  if (!r.nb.silo) return 'Il te faut un silo à missiles.';
  if (k < 0) return 'Vise un endroit sur la carte.';
  const prix = OBJETS[type].prix;
  if (r.or < prix) return 'Pas assez d’or.';
  const s = siloPret(r, k);
  if (s < 0) return 'Tes silos se rechargent.';
  r.or -= prix;
  { const bs = G.bat.get(s); bs.recharge = bs.rmax = rechargeSilo(niv(bs)); }
  const [x0, y0] = xy(s), [x1, y1] = xy(k), d = Math.hypot(x1 - x0, y1 - y0);
  G.unites.push({ type: 'bombe', j: r.id, arme: type, x0, y0, x1, y1, t: 0, duree: Math.max(4, 2 + d / 40), cible: k, teste: false });
  const p = G.own[k];
  for (const o of G.j) if (!o.humain && o.id !== r.id) changerRel(o.id, r.id, o.id === p ? -100 : -15);
  if (p >= 0 && p !== r.id) marquerConflit(r.id, p);
  if (r.humain) { G.stats.bombes++; Son.jouer('missile'); }
  if (!G.demo) {
    if (p === 0) { annonce((type === 'bombeH' ? 'BOMBE H' : 'Bombe A') + ' lancée par ' + r.nom + ' sur ton territoire !', 'mal', true); Son.jouer('alerte'); }
    else if (!r.humain && G.temps - (G.dernierAvert.bombe || -99) > 25 && (rang(r) < 3 || (p >= 0 && (voisinDe(G.j[0], p) || allies(0, p))))) {
      G.dernierAvert.bombe = G.temps;
      annonce(r.nom + ' lance une ' + (type === 'bombeH' ? 'bombe H' : 'bombe A') + (p >= 0 ? ' sur ' + G.j[p].nom : '') + '.', 'mal', true);
    }
  }
  return '';
}
function avancerBombe(u, dt) {
  u.t += dt;
  if (!u.teste && u.t >= u.duree * 0.78) {
    u.teste = true;
    const p = G.own[u.cible];
    // une défense antimissile proche, à la cible ou à un de ses alliés, peut l'abattre
    for (const [kb, b] of G.bat) {
      if (b.type !== 'sam' || b.recharge > 0) continue;
      const o = G.own[kb];
      if (o < 0 || o === u.j || allies(o, u.j)) continue;
      if (o !== p && !allies(o, p)) continue;
      if (dist2(kb, u.cible) > rayonSam(niv(b)) ** 2) continue;
      b.recharge = b.rmax = rechargeSam(niv(b));
      u.mort = true;
      const f = u.t / u.duree, [px, py] = posBombe(u, f);
      G.effets.push({ type: 'interception', x: px, y: py, xs: kb % G.L, ys: (kb / G.L) | 0, vie: 0.9, max: 0.9 });
      if (G.j[o].humain) { annonce('Ta défense antimissile a abattu une bombe de ' + G.j[u.j].nom + ' !', 'bon'); Son.jouer('interception'); }
      else if (G.j[u.j].humain) { annonce('Ta bombe a été interceptée par la défense de ' + G.j[o].nom + '.', 'mal'); Son.jouer('interception'); }
      return;
    }
  }
  if (u.t >= u.duree) { u.mort = true; exploser(u); }
}
function posBombe(u, f) {
  const x = u.x0 + (u.x1 - u.x0) * f, y = u.y0 + (u.y1 - u.y0) * f;
  const d = Math.hypot(u.x1 - u.x0, u.y1 - u.y0);
  return [x, y - Math.sin(f * Math.PI) * Math.min(80, d * 0.28)];
}
function exploser(u) {
  const R = OBJETS[u.arme].rayon, L = G.L, cx = u.x1, cy = u.y1;
  const pertes = new Map(), avant = new Map();
  for (const r of G.j) avant.set(r.id, r.cases);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const d2 = dx * dx + dy * dy;
    if (d2 > R * R) continue;
    const x = cx + dx, y = cy + dy;
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const k = y * L + x;
    if (!G.ter[k]) continue;
    const d = Math.sqrt(d2) / R;
    if (d > 0.72 && G.rnd() > 0.55) continue;
    const p = G.own[k];
    const b = G.bat.get(k);
    if (b) { if (p >= 0) G.j[p].nb[b.type] -= niv(b); G.bat.delete(k); }
    if (p >= 0) { pertes.set(p, (pertes.get(p) || 0) + 1); donnerCase(k, -1); }
    const v = Math.round(255 * (1 - d * 0.55));
    if (G.irr[k] < v) { if (!G.irr[k]) G.irrListe.push(k); G.irr[k] = v; salir(k); }
  }
  for (const [p, n] of pertes) {
    const r = G.j[p];
    if (!r.vivant) continue;
    r.troupes *= 1 - Math.min(0.85, n / Math.max(1, avant.get(p)) * 1.6);
    if (p !== u.j) changerRel(p, u.j, -100);
    if (p !== u.j && (G.j[u.j].humain || r.humain)) emoji(p, hasardDe(['😱', '☢️', '🤬']), 0.4, true);
  }
  if (pertes.has(0) && u.j !== 0) emoji(u.j, '☢️', 0, true);
  for (const v of G.unites) if (!v.mort && v.type !== 'bombe' && dist2(caseUnite(v), cy * L + cx) <= R * R) {
    v.mort = true;
    if (v.type === 'transport') G.j[v.j].nb.transport--;
    if (v.type === 'navire') G.j[v.j].nb.navire--;
  }
  G.effets.push({ type: 'boum', x: cx, y: cy, r: R, vie: 2.2, max: 2.2 });
  if (!G.demo) Son.jouer('boum');
}

// ==================== BÂTIMENTS ====================
function prixDe(r, type) {
  const o = OBJETS[type];
  if (o.arme) return o.prix;
  return Math.round(o.prix * Math.min(o.plafond, Math.pow(o.hausse, r.nb[type])) / 50) * 50;
}
// Où et comment construire : sur une case vide, ou PAR-DESSUS un bâtiment du même type pour le monter d'un niveau
// (un clic à moins de 3 cases d'un bâtiment compte comme un clic dessus).
function planBatir(r, type, k) {
  if (k < 0 || !G.ter[k] || G.own[k] !== r.id) return { err: 'Choisis une case de ton territoire.' };
  let kb = G.bat.has(k) ? k : -1, bd = 10;
  if (kb < 0) for (const c of G.bat.keys()) { const d = dist2(c, k); if (d <= 9 && d < bd) { bd = d; kb = c; } }
  if (kb >= 0) {
    const b = G.bat.get(kb);
    if (b.type !== type || G.own[kb] !== r.id) return { err: b.type !== type ? 'Il y a déjà ' + (b.type === 'ville' || b.type === 'base' ? 'une ' : 'un ') + (OBJETS[b.type].court || OBJETS[b.type].nom).toLowerCase() + ' ici : choisis le même type pour l’améliorer.' : 'Trop près d’un autre bâtiment.', k: kb };
    if (niv(b) >= NIV_MAX) return { err: (OBJETS[type].court || OBJETS[type].nom) + ' déjà au niveau maximum (' + NIV_MAX + ').', k: kb };
    if (r.or < prixDe(r, type)) return { err: 'Pas assez d’or pour le niveau ' + (niv(b) + 1) + '.', k: kb, amelio: true };
    return { err: '', k: kb, amelio: true, niv: niv(b) + 1 };
  }
  if (type === 'port' && !G.carte.cote[k]) return { err: 'Un port doit être sur la côte.' };
  if (type === 'silo' && !G.opts.bombes) return { err: 'Les armes nucléaires sont désactivées.' };
  if (r.or < prixDe(r, type)) return { err: 'Pas assez d’or.' };
  return { err: '', k, amelio: false, niv: 1 };
}
const peutBatir = (r, type, k) => planBatir(r, type, k).err;
function batir(r, type, k) {
  const p = planBatir(r, type, k);
  if (p.err) return p.err;
  r.or -= prixDe(r, type);
  if (p.amelio) { G.bat.get(p.k).niv = p.niv; }
  else G.bat.set(p.k, { type, recharge: 0, niv: 1 });
  r.nb[type]++;
  salir(p.k);
  if (r.humain) { Son.jouer('construire'); effet(p.k, p.amelio ? [255, 207, 74] : [255, 255, 255], p.amelio ? 0.9 : 0.6); G.dernierBati = p; }
  return '';
}
// Texte affiché après une construction réussie du joueur
function texteBati(type) {
  const p = G.dernierBati, o = OBJETS[type];
  if (p && p.amelio) return (o.court || o.nom) + ' améliorée au niveau ' + p.niv + ' !';
  return o.nom + ' construit' + (type === 'ville' || type === 'base' ? 'e' : '') + '. Reconstruis dessus pour la monter de niveau.';
}

// ==================== TERRES ENCERCLÉES ====================
// Toutes les 4 s : une poche de terre (libre ou d'une autre nation) entourée par une seule nation lui revient.
function annexerEnclaves() {
  const N = G.N, L = G.L, own = G.own, ter = G.ter, lab = G.marque, file = G.file2 || (G.file2 = new Int32Array(N));
  const tampon = ++G.tampon;
  for (let s = 0; s < N; s++) {
    if (!ter[s] || lab[s] === tampon) continue;
    const o = own[s];
    let t = 0, q = 0, autre = -10, eau = false;
    file[q++] = s; lab[s] = tampon;
    while (t < q) {
      const k = file[t++], x = k % L;
      const voir = (v) => {
        if (!ter[v]) { eau = true; return; }
        const w = own[v];
        if (w === o) { if (lab[v] !== tampon) { lab[v] = tampon; file[q++] = v; } }
        else if (autre === -10) autre = w;
        else if (autre !== w) autre = -20;
      };
      if (x > 0) voir(k - 1); else eau = true;
      if (x < L - 1) voir(k + 1); else eau = true;
      if (k >= L) voir(k - L); else eau = true;
      if (k < N - L) voir(k + L); else eau = true;
    }
    if (autre < 0) continue;
    const prend = G.j[autre];
    if (!prend.vivant) continue;
    let ok = false;
    if (o < 0) ok = q <= (eau ? 60 : Math.max(400, prend.cases * 0.5));
    else {
      const perd = G.j[o];
      if (allies(o, autre)) continue;
      ok = !eau && (q < perd.cases * 0.4 ? q <= 600 : perd.cases <= 25);
      if (ok) { perd.troupes *= Math.max(0, 1 - q / Math.max(1, perd.cases)); marquerConflit(o, autre); }
    }
    if (!ok) continue;
    for (let i = 0; i < q; i++) donnerCase(file[i], autre);
  }
}

// ==================== L'ORDINATEUR ====================
function contactsDe(r) {
  const c = new Map();
  const bord = listeBord(r);
  for (let i = 0; i < bord.length; i++) voisins(bord[i], (v) => {
    if (G.ter[v] && G.own[v] !== r.id) c.set(G.own[v], (c.get(G.own[v]) || 0) + 1);
  });
  return c;
}
// Une case du territoire au hasard qui respecte un filtre
function trouverCase(r, filtre, essais) {
  if (!r.cases) return -1;
  const L = G.L, cx = r.sx / r.cases, cy = r.sy / r.cases, R = Math.sqrt(r.cases) * 1.2 + 4;
  for (let e = 0; e < (essais || 120); e++) {
    const x = Math.round(cx + (G.rnd() * 2 - 1) * R), y = Math.round(cy + (G.rnd() * 2 - 1) * R);
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const k = y * L + x;
    if (G.own[k] === r.id && (!filtre || filtre(k))) return k;
  }
  const b = listeBord(r);
  for (let e = 0; e < 40 && b.length; e++) { const k = b[Math.floor(G.rnd() * b.length)]; if (!filtre || filtre(k)) return k; }
  return -1;
}
const libreDeBatiments = (k) => { for (const kb of G.bat.keys()) if (dist2(kb, k) <= 9) return false; return true; };

function construireIA(r, contacts) {
  if (r.or < 450) return;
  const d = G.diff, menace = [...contacts.keys()].some((o) => o >= 0 && hostile(r.id, o) && G.j[o].troupes > r.troupes * 0.7);
  const touchesMer = r.nb.port > 0 || listeBord(r).length >= 0;
  const souhaits = [];
  if (r.cases > 100 && r.nb.ville < 1 + r.cases / 2200) souhaits.push('ville');
  if (r.cases > 80 && r.nb.port < 1 + r.cases / 9000 && touchesMer) souhaits.push('port');
  if (menace && r.nb.base < 1 + r.cases / 1800) souhaits.push('base');
  if (r.cases > 150 && r.nb.data < 1 + r.cases / 3000) souhaits.push('data');
  if (G.opts.bombes && d.bombes && r.type === 'nation' && G.temps > d.tempsBombe - 90 && r.nb.silo < 1 && r.cases > 1200) souhaits.push('silo');
  if (G.opts.bombes && r.nb.sam < 1 + r.cases / 6000 && r.cases > 600 && G.j.some((o) => o.vivant && o.nb.silo && o.id !== r.id && !allies(o.id, r.id))) souhaits.push('sam');
  if (r.nb.port && r.nb.navire < 1 + r.cases / 5000 && G.rnd() < 0.35) souhaits.push('navire');
  if (!souhaits.length) return;
  const type = souhaits[Math.floor(G.rnd() * Math.min(2, souhaits.length))];
  if (r.or < prixDe(r, type)) return;
  if (type === 'navire') { construireNavire(r); return; }
  let k = -1;
  if (type === 'port') k = trouverCase(r, (c) => G.carte.cote[c] && !G.bat.has(c) && libreDeBatiments(c), 300);
  else if (type === 'base') {
    const b = listeBord(r);
    for (let e = 0; e < 30 && b.length; e++) {
      const c = b[Math.floor(G.rnd() * b.length)];
      let ok = false;
      voisins(c, (v) => { const o = G.own[v]; if (o >= 0 && o !== r.id && hostile(r.id, o)) ok = true; });
      if (ok && libreDeBatiments(c)) { k = c; break; }
    }
  } else k = trouverCase(r, (c) => G.dBord[c] >= 3 && libreDeBatiments(c));
  // pas de place (ou une chance sur trois) : monter de niveau un bâtiment du même type
  if ((k < 0 || G.rnd() < 0.33) && type !== 'port' && type !== 'base') {
    let best = -1, bn = NIV_MAX;
    for (const [kb, b] of G.bat) if (b.type === type && G.own[kb] === r.id && niv(b) < bn) { bn = niv(b); best = kb; }
    if (best >= 0) k = best;
  }
  if (k >= 0) batir(r, type, k);
}

function bombeIA(r) {
  const d = G.diff;
  if (!G.opts.bombes || !d.bombes || G.temps < d.tempsBombe || !r.nb.silo || G.rnd() > d.chanceBombe) return;
  const arme = r.or >= OBJETS.bombeH.prix && G.rnd() < 0.5 ? 'bombeH' : r.or >= OBJETS.bombeA.prix ? 'bombeA' : null;
  if (!arme) return;
  let cible = null, note = 0;
  for (const o of G.j) {
    if (!o.vivant || o.id === r.id || allies(r.id, o.id) || o.cases < 200) continue;
    const n = (hostile(r.id, o.id) ? 2 : 0) + o.cases / G.carte.terres * 10 + (o.humain && rang(o) === 0 ? 1 : 0) - rel(r.id, o.id) / 50;
    if (n > note) { note = n; cible = o; }
  }
  if (!cible || note < 2) return;
  let k = -1;
  for (const [kb, b] of G.bat) if (G.own[kb] === cible.id && (b.type === 'ville' || b.type === 'silo') && G.rnd() < 0.5) { k = kb; break; }
  if (k < 0 && G.etiquettes[cible.id]) k = G.etiquettes[cible.id].k;
  if (k >= 0 && siloPret(r, k) >= 0) lancerBombe(r, arme, k);
}

// Un bot ne fait presque rien : il grignote les terres libres et, rarement, se chamaille avec un autre bot.
// Il n'attaque jamais un vrai pays.
function penserBotNul(r) {
  const t = r.troupes, max = r.max;
  if (t < max * 0.3) return;
  const contacts = contactsDe(r);
  if (contacts.has(-1)) {
    if (!r.attaques.some((a) => a.cible === -1)) lancerAttaque(r, -1, t * (0.12 + G.rnd() * 0.12));
    return;
  }
  if (enTreve() || G.rnd() > 0.15) return;
  const autres = [...contacts.keys()].filter((o) => o >= 0 && G.j[o].type === 'bot' && G.j[o].vivant && !r.attaques.some((a) => a.cible === o));
  if (autres.length) lancerAttaque(r, autres[Math.floor(G.rnd() * autres.length)], t * 0.3);
}

function penserBot(r) {
  if (r.type === 'bot') { penserBotNul(r); return; }
  const d = G.diff, max = r.max, t = r.troupes, contacts = contactsDe(r);
  // après 4 minutes, les pays deviennent de plus en plus offensifs : la partie ne s'enlise pas
  const furie = 1 + Math.min(0.8, Math.max(0, G.temps - 240) / 600);
  const enCours = (c) => r.attaques.some((a) => a.cible === c);
  if (r.type === 'nation') { construireIA(r, contacts); bombeIA(r); }
  else if (r.or > prixDe(r, 'ville') && r.cases > 60 && G.rnd() < 0.3) { const k = trouverCase(r, (c) => G.dBord[c] >= 2 && libreDeBatiments(c)); if (k >= 0) batir(r, 'ville', k); }
  // diplomatie
  if (r.type === 'nation' && G.rnd() < 0.08) {
    const voisinsListe = [...contacts.keys()].filter((o) => o >= 0 && !allies(r.id, o) && G.j[o].vivant);
    const o = voisinsListe[Math.floor(G.rnd() * voisinsListe.length)];
    if (o !== undefined && rel(r.id, o) > 12 && !enConflit(r.id, o, 90)) {
      if (G.j[o].humain) { if (G.temps - (r.derniereDemande[o] || -1e9) > 150) { r.derniereDemande[o] = G.temps; if (!G.demo) demandeAlliance(r.id); } }
      else if (accepte(o, r.id)) allier(r.id, o);
    }
  }
  if (d.trahison && r.type === 'nation' && G.rnd() < d.trahison) {
    for (const [o] of contacts) if (o >= 0 && allies(r.id, o) && t > G.j[o].troupes * 2.5) { rompre(r.id, o); break; }
  }
  if (t < max * 0.22) return;
  // 1. s'étendre dans les terres libres
  if (contacts.has(-1) && t > max * 0.3) {
    if (!enCours(-1)) lancerAttaque(r, -1, t * (0.22 + G.rnd() * 0.18));
    if (G.rnd() < 0.7) return;
  }
  // 2. attaquer un voisin
  const surJoueur = G.j.filter((x) => x.vivant && x.attaques.some((a) => a.cible === 0)).length;
  let meilleur = null, note = -Infinity;
  for (const [id, n] of contacts) {
    if (id < 0) continue;
    const e = G.j[id];
    if (!e.vivant || allies(r.id, id)) continue;
    if (e.humain && surJoueur >= d.surJoueur && !enCours(0)) continue;
    const force = t / Math.max(1, e.troupes);
    const ordre = G.cible === id && allies(r.id, 0) ? 1.6 : 0; // le joueur a désigné cette cible à ses alliés
    const v = ordre + force * 1.4 - rel(r.id, id) / 60 + (traitre(e) ? 0.6 : 0) + (e.type === 'micro' ? 0.5 : e.type === 'bot' ? 1 : 0) + (e.cases <= PETIT_PAYS * 3 ? 0.4 : 0) - 0.2 * Math.min(4, e.nb.base) + Math.min(1, n / 60) * 0.3
      - (e.humain ? d.repit : 0) + G.rnd() * 0.5;
    if (v > note) { note = v; meilleur = e; }
  }
  const pret = t > max * Math.max(0.35, 0.62 - 0.14 * d.agress * r.caractere * furie) || t > max * 0.95;
  if (meilleur && pret && !enTreve() && note > 1.25 / (d.agress * r.caractere * furie) && !enCours(meilleur.id)) {
    lancerAttaque(r, meilleur.id, t * Math.min(0.6, 0.3 + 0.12 * d.agress * furie + G.rnd() * 0.12));
    return;
  }
  // 3. plus de place : traverser la mer
  if (!contacts.has(-1) && r.type === 'nation' && t > max * 0.5 && r.nb.transport < 2 && G.rnd() < 0.3) {
    const c = G.carte, L = G.L, cx = r.sx / r.cases, cy = r.sy / r.cases, R = Math.min(L * 0.35, 60 + Math.sqrt(r.cases) * 2.5);
    let choix = -1, mieux = 1;
    for (let e = 0; e < 70; e++) {
      const k = c.cotes[Math.floor(G.rnd() * c.cotes.length)];
      const x = k % L, y = (k - x) / L;
      if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) continue;
      const p = G.own[k];
      if (p === r.id || (p >= 0 && (allies(r.id, p) || enTreve()))) continue;
      const v = p < 0 ? (climat(G.ter[k]) === 3 ? 2 : 3.2) : t / Math.max(1, G.j[p].troupes) - (G.j[p].humain ? d.repit : 0);
      if (v > mieux) { mieux = v; choix = k; }
    }
    if (choix >= 0) envoyerBateau(r, choix, t * 0.35);
  }
}

function penserBots(dt) {
  for (const r of G.j) {
    if (r.humain || !r.vivant || !r.place) continue;
    if ((r.reflexion -= dt) > 0) continue;
    r.reflexion = G.diff.reflexion * (r.type === 'bot' ? 2.5 : r.type === 'micro' ? 1.5 : 1) * (0.6 + G.rnd() * 0.8);
    penserBot(r);
  }
}

// ==================== MISE À JOUR ====================
function miseAJour(dt) {
  if (G.phase === 'depart') {
    G.compte -= dt;
    if (G.compte <= 0) commencer();
    return;
  }
  const avant = G.temps;
  G.temps += dt;
  if (avant < G.diff.treve && G.temps >= G.diff.treve && !G.demo) { annonce('Fin de la trêve : les nations peuvent s’attaquer !', 'mal', true); Son.jouer('alerte'); }
  const PR = window.__prof, T = PR ? performance.now() : 0;
  economie(dt);
  const T1 = PR ? performance.now() : 0;
  penserBots(dt);
  const T2 = PR ? performance.now() : 0;
  avancerAttaques();
  const T3 = PR ? performance.now() : 0;
  if (PR) { PR.eco = (PR.eco || 0) + T1 - T; PR.bots = (PR.bots || 0) + T2 - T1; PR.att = (PR.att || 0) + T3 - T2; }
  traiterDemandes();
  for (const u of G.unites) {
    if (u.mort) continue;
    if (u.type === 'transport' && !u.retour && !G.j[u.j].humain) { const p = G.own[u.cible]; if (p === u.j || (p >= 0 && allies(u.j, p))) rappelerBateau(u); }
    if (u.type === 'navire') avancerNavire(u, dt);
    else if (u.type === 'bombe') avancerBombe(u, dt);
    else {
      u.pos += u.vitesse * dt;
      if (u.pos >= u.chemin.length - 1) {
        u.mort = true;
        if (u.type === 'transport' && u.retour) { G.j[u.j].nb.transport--; if (G.j[u.j].vivant) G.j[u.j].troupes += u.troupes; }
        else if (u.type === 'transport') debarquer(u);
        else {
          const a = G.own[u.depart], b = G.own[u.arrivee], bb = G.bat.get(u.arrivee);
          if (bb && bb.type === 'port' && b >= 0) {
            G.j[b].or += u.valeur;
            if (a >= 0) G.j[a].or += u.valeur;
            if (a === 0 || b === 0) G.stats.commerce += u.valeur;
          }
        }
      }
    }
  }
  if (G.unites.some((u) => u.mort)) G.unites = G.unites.filter((u) => !u.mort);
  for (const b of G.bat.values()) if (b.recharge > 0) b.recharge -= dt;
  const T4 = PR ? performance.now() : 0;
  commerce(dt);
  const ch = G.chronos;
  const T5 = PR ? performance.now() : 0;
  if ((ch.relations -= dt) <= 0) { ch.relations = 1; majRelations(1); radiations(); }
  const T6 = PR ? performance.now() : 0;
  if ((ch.enclaves -= dt) <= 0) { ch.enclaves = 4; annexerEnclaves(); }
  const T7 = PR ? performance.now() : 0;
  if (PR) { PR.unites = (PR.unites || 0) + T4 - T3; PR.com = (PR.com || 0) + T5 - T4; PR.rel = (PR.rel || 0) + T6 - T5; PR.encl = (PR.encl || 0) + T7 - T6; }
  if ((ch.fin -= dt) <= 0) { ch.fin = 1; verifierFin(); }
  if ((G.chronoHisto -= dt) <= 0 && !G.demo) {
    G.chronoHisto = 5;
    let chef = 0;
    for (const r of G.j) if (r.vivant && !r.humain && r.cases > chef) chef = r.cases;
    const moi = G.j[0].vivant ? G.j[0].cases : 0;
    G.histo.push([moi / G.carte.terres, chef / G.carte.terres]);
    G.stats.pic = Math.max(G.stats.pic, moi / G.carte.terres);
  }
  if (G.eclats.length) {
    // le scintillement s'estompe : on repeint ces cases à chaque pas jusqu'à ce qu'il soit fini
    let i = G.iEclat;
    for (let n = i; n < G.eclats.length; n++) salir(G.eclats[n]);
    while (i < G.eclats.length && G.eclat[G.eclats[i]] <= G.temps) i++;
    if (i > 5000 || i >= G.eclats.length) { G.eclats = G.eclats.slice(i); i = 0; }
    G.iEclat = i;
  }
  if (G.cible >= 0 && !G.j[G.cible].vivant) G.cible = -1;
  if (!G.demo && G.phase === 'jeu') verifierMission();
  if (G.emojis.length && G.emojis[0].fin < G.temps) G.emojis = G.emojis.filter((e) => e.fin >= G.temps);
}
function radiations() {
  if (!G.irrListe.length) return;
  G.irrListe = G.irrListe.filter((k) => {
    G.irr[k] = Math.max(0, G.irr[k] - 5);
    salir(k);
    return G.irr[k] > 0;
  });
}
function verifierFin() {
  if (G.demo || G.fini || G.libre) return;
  const moi = G.j[0];
  const autres = G.j.filter((r) => r.vivant && r.place && !r.humain && r.type !== 'bot');
  if (moi.vivant && (moi.cases >= G.carte.terres * VICTOIRE || !autres.length)) { finPartie(true); return; }
  const chef = autres.find((r) => r.cases >= G.carte.terres * VICTOIRE);
  if (chef) { annonce(chef.nom + ' contrôle désormais ' + pct(chef.cases / G.carte.terres) + ' des terres.', 'mal', true); finPartie(false, chef); }
}

// ==================== ANNONCES ====================
function annonce(txt, genre, flash, actions, dureeVie) {
  if (!G || G.demo) return null;
  const zone = $('evenements');
  const e = el('div', { classe: 'evt ' + (genre || '') }, [flash ? el('span', { classe: 'flash', texte: 'FLASH' }) : null, document.createTextNode(txt)]);
  if (actions) {
    e.append(el('div', { classe: 'actions' }, actions.map((a) => el('button', { type: 'button', classe: a.oui ? 'oui' : '', texte: a.texte, onclick: () => { a.fn(); e.remove(); Son.jouer('clic'); } }))));
  }
  zone.prepend(e);
  while (zone.children.length > 5) zone.lastChild.remove();
  setTimeout(() => e.remove(), (dureeVie || (actions ? 20 : 8)) * 1000);
  return e;
}
function demandeAlliance(de) {
  const r = G.j[de];
  emoji(de, '🙏', 0, true);
  annonce(r.nom + ' te propose une alliance.', 'info', false, [
    { texte: 'Accepter', oui: true, fn: () => { if (r.vivant && G.j[0].vivant) allier(0, de); } },
    { texte: 'Refuser', fn: () => changerRel(de, 0, -10) }
  ], 20);
  Son.jouer('alliance');
}
function effet(k, rgb, vie) { G.effets.push({ type: 'onde', k, rgb, vie: vie || 0.8, max: vie || 0.8 }); }

// ==================== FIN DE PARTIE ====================
const rang = (r) => { let n = 0; for (const o of G.j) if (o.vivant && o.cases > r.cases) n++; return n; };
function finPartie(victoire, chef) {
  if (G.fini || G.demo) return;
  G.fini = true;
  G.mode = null;
  const moi = G.j[0], part = moi.cases / G.carte.terres;
  const st = sauvegarde.stats;
  st.parties++;
  if (victoire) st.victoires++;
  st.meilleur = Math.max(st.meilleur, Math.round(part * 100));
  st.vaincus += G.stats.vaincus;
  enregistrer();
  $('finTitre').textContent = victoire ? 'Victoire !' : moi.vivant ? 'Partie perdue' : 'Ta nation est tombée';
  $('finSous').textContent = victoire
    ? moi.nom + ' domine ' + G.carte.nom.replace(/^L[ae’]\s?/, (s) => s.toLowerCase()) + '.'
    : chef ? chef.nom + ' a pris le contrôle de ' + pct(chef.cases / G.carte.terres) + ' des terres.'
      : (moi.tueur >= 0 ? 'Conquise par ' + G.j[moi.tueur].nom + '. ' : '') + 'Astuce : grandis vite pendant la trêve, garde des troupes en réserve et pose des bases militaires aux frontières.';
  G.stats.pic = Math.max(G.stats.pic, part);
  G.histo.push([moi.vivant ? part : 0, Math.max(0, ...G.j.filter((r) => r.vivant && !r.humain).map((r) => r.cases / G.carte.terres))]);
  $('finStats').replaceChildren(...[
    [pct(part), 'des terres'], [pct(G.stats.pic), 'au plus haut'], [moi.vivant ? rangTxt(moi) : '—', 'au classement'],
    [String(G.stats.vaincus), 'nations vaincues'], [duree(G.temps), 'de partie'], [fmt(G.stats.commerce), 'or du commerce']
  ].map(([v, l]) => el('div', { classe: 'stat' }, [el('b', { texte: v }), el('span', { texte: l })])));
  dessinerCourbe(moi);
  $('btnObserver').textContent = victoire ? 'Continuer à jouer' : 'Observer la suite';
  $('fin').hidden = false;
  $('btnRejouer').focus();
  Son.jouer(victoire ? 'victoire' : 'defaite');
}

// Courbe de la partie : ta part des terres (ta couleur) face au pays en tête (gris)
function dessinerCourbe(moi) {
  const cv2 = $('finCourbe'), h = G.histo;
  if (!cv2 || h.length < 2) { if (cv2) cv2.hidden = true; return; }
  cv2.hidden = false;
  const pastilleToi = document.querySelector('.legende-courbe .toi');
  if (pastilleToi) pastilleToi.style.background = moi.couleur;
  const r = Math.min(2, window.devicePixelRatio || 1), W = cv2.clientWidth || 560, H = 120;
  cv2.width = W * r; cv2.height = H * r;
  const g = cv2.getContext('2d');
  g.scale(r, r);
  const haut = Math.max(0.25, ...h.map((v) => Math.max(v[0], v[1]))) * 1.1, m = 8;
  const X = (i) => m + i / (h.length - 1) * (W - 2 * m), Y = (v) => H - m - v / haut * (H - 2 * m);
  g.font = '700 11px ' + POLICE; g.fillStyle = 'rgba(200,215,230,.6)';
  for (const v of [0.25, 0.5, 0.8]) {
    if (v > haut) continue;
    g.beginPath(); g.moveTo(m, Y(v)); g.lineTo(W - m, Y(v));
    g.strokeStyle = v === 0.8 ? 'rgba(255,207,74,.5)' : 'rgba(255,255,255,.08)'; g.setLineDash(v === 0.8 ? [5, 4] : []); g.lineWidth = 1; g.stroke(); g.setLineDash([]);
    g.fillText(Math.round(v * 100) + ' %', m + 2, Y(v) - 4);
  }
  const ligne = (idx, coul, larg) => {
    g.beginPath(); h.forEach((v, i) => (i ? g.lineTo(X(i), Y(v[idx])) : g.moveTo(X(i), Y(v[idx]))));
    g.strokeStyle = coul; g.lineWidth = larg; g.lineJoin = 'round'; g.stroke();
  };
  ligne(1, 'rgba(170,180,195,.75)', 2);
  ligne(0, moi.couleur, 3);
}

// ==================== LE DESSIN ====================
const cv = $('carte');
const ctx = cv.getContext('2d');
let image = null, imgData = null, imgCtx = null;
const cam = { s: 1, ox: 0, oy: 0, min: 1 };
let dpr = 1;

function peindreCase(k) {
  const d = imgData.data, i = k * 4, f = G.carte.fond, p = G.own[k];
  let r = f[i], g = f[i + 1], b = f[i + 2];
  if (p >= 0) {
    const j = G.j[p];
    let bord = false;
    const L = G.L, x = k % L;
    if ((x > 0 && G.own[k - 1] !== p) || (x < L - 1 && G.own[k + 1] !== p) || (k >= L && G.own[k - L] !== p) || (k < G.N - L && G.own[k + L] !== p)) bord = true;
    if (bord) {
      const c = G.surligne === p ? j.clairRgb : traitre(j) && ((x + ((k / L) | 0)) & 2) ? [255, 70, 70] : j.bordRgb;
      r = c[0]; g = c[1]; b = c[2];
    } else {
      // la teinte du pays recouvre le sol à 55 %, et 70 % sur la rangée juste à l'intérieur de la frontière
      const y = (k - x) / L;
      const interieur = (x > 1 && G.own[k - 2] !== p) || (x < L - 2 && G.own[k + 2] !== p) || (y > 1 && G.own[k - 2 * L] !== p) || (y < G.H - 2 && G.own[k + 2 * L] !== p);
      const a = interieur ? 0.7 : 0.55;
      r = r * (1 - a) + j.rgb[0] * a; g = g * (1 - a) + j.rgb[1] * a; b = b * (1 - a) + j.rgb[2] * a;
    }
  }
  if (p >= 0 && G.eclat[k] > G.temps) {
    const a = 0.55 * (G.eclat[k] - G.temps) / 0.7, c = G.eclatType[k] === 1 ? [255, 255, 235] : [255, 70, 70];
    r = r * (1 - a) + c[0] * a; g = g * (1 - a) + c[1] * a; b = b * (1 - a) + c[2] * a;
  }
  const irr = G.irr[k];
  if (irr) { const a = irr / 255 * 0.65; r = r * (1 - a) + 92 * a; g = g * (1 - a) + 118 * a; b = b * (1 - a) + 52 * a; }
  d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
}
function peindre() {
  if (!image || image.width !== G.L || image.height !== G.H) {
    image = document.createElement('canvas');
    image.width = G.L; image.height = G.H;
    imgCtx = image.getContext('2d');
    imgData = imgCtx.createImageData(G.L, G.H);
    G.toutRepeindre = true;
  }
  if (G.toutRepeindre) {
    for (let k = 0; k < G.N; k++) peindreCase(k);
    for (let i = 0; i < G.nbSale; i++) G.sale[G.file[i]] = 0;
    G.nbSale = 0;
    G.toutRepeindre = false;
    imgCtx.putImageData(imgData, 0, 0);
    return;
  }
  if (!G.nbSale) return;
  let x0 = G.L, y0 = G.H, x1 = -1, y1 = -1;
  for (let i = 0; i < G.nbSale; i++) {
    const k = G.file[i];
    G.sale[k] = 0;
    peindreCase(k);
    const x = k % G.L, y = (k - x) / G.L;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  G.nbSale = 0;
  imgCtx.putImageData(imgData, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
function surligner(p) {
  if (G.surligne === p) return;
  for (const q of [G.surligne, p]) if (q >= 0 && G.j[q]) for (const k of tousLesBords(q)) salir(k);
  G.surligne = p;
}
// bords « visibles » (y compris la côte) d'un pays : on repeint simplement toutes ses cases de bord et ses côtes proches
function tousLesBords(p) {
  const r = G.j[p], res = listeBord(r).slice();
  if (r.cases < 30000) {
    const c = G.carte.cotes;
    for (let i = 0; i < c.length; i++) if (G.own[c[i]] === p) res.push(c[i]);
  }
  return res;
}

// Où écrire le nom de chaque nation : la case la plus éloignée de ses frontières
function calculerEtiquettes() {
  const N = G.N, L = G.L, own = G.own, d = G.dBord;
  for (let k = 0; k < N; k++) {
    const p = own[k];
    if (p < 0) { d[k] = 0; continue; }
    const x = k % L;
    d[k] = (x > 0 && own[k - 1] !== p) || (x < L - 1 && own[k + 1] !== p) || (k >= L && own[k - L] !== p) || (k < N - L && own[k + L] !== p) ? 1 : 1e6;
  }
  for (let k = L + 1; k < N; k++) {
    if (d[k] <= 1) continue;
    let v = d[k];
    const a = d[k - 1] + 1, b = d[k - L] + 1, c = d[k - L - 1] + 1.41, e = d[k - L + 1] + 1.41;
    if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (e < v) v = e;
    d[k] = v;
  }
  for (let k = N - L - 2; k >= 0; k--) {
    if (d[k] <= 1) continue;
    let v = d[k];
    const a = d[k + 1] + 1, b = d[k + L] + 1, c = d[k + L + 1] + 1.41, e = d[k + L - 1] + 1.41;
    if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (e < v) v = e;
    d[k] = v;
  }
  const meilleur = G.etiquettes = new Array(G.j.length);
  for (let k = 0; k < N; k++) {
    const p = own[k];
    if (p < 0) continue;
    const m = meilleur[p];
    if (!m || d[k] > m.d) meilleur[p] = { k, d: d[k] };
  }
}

function ajusterCanvas() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(200, Math.round(window.innerWidth * dpr)), h = Math.max(150, Math.round(window.innerHeight * dpr));
  if (cv.width !== w || cv.height !== h) {
    const ancien = cv.width;
    cv.width = w; cv.height = h;
    if (G) { calculerMin(); if (!ancien || cam.s < cam.min) recentrer(); else bornerCamera(); }
  }
}
function calculerMin() { cam.min = Math.min(cv.width / G.L, cv.height / G.H) * 0.95; }
function recentrer() {
  if (!G) return;
  calculerMin();
  cam.s = cam.min;
  cam.ox = (cv.width - G.L * cam.s) / 2;
  cam.oy = (cv.height - G.H * cam.s) / 2;
}
function bornerCamera() {
  cam.s = borne(cam.s, cam.min, cam.min * 40);
  const mw = G.L * cam.s, mh = G.H * cam.s, marge = 120 * dpr;
  cam.ox = mw <= cv.width ? (cv.width - mw) / 2 : borne(cam.ox, cv.width - mw - marge, marge);
  cam.oy = mh <= cv.height ? (cv.height - mh) / 2 : borne(cam.oy, cv.height - mh - marge, marge);
}
function zoomer(f, px, py) {
  const s0 = cam.s;
  cam.s = borne(cam.s * f, cam.min, cam.min * 40);
  const k = cam.s / s0;
  cam.ox = px - (px - cam.ox) * k;
  cam.oy = py - (py - cam.oy) * k;
  bornerCamera();
}
function viserCase(k, zoom) {
  const [x, y] = xy(k);
  if (zoom) cam.s = Math.max(cam.s, cam.min * zoom);
  cam.ox = cv.width / 2 - (x + 0.5) * cam.s;
  cam.oy = cv.height / 2 - (y + 0.5) * cam.s;
  bornerCamera();
}
const versEcran = (x, y) => [cam.ox + x * cam.s, cam.oy + y * cam.s];
function caseSous(px, py) {
  const x = Math.floor((px - cam.ox) / cam.s), y = Math.floor((py - cam.oy) / cam.s);
  return x < 0 || y < 0 || x >= G.L || y >= G.H ? -1 : y * G.L + x;
}

// Pastilles des bâtiments, mises en cache par type, couleur et taille
const cachePastilles = new Map();
function pastille(type, rgb, t) {
  t = Math.max(8, Math.round(t));
  const cle = type + rgb.join() + t;
  let c = cachePastilles.get(cle);
  if (c) return c;
  if (cachePastilles.size > 600) cachePastilles.clear();
  c = document.createElement('canvas');
  c.width = c.height = t + 4;
  const g = c.getContext('2d'), m = (t + 4) / 2;
  g.beginPath(); g.arc(m, m, t / 2, 0, TAU);
  g.fillStyle = rgba(rgb.map((v) => v * 0.45), 1); g.fill();
  g.lineWidth = Math.max(1, t / 12); g.strokeStyle = '#fff'; g.stroke();
  g.translate(m - t * 0.32, m - t * 0.32);
  g.scale(t * 0.64 / 24, t * 0.64 / 24);
  g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff';
  g.stroke(chemin(type));
  cachePastilles.set(cle, c);
  return c;
}

function dessinerBateau(c, x, y, angle, t, rgb, type) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(t / 10, t / 10);
  c.beginPath();
  if (type === 'navire') { c.moveTo(-9, -2.6); c.lineTo(6, -2.6); c.lineTo(10, 0); c.lineTo(6, 2.6); c.lineTo(-9, 2.6); c.closePath(); }
  else if (type === 'commerce') { c.moveTo(-6, -2.2); c.lineTo(4, -2.2); c.lineTo(7, 0); c.lineTo(4, 2.2); c.lineTo(-6, 2.2); c.closePath(); }
  else { c.moveTo(-6, -2.6); c.lineTo(3, -2.6); c.lineTo(7, 0); c.lineTo(3, 2.6); c.lineTo(-6, 2.6); c.closePath(); }
  c.fillStyle = type === 'commerce' ? '#f2e6c9' : type === 'navire' ? '#55606e' : rgba(rgb, 1);
  c.fill();
  c.lineWidth = 1.1; c.strokeStyle = 'rgba(0,0,0,.75)'; c.stroke();
  if (type !== 'transport') { c.fillStyle = rgba(rgb, 1); c.fillRect(-4, -1.3, type === 'navire' ? 7 : 5, 2.6); }
  c.restore();
}

function dessiner(horloge) {
  const c = ctx, W = cv.width, H = cv.height;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#0c1d30';
  c.fillRect(0, 0, W, H);
  if (!G) return;
  peindre();
  c.imageSmoothingEnabled = false;
  c.drawImage(image, cam.ox, cam.oy, G.L * cam.s, G.H * cam.s);
  const visible = (x, y, m) => x > -m && y > -m && x < W + m && y < H + m;

  // bâtiments
  const tB = borne(cam.s * 3.4, 9 * dpr, 30 * dpr);
  const montrerTout = cam.s >= 1.6 * dpr;
  for (const [k, b] of G.bat) {
    const p = G.own[k];
    if (p < 0) continue;
    // vue d'ensemble : seulement tes bâtiments et les silos de tes ennemis
    if (!montrerTout && p !== 0 && !(b.type === 'silo' && hostile(p, 0))) continue;
    const [x, y] = versEcran(k % G.L + 0.5, ((k / G.L) | 0) + 0.5);
    if (!visible(x, y, 40)) continue;
    const img = pastille(b.type, G.j[p].rgb, montrerTout ? tB : tB * 0.8);
    c.drawImage(img, x - img.width / 2, y - img.height / 2);
    if (b.recharge > 0 && (b.type === 'silo' || b.type === 'sam')) {
      c.beginPath(); c.arc(x, y, img.width / 2, -Math.PI / 2, -Math.PI / 2 + TAU * borne(1 - b.recharge / (b.rmax || (b.type === 'silo' ? 20 : 12)), 0, 1));
      c.strokeStyle = 'rgba(255,207,74,.9)'; c.lineWidth = 2 * dpr; c.stroke();
    }
    // niveau : une pastille dorée en bas à droite à partir du niveau 2
    const n = niv(b);
    if (n > 1) {
      const rr = Math.max(6 * dpr, img.width * 0.26), bx = x + img.width * 0.36, by = y + img.height * 0.36;
      c.beginPath(); c.arc(bx, by, rr, 0, TAU); c.fillStyle = '#ffcf4a'; c.fill();
      c.lineWidth = 1.2 * dpr; c.strokeStyle = '#10202f'; c.stroke();
      c.fillStyle = '#10202f'; c.font = '800 ' + Math.round(rr * 1.3) + 'px ' + POLICE; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(n), bx, by + dpr * 0.5);
    }
  }
  // unités
  const tU = borne(cam.s * 2.4, 7 * dpr, 22 * dpr);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const u of G.unites) {
    if (u.mort) continue;
    if (u.type === 'bombe') continue;
    let x, y, ang = 0;
    if (u.type === 'navire') {
      const [a, b] = xy(u.k);
      x = a; y = b;
      if (u.chemin && u.pos < u.chemin.length - 1) { const [nx, ny] = xy(u.chemin[Math.min(u.chemin.length - 1, Math.floor(u.pos) + 1)]); ang = Math.atan2(ny - y, nx - x); u.ang = ang; } else ang = u.ang || 0;
    } else {
      const i = Math.floor(u.pos), f = u.pos - i, k0 = u.chemin[Math.min(i, u.chemin.length - 1)], k1 = u.chemin[Math.min(u.chemin.length - 1, i + 1)];
      const [x0, y0] = xy(k0), [x1, y1] = xy(k1);
      x = x0 + (x1 - x0) * f; y = y0 + (y1 - y0) * f;
      ang = Math.atan2(y1 - y0, x1 - x0);
    }
    const [sx, sy] = versEcran(x + 0.5, y + 0.5);
    if (!visible(sx, sy, 30)) continue;
    const j = G.j[u.j];
    if (u.chemin && u.type === 'transport' && cam.s > 0.8 * dpr) {
      const i0 = Math.floor(u.pos), lg = 14;
      c.lineCap = 'round';
      let [px, py] = [sx, sy];
      for (let n = 0; n < lg && i0 - n >= 0; n++) {
        const [qx, qy] = xy(u.chemin[i0 - n]);
        const [ex, ey] = versEcran(qx + 0.5, qy + 0.5);
        c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey);
        c.strokeStyle = 'rgba(' + j.rgb[0] + ',' + j.rgb[1] + ',' + j.rgb[2] + ',' + (0.55 * (1 - n / lg)) + ')';
        c.lineWidth = Math.max(1, cam.s * 0.6 * (1 - n / lg)); c.stroke();
        px = ex; py = ey;
      }
    }
    dessinerBateau(c, sx, sy, ang, u.type === 'navire' ? tU * 1.25 : u.type === 'commerce' ? tU * 0.8 : tU, j.rgb, u.type);
    if (u.type === 'transport' && cam.s > 2 * dpr) {
      c.font = '700 ' + Math.round(10 * dpr) + 'px ' + POLICE;
      c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(court(u.troupes), sx, sy - tU * 0.9);
      c.fillStyle = '#fff'; c.fillText(court(u.troupes), sx, sy - tU * 0.9);
    }
    if (u.type === 'navire' && u.pv < 100) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(sx - 10 * dpr, sy + tU * 0.8, 20 * dpr, 3 * dpr); c.fillStyle = '#35d68f'; c.fillRect(sx - 10 * dpr, sy + tU * 0.8, 20 * dpr * u.pv / 100, 3 * dpr); }
  }
  // effets
  for (const e of G.effets) {
    const f = 1 - e.vie / e.max;
    if (e.type === 'onde') {
      const [x, y] = versEcran(e.k % G.L + 0.5, ((e.k / G.L) | 0) + 0.5);
      c.beginPath(); c.arc(x, y, (5 + f * 26) * dpr, 0, TAU);
      c.strokeStyle = rgba(e.rgb, 1 - f); c.lineWidth = 3 * dpr; c.stroke();
    } else if (e.type === 'tir') {
      const [ax, ay] = xy(e.a), [bx, by] = xy(e.b);
      const [x0, y0] = versEcran(ax + 0.5, ay + 0.5), [x1, y1] = versEcran(bx + 0.5, by + 0.5);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
      c.strokeStyle = 'rgba(255,230,120,' + (1 - f) + ')'; c.lineWidth = 2 * dpr; c.stroke();
    } else if (e.type === 'boum') {
      const [x, y] = versEcran(e.x + 0.5, e.y + 0.5), R = e.r * cam.s;
      const g = c.createRadialGradient(x, y, 0, x, y, R * (0.4 + f * 0.9));
      g.addColorStop(0, 'rgba(255,255,230,' + (1 - f) + ')');
      g.addColorStop(0.35, 'rgba(255,170,60,' + (0.9 * (1 - f)) + ')');
      g.addColorStop(1, 'rgba(200,40,20,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R * (0.4 + f * 0.9), 0, TAU); c.fill();
      c.beginPath(); c.arc(x, y, R * (0.2 + f * 1.4), 0, TAU); c.strokeStyle = 'rgba(255,240,200,' + (1 - f) * 0.8 + ')'; c.lineWidth = 3 * dpr; c.stroke();
    } else if (e.type === 'interception') {
      const [x, y] = versEcran(e.x + 0.5, e.y + 0.5);
      if (f < 0.3) { const [sx, sy] = versEcran(e.xs + 0.5, e.ys + 0.5); c.beginPath(); c.moveTo(sx, sy); c.lineTo(x, y); c.strokeStyle = 'rgba(120,220,255,.9)'; c.lineWidth = 2 * dpr; c.stroke(); }
      c.beginPath(); c.arc(x, y, (4 + f * 20) * dpr, 0, TAU); c.fillStyle = 'rgba(255,220,140,' + (1 - f) * 0.8 + ')'; c.fill();
    }
  }
  // bombes en vol et zones visées
  for (const u of G.unites) {
    if (u.mort || u.type !== 'bombe') continue;
    const f = u.t / u.duree, R = OBJETS[u.arme].rayon * cam.s;
    const [tx, ty] = versEcran(u.x1 + 0.5, u.y1 + 0.5);
    c.beginPath(); c.arc(tx, ty, R, 0, TAU);
    c.fillStyle = 'rgba(255,60,60,' + (0.08 + 0.08 * Math.sin(horloge * 8)) + ')'; c.fill();
    c.setLineDash([6 * dpr, 5 * dpr]); c.strokeStyle = 'rgba(255,90,95,.9)'; c.lineWidth = 2 * dpr; c.stroke(); c.setLineDash([]);
    c.beginPath();
    for (let i = 0; i <= 20; i++) { const [px, py] = posBombe(u, Math.min(f, i / 20 * f)); const [sx, sy] = versEcran(px + 0.5, py + 0.5); if (i) c.lineTo(sx, sy); else c.moveTo(sx, sy); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5 * dpr; c.stroke();
    const [px, py] = posBombe(u, f), [sx, sy] = versEcran(px + 0.5, py + 0.5);
    c.beginPath(); c.arc(sx, sy, 4 * dpr, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(sx, sy, 7 * dpr, 0, TAU); c.strokeStyle = '#ff5a5f'; c.lineWidth = 2 * dpr; c.stroke();
  }
  // repère « TOI » pendant le choix du départ, puis 4 s après la touche H (bouton maison) ou C : on voit tout de suite où est sa nation
  const moiJ = G.j[0];
  if (!G.demo && moiJ.vivant && moiJ.place && moiJ.capitale >= 0 && (G.phase === 'depart' || horloge < voirMoiJusque)) {
    const [x, y] = versEcran(moiJ.capitale % G.L + 0.5, ((moiJ.capitale / G.L) | 0) + 0.5);
    const f = (horloge * 0.8) % 1;
    for (const d of [0, 0.5]) {
      const g = (f + d) % 1;
      c.beginPath(); c.arc(x, y, (10 + g * 46) * dpr, 0, TAU);
      c.strokeStyle = 'rgba(255,211,90,' + (1 - g) + ')'; c.lineWidth = 3 * dpr; c.stroke();
    }
    c.font = '800 ' + Math.round(13 * dpr) + 'px ' + POLICE;
    const w = c.measureText('TOI').width + 14 * dpr, h = 22 * dpr, by = y - 48 * dpr;
    c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, by, w, h, 6 * dpr); else c.rect(x - w / 2, by, w, h);
    c.fillStyle = '#ffd35a'; c.fill();
    c.beginPath(); c.moveTo(x - 6 * dpr, by + h); c.lineTo(x, by + h + 7 * dpr); c.lineTo(x + 6 * dpr, by + h); c.fill();
    c.fillStyle = '#10202f'; c.fillText('TOI', x, by + h / 2 + dpr);
  }
  // capitales : une étoile (la tienne toujours, les autres quand on zoome)
  for (const r of G.j) {
    if (!r.vivant || r.capitale < 0 || G.own[r.capitale] !== r.id || (!r.humain && cam.s < 1.6 * dpr)) continue;
    const [x, y] = versEcran(r.capitale % G.L + 0.5, ((r.capitale / G.L) | 0) + 0.5);
    if (!visible(x, y, 20)) continue;
    const R = borne(cam.s * 2.2, 6 * dpr, 13 * dpr);
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.45 : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = '#ffd35a'; c.fill(); c.lineWidth = 1.6 * dpr; c.strokeStyle = rgba(r.bordRgb, 1); c.stroke();
  }
  // la cible désignée à tes alliés
  if (G.cible >= 0 && G.etiquettes[G.cible] && !G.demo) {
    const e = G.etiquettes[G.cible], [x, y] = versEcran(e.k % G.L + 0.5, ((e.k / G.L) | 0) + 0.5);
    const R = Math.max(18 * dpr, Math.min(70 * dpr, e.d * cam.s * 0.9)), a = horloge * 1.2;
    c.save(); c.translate(x, y); c.rotate(a);
    c.strokeStyle = 'rgba(255,90,95,.95)'; c.lineWidth = 2.5 * dpr;
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(R - 7 * dpr, 0); c.lineTo(R + 9 * dpr, 0); c.stroke(); }
    c.restore();
  }
  // noms et troupes
  c.lineJoin = 'round';
  for (const r of G.j) {
    const e = G.etiquettes[r.id];
    if (!r.vivant || !e || r.cases < 4) continue;
    const rayon = e.d * cam.s;
    const fs = Math.min(rayon * 0.75, rayon * 3.2 / Math.max(4, r.nom.length * 0.56), 46 * dpr);
    if (fs < 8 * dpr) continue;
    const [x, y] = versEcran(e.k % G.L + 0.5, ((e.k / G.L) | 0) + 0.5);
    if (!visible(x, y, 300)) continue;
    c.font = '700 ' + Math.round(fs) + 'px ' + POLICE_T;
    c.lineWidth = Math.max(2, fs / 5); c.strokeStyle = 'rgba(0,0,0,.55)';
    c.strokeText(r.nom, x, y - fs * 0.32);
    c.fillStyle = r.humain ? '#ffffff' : 'rgba(255,255,255,.92)';
    c.fillText(r.nom, x, y - fs * 0.32);
    const f2 = Math.round(fs * 0.72);
    c.font = '700 ' + f2 + 'px ' + POLICE;
    const txt = court(r.troupes);
    c.lineWidth = Math.max(2, f2 / 4.5);
    c.strokeText(txt, x, y + fs * 0.52);
    c.fillStyle = allies(0, r.id) ? '#9dffcf' : r.humain ? '#ffe9a0' : '#fff';
    c.fillText(txt, x, y + fs * 0.52);
    if (traitre(r) && fs > 12 * dpr) {
      c.font = '800 ' + Math.round(f2 * 0.7) + 'px ' + POLICE;
      c.fillStyle = '#ff7a7e'; c.fillText('TRAÎTRE', x, y + fs * 1.22);
    }
  }
  // fronts d'attaque : une étiquette là où l'armée avance (les tiennes, celles contre toi, et toutes quand on zoome)
  if (!G.demo && G.phase === 'jeu') {
    const proche = cam.s >= 1.6 * dpr, fsF = Math.round(13 * dpr);
    c.font = '800 ' + fsF + 'px ' + POLICE;
    for (const r of G.j) {
      if (!r.vivant) continue;
      for (const a of r.attaques) {
        if (a.fx === undefined || G.temps - a.vu > 3) continue;
        const contreMoi = a.cible === 0, aMoi = r.humain;
        if (!aMoi && !contreMoi && (!proche || a.cible < 0)) continue;
        if (a.ex === undefined) { a.ex = a.fx; a.ey = a.fy; } else { a.ex += (a.fx - a.ex) * 0.12; a.ey += (a.fy - a.ey) * 0.12; }
        const [x, y] = versEcran(a.ex + 0.5, a.ey + 0.5);
        if (!visible(x, y, 60)) continue;
        const puls = 0.5 + 0.5 * Math.sin(horloge * 6 + r.id);
        c.beginPath(); c.arc(x, y, (7 + puls * 7) * dpr, 0, TAU);
        c.strokeStyle = contreMoi ? 'rgba(255,90,95,' + (0.9 - puls * 0.6) + ')' : rgba(r.clairRgb, 0.9 - puls * 0.6);
        c.lineWidth = 2.5 * dpr; c.stroke();
        const txt = (a.cible < 0 ? '+ ' : '⚔ ') + court(a.troupes);
        const w = c.measureText(txt).width + 12 * dpr, h = fsF + 8 * dpr, bx = x - w / 2, by = y - h - 12 * dpr;
        c.beginPath();
        if (c.roundRect) c.roundRect(bx, by, w, h, 6 * dpr); else c.rect(bx, by, w, h);
        c.fillStyle = rgba(r.bordRgb, 0.92); c.fill();
        c.lineWidth = 1.5 * dpr; c.strokeStyle = contreMoi ? '#ff5a5f' : aMoi ? '#ffffff' : rgba(r.clairRgb, 0.8); c.stroke();
        c.fillStyle = '#fff'; c.fillText(txt, x, by + h / 2 + dpr);
      }
    }
  }
  // émojis des pays
  if (G.emojis.length) {
    for (const e of G.emojis) {
      if (G.temps < e.debut || G.temps > e.fin) continue;
      const r = G.j[e.id], et = G.etiquettes[e.id];
      if (!r.vivant || !et) continue;
      const age = G.temps - e.debut, a = Math.min(1, age * 4, (e.fin - G.temps) * 2);
      const [x, y0] = versEcran(et.k % G.L + 0.5, ((et.k / G.L) | 0) + 0.5);
      const rayon = et.d * cam.s, fs = Math.min(rayon * 0.75, rayon * 3.2 / Math.max(4, r.nom.length * 0.56), 46 * dpr);
      const y = y0 - Math.max(fs, 10 * dpr) - 22 * dpr - Math.min(1, age * 3) * 6 * dpr;
      if (!visible(x, y, 60)) continue;
      const t = 30 * dpr;
      c.globalAlpha = a;
      c.beginPath(); c.arc(x, y, t * 0.68, 0, TAU);
      c.fillStyle = 'rgba(14,26,40,.92)'; c.fill();
      c.lineWidth = 2 * dpr; c.strokeStyle = rgba(r.clairRgb, 1); c.stroke();
      c.beginPath(); c.moveTo(x - 5 * dpr, y + t * 0.6); c.lineTo(x, y + t * 0.95); c.lineTo(x + 5 * dpr, y + t * 0.6); c.fillStyle = rgba(r.clairRgb, 1); c.fill();
      c.font = Math.round(t * 0.72) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.fillStyle = '#fff'; c.fillText(e.txt, x, y + dpr * 1.5);
      c.globalAlpha = 1;
    }
  }
  // aides au survol
  if (G.survol >= 0 && !G.demo) {
    const k = G.survol;
    let [x, y] = versEcran(k % G.L + 0.5, ((k / G.L) | 0) + 0.5);
    if (G.phase === 'depart') {
      c.beginPath(); c.arc(x, y, 4.5 * cam.s, 0, TAU);
      const ok = G.ter[k] && (G.own[k] < 0 || G.own[k] === 0);
      c.fillStyle = ok ? 'rgba(53,214,143,.3)' : 'rgba(255,90,95,.3)'; c.fill();
      c.strokeStyle = ok ? '#35d68f' : '#ff5a5f'; c.lineWidth = 2 * dpr; c.stroke();
    } else if (G.mode && G.j[0].vivant) {
      const o = OBJETS[G.mode];
      let ok = true, R = 0;
      if (o.arme) { R = o.rayon; ok = G.j[0].nb.silo > 0 && G.j[0].or >= o.prix; }
      else if (!o.unite) {
        const pl = planBatir(G.j[0], G.mode, k);
        ok = !pl.err;
        const nv = pl.niv || 1;
        R = G.mode === 'base' ? rayonBase(nv) : G.mode === 'sam' ? rayonSam(nv) : 0;
        if (pl.amelio && pl.k >= 0) {
          // on montre le bâtiment qui va monter de niveau
          [x, y] = versEcran(pl.k % G.L + 0.5, ((pl.k / G.L) | 0) + 0.5);
          c.font = '800 ' + Math.round(13 * dpr) + 'px ' + POLICE; c.textAlign = 'center'; c.textBaseline = 'middle';
          const txt = ok ? '▲ Niveau ' + pl.niv : pl.err.startsWith('Pas assez') ? 'Niveau ' + (niv(G.bat.get(pl.k)) + 1) + ' : pas assez d’or' : 'Niveau max';
          const w = c.measureText(txt).width + 12 * dpr, h = 20 * dpr, by = y - 34 * dpr;
          c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, by, w, h, 6 * dpr); else c.rect(x - w / 2, by, w, h);
          c.fillStyle = ok ? 'rgba(255,207,74,.95)' : 'rgba(255,90,95,.9)'; c.fill();
          c.fillStyle = '#10202f'; c.fillText(txt, x, by + h / 2 + dpr);
        }
      }
      c.beginPath(); c.arc(x, y, Math.max(7 * dpr, cam.s * 1.5), 0, TAU);
      c.strokeStyle = ok ? '#35d68f' : '#ff5a5f'; c.lineWidth = 2.5 * dpr; c.stroke();
      if (R) {
        c.beginPath(); c.arc(x, y, R * cam.s, 0, TAU);
        c.fillStyle = o.arme ? 'rgba(255,90,95,.14)' : 'rgba(53,214,143,.1)'; c.fill();
        c.setLineDash([6 * dpr, 6 * dpr]); c.strokeStyle = o.arme ? '#ff5a5f' : 'rgba(53,214,143,.8)'; c.lineWidth = 1.5 * dpr; c.stroke(); c.setLineDash([]);
      }
    }
  }
}

// ==================== LE SON (fabriqué par le code) ====================
const Son = {
  ctx: null, maitre: null, bruit: null, derniers: {},
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.maitre = this.ctx.createGain();
      this.maitre.gain.value = 0.3;
      this.maitre.connect(this.ctx.destination);
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate * 1.5, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.bruit = b;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  note(f, d, type, v, ff, dec) {
    const a = this.ctx, t0 = a.currentTime + (dec || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (ff) o.frequency.exponentialRampToValueAtTime(ff, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(this.maitre); o.start(t0); o.stop(t0 + d + 0.05);
  },
  souffle(d, v, f0, f1) {
    const a = this.ctx, t0 = a.currentTime, s = a.createBufferSource(), filtre = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.bruit; filtre.type = 'lowpass';
    filtre.frequency.setValueAtTime(f0, t0); filtre.frequency.exponentialRampToValueAtTime(f1, t0 + d);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(filtre); filtre.connect(g); g.connect(this.maitre); s.start(t0); s.stop(t0 + d);
  },
  jouer(nom) {
    if (!sauvegarde.son || !this.ctx || (G && G.demo)) return;
    const t = performance.now();
    if (t - (this.derniers[nom] || 0) < 90) return;
    this.derniers[nom] = t;
    const n = (f, d, ty, v, ff, dec) => this.note(f, d, ty, v, ff, dec);
    switch (nom) {
      case 'clic': n(880, 0.04, 'sine', 0.05); break;
      case 'non': n(220, 0.09, 'square', 0.04); n(180, 0.12, 'square', 0.04, 0, 0.08); break;
      case 'attaque': n(160, 0.14, 'sawtooth', 0.05, 90); this.souffle(0.12, 0.08, 1800, 300); break;
      case 'construire': n(523, 0.07, 'triangle', 0.06); n(784, 0.1, 'triangle', 0.06, 0, 0.07); break;
      case 'bateau': n(196, 0.5, 'sine', 0.07, 147); break;
      case 'alliance': n(660, 0.12, 'sine', 0.06); n(990, 0.25, 'sine', 0.05, 0, 0.1); break;
      case 'alerte': [0, 0.22].forEach((d) => n(740, 0.18, 'square', 0.035, 560, d)); break;
      case 'missile': this.souffle(1.2, 0.12, 3000, 200); n(400, 1, 'sawtooth', 0.02, 120); break;
      case 'boum': this.souffle(1.4, 0.5, 900, 40); n(70, 1, 'sine', 0.2, 30); break;
      case 'interception': n(1200, 0.08, 'square', 0.04); this.souffle(0.4, 0.15, 2500, 400); break;
      case 'tir': n(300, 0.06, 'square', 0.04, 120); break;
      case 'debut': [392, 523, 659, 784].forEach((f, i) => n(f, i === 3 ? 0.4 : 0.12, 'triangle', 0.06, 0, i * 0.1)); break;
      case 'victoireCourte': [659, 880].forEach((f, i) => n(f, 0.12, 'triangle', 0.06, 0, i * 0.08)); break;
      case 'victoire': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => n(f, 0.22, 'triangle', 0.08, 0, i * 0.13)); break;
      case 'defaite': [392, 330, 262, 196].forEach((f, i) => n(f, 0.3, 'sawtooth', 0.05, 0, i * 0.22)); break;
    }
  }
};

// ==================== L'INTERFACE ====================
const ecrits = {};
function ecrire(id, v) { v = String(v); if (ecrits[id] !== v) { ecrits[id] = v; $(id).textContent = v; } }
function html(id, v) { if (ecrits[id] !== v) { ecrits[id] = v; $(id).innerHTML = v; } }

function construireBarre() {
  const zone = $('construire');
  ORDRE.forEach((type) => {
    const o = OBJETS[type];
    zone.append(el('button', {
      type: 'button', classe: 'bat' + (o.arme ? ' arme' : ''), id: 'b_' + type, title: o.nom + ' — ' + o.info + ' (touche ' + o.touche + ')',
      html: svg(type) + '<span>' + (o.court || o.nom) + '</span><small id="p_' + type + '"></small><kbd>' + o.touche + '</kbd>',
      onclick: () => choisirMode(type)
    }));
  });
  html('btnCentrer', svg('centrer'));
  html('btnMaison', svg('maison'));
  html('btnEmoji', svg('emoji'));
  $('palette').replaceChildren(...EMOJIS_JOUEUR.map(([txt, nom], i) => el('button', { type: 'button', title: nom, 'aria-label': nom, texte: txt, onclick: () => { emojiPourTous(i); $('palette').hidden = true; Son.jouer('clic'); } })));
  html('btnQuitter', svg('quitter'));
}
// Pourquoi un bâtiment ou une arme ne peut pas être choisi en ce moment ('' = possible)
function raisonBouton(type) {
  const moi = G.j[0], o = OBJETS[type], prix = prixDe(moi, type);
  if (G.phase !== 'jeu') return 'Attends le début de la partie.';
  if ((o.arme || type === 'silo' || type === 'sam') && !G.opts.bombes) return 'Les armes nucléaires sont désactivées dans cette partie.';
  if (type === 'navire' && !moi.nb.port) return 'Il te faut d’abord un port (touche 2).';
  if (o.arme && !moi.nb.silo) return 'Il te faut d’abord un silo à missiles (touche 5).';
  if (o.arme && enTreve()) return 'Pas de bombes pendant la trêve.';
  if (moi.or < prix) return (o.court || o.nom) + ' : il te manque ' + court(prix - moi.or) + ' or (prix ' + court(prix) + ').';
  return '';
}
function choisirMode(type) {
  if (!G || G.phase !== 'jeu' || G.fini && !G.libre || !G.j[0].vivant) return;
  Son.init();
  if (G.mode !== type) {
    const raison = raisonBouton(type);
    if (raison) {
      const b = $('b_' + type);
      if (b) { b.classList.remove('refus'); void b.offsetWidth; b.classList.add('refus'); }
      if (G.temps - (G.dernierRefus || -9) > 0.8 || G.refusType !== type) { annonce(raison, 'mal', false, null, 4); G.dernierRefus = G.temps; G.refusType = type; }
      Son.jouer('non');
      return;
    }
  }
  if (type === 'navire') {
    const err = construireNavire(G.j[0]);
    if (err) { annonce(err, 'mal'); Son.jouer('non'); } else annonce('Un navire de guerre quitte ton port.', 'bon');
    return;
  }
  G.mode = G.mode === type ? null : type;
  Son.jouer('clic');
}

let cleClassement = '', toutClassement = false;
function majInterface() {
  if (!G) return;
  const moi = G.j[0];
  const jeu = G.phase === 'jeu' && !G.demo;
  $('banniere').hidden = G.phase !== 'depart' || G.demo;
  if (G.phase === 'depart') ecrire('compte', Math.ceil(G.compte));
  const treve = enTreve();
  $('chrono').classList.toggle('treve', treve);
  ecrire('chronoNom', G.phase === 'depart' ? 'Départ' : treve ? 'Trêve' : 'Temps');
  ecrire('chronoVal', G.phase === 'depart' ? Math.ceil(G.compte) + ' s' : treve ? Math.ceil(G.diff.treve - G.temps) + ' s' : duree(G.temps));
  html('btnPause', svg(G.pause ? 'lecture' : 'pause'));
  ecrire('btnVitesse', '×' + G.vitesse);
  html('btnSon', svg(sauvegarde.son ? 'son' : 'muet'));
  // ressources
  const max = Math.max(1, moi.max);
  $('jTroupes').style.width = Math.min(100, moi.troupes / max * 100) + '%';
  ecrire('hTroupes', court(moi.troupes) + ' / ' + court(max) + ' troupes');
  const cr = moi.vivant && moi.place ? croissance(moi) : 0;
  ecrire('hCroit', (cr >= 0 ? '+' : '') + court(cr) + '/s');
  ecrire('hOr', fmt(moi.or) + ' or');
  ecrire('hOrSec', moi.vivant && moi.place ? '+' + Math.round(revenu(moi)) + '/s' : '');
  ecrire('hTerres', pct(moi.cases / G.carte.terres) + ' / ' + Math.round(VICTOIRE * 100) + ' % des terres');
  ecrire('ratioTxt', Math.round(G.ratio * 100) + ' % · ' + court(moi.troupes * G.ratio));
  for (const type of ORDRE) {
    const o = OBJETS[type], prix = prixDe(moi, type), b = $('b_' + type);
    ecrire('p_' + type, court(prix));
    let ok = jeu && moi.vivant && (!G.fini || G.libre) && moi.or >= prix;
    if (type === 'navire') ok = ok && moi.nb.port > 0;
    if (o.arme || type === 'silo' || type === 'sam') ok = ok && G.opts.bombes;
    if (o.arme) ok = ok && moi.nb.silo > 0 && !treve;
    // bouton grisé mais toujours cliquable : un clic explique ce qui manque
    b.classList.toggle('off', !ok); b.setAttribute('aria-disabled', String(!ok));
    b.classList.toggle('choisi', G.mode === type);
  }
  if (G.mode && $('b_' + G.mode).classList.contains('off') && G.mode !== 'navire') { annonce('Plus assez d’or pour ' + (OBJETS[G.mode].court || OBJETS[G.mode].nom).toLowerCase() + '.', 'mal', false, null, 4); G.mode = null; }
  // attaques en cours
  const puces = [];
  moi.attaques.forEach((a, i) => {
    const c = a.cible >= 0 ? G.j[a.cible] : null;
    puces.push(['s', i, c ? c.couleur : '#c9d3df', (c ? c.nom : 'Terres libres') + ' · ' + court(a.troupes)]);
  });
  for (const r of G.j) if (r.vivant) for (const a of r.attaques) if (a.cible === 0) puces.push(['e', r.id, r.couleur, r.nom + ' · ' + court(a.troupes)]);
  for (const u of G.unites) if (u.type === 'transport' && u.j === 0 && !u.mort) puces.push([u.retour ? 'r' : 'b', u.num, '#ffffff', (u.retour ? 'Retour · ' : 'Bateau · ') + court(u.troupes)]);
  const clePuces = puces.map((p) => p.join(':')).join('|');
  if (ecrits.puces !== clePuces) {
    ecrits.puces = clePuces;
    $('attaques').replaceChildren(...puces.map(([genre, i, coul, txt]) => {
      const p = el('span', { classe: 'puce' + (genre === 'e' ? ' entrante' : '') }, [el('i', { style: 'background:' + coul }), document.createTextNode(genre === 'e' ? '⚠ ' + txt : txt)]);
      if (genre === 'b') p.append(el('button', { type: 'button', title: 'Faire demi-tour (les troupes rentrent)', 'aria-label': 'Faire demi-tour', html: svg('fermer'), onclick: () => { rappelerBateau(G.unites.find((u) => u.num === i)); Son.jouer('clic'); } }));
      if (genre === 's') p.append(el('button', { type: 'button', title: 'Battre en retraite (75 % des troupes reviennent)', 'aria-label': 'Battre en retraite', html: svg('fermer'), onclick: () => { retraite(G.j[0], i); Son.jouer('clic'); } }));
      return p;
    }));
  }
  // classement
  const vivants = G.j.filter((r) => r.vivant && r.place).sort((a, b) => b.cases - a.cases);
  const top = toutClassement ? vivants : vivants.filter((r) => r.type !== 'bot').slice(0, 10);
  if (!top.includes(moi) && moi.vivant && moi.place) top.push(moi);
  const cle = top.map((r) => r.id + ':' + Math.round(r.cases / G.carte.terres * 1000) + ':' + court(r.troupes) + ':' + allies(0, r.id)).join('|');
  if (cle !== cleClassement) {
    cleClassement = cle;
    $('liste').replaceChildren(...top.map((r) => el('li', { classe: (r.humain ? 'moi' : '') + (allies(0, r.id) ? ' allie' : ''), title: 'Voir ' + r.nom, onclick: () => { const e = G.etiquettes[r.id]; if (e) viserCase(e.k, 3); } }, [
      el('span', { classe: 'rg', texte: String(vivants.indexOf(r) + 1) }),
      el('i', { style: 'background:' + r.couleur }),
      el('span', { classe: 'nom', texte: r.nom }),
      el('b', { texte: pct(r.cases / G.carte.terres) }),
      el('small', { texte: court(r.troupes) })
    ])));
  }
  const m = MISSIONS[G.mission], montrerMission = jeu && moi.vivant && moi.place && (!G.fini || G.libre);
  const zoneMission = $('mission');
  if (zoneMission) zoneMission.hidden = !montrerMission;
  if (montrerMission && zoneMission) {
    if (m) {
      const v = Math.min(m.but, m.val(moi));
      ecrire('mNum', 'Mission ' + (G.mission + 1) + '/' + MISSIONS.length);
      ecrire('mTxt', m.txt);
      ecrire('mOr', '+' + court(m.or) + ' or');
      ecrire('mProg', m.but > 1 || m.pct ? (m.pct ? pct(v) + ' / ' + pct(m.but) : v + ' / ' + m.but) : '');
      $('mBarre').style.width = (v / m.but * 100) + '%';
    } else {
      ecrire('mNum', 'Missions'); ecrire('mTxt', 'Toutes réussies : conquiers 80 % du monde !'); ecrire('mOr', ''); ecrire('mProg', '');
      $('mBarre').style.width = '100%';
    }
  }
  $('bas').hidden = G.demo;
  $('classement').hidden = G.demo;
  $('hautDroite').hidden = G.demo;
  majFiche();
}

function texteRelation(r) {
  if (r.humain) return ['toi', 'Toi'];
  if (allies(0, r.id)) return ['allie', 'Allié'];
  if (traitre(r)) return ['traitre', 'Traître'];
  if (hostile(r.id, 0)) return ['hostile', 'Hostile'];
  const v = rel(r.id, 0);
  return v > 25 ? ['allie', 'Amical'] : v < -15 ? ['hostile', 'Méfiant'] : ['', 'Neutre'];
}
function majFiche() {
  const f = $('fiche');
  const k = G.survol;
  if (k < 0 || G.demo || !G.ter[k] || G.phase === 'depart') { f.hidden = true; return; }
  const p = G.own[k];
  let contenu;
  if (p < 0) contenu = '<h3>Terre libre</h3><dl><dt>Terrain</dt><dd>' + nomTerrain(G.ter[k]) + '</dd>' + (G.irr[k] ? '<dt>Radiations</dt><dd>' + Math.round(G.irr[k] / 2.55) + ' %</dd>' : '') + '</dl>';
  else {
    const r = G.j[p], [classe, txt] = texteRelation(r);
    const b = G.bat.get(k);
    const al = G.j.filter((o) => o.vivant && allies(r.id, o.id)).map((o) => o.nom);
    contenu = '<h3><i style="background:' + r.couleur + '"></i>' + echapper(r.nom) + '<span class="badge ' + classe + '">' + txt + '</span></h3><dl>' +
      '<dt>Troupes</dt><dd>' + court(r.troupes) + ' / ' + court(r.max) + '</dd>' +
      '<dt>Territoire</dt><dd>' + pct(r.cases / G.carte.terres) + ' · ' + rangTxt(r) + '</dd>' +
      '<dt>Or</dt><dd>' + court(r.or) + '</dd>' +
      (r.type === 'bot' ? '<dt>Type</dt><dd>Bot (très faible)</dd>' : '<dt>Bâtiments</dt><dd>' + (BATIMENTS.map((t) => r.nb[t] ? r.nb[t] + ' niv. de ' + PLURIELS[t][0] : '').filter(Boolean).join(', ') || 'aucun') + '</dd>') +
      (al.length ? '<dt>Alliés</dt><dd>' + echapper(al.slice(0, 3).join(', ') + (al.length > 3 ? '…' : '')) + '</dd>' : '') +
      '<dt>Terrain</dt><dd>' + nomTerrain(G.ter[k]) + (b ? ' · ' + (OBJETS[b.type].court || OBJETS[b.type].nom) + ' niv. ' + niv(b) : '') + '</dd></dl>';
  }
  html('fiche', contenu);
  f.hidden = false;
}
const rangTxt = (r) => { const n = rang(r) + 1; return n === 1 ? '1er' : n + 'e'; };
const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ==================== ACTIONS DU JOUEUR ====================
// Une terre libre visée est-elle atteignable par la terre (même continent, et on touche déjà des terres libres là-bas) ?
function libreParTerre(moi, k) {
  const m = G.carte.masse[k];
  const bord = listeBord(moi);
  for (let i = 0; i < bord.length; i++) {
    let ok = false;
    voisins(bord[i], (v) => { if (G.ter[v] && G.own[v] < 0 && G.carte.masse[v] === m) ok = true; });
    if (ok) return true;
  }
  return false;
}
function voisinDe(moi, p) {
  const bord = listeBord(moi);
  for (let i = 0; i < bord.length; i++) {
    let ok = false;
    voisins(bord[i], (v) => { if (G.own[v] === p) ok = true; });
    if (ok) return true;
  }
  return false;
}
function signaler(err, bon) {
  if (err) { annonce(err, 'mal'); Son.jouer('non'); return false; }
  if (bon) Son.jouer(bon);
  return true;
}
function agir(k) {
  if (!G || k < 0 || G.demo) return;
  Son.init();
  const moi = G.j[0];
  if (G.phase === 'depart') { signaler(placerJoueur(k), 'construire'); return; }
  if ((G.fini && !G.libre) || !moi.vivant || G.pause) return;
  if (G.mode) {
    const o = OBJETS[G.mode];
    const err = o.arme ? lancerBombe(moi, G.mode, G.ter[k] ? k : -1) : batir(moi, G.mode, k);
    if (signaler(err)) { if (!o.arme) annonce(texteBati(G.mode), 'bon'); G.mode = null; }
    return;
  }
  attaquerCase(k, false);
}
function attaquerCase(k, forcerBateau) {
  const moi = G.j[0];
  if (!G.ter[k]) return;
  const p = G.own[k];
  if (p === 0) return;
  if (p >= 0 && allies(0, p)) { signaler(G.j[p].nom + ' est ton allié. Rompre l’alliance d’abord (clic droit).'); return; }
  if (p >= 0 && enTreve()) { signaler('C’est la trêve encore ' + Math.ceil(G.diff.treve - G.temps) + ' s : étends-toi dans les terres libres.'); return; }
  const parTerre = !forcerBateau && (p < 0 ? libreParTerre(moi, k) : voisinDe(moi, p));
  const troupes = moi.troupes * G.ratio;
  if (parTerre) {
    if (troupes < 10) { signaler('Pas assez de troupes.'); return; }
    if (lancerAttaque(moi, p, troupes)) { Son.jouer('attaque'); effet(k, moi.rgb, 0.6); }
  } else signaler(envoyerBateau(moi, k, troupes));
}

// ---- Menu radial (clic droit ou appui long) ----
let radialK = -1;
function ouvrirRadial(k, px, py, sousMenu) {
  const moi = G.j[0];
  if (!G || G.demo || G.phase !== 'jeu' || (G.fini && !G.libre) || !moi.vivant || k < 0) return;
  radialK = k;
  const p = G.own[k], terre = G.ter[k], r = p >= 0 ? G.j[p] : null;
  const actions = [];
  const fermer = () => fermerRadial();
  const faire = (fn) => () => { fermer(); fn(); };
  if (sousMenu === 'construire') {
    for (const t of BATIMENTS) {
      if ((t === 'silo' || t === 'sam') && !G.opts.bombes) continue;
      const pl = planBatir(moi, t, k), err = pl.err;
      actions.push({ ico: t, txt: pl.amelio ? 'Niv. ' + (niv(G.bat.get(pl.k)) + 1 > NIV_MAX ? 'max' : niv(G.bat.get(pl.k)) + 1) : OBJETS[t].court || OBJETS[t].nom, prix: prixDe(moi, t), off: !!err, titre: err || (pl.amelio ? 'Améliorer : ' : '') + OBJETS[t].info, fn: faire(() => { if (signaler(batir(moi, t, k))) annonce(texteBati(t), 'bon'); }) });
    }
    actions.push({ ico: 'retour', txt: 'Retour', fn: () => ouvrirRadial(k, px, py) });
  } else if (sousMenu === 'emoji' && r) {
    EMOJIS_JOUEUR.forEach(([txt, nom], i) => actions.push({ emoji: txt, txt: nom, fn: faire(() => { envoyerEmoji(p, i); Son.jouer('clic'); }) }));
    actions.push({ ico: 'retour', txt: 'Retour', fn: () => ouvrirRadial(k, px, py) });
  } else {
    if (terre && p === 0) {
      actions.push({ ico: 'construire', txt: 'Construire', fn: () => ouvrirRadial(k, px, py, 'construire') });
      if (moi.nb.port) actions.push({ ico: 'navire', txt: 'Navire', prix: prixDe(moi, 'navire'), off: moi.or < prixDe(moi, 'navire'), fn: faire(() => choisirMode('navire')) });
    }
    if (terre && p !== 0) {
      const ami = p >= 0 && allies(0, p);
      if (!ami) {
        const parTerre = p < 0 ? libreParTerre(moi, k) : voisinDe(moi, p);
        if (parTerre) actions.push({ ico: 'attaque', txt: p < 0 ? 'S’étendre' : 'Attaquer', off: p >= 0 && enTreve(), fn: faire(() => attaquerCase(k, false)) });
        actions.push({ ico: 'bateau', txt: 'Bateau', off: (p >= 0 && enTreve()) || moi.nb.transport >= 3, fn: faire(() => attaquerCase(k, true)) });
      }
      if (r) {
        if (ami) {
          actions.push({ ico: 'troupes', txt: 'Troupes', titre: 'Envoyer ' + Math.round(G.ratio * 100) + ' % de tes troupes', fn: faire(() => { const t = moi.troupes * G.ratio; moi.troupes -= t; r.troupes += t; changerRel(p, 0, Math.min(30, t / 500)); annonce('Tu envoies ' + court(t) + ' troupes à ' + r.nom + '.', 'bon'); Son.jouer('clic'); }) });
          actions.push({ ico: 'or', txt: 'Or', titre: 'Donner 25 % de ton or', off: moi.or < 100, fn: faire(() => { const t = moi.or * 0.25; moi.or -= t; r.or += t; changerRel(p, 0, Math.min(30, t / 100)); annonce('Tu donnes ' + fmt(t) + ' or à ' + r.nom + '.', 'or'); Son.jouer('clic'); }) });
          actions.push({ ico: 'rompre', txt: 'Rompre', rouge: true, fn: faire(() => rompre(0, p)) });
        } else actions.push({ ico: 'alliance', txt: 'Alliance', fn: faire(() => { const e = proposer(0, p); if (signaler(e, 'clic')) annonce('Tu proposes une alliance à ' + r.nom + '…', 'info'); }) });
        if (!ami) actions.push({ ico: 'cible', txt: G.cible === p ? 'Annuler' : 'Cibler', titre: G.cible === p ? 'Ne plus désigner ' + r.nom : 'Désigner ' + r.nom + ' comme cible : tes alliés l’attaqueront', fn: faire(() => {
          if (G.cible === p) { G.cible = -1; annonce('Tu ne désignes plus de cible.', 'info'); }
          else {
            G.cible = p;
            const n = G.j.filter((o) => o.vivant && allies(0, o.id)).length;
            annonce('Cible désignée : ' + r.nom + (n ? '. Tes ' + n + ' allié' + (n > 1 ? 's vont' : ' va') + ' l’attaquer dès qu’ils le pourront.' : '. Fais-toi des alliés pour qu’ils t’aident !'), 'info');
            for (const o of G.j) if (o.vivant && allies(0, o.id)) emoji(o.id, hasardDe(['🫡', '👍', '⚔️']), G.rnd(), true);
          }
          Son.jouer('clic');
        }) });
        actions.push({ ico: 'emoji', txt: 'Émoji', titre: 'Envoyer un émoji à ' + r.nom, fn: () => ouvrirRadial(k, px, py, 'emoji') });
      }
      if (G.opts.bombes && moi.nb.silo) for (const a of ['bombeA', 'bombeH']) {
        actions.push({ ico: a, txt: OBJETS[a].nom, prix: OBJETS[a].prix, rouge: true, off: moi.or < OBJETS[a].prix || enTreve() || (p >= 0 && allies(0, p)), fn: faire(() => signaler(lancerBombe(moi, a, k))) });
      }
    }
  }
  const zone = $('radial');
  zone.replaceChildren();
  const w = window.innerWidth, h = window.innerHeight, R = actions.length > 10 ? 128 : actions.length > 6 ? 92 : 80;
  const cx = borne(px, R + 40, w - R - 40), cy = borne(py, R + 40, h - R - 40);
  zone.style.left = cx + 'px'; zone.style.top = cy + 'px';
  const titre = !terre ? 'Océan' : r ? r.nom : 'Terre libre';
  zone.append(el('button', { type: 'button', classe: 'centre', 'aria-label': 'Fermer', onclick: fermer }, [el('b', { texte: titre }), el('small', { texte: r ? court(r.troupes) + ' troupes' : terre ? nomTerrain(G.ter[k]) : 'Fermer' })]));
  actions.forEach((a, i) => {
    const ang = -Math.PI / 2 + i / actions.length * TAU;
    const b = el('button', { type: 'button', classe: 'rayon' + (a.rouge ? ' rouge' : ''), title: a.titre || a.txt, style: 'left:' + Math.cos(ang) * R + 'px;top:' + Math.sin(ang) * R + 'px;animation-delay:' + i * 20 + 'ms', html: (a.emoji ? '<b class="emo">' + a.emoji + '</b>' : svg(a.ico)) + '<span>' + a.txt + '</span>' + (a.prix ? '<small>' + court(a.prix) + '</small>' : ''), onclick: a.fn });
    if (a.off) b.disabled = true;
    zone.append(b);
  });
  if (!actions.length) { fermerRadial(); return; }
  zone.hidden = false;
  Son.jouer('clic');
}
function fermerRadial() { $('radial').hidden = true; radialK = -1; }

// ==================== SOURIS, CLAVIER, TACTILE ====================
const pointeurs = new Map();
let glisse = null, pince = null, appuiLong = null;
const posCanvas = (e) => [e.clientX * dpr, e.clientY * dpr];
cv.addEventListener('pointerdown', (e) => {
  if (!G) return;
  fermerRadial();
  $('palette').hidden = true;
  cv.setPointerCapture(e.pointerId);
  pointeurs.set(e.pointerId, posCanvas(e));
  clearTimeout(appuiLong);
  if (pointeurs.size === 2) {
    const [a, b] = [...pointeurs.values()];
    pince = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
    glisse = null;
  } else {
    glisse = { x: e.clientX, y: e.clientY, ox: cam.ox, oy: cam.oy, bouge: false, bouton: e.button, long: false };
    if (e.pointerType !== 'mouse') {
      appuiLong = setTimeout(() => {
        if (glisse && !glisse.bouge) { glisse.long = true; const p = posCanvas(e); ouvrirRadial(caseSous(p[0], p[1]), e.clientX, e.clientY); }
      }, 450);
    }
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!G) return;
  const p = posCanvas(e);
  if (pointeurs.has(e.pointerId)) pointeurs.set(e.pointerId, p);
  if (pince && pointeurs.size === 2) {
    const [a, b] = [...pointeurs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    zoomer(d / pince.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    pince.d = d;
    return;
  }
  if (glisse) {
    const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
    if (Math.abs(dx) + Math.abs(dy) > 7) { glisse.bouge = true; clearTimeout(appuiLong); }
    if (glisse.bouge) { cam.ox = glisse.ox + dx * dpr; cam.oy = glisse.oy + dy * dpr; bornerCamera(); }
  }
  G.survol = caseSous(p[0], p[1]);
  const q = G.survol >= 0 && G.ter[G.survol] ? G.own[G.survol] : -1;
  if (!G.demo) surligner(q);
});
const relacher = (e) => {
  clearTimeout(appuiLong);
  pointeurs.delete(e.pointerId);
  if (pointeurs.size < 2) pince = null;
  if (glisse && !glisse.bouge && !glisse.long && G) {
    const p = posCanvas(e), k = caseSous(p[0], p[1]);
    if (glisse.bouton === 2) ouvrirRadial(k, e.clientX, e.clientY);
    else if (glisse.bouton === 0) agir(k);
  }
  glisse = null;
};
cv.addEventListener('pointerup', relacher);
cv.addEventListener('pointercancel', (e) => { pointeurs.delete(e.pointerId); glisse = null; pince = null; clearTimeout(appuiLong); });
cv.addEventListener('pointerleave', () => { if (G) { G.survol = -1; if (!G.demo) surligner(-1); } });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('wheel', (e) => {
  if (!G) return;
  e.preventDefault();
  fermerRadial();
  if (e.shiftKey) { changerRatio(G.ratio + (e.deltaY < 0 ? 0.05 : -0.05)); return; }
  // zoom doux : proportionnel au mouvement de la molette (un cran ≈ +10 %), plafonné pour les pavés tactiles
  const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
  zoomer(Math.exp(borne(-delta * 0.001, -0.1, 0.1)), e.clientX * dpr, e.clientY * dpr);
}, { passive: false });

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !G || G.demo) return;
  if (e.target && e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (!$('menu').hidden) return;
  const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (t === 'Escape') { if (!$('palette').hidden) $('palette').hidden = true; else if (!$('radial').hidden) fermerRadial(); else G.mode = null; return; }
  if (t === ' ') { e.preventDefault(); if (G.phase === 'depart') commencer(); else basculerPause(); return; }
  if (t === 'm') { basculerSon(); return; }
  const i = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(t);
  if (i >= 0) { choisirMode(ORDRE[i]); return; }
  if (t === 'q' || t === 'e') { changerRatio(G.ratio + (t === 'e' ? 0.1 : -0.1)); return; }
  if (t === 'b' && G.survol >= 0 && G.phase === 'jeu') { attaquerCase(G.survol, true); return; }
  if (t === 'v') { changerVitesse(); return; }
  if (t === 'c') { recentrer(); voirMoiJusque = horloge + 4; return; }
  if (t === 'h') { allerChezMoi(); return; }
  if (t === 'j') { basculerPalette(); return; }
  const pas = 80 * dpr;
  if (t === 'ArrowLeft' || t === 'a') { cam.ox += pas; bornerCamera(); }
  if (t === 'ArrowRight' || t === 'd') { cam.ox -= pas; bornerCamera(); }
  if (t === 'ArrowUp' || t === 'w' || t === 'z') { cam.oy += pas; bornerCamera(); }
  if (t === 'ArrowDown' || t === 's') { cam.oy -= pas; bornerCamera(); }
});

function changerRatio(v) {
  if (!G) return;
  G.ratio = borne(Math.round(v * 20) / 20, 0.05, 1);
  $('ratio').value = Math.round(G.ratio * 100);
}
function basculerPause() { if (G && G.phase === 'jeu' && (!G.fini || G.libre)) { G.pause = !G.pause; Son.jouer('clic'); } }
function changerVitesse() { if (G) { G.vitesse = G.vitesse === 1 ? 2 : G.vitesse === 2 ? 4 : 1; Son.jouer('clic'); } }
function basculerSon() { sauvegarde.son = !sauvegarde.son; enregistrer(); if (sauvegarde.son) { Son.init(); Son.jouer('clic'); } }

$('ratio').addEventListener('input', (e) => changerRatio(Number(e.target.value) / 100));
$('btnPause').addEventListener('click', basculerPause);
$('btnVitesse').addEventListener('click', changerVitesse);
$('btnSon').addEventListener('click', basculerSon);
$('btnCentrer').addEventListener('click', recentrer);
$('btnMaison').addEventListener('click', allerChezMoi);
$('btnEmoji').addEventListener('click', basculerPalette);
function basculerPalette() {
  if (!G || G.demo) return;
  if (G.phase !== 'jeu' || !G.j[0].vivant) { annonce('Les émojis s’envoient une fois la partie commencée.', 'info'); return; }
  $('palette').hidden = !$('palette').hidden;
  Son.jouer('clic');
}
// Bouton maison (touche H) : la caméra revient sur ta nation
function allerChezMoi() {
  if (!G || G.demo) return;
  const moi = G.j[0];
  if (!moi.place || !moi.vivant) { annonce(G.phase === 'depart' ? 'Clique d’abord sur la carte pour poser ta capitale.' : 'Ta nation n’existe plus.', 'mal'); return; }
  const e = G.etiquettes[0], k = moi.capitale >= 0 && G.own[moi.capitale] === 0 ? moi.capitale : e ? e.k : -1;
  if (k < 0) return;
  cam.s = Math.max(cam.min * 3, Math.min(cam.s, cam.min * 8));
  viserCase(k);
  voirMoiJusque = horloge + 4;
  Son.jouer('clic');
}
$('btnPret').addEventListener('click', () => { Son.init(); commencer(); });
$('btnRejouer').addEventListener('click', () => lancer());
$('btnMenu').addEventListener('click', ouvrirMenu);
$('btnObserver').addEventListener('click', () => { $('fin').hidden = true; G.libre = true; G.pause = false; });
$('btnQuitter').addEventListener('click', () => {
  if (G && !G.fini && G.phase === 'jeu' && G.j[0].vivant) { G.pause = false; finPartie(false); }
  else ouvrirMenu();
});
$('btnTout').addEventListener('click', () => { toutClassement = !toutClassement; ecrire('btnTout', toutClassement ? 'Top 10' : 'Tout'); cleClassement = ''; });
$('btnReplier').addEventListener('click', () => { const c = $('classement').classList.toggle('replie'); ecrire('btnReplier', c ? '+' : '–'); });
window.addEventListener('resize', () => { fermerRadial(); ajusterCanvas(); });

// ==================== LE MENU ====================
const CARTES_MENU = [['monde', 'Le Monde', 'Tous les pays, Antarctique compris'], ['europe', 'L’Europe', 'Du Portugal à l’Oural, très détaillée'], ['amerique', 'L’Amérique du Nord', 'États, provinces et Caraïbes']];
function apercu(canvas, id) {
  const c = preparerCarte(id), g = canvas.getContext('2d');
  const tmp = document.createElement('canvas');
  tmp.width = c.L; tmp.height = c.H;
  const tc = tmp.getContext('2d'), im = tc.createImageData(c.L, c.H);
  im.data.set(c.fond);
  tc.putImageData(im, 0, 0);
  canvas.width = 320; canvas.height = 160;
  g.fillStyle = '#13304a'; g.fillRect(0, 0, 320, 160);
  const s = Math.max(320 / c.L, 160 / c.H);
  g.imageSmoothingEnabled = true;
  g.drawImage(tmp, (320 - c.L * s) / 2, (160 - c.H * s) / 2, c.L * s, c.H * s);
  g.fillStyle = 'rgba(255,255,255,.9)';
  for (const [, x, y] of c.nations) { g.beginPath(); g.arc((320 - c.L * s) / 2 + x * s, (160 - c.H * s) / 2 + y * s, 1.6, 0, TAU); g.fill(); }
}
function construireMenu() {
  $('nom').value = sauvegarde.nom;
  $('optBombes').checked = sauvegarde.bombes;
  $('optBombes').addEventListener('change', (e) => { sauvegarde.bombes = e.target.checked; enregistrer(); });
  const zc = $('couleurs');
  COULEURS_JOUEUR.forEach((c) => zc.append(el('button', {
    type: 'button', classe: 'pastille', style: 'background:' + c, 'aria-label': 'Couleur ' + c, 'aria-pressed': String(c === sauvegarde.couleur),
    onclick: (e) => { sauvegarde.couleur = c; zc.querySelectorAll('.pastille').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); enregistrer(); }
  })));
  const zcarte = $('choixCarte');
  CARTES_MENU.forEach(([id, nom, info], i) => {
    const can = el('canvas', { 'aria-hidden': 'true' });
    zcarte.append(el('button', {
      type: 'button', classe: 'choixCarte', 'aria-pressed': String(sauvegarde.carte === id), 'data-id': id,
      onclick: (e) => { sauvegarde.carte = id; zcarte.querySelectorAll('.choixCarte').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); enregistrer(); }
    }, [can, el('b', { texte: nom }), el('small', { texte: info })]));
    setTimeout(() => apercu(can, id), 60 + i * 120);
  });
  const zd = $('choixDiff');
  Object.entries(DIFFICULTES).forEach(([id, d]) => zd.append(el('button', {
    type: 'button', classe: 'choix', 'aria-pressed': String(sauvegarde.difficulte === id), 'data-id': id,
    onclick: () => { sauvegarde.difficulte = id; zd.querySelectorAll('.choix').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); enregistrer(); }
  }, [el('b', { texte: d.nom }), el('small', { texte: d.info })])));
  majStatsMenu();
}
function majStatsMenu() {
  const s = sauvegarde.stats;
  $('statsMenu').textContent = s.parties
    ? 'Parties : ' + s.parties + ' · Victoires : ' + s.victoires + ' · Record : ' + s.meilleur + ' % des terres · Nations vaincues : ' + s.vaincus
    : 'Première partie ? Ouvre « Comment jouer » juste en dessous.';
}
function ouvrirMenu() {
  $('fin').hidden = true;
  $('menu').hidden = false;
  fermerRadial();
  $('evenements').replaceChildren();
  demo();
  majStatsMenu();
  $('btnJouer').focus();
}
function demarrer(opts) {
  nouvellePartie(opts);
  image = null;
  cachePastilles.clear();
  for (const k in ecrits) delete ecrits[k];
  cleClassement = '';
  calculerEtiquettes();
  ajusterCanvas();
  recentrer();
}
function demo() {
  demarrer({ carte: sauvegarde.carte, difficulte: 'normal', nom: '', couleur: '#ffffff', bombes: false, demo: true });
  G.compte = 0.5;
  G.vitesse = 1;
}
function lancer() {
  Son.init();
  sauvegarde.nom = ($('nom').value || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  enregistrer();
  demarrer({ carte: sauvegarde.carte, difficulte: sauvegarde.difficulte, nom: sauvegarde.nom || 'Ma nation', couleur: sauvegarde.couleur, bombes: sauvegarde.bombes });
  $('menu').hidden = true;
  $('fin').hidden = true;
  $('evenements').replaceChildren();
  changerRatio(0.2);
  annonce('Choisis où poser ta capitale : clique sur une terre libre. Les autres pays sont déjà en place.', 'info', false, null, 14);
  Son.jouer('clic');
}
$('btnJouer').addEventListener('click', lancer);
$('formMenu').addEventListener('submit', (e) => { e.preventDefault(); lancer(); });
$('nom').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lancer(); } });

// ==================== BOUCLE ====================
let dernier = performance.now(), reserve = 0, horloge = 0, dernierHud = 0, dernierEtiq = 0;
let voirMoiJusque = 0;
let etiquettesAJour = false;
function boucle(t) {
  const dt = Math.min(0.25, (t - dernier) / 1000);
  dernier = t;
  horloge += dt;
  if (G && (!G.fini || G.libre) && !G.pause) {
    reserve += dt * (G.phase === 'jeu' ? G.vitesse : 1);
    let n = 0;
    const debut = performance.now();
    try {
      while (reserve >= PAS && n++ < 10 && performance.now() - debut < 30) { miseAJour(PAS); reserve -= PAS; }
    } catch (e) { reserve = 0; signalerErreur(e); }
    if (reserve > PAS * 10) reserve = PAS * 10;
  } else reserve = 0;
  if (G) {
    for (const f of G.effets) f.vie -= dt;
    if (G.effets.length) G.effets = G.effets.filter((f) => f.vie > 0);
    if (etiquettesAJour && G.phase !== 'depart') { etiquettesAJour = false; dernierEtiq = t; calculerEtiquettes(); }
    else if (G.phase === 'depart' ? t - dernierEtiq > 2500 : t - dernierEtiq > 700) { dernierEtiq = t; etiquettesAJour = false; calculerEtiquettes(); }
  }
  try { ajusterCanvas(); dessiner(horloge); } catch (e) { signalerErreur(e); }
  if (t - dernierHud > 150) { dernierHud = t; try { majInterface(); } catch (e) { signalerErreur(e); } }
  requestAnimationFrame(boucle);
}
// Si quelque chose plante, le jeu continue de tourner (et l'erreur est notée une seule fois dans la console)
const erreursVues = new Set();
function signalerErreur(e) {
  const cle = String(e && e.message);
  if (erreursVues.has(cle)) return;
  erreursVues.add(cle);
  console.error('[Front Mondial]', e);
}

// Hooks de test (sans effet sur la partie)
window.__frontMondial = { etat: () => G, pas: (n) => { for (let i = 0; i < n; i++) miseAJour(PAS); }, lancer, agir, commencer, ouvrirRadial, viserCase, ecran: (k) => { const [x, y] = versEcran(k % G.L + 0.5, ((k / G.L) | 0) + 0.5); return [x / dpr, y / dpr]; }, batir: (t, k) => batir(G.j[0], t, k), bombe: (t, k) => lancerBombe(G.j[0], t, k), bateau: (k) => envoyerBateau(G.j[0], k, G.j[0].troupes * G.ratio) };

construireBarre();
construireMenu();
if (window.innerWidth < 640 || window.innerHeight < 520) { $('classement').classList.add('replie'); $('btnReplier').textContent = '+'; }
ajusterCanvas();
demo();
requestAnimationFrame(boucle);
})();
