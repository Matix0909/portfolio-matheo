/* =====================================================================
   FRONT DES ROYAUMES — conquête de territoires en JavaScript pur (Canvas 2D + Web Audio)
   ---------------------------------------------------------------------
   Inspiré d'OpenFront : chaque royaume part d'un petit bout de terre et s'étend case par case.
   On attaque les terres sauvages ou les voisins avec une partie de ses troupes, on construit
   des villes, des châteaux, des ports et des mines, et on traverse la mer en bateau.
   Les autres royaumes sont joués par l'ordinateur.
   ===================================================================== */
(function () {
'use strict';

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2;
const PAS = 0.1;                      // la logique avance par pas de 0,1 s
const POLICE_TITRE = "MedievalSharp, Georgia, serif";
const POLICE_TEXTE = "'Alegreya Sans', 'Segoe UI', sans-serif";
const mouvementReduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==================== TERRAINS ====================
const EAU = 0, PLAINE = 1, FORET = 2, COLLINE = 3, MONTAGNE = 4;
const NOMS_TERRAIN = ['Mer', 'Plaine', 'Forêt', 'Colline', 'Montagne'];
const COUT_TERRAIN = [0, 1, 1.4, 1.9, 2.8];        // coût d'une case pour l'attaquant
const VITESSE_TERRAIN = [0, 1, 0.75, 0.6, 0.4];    // vitesse d'avancée du front
// Couleurs de base façon carte ancienne (sol sans royaume)
const SOL = [
  [38, 78, 104],    // mer
  [214, 196, 146],  // plaine
  [150, 160, 102],  // forêt
  [184, 160, 116],  // colline
  [150, 136, 122]   // montagne
];

// ==================== LES ROYAUMES ====================
const NOMS = ['Valombre', 'Hautecombe', 'Fierloup', 'Brumeval', 'Corbenoire', 'Aubépine', 'Rochefort', 'Sombrelac',
  'Lionceau', 'Pierrefeu', 'Mortelande', 'Clairvent', 'Ormelune', 'Dragonne', 'Givrecourt', 'Belcastel',
  'Ventebrume', 'Ardoise', 'Torrelune', 'Saint-Aldric', 'Cendrebourg', 'Ronceval', 'Malacombe', 'Haute-Garde',
  'Ombreterre', 'Marcheloup', 'Écume', 'Vermeil', 'Grisaille', 'Montroc', 'Loupvert', 'Faucombe',
  'Ravenstein', 'Orlande', 'Boisdormant', 'Ferrecœur', 'Tristan', 'Ysolde', 'Aigremont', 'Noirval'];
const COULEURS = ['#c0392b', '#2f5fbf', '#2e8b57', '#d68a1a', '#8e44ad', '#16a2a2', '#b8336a', '#6b8e23',
  '#a0522d', '#4b6cb7', '#d35400', '#1f7a6d', '#9b2c4f', '#7d6608', '#5b2c83', '#3d8eb9',
  '#c2185b', '#557a1f', '#b5651d', '#2c3e8f', '#8b1e1e', '#0f8f6e', '#a83279', '#6d4c41',
  '#3f51b5', '#e67e22', '#00796b', '#7b1fa2', '#827717', '#ad1457', '#5d4037', '#1565c0',
  '#2e7d32', '#ef6c00', '#4527a0', '#00838f', '#6a1b9a', '#9e9d24', '#bf360c', '#283593'];

const DIFFICULTES = {
  facile: { nom: 'Facile', bots: 12, croissance: 0.8, agressivite: 0.6, reflexion: 2.6, repitJoueur: 1.2, treve: 150, maxSurJoueur: 1 },
  normal: { nom: 'Normal', bots: 22, croissance: 1, agressivite: 1, reflexion: 1.8, repitJoueur: 0.8, treve: 100, maxSurJoueur: 1 },
  difficile: { nom: 'Difficile', bots: 34, croissance: 1.15, agressivite: 1.4, reflexion: 1.2, repitJoueur: 0.3, treve: 75, maxSurJoueur: 2 }
};

// ==================== BÂTIMENTS ====================
const BATIMENTS = {
  ville: { nom: 'Ville', touche: '1', prix: 500, info: '+3 000 troupes maximum et une population qui grandit plus vite.' },
  chateau: { nom: 'Château', touche: '2', prix: 400, info: 'Double la défense de toutes tes cases à moins de 12 cases.' },
  port: { nom: 'Port', touche: '3', prix: 300, info: 'Sur la côte : permet d’envoyer des bateaux et rapporte de l’or.' },
  mine: { nom: 'Mine d’or', touche: '4', prix: 350, info: 'Rapporte 6 pièces d’or par seconde.' }
};
const ORDRE_BATIMENTS = ['ville', 'chateau', 'port', 'mine'];

// ==================== SAUVEGARDE ====================
const CLE = 'frontRoyaumes.v1';
const sauvegarde = (() => {
  let b = {};
  try { b = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { b = {}; }
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  return {
    nom: typeof b.nom === 'string' ? b.nom.slice(0, 18) : '',
    couleur: COULEURS.includes(b.couleur) ? b.couleur : COULEURS[1],
    carte: b.carte === 'europe' ? 'europe' : 'monde',
    difficulte: DIFFICULTES[b.difficulte] ? b.difficulte : 'normal',
    son: b.son !== false,
    stats: { parties: n(b.stats && b.stats.parties), victoires: n(b.stats && b.stats.victoires), meilleur: n(b.stats && b.stats.meilleur), royaumes: n(b.stats && b.stats.royaumes) }
  };
})();
function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* tant pis */ }
}

// ==================== OUTILS ====================
function hasard(graine) {
  let s = graine >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
const hexEnRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgba = (h, a) => { const [r, g, b] = hexEnRgb(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const court = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e4 ? Math.round(n / 1000) + ' k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + ' k' : String(Math.round(n));
function el(tag, props, enfants) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    if (k === 'texte') e.textContent = props[k];
    else if (k === 'classe') e.className = props[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
    else e.setAttribute(k, props[k]);
  }
  (enfants || []).forEach((c) => e.append(c));
  return e;
}

// Bruit de valeur lissé, pour placer les forêts et les montagnes
function bruit(rnd, l, h, pas) {
  const gl = Math.ceil(l / pas) + 2, gh = Math.ceil(h / pas) + 2, g = new Float32Array(gl * gh);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  const lisse = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / pas, fy = y / pas, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = lisse(fx - x0), ty = lisse(fy - y0);
    const a = g[y0 * gl + x0], b = g[y0 * gl + x0 + 1], c = g[(y0 + 1) * gl + x0], d = g[(y0 + 1) * gl + x0 + 1];
    return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
  };
}

// ==================== LA CARTE ====================
// Décodage de la terre et de la mer, puis relief : montagnes et collines plutôt à l'intérieur des terres
function preparerCarte(id) {
  const src = window.CARTES_BRUTES[id];
  if (src.pret) return src;
  const L = src.l, Hh = src.h, N = L * Hh;
  const terrain = new Uint8Array(N);
  let i = 0, v = 0;
  for (const morceau of src.rle.split(',')) {
    const n = parseInt(morceau, 36);
    if (v) terrain.fill(PLAINE, i, i + n);
    i += n;
    v = 1 - v;
  }
  // Distance à la côte (en cases), par deux passes
  const dist = new Float32Array(N).fill(1e9);
  for (let k = 0; k < N; k++) if (!terrain[k]) dist[k] = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < L; x++) {
    const k = y * L + x;
    if (x > 0) dist[k] = Math.min(dist[k], dist[k - 1] + 1);
    if (y > 0) dist[k] = Math.min(dist[k], dist[k - L] + 1);
  }
  for (let y = Hh - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) {
    const k = y * L + x;
    if (x < L - 1) dist[k] = Math.min(dist[k], dist[k + 1] + 1);
    if (y < Hh - 1) dist[k] = Math.min(dist[k], dist[k + L] + 1);
  }
  // Distance à la terre pour la mer (plus sombre au large)
  const large = new Float32Array(N).fill(1e9);
  for (let k = 0; k < N; k++) if (terrain[k]) large[k] = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < L; x++) {
    const k = y * L + x;
    if (x > 0) large[k] = Math.min(large[k], large[k - 1] + 1);
    if (y > 0) large[k] = Math.min(large[k], large[k - L] + 1);
  }
  for (let y = Hh - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) {
    const k = y * L + x;
    if (x < L - 1) large[k] = Math.min(large[k], large[k + 1] + 1);
    if (y < Hh - 1) large[k] = Math.min(large[k], large[k + L] + 1);
  }
  const rnd = hasard(id === 'monde' ? 1789 : 1515);
  const n1 = bruit(rnd, L, Hh, 14), n2 = bruit(rnd, L, Hh, 5), n3 = bruit(rnd, L, Hh, 9);
  const ombre = new Float32Array(N);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < L; x++) {
    const k = y * L + x;
    if (!terrain[k]) continue;
    const alt = n1(x, y) * 0.65 + n2(x, y) * 0.35 + Math.min(1, dist[k] / 14) * 0.22 - 0.1;
    ombre[k] = alt;
    if (alt > 0.74) terrain[k] = MONTAGNE;
    else if (alt > 0.6) terrain[k] = COLLINE;
    else if (n3(x, y) > 0.56) terrain[k] = FORET;
  }
  // Cases côtières (terre qui touche la mer) pour les ports et les débarquements
  const cote = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    if (!terrain[k]) continue;
    const x = k % L, y = (k - x) / L;
    if ((x > 0 && !terrain[k - 1]) || (x < L - 1 && !terrain[k + 1]) || (y > 0 && !terrain[k - L]) || (y < Hh - 1 && !terrain[k + L])) cote[k] = 1;
  }
  let terres = 0;
  for (let k = 0; k < N; k++) if (terrain[k]) terres++;
  Object.assign(src, { L, H: Hh, N, terrain, dist, large, ombre, cote, terres, pret: true });
  return src;
}

// ==================== LA PARTIE ====================
let G = null; // l'état de la partie

function nouvellePartie(idCarte, idDiff, nomJoueur, couleurJoueur) {
  const c = preparerCarte(idCarte);
  const d = DIFFICULTES[idDiff];
  const proprio = new Int16Array(c.N).fill(-1);
  G = {
    idCarte, carte: c, L: c.L, H: c.H, N: c.N, terrain: c.terrain, proprio, diff: d, idDiff,
    royaumes: [], batiments: new Map(), bateaux: [], messages: [], effets: [],
    temps: 0, phase: 'placement', compteAPlacer: 20, fini: false, pause: false, vitesse: 1,
    sale: new Uint8Array(c.N), toutRepeindre: true, ratio: 0.3, mode: null, survol: -1,
    rnd: hasard((Date.now() & 0xffffff) + 7), elimines: 0, stats: { conquises: 0, batis: 0, bateaux: 0 }
  };
  // Le joueur, puis les royaumes de l'ordinateur avec des couleurs différentes de la sienne
  const couleurs = COULEURS.filter((x) => x !== couleurJoueur);
  const noms = NOMS.slice().sort(() => G.rnd() - 0.5);
  ajouterRoyaume(nomJoueur || 'Ton royaume', couleurJoueur, true);
  for (let i = 0; i < d.bots; i++) ajouterRoyaume(noms[i % noms.length], couleurs[i % couleurs.length], false);
  return G;
}

function ajouterRoyaume(nom, couleur, humain) {
  const rgb = hexEnRgb(couleur);
  const r = {
    id: G.royaumes.length, nom, couleur, rgb, sombre: rgb.map((v) => Math.round(v * 0.45)), humain,
    troupes: humain ? 0 : 0, or: 0, cases: 0, sx: 0, sy: 0, bord: new Set(), bordListe: [], bordSale: true,
    attaques: [], vivant: true, place: false, capitale: -1, reflexion: 1 + G.rnd() * 2,
    villes: 0, chateaus: 0, ports: 0, mines: 0, eliminePar: null
  };
  G.royaumes.push(r);
  return r;
}

const voisins = (k, f) => {
  const L = G.L, x = k % L;
  if (x > 0) f(k - 1);
  if (x < L - 1) f(k + 1);
  if (k >= L) f(k - L);
  if (k < G.N - L) f(k + L);
};

// Est-ce que la case k (d'un royaume) touche une terre qui n'est pas à lui ?
function estBord(k) {
  const p = G.proprio[k];
  if (p < 0) return false;
  let b = false;
  voisins(k, (v) => { if (G.terrain[v] && G.proprio[v] !== p) b = true; });
  return b;
}
function majBord(k) {
  const p = G.proprio[k];
  if (p < 0) return;
  const r = G.royaumes[p];
  if (estBord(k)) { if (!r.bord.has(k)) { r.bord.add(k); r.bordSale = true; } }
  else if (r.bord.delete(k)) r.bordSale = true;
}

// Change le propriétaire d'une case et tient à jour les compteurs, les bords et les bâtiments
function donnerCase(k, id) {
  const ancien = G.proprio[k];
  if (ancien === id) return;
  const L = G.L, x = k % L, y = (k - x) / L;
  if (ancien >= 0) {
    const a = G.royaumes[ancien];
    a.cases--; a.sx -= x; a.sy -= y;
    if (a.bord.delete(k)) a.bordSale = true;
  }
  G.proprio[k] = id;
  if (id >= 0) {
    const r = G.royaumes[id];
    r.cases++; r.sx += x; r.sy += y;
  }
  const b = G.batiments.get(k);
  if (b) {
    if (ancien >= 0) G.royaumes[ancien][b.type + 's']--;
    if (id >= 0) G.royaumes[id][b.type + 's']++;
    else G.batiments.delete(k);
  }
  G.sale[k] = 1;
  majBord(k);
  voisins(k, (v) => { G.sale[v] = 1; if (G.proprio[v] >= 0) majBord(v); });
  if (ancien >= 0 && G.royaumes[ancien].cases <= 0 && G.phase === 'jeu') eliminer(G.royaumes[ancien], id);
}

function listeBord(r) {
  if (r.bordSale) { r.bordListe = Array.from(r.bord); r.bordSale = false; }
  return r.bordListe;
}

// ==================== NAISSANCE DES ROYAUMES ====================
function fonderRoyaume(r, centre) {
  const L = G.L, cx = centre % L, cy = (centre - cx) / L, R = 4;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R + 1) continue;
    const x = cx + dx, y = cy + dy;
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const k = y * L + x;
    if (G.terrain[k] && G.proprio[k] < 0) donnerCase(k, r.id);
  }
  r.capitale = centre;
  r.place = true;
  r.troupes = 1500;
  r.or = 150;
}

// Une bonne case de départ : sur une grande terre, loin des autres royaumes
function caseDeDepart(distMin) {
  const c = G.carte;
  for (let essai = 0; essai < 4000; essai++) {
    const k = Math.floor(G.rnd() * G.N);
    if (!G.terrain[k] || c.dist[k] < 3 || G.proprio[k] >= 0) continue;
    const x = k % G.L, y = (k - x) / G.L;
    let ok = true;
    for (const r of G.royaumes) {
      if (!r.place) continue;
      const rx = r.capitale % G.L, ry = (r.capitale - rx) / G.L;
      if ((rx - x) ** 2 + (ry - y) ** 2 < distMin * distMin) { ok = false; break; }
    }
    if (ok) return k;
  }
  return -1;
}

function placerJoueur(k) {
  if (!G || G.phase !== 'placement' || !G.terrain[k]) return false;
  const moi = G.royaumes[0];
  if (moi.place) {
    // on peut changer d'avis pendant le placement
    for (let i = 0; i < G.N; i++) if (G.proprio[i] === 0) donnerCase(i, -1);
    moi.place = false;
    moi.vivant = true;
  }
  fonderRoyaume(moi, k);
  Son.jouer('construire');
  return true;
}

function commencerGuerre() {
  if (G.phase !== 'placement') return;
  const moi = G.royaumes[0];
  if (!moi.place) {
    const k = caseDeDepart(10);
    if (k >= 0) fonderRoyaume(moi, k);
  }
  const ecart = Math.round(Math.sqrt(G.carte.terres / (G.royaumes.length * 2.2)));
  for (const r of G.royaumes) {
    if (r.place) continue;
    let k = caseDeDepart(ecart);
    if (k < 0) k = caseDeDepart(ecart / 2);
    if (k < 0) k = caseDeDepart(3);
    if (k >= 0) fonderRoyaume(r, k); else r.vivant = false;
  }
  G.phase = 'jeu';
  message('La guerre commence ! ' + (G.royaumes.length - 1) + ' royaumes se disputent ' + G.carte.nom + '.', '#ffcc4d');
  message('Trêve de ' + minutes(G.diff.treve) + ' : pour l’instant, on ne peut prendre que des terres sauvages.', '#ffe9a8');
  Son.jouer('cor');
}

// ==================== ÉCONOMIE ====================
const maxTroupes = (r) => 2000 + r.cases * 40 + r.villes * 3000;
function economie(dt) {
  for (const r of G.royaumes) {
    if (!r.vivant || !r.place) continue;
    const max = maxTroupes(r);
    const base = (6 + r.cases * 0.32 + r.villes * 30) * (r.humain ? 1 : G.diff.croissance);
    const libre = Math.max(0, 1 - r.troupes / max);
    r.troupes += base * libre * 1.7 * dt;
    if (r.troupes > max) r.troupes -= (r.troupes - max) * 0.1 * dt * 10;
    r.or += (1 + r.cases * 0.03 + r.mines * 6 + r.ports * 3) * dt;
  }
}

// ==================== LES ATTAQUES ====================
// cible = numéro d'un royaume, ou -1 pour les terres sauvages
const enTreve = () => G.phase === 'jeu' && G.temps < G.diff.treve;
function attaquer(r, cible, ratio) {
  if (!r.vivant || cible === r.id) return false;
  if (cible >= 0 && enTreve()) return false; // pendant la trêve, on ne prend que les terres sauvages
  const envoi = Math.floor(r.troupes * ratio);
  if (envoi < 10) return false;
  r.troupes -= envoi;
  const deja = r.attaques.find((a) => a.cible === cible);
  if (deja) deja.troupes += envoi;
  else r.attaques.push({ cible, troupes: envoi, vide: 0 });
  if (cible >= 0 && G.royaumes[cible].humain) message(r.nom + ' t’attaque avec ' + court(envoi) + ' soldats !', '#ff8a7a');
  return true;
}

// Est-ce que deux royaumes ont une frontière commune (ou le royaume touche-t-il des terres sauvages) ?
function sontVoisins(r, cible) {
  for (const k of listeBord(r)) {
    let ok = false;
    voisins(k, (v) => { if (G.terrain[v] && G.proprio[v] === cible) ok = true; });
    if (ok) return true;
  }
  return false;
}

// Défense d'une case : les châteaux à moins de 12 cases la doublent
function defense(k, id) {
  const r = G.royaumes[id];
  if (!r.chateaus) return 1;
  const L = G.L, x = k % L, y = (k - x) / L;
  for (const [kb, b] of G.batiments) {
    if (b.type !== 'chateau' || G.proprio[kb] !== id) continue;
    const bx = kb % L, by = (kb - bx) / L;
    if ((bx - x) ** 2 + (by - y) ** 2 <= 144) return 2;
  }
  return 1;
}

function avancerAttaques() {
  for (const r of G.royaumes) {
    if (!r.vivant || !r.attaques.length) continue;
    for (const a of r.attaques) {
      const cible = a.cible >= 0 ? G.royaumes[a.cible] : null;
      if (cible && !cible.vivant) { a.fini = true; continue; }
      // Les cases de la cible qui touchent notre territoire, avec leur nombre de voisins à nous
      const notes = new Map();
      for (const k of listeBord(r)) {
        voisins(k, (v) => {
          if (G.terrain[v] && G.proprio[v] === a.cible) notes.set(v, (notes.get(v) || 0) + 1);
        });
      }
      if (!notes.size) { if (++a.vide > 3) a.fini = true; continue; }
      a.vide = 0;
      const liste = Array.from(notes).sort((u, w) => w[1] - u[1] || G.rnd() - 0.5);
      // Un front avance d'environ une rangée de cases par seconde : on a le temps de réagir
      let n = cible
        ? Math.min(liste.length, 1 + Math.floor(a.troupes / 1500), Math.ceil(liste.length * 0.05) + 1)
        : Math.min(liste.length, 2 + Math.floor(a.troupes / 600), Math.ceil(liste.length * 0.12) + 2);
      const densite = cible ? cible.troupes / Math.max(1, cible.cases) : 0;
      for (let i = 0; i < n; i++) {
        const k = liste[i][0], t = G.terrain[k];
        if (G.rnd() > VITESSE_TERRAIN[t] * (0.55 + liste[i][1] * 0.2)) continue;
        const cout = cible
          ? COUT_TERRAIN[t] * (5 + densite * 2.6) * defense(k, a.cible)
          : COUT_TERRAIN[t] * 2.5;
        if (a.troupes < cout) { a.fini = true; break; }
        a.troupes -= cout;
        if (cible) cible.troupes = Math.max(0, cible.troupes - Math.min(densite * 0.8, cout * 0.35));
        donnerCase(k, r.id);
        if (r.humain) G.stats.conquises++;
        if (!r.vivant) break;
      }
    }
    // Les attaques terminées rendent les soldats qui restent
    r.attaques = r.attaques.filter((a) => {
      if (a.fini || a.troupes < 1) { r.troupes += Math.max(0, a.troupes); return false; }
      return true;
    });
  }
}

function eliminer(r, parId) {
  if (!r.vivant) return;
  r.vivant = false;
  r.attaques = [];
  r.troupes = 0;
  const par = parId >= 0 ? G.royaumes[parId] : null;
  if (par && par.humain) G.elimines++;
  for (const b of G.bateaux) if (b.r === r.id) b.coule = true;
  // le vainqueur récupère une partie de l'or du vaincu
  if (par) par.or += r.or * 0.5;
  if (r.humain) {
    message('Ton royaume est tombé…', '#ff8a7a');
    finPartie(false);
  } else {
    message(r.nom + ' est tombé' + (par ? ', conquis par ' + par.nom : '') + ' !', par && par.humain ? '#8bd450' : '#cbb68f');
    if (par && par.humain) Son.jouer('victoire courte');
  }
}

// ==================== LES BÂTIMENTS ====================
function prixBatiment(r, type) {
  const deja = r[type + 's'];
  return Math.round(BATIMENTS[type].prix * Math.pow(1.6, deja));
}
function peutBatir(r, type, k) {
  if (k < 0 || G.proprio[k] !== r.id || G.batiments.has(k)) return 'Choisis une case de ton royaume, sans bâtiment.';
  if (type === 'port' && !G.carte.cote[k]) return 'Un port doit être sur la côte.';
  // pas deux bâtiments collés
  const L = G.L, x = k % L, y = (k - x) / L;
  for (const kb of G.batiments.keys()) {
    const bx = kb % L, by = (kb - bx) / L;
    if (Math.abs(bx - x) <= 2 && Math.abs(by - y) <= 2) return 'Trop près d’un autre bâtiment.';
  }
  if (r.or < prixBatiment(r, type)) return 'Pas assez d’or.';
  return '';
}
function batir(r, type, k) {
  const err = peutBatir(r, type, k);
  if (err) return err;
  r.or -= prixBatiment(r, type);
  G.batiments.set(k, { type });
  r[type + 's']++;
  if (r.humain) { G.stats.batis++; Son.jouer('construire'); effet(k, '#ffcc4d'); }
  return '';
}

// ==================== LES BATEAUX ====================
// Chemin sur la mer (recherche en largeur) entre un port et la côte visée
function cheminMer(depart, arrivee) {
  const N = G.N, L = G.L, prec = new Int32Array(N).fill(-2), file = new Int32Array(N);
  let tete = 0, queue = 0;
  const cibles = new Set();
  voisins(arrivee, (v) => { if (!G.terrain[v]) cibles.add(v); });
  if (!cibles.size) return null;
  voisins(depart, (v) => { if (!G.terrain[v] && prec[v] === -2) { prec[v] = -1; file[queue++] = v; } });
  while (tete < queue) {
    const k = file[tete++];
    if (cibles.has(k)) {
      const ch = [];
      for (let c = k; c >= 0; c = prec[c]) ch.push(c);
      return ch.reverse();
    }
    const x = k % L;
    const essayer = (v) => { if (!G.terrain[v] && prec[v] === -2) { prec[v] = k; file[queue++] = v; } };
    if (x > 0) essayer(k - 1);
    if (x < L - 1) essayer(k + 1);
    if (k >= L) essayer(k - L);
    if (k < N - L) essayer(k + L);
  }
  return null;
}
// Côte la plus proche d'une case visée (le bateau débarque là)
function coteProche(k, rayon) {
  if (G.carte.cote[k]) return k;
  const L = G.L, x = k % L, y = (k - x) / L;
  let best = -1, bd = 1e9;
  for (let dy = -rayon; dy <= rayon; dy++) for (let dx = -rayon; dx <= rayon; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= L || yy >= G.H) continue;
    const c = yy * L + xx;
    if (G.carte.cote[c] && G.proprio[c] === G.proprio[k] && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = c; }
  }
  return best;
}
function envoyerBateau(r, k, ratio) {
  if (!r.ports) return 'Il faut un port pour traverser la mer.';
  if (G.proprio[k] >= 0 && enTreve()) return 'C’est encore la trêve : attends la fin pour attaquer un royaume.';
  if (G.bateaux.filter((b) => b.r === r.id).length >= 3) return 'Tu as déjà 3 bateaux en mer.';
  const arrivee = coteProche(k, 20);
  if (arrivee < 0) return 'Aucune côte à cet endroit.';
  // le port le plus proche de la cible
  const L = G.L, ax = arrivee % L, ay = (arrivee - ax) / L;
  const ports = [...G.batiments].filter(([kb, b]) => b.type === 'port' && G.proprio[kb] === r.id).map(([kb]) => kb)
    .sort((a, b) => ((a % L - ax) ** 2 + (Math.floor(a / L) - ay) ** 2) - ((b % L - ax) ** 2 + (Math.floor(b / L) - ay) ** 2));
  for (const port of ports.slice(0, 3)) {
    const ch = cheminMer(port, arrivee);
    if (!ch) continue;
    const envoi = Math.floor(r.troupes * ratio);
    if (envoi < 20) return 'Pas assez de troupes.';
    r.troupes -= envoi;
    G.bateaux.push({ r: r.id, chemin: ch, pos: 0, troupes: envoi, arrivee, cible: G.proprio[arrivee] });
    if (r.humain) { G.stats.bateaux++; Son.jouer('bateau'); }
    const cible = G.proprio[arrivee];
    if (cible >= 0 && G.royaumes[cible].humain) message('Un bateau de ' + r.nom + ' approche de tes côtes !', '#ff8a7a');
    return '';
  }
  return 'Aucune route maritime vers cet endroit.';
}
function avancerBateaux(dt) {
  for (const b of G.bateaux) {
    if (b.coule) continue;
    b.pos += 14 * dt;
    if (b.pos >= b.chemin.length - 1) {
      b.fini = true;
      const r = G.royaumes[b.r];
      if (!r.vivant) continue;
      const k = b.arrivee, p = G.proprio[k];
      if (p === r.id) { r.troupes += b.troupes; continue; }
      // débarquement : on prend la plage, puis on attaque son propriétaire
      const cout = p >= 0 ? COUT_TERRAIN[G.terrain[k]] * 6 * defense(k, p) : 3;
      if (b.troupes <= cout) continue;
      b.troupes -= cout;
      donnerCase(k, r.id);
      effet(k, r.couleur);
      const deja = r.attaques.find((a) => a.cible === p);
      if (deja) deja.troupes += b.troupes; else r.attaques.push({ cible: p, troupes: b.troupes, vide: 0 });
    }
  }
  G.bateaux = G.bateaux.filter((b) => !b.fini && !b.coule);
}

// ==================== L'ORDINATEUR (les autres royaumes) ====================
// Une case au hasard du royaume (autour de son centre), qui respecte un filtre
function caseAuHasard(r, filtre) {
  const L = G.L, cx = Math.round(r.sx / r.cases), cy = Math.round(r.sy / r.cases), R = Math.ceil(Math.sqrt(r.cases) * 1.3) + 3;
  for (let essai = 0; essai < 60; essai++) {
    const x = cx + Math.round((G.rnd() * 2 - 1) * R), y = cy + Math.round((G.rnd() * 2 - 1) * R);
    if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
    const k = y * L + x;
    if (G.proprio[k] === r.id && (!filtre || filtre(k))) return k;
  }
  return -1;
}

function penserBot(r) {
  const d = G.diff, max = maxTroupes(r);
  // Qui touche-t-on ? (terres sauvages et voisins, avec le nombre de cases de contact)
  const contacts = new Map();
  for (const k of listeBord(r)) {
    voisins(k, (v) => { if (G.terrain[v] && G.proprio[v] !== r.id) contacts.set(G.proprio[v], (contacts.get(G.proprio[v]) || 0) + 1); });
  }
  const attaqueEnCours = (c) => r.attaques.some((a) => a.cible === c);
  const bord = listeBord(r);
  // 1. Construire avec l'or
  if (r.or > 300 && G.rnd() < 0.6) {
    let type;
    if (!contacts.has(-1) && !r.ports && r.cases > 60 && G.rnd() < 0.5) type = 'port';
    else if (r.cases > 120 && r.villes < 1 + r.cases / 500) type = 'ville';
    else if (r.mines < 1 + r.cases / 700) type = 'mine';
    else if (r.chateaus < r.cases / 600 && contacts.size > 1) type = 'chateau';
    else type = ['ville', 'mine', 'chateau', 'ville', 'port'][Math.floor(G.rnd() * 5)];
    if (r.or >= prixBatiment(r, type)) {
      for (let essai = 0; essai < 6; essai++) {
        let k;
        if (type === 'port') k = caseAuHasard(r, (c) => G.carte.cote[c]);
        else if (type === 'chateau' && bord.length) k = bord[Math.floor(G.rnd() * bord.length)];
        else k = caseAuHasard(r);
        if (k >= 0 && !batir(r, type, k)) break;
      }
    }
  }
  if (r.troupes < max * 0.2) return;
  // 2. Grandir dans les terres sauvages tant qu'il y en a
  if (contacts.has(-1) && !attaqueEnCours(-1) && r.troupes > max * 0.25) {
    attaquer(r, -1, 0.18 + G.rnd() * 0.15);
    return;
  }
  // 3. Attaquer le voisin le plus faible (en soldats par case). En Facile, les royaumes évitent souvent le joueur.
  let meilleur = null, note = -Infinity;
  // Pas plus de 1 ou 2 royaumes à la fois sur le joueur, sinon il n'a aucune chance
  const surJoueur = G.royaumes.filter((x) => x.vivant && x.attaques.some((a) => a.cible === 0)).length;
  for (const [id, n] of contacts) {
    if (id < 0) continue;
    const e = G.royaumes[id];
    if (!e.vivant) continue;
    if (e.humain && surJoueur >= d.maxSurJoueur) continue;
    const force = r.troupes / Math.max(1, e.troupes);
    const v = force * 2 + n / 40 - (e.humain ? d.repitJoueur : 0) + G.rnd() * 0.5;
    if (v > note) { note = v; meilleur = e; }
  }
  const pret = r.troupes > max * (0.55 - 0.15 * d.agressivite);
  if (meilleur && pret && !attaqueEnCours(meilleur.id) && !enTreve()) {
    const rapport = r.troupes / Math.max(1, meilleur.troupes);
    if (rapport > 1.6 / d.agressivite || r.troupes > max * 0.92) {
      attaquer(r, meilleur.id, 0.3 + 0.12 * d.agressivite + G.rnd() * 0.1);
      return;
    }
  }
  // 4. Plus de terres sauvages à côté : traverser la mer vers une côte pas trop loin
  if (!contacts.has(-1) && r.ports && r.troupes > max * 0.45 && G.rnd() < 0.35 && G.bateaux.filter((b) => b.r === r.id).length < 2) {
    const L = G.L, cx = r.sx / r.cases, cy = r.sy / r.cases, R = Math.min(L * 0.3, 40 + Math.sqrt(r.cases) * 2);
    let choix = -1, mieux = -Infinity;
    for (let essai = 0; essai < 80; essai++) {
      const x = Math.round(cx + (G.rnd() * 2 - 1) * R), y = Math.round(cy + (G.rnd() * 2 - 1) * R);
      if (x < 0 || y < 0 || x >= L || y >= G.H) continue;
      const k = y * L + x;
      if (!G.carte.cote[k] || G.proprio[k] === r.id) continue;
      const p = G.proprio[k];
      const v = p < 0 ? 3 : (r.troupes / Math.max(1, G.royaumes[p].troupes)) - (G.royaumes[p].humain ? d.repitJoueur : 0);
      if (v > mieux) { mieux = v; choix = k; }
    }
    if (choix >= 0 && mieux > 1) envoyerBateau(r, choix, 0.35);
  }
}

function penserBots(dt) {
  for (const r of G.royaumes) {
    if (r.humain || !r.vivant || !r.place) continue;
    if ((r.reflexion -= dt) > 0) continue;
    r.reflexion = G.diff.reflexion * (0.6 + G.rnd() * 0.8);
    penserBot(r);
  }
}

// ==================== MISE À JOUR ====================
function miseAJour(dt) {
  if (G.phase === 'placement') {
    G.compteAPlacer -= dt;
    if (G.compteAPlacer <= 0) commencerGuerre();
    return;
  }
  const avant = G.temps;
  G.temps += dt;
  if (avant < G.diff.treve && G.temps >= G.diff.treve) { message('La trêve est finie : les royaumes peuvent s’attaquer !', '#ff8a7a'); Son.jouer('cor'); }
  economie(dt);
  penserBots(dt);
  avancerAttaques();
  avancerBateaux(dt);
  for (const f of G.effets) f.vie -= dt;
  G.effets = G.effets.filter((f) => f.vie > 0);
  if (G.fini) return;
  // Victoire : 70 % des terres, ou plus aucun royaume vivant en face
  const moi = G.royaumes[0];
  const vivants = G.royaumes.filter((r) => r.vivant && !r.humain).length;
  if (moi.vivant && (moi.cases >= G.carte.terres * 0.7 || vivants === 0)) finPartie(true);
  else {
    // Un autre royaume qui possède 80 % des terres a gagné
    const chef = G.royaumes.find((r) => !r.humain && r.vivant && r.cases >= G.carte.terres * 0.8);
    if (chef) { message(chef.nom + ' règne désormais sur ' + G.carte.nom + '.', '#ff8a7a'); finPartie(false); }
  }
}

// ==================== MESSAGES ET EFFETS ====================
function message(txt, couleur) {
  G.messages.unshift({ txt, couleur: couleur || '#f6ead2', t: G.temps });
  if (G.messages.length > 6) G.messages.pop();
  majJournal();
}
function effet(k, couleur) {
  G.effets.push({ k, couleur, vie: 0.8, max: 0.8 });
}

// ==================== FIN DE PARTIE ====================
function finPartie(victoire) {
  if (G.fini) return;
  G.fini = true;
  const moi = G.royaumes[0], part = Math.round(moi.cases / G.carte.terres * 100);
  const st = sauvegarde.stats;
  st.parties++;
  if (victoire) st.victoires++;
  st.meilleur = Math.max(st.meilleur, part);
  st.royaumes += G.elimines;
  enregistrer();
  $('finTitre').textContent = victoire ? 'VICTOIRE !' : 'TON ROYAUME EST TOMBÉ';
  $('finSous').textContent = victoire
    ? 'Le royaume de ' + moi.nom + ' règne sur ' + G.carte.nom.replace('Le ', 'le ').replace('L’', 'l’') + '.'
    : 'Il faudra reconstruire… Essaie de grandir plus vite au début, puis de bâtir des châteaux aux frontières.';
  const classe = classement();
  const rang = classe.findIndex((r) => r.humain) + 1;
  $('finStats').replaceChildren(...[
    [part + ' %', 'des terres'], [String(G.elimines), 'royaumes vaincus'], [minutes(G.temps), 'de règne'],
    [victoire ? '1er' : rang ? rang + 'e' : '—', 'au classement']
  ].map(([v, l]) => el('div', { classe: 'stat' }, [el('b', { texte: v }), el('span', { texte: l })])));
  $('fin').hidden = false;
  $('btnRejouer').focus();
  Son.jouer(victoire ? 'victoire' : 'defaite');
}
const minutes = (s) => { const m = Math.floor(s / 60); return m + ' min ' + String(Math.floor(s % 60)).padStart(2, '0'); };
function classement() {
  return G.royaumes.filter((r) => r.place && r.vivant).sort((a, b) => b.cases - a.cases);
}

// ==================== LE DESSIN ====================
const cv = $('carte');
const ctx = cv.getContext('2d');
let image = null, imgData = null, imgCtx = null;
const cam = { s: 1, ox: 0, oy: 0, min: 1 };

// Couleur d'une case : le sol façon carte ancienne, teinté par la couleur du royaume
function peindreCase(k) {
  const c = G.carte, t = G.terrain[k], i = k * 4, d = imgData.data, L = G.L;
  let r, g, b;
  if (!t) {
    const f = Math.min(1, c.large[k] / 18);
    r = 74 - 40 * f; g = 128 - 62 * f; b = 140 - 44 * f;
    if (c.large[k] <= 1) { r += 20; g += 22; b += 18; }
  } else {
    const base = SOL[t];
    const amont = k > L ? c.ombre[k - L - 1] : c.ombre[k];
    const lum = Math.max(0.78, Math.min(1.2, 1 + (c.ombre[k] - amont) * 2.4)) * (0.97 + ((k * 2654435761) >>> 28) / 300);
    r = base[0] * lum; g = base[1] * lum; b = base[2] * lum;
    const p = G.proprio[k];
    if (p >= 0) {
      const roy = G.royaumes[p];
      let bord = false;
      voisins(k, (v) => { if (G.proprio[v] !== p && (G.terrain[v] || false)) bord = true; });
      if (bord) { r = roy.sombre[0]; g = roy.sombre[1]; b = roy.sombre[2]; }
      else { r = r * 0.45 + roy.rgb[0] * 0.55; g = g * 0.45 + roy.rgb[1] * 0.55; b = b * 0.45 + roy.rgb[2] * 0.55; }
    } else if (c.cote[k]) { r *= 0.82; g *= 0.8; b *= 0.74; }
  }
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
    G.sale.fill(0);
    G.toutRepeindre = false;
  } else {
    const s = G.sale;
    for (let k = 0; k < G.N; k++) if (s[k]) { s[k] = 0; peindreCase(k); }
  }
  imgCtx.putImageData(imgData, 0, 0);
}

function ajusterCanvas() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(200, Math.round(r.width * dpr)), h = Math.max(150, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) {
    const ancien = cv.width;
    cv.width = w; cv.height = h;
    if (G) { cam.min = Math.min(w / G.L, h / G.H); if (!ancien || cam.s < cam.min) recentrer(); }
  }
}
function recentrer() {
  if (!G) return;
  cam.min = Math.min(cv.width / G.L, cv.height / G.H);
  cam.s = cam.min;
  cam.ox = (cv.width - G.L * cam.s) / 2;
  cam.oy = (cv.height - G.H * cam.s) / 2;
}
function bornerCamera() {
  cam.s = Math.max(cam.min, Math.min(cam.min * 14, cam.s));
  const mw = G.L * cam.s, mh = G.H * cam.s;
  cam.ox = mw <= cv.width ? (cv.width - mw) / 2 : Math.min(0, Math.max(cv.width - mw, cam.ox));
  cam.oy = mh <= cv.height ? (cv.height - mh) / 2 : Math.min(0, Math.max(cv.height - mh, cam.oy));
}
function zoomer(f, px, py) {
  const s0 = cam.s;
  cam.s = Math.max(cam.min, Math.min(cam.min * 14, cam.s * f));
  const k = cam.s / s0;
  cam.ox = px - (px - cam.ox) * k;
  cam.oy = py - (py - cam.oy) * k;
  bornerCamera();
}
const versEcran = (x, y) => [cam.ox + x * cam.s, cam.oy + y * cam.s];
function caseSous(px, py) {
  const x = Math.floor((px - cam.ox) / cam.s), y = Math.floor((py - cam.oy) / cam.s);
  return x < 0 || y < 0 || x >= G.L || y >= G.H ? -1 : y * G.L + x;
}

// Petites icônes des bâtiments, dessinées au trait comme sur une carte ancienne
function iconeBatiment(c, type, x, y, t, couleur) {
  c.save();
  c.translate(x, y);
  c.scale(t / 20, t / 20);
  c.lineWidth = 1.6;
  c.strokeStyle = '#2a1a0c';
  c.fillStyle = '#f3e2b8';
  c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = couleur;
  if (type === 'ville') {
    c.beginPath(); c.rect(-7, -1, 6, 7); c.rect(1, -4, 6, 10); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, -1); c.lineTo(-4, -5); c.lineTo(0, -1); c.moveTo(0, -4); c.lineTo(4, -9); c.lineTo(8, -4); c.stroke();
  } else if (type === 'chateau') {
    c.beginPath(); c.rect(-7, -3, 14, 10); c.fill(); c.stroke();
    c.beginPath();
    for (let i = 0; i < 4; i++) c.rect(-7 + i * 4, -6, 2.5, 3);
    c.fill(); c.stroke();
    c.fillStyle = '#2a1a0c'; c.fillRect(-1.5, 2, 3, 5);
  } else if (type === 'port') {
    c.strokeStyle = couleur; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-4, -4); c.lineTo(4, -4);
    c.moveTo(-7, 2); c.quadraticCurveTo(-6, 7, 0, 7); c.quadraticCurveTo(6, 7, 7, 2); c.stroke();
    c.beginPath(); c.arc(0, -8, 2, 0, TAU); c.stroke();
  } else {
    c.beginPath(); c.moveTo(-8, 6); c.lineTo(-3, -4); c.lineTo(1, 2); c.lineTo(4, -2); c.lineTo(8, 6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffcc4d'; c.beginPath(); c.arc(0, 4, 2.2, 0, TAU); c.fill(); c.stroke();
  }
  c.restore();
}
function dessinerBateau(c, x, y, t, angle, couleur) {
  c.save();
  c.translate(x, y);
  c.scale(t / 16, t / 16);
  c.rotate(Math.sin(angle) * 0.1);
  c.fillStyle = '#5a3a20'; c.strokeStyle = '#2a1a0c'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-8, 1); c.lineTo(8, 1); c.lineTo(5, 6); c.lineTo(-5, 6); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -10); c.stroke();
  c.fillStyle = couleur;
  c.beginPath(); c.moveTo(1, -9); c.lineTo(8, -1); c.lineTo(1, -1); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-1, -8); c.lineTo(-7, -1); c.lineTo(-1, -1); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

function dessiner(temps) {
  const c = ctx, W = cv.width, H = cv.height, dpr = W / Math.max(1, cv.getBoundingClientRect().width);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#1e3e58';
  c.fillRect(0, 0, W, H);
  if (!G) return;
  peindre();
  c.imageSmoothingEnabled = cam.s < 3;
  c.drawImage(image, cam.ox, cam.oy, G.L * cam.s, G.H * cam.s);

  // Bâtiments
  const tIcone = Math.max(11 * dpr, Math.min(28 * dpr, cam.s * 3.2));
  for (const [k, b] of G.batiments) {
    const p = G.proprio[k];
    if (p < 0) continue;
    const [x, y] = versEcran(k % G.L + 0.5, Math.floor(k / G.L) + 0.5);
    if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
    iconeBatiment(c, b.type, x, y, tIcone, G.royaumes[p].couleur);
  }
  // Bateaux
  for (const b of G.bateaux) {
    const i = Math.floor(b.pos), f = b.pos - i, k0 = b.chemin[i], k1 = b.chemin[Math.min(b.chemin.length - 1, i + 1)];
    const x0 = k0 % G.L, y0 = Math.floor(k0 / G.L), x1 = k1 % G.L, y1 = Math.floor(k1 / G.L);
    const [x, y] = versEcran(x0 + (x1 - x0) * f + 0.5, y0 + (y1 - y0) * f + 0.5);
    dessinerBateau(c, x, y, Math.max(12 * dpr, cam.s * 2.6), temps * 3 + i, G.royaumes[b.r].couleur);
  }
  // Effets (cercles qui s'agrandissent)
  for (const e of G.effets) {
    const [x, y] = versEcran(e.k % G.L + 0.5, Math.floor(e.k / G.L) + 0.5), k = 1 - e.vie / e.max;
    c.beginPath(); c.arc(x, y, (6 + k * 30) * dpr, 0, TAU);
    c.strokeStyle = rgba(e.couleur, 1 - k); c.lineWidth = 3 * dpr; c.stroke();
  }
  // Noms des royaumes et leurs troupes
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  for (const r of G.royaumes) {
    if (!r.vivant || r.cases < 6) continue;
    const taille = Math.min(16, Math.max(1.1, Math.sqrt(r.cases) / 3.2)) * cam.s;
    if (taille < 8 * dpr) continue;
    const [x, y] = versEcran(r.sx / r.cases + 0.5, r.sy / r.cases + 0.5);
    if (x < -200 || y < -60 || x > W + 200 || y > H + 60) continue;
    const t = Math.min(taille, 34 * dpr);
    c.font = Math.round(t) + 'px ' + POLICE_TITRE;
    c.lineWidth = Math.max(2, t / 5);
    c.strokeStyle = 'rgba(25,15,5,.85)';
    c.strokeText(r.nom, x, y - t * 0.35);
    c.fillStyle = r.humain ? '#ffe9a8' : '#f6ead2';
    c.fillText(r.nom, x, y - t * 0.35);
    c.font = '700 ' + Math.round(t * 0.72) + 'px ' + POLICE_TEXTE;
    c.strokeText('⚔ ' + court(r.troupes), x, y + t * 0.55);
    c.fillStyle = '#ffffff';
    c.fillText('⚔ ' + court(r.troupes), x, y + t * 0.55);
  }
  // Aides : où va naître le royaume, où l'on construit
  if (G.survol >= 0) {
    const k = G.survol, cx = k % G.L, cy = Math.floor(k / G.L);
    const [x, y] = versEcran(cx + 0.5, cy + 0.5);
    if (G.phase === 'placement') {
      c.beginPath(); c.arc(x, y, 4.5 * cam.s, 0, TAU);
      c.fillStyle = G.terrain[k] ? 'rgba(255,233,168,.35)' : 'rgba(224,82,63,.35)'; c.fill();
      c.strokeStyle = '#ffe9a8'; c.lineWidth = 2 * dpr; c.stroke();
    } else if (G.mode) {
      const err = peutBatir(G.royaumes[0], G.mode, k);
      c.beginPath(); c.arc(x, y, Math.max(8 * dpr, cam.s * 1.6), 0, TAU);
      c.strokeStyle = err ? '#e0523f' : '#8bd450'; c.lineWidth = 3 * dpr; c.stroke();
      if (G.mode === 'chateau' && !err) { c.beginPath(); c.arc(x, y, 12 * cam.s, 0, TAU); c.setLineDash([6 * dpr, 6 * dpr]); c.strokeStyle = 'rgba(255,233,168,.8)'; c.lineWidth = 1.5 * dpr; c.stroke(); c.setLineDash([]); }
    }
  }
  // Un cadre et une ombre douce sur les bords, comme une carte posée sur une table
  const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(40,25,10,0)');
  v.addColorStop(1, 'rgba(40,25,10,.35)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  roseDesVents(c, 44 * dpr, H - 44 * dpr, 30 * dpr);
}

function roseDesVents(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.globalAlpha = 0.85;
  c.strokeStyle = '#2a1a0c';
  c.lineWidth = r / 30;
  for (let i = 0; i < 8; i++) {
    const long = i % 2 ? r * 0.55 : r;
    c.save();
    c.rotate(i * Math.PI / 4);
    c.beginPath(); c.moveTo(0, -long); c.lineTo(r * 0.12, 0); c.lineTo(0, r * 0.12); c.closePath();
    c.fillStyle = i % 2 ? '#c9b27a' : '#f0deb4'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -long); c.lineTo(-r * 0.12, 0); c.lineTo(0, r * 0.12); c.closePath();
    c.fillStyle = i % 2 ? '#8a6a3d' : '#a8432c'; c.fill(); c.stroke();
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, r * 0.1, 0, TAU); c.fillStyle = '#ffcc4d'; c.fill(); c.stroke();
  c.font = Math.round(r * 0.36) + 'px ' + POLICE_TITRE;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f0deb4';
  c.fillText('N', 0, -r * 1.22);
  c.restore();
}

// ==================== LE SON (créé par le code) ====================
const Son = {
  ctx: null, maitre: null, derniers: {},
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.maitre = this.ctx.createGain();
      this.maitre.gain.value = 0.35;
      this.maitre.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  note(f, d, type, v, ff, dec) {
    const a = this.ctx, t0 = a.currentTime + (dec || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (ff) o.frequency.exponentialRampToValueAtTime(ff, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(this.maitre); o.start(t0); o.stop(t0 + d + 0.05);
  },
  jouer(nom) {
    if (!sauvegarde.son || !this.ctx) return;
    const t = performance.now();
    if (t - (this.derniers[nom] || 0) < 80) return;
    this.derniers[nom] = t;
    const n = (f, d, ty, v, ff, dec) => this.note(f, d, ty, v, ff, dec);
    switch (nom) {
      case 'clic': n(700, 0.04, 'triangle', 0.05); break;
      case 'non': n(160, 0.15, 'square', 0.05); break;
      case 'attaque': n(220, 0.12, 'sawtooth', 0.05, 140); n(330, 0.12, 'sawtooth', 0.04, 0, 0.08); break;
      case 'construire': [0, 0.1, 0.2].forEach((d) => n(180, 0.06, 'square', 0.04, 0, d)); break;
      case 'bateau': n(300, 0.4, 'sine', 0.06, 200); break;
      case 'cor': [196, 262, 330, 392].forEach((f, i) => n(f, i === 3 ? 0.6 : 0.16, 'sawtooth', 0.04, 0, i * 0.16)); break;
      case 'victoire courte': [523, 659, 784].forEach((f, i) => n(f, 0.12, 'triangle', 0.06, 0, i * 0.08)); break;
      case 'victoire': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => n(f, 0.2, 'triangle', 0.08, 0, i * 0.14)); break;
      case 'defaite': [392, 330, 262, 196].forEach((f, i) => n(f, 0.3, 'sawtooth', 0.06, 0, i * 0.22)); break;
    }
  }
};

// ==================== L'INTERFACE ====================
const ecrits = {};
function ecrire(id, v) { v = String(v); if (ecrits[id] !== v) { ecrits[id] = v; $(id).textContent = v; } }

function construireBoutons() {
  const zone = $('batiments');
  ORDRE_BATIMENTS.forEach((type) => {
    const d = BATIMENTS[type];
    const ic = el('canvas', { width: 64, height: 64, 'aria-hidden': 'true' });
    iconeBatiment(ic.getContext('2d'), type, 32, 32, 48, '#a8432c');
    zone.append(el('button', { type: 'button', classe: 'bati', id: 'b_' + type, title: d.info, onclick: () => choisirMode(type) }, [
      ic, el('span', null, [el('b', { texte: d.nom }), el('small', { id: 'p_' + type, texte: d.prix + ' or' })]), el('kbd', { texte: d.touche })
    ]));
  });
}
function choisirMode(type) {
  if (!G || G.phase !== 'jeu' || G.fini) return;
  G.mode = G.mode === type ? null : type;
  Son.jouer('clic');
  majAide();
}
function majAide() {
  if (!G) return;
  let t;
  if (G.phase === 'placement') t = 'Clique sur la carte pour choisir où naît ton royaume (' + Math.ceil(G.compteAPlacer) + ' s).';
  else if (G.mode) t = 'Construire : ' + BATIMENTS[G.mode].nom + ' (' + prixBatiment(G.royaumes[0], G.mode) + ' or). Clique sur une case de ton royaume' + (G.mode === 'port' ? ', au bord de la mer' : '') + '. Échap pour annuler.';
  else t = 'Clique sur une terre sauvage ou un royaume voisin pour l’attaquer avec ' + Math.round(G.ratio * 100) + ' % de tes troupes. Au-delà de la mer, il faut un port.';
  ecrire('aide', t);
}

function majJournal() {
  if (!G) return;
  $('journal').replaceChildren(...G.messages.map((m) => el('li', { style: 'color:' + m.couleur, texte: m.txt })));
}

let cleClassement = '';
function majInterface() {
  if (!G) return;
  const moi = G.royaumes[0];
  ecrire('hTroupes', court(moi.troupes));
  ecrire('hMax', court(maxTroupes(moi)));
  ecrire('hOr', fmt(moi.or));
  ecrire('hTerre', (moi.cases / G.carte.terres * 100).toFixed(1).replace('.', ',') + ' %');
  ecrire('hRoyaumes', String(G.royaumes.filter((r) => r.vivant && r.place).length));
  ecrire('hTemps', G.phase === 'jeu' && enTreve() ? minutes(G.diff.treve - G.temps) : minutes(G.temps));
  ecrire('hTempsNom', G.phase === 'jeu' && enTreve() ? 'Trêve' : 'Règne');
  ecrire('btnVitesse', 'Vitesse ×' + G.vitesse);
  ecrire('btnPause', G.pause ? 'Reprendre' : 'Pause');
  ecrire('btnSon', 'Son : ' + (sauvegarde.son ? 'oui' : 'non'));
  ecrire('hAttaques', moi.attaques.length ? moi.attaques.map((a) => (a.cible >= 0 ? G.royaumes[a.cible].nom : 'Terres sauvages') + ' ' + court(a.troupes)).join(' · ') : 'Aucune attaque en cours');
  $('placement').hidden = G.phase !== 'placement';
  if (G.phase === 'placement') ecrire('compte', Math.ceil(G.compteAPlacer) + ' s');
  majAide();
  ORDRE_BATIMENTS.forEach((type) => {
    const prix = prixBatiment(moi, type), b = $('b_' + type);
    ecrire('p_' + type, fmt(prix) + ' or');
    b.disabled = G.phase !== 'jeu' || G.fini || moi.or < prix;
    b.classList.toggle('choisi', G.mode === type);
  });
  const classe = classement();
  const top = classe.slice(0, 8);
  if (!top.includes(moi) && moi.vivant) top.push(moi);
  const cle = top.map((r) => r.id + ':' + Math.round(r.cases / G.carte.terres * 1000) + ':' + court(r.troupes)).join('|');
  if (cle !== cleClassement) {
    cleClassement = cle;
    $('classement').replaceChildren(...top.map((r) => el('li', { classe: r.humain ? 'moi' : '' }, [
      el('span', { classe: 'rang', texte: String(classe.indexOf(r) + 1) }),
      el('i', { style: 'background:' + r.couleur }),
      el('span', { classe: 'nomr', texte: r.nom }),
      el('b', { texte: (r.cases / G.carte.terres * 100).toFixed(1).replace('.', ',') + ' %' })
    ])));
  }
}

// Bulle d'information sous la souris : à qui est la case, combien de soldats
function majInfobulle(px, py, k) {
  const ib = $('infobulle');
  if (!G || k < 0 || G.phase !== 'jeu') { ib.hidden = true; return; }
  const t = G.terrain[k], p = G.proprio[k];
  let txt;
  if (!t) txt = 'La mer';
  else if (p < 0) txt = 'Terres sauvages · ' + NOMS_TERRAIN[t];
  else {
    const r = G.royaumes[p];
    txt = r.nom + (r.humain ? ' (toi)' : '') + ' · ' + court(r.troupes) + ' soldats · ' + NOMS_TERRAIN[t];
    const b = G.batiments.get(k);
    if (b) txt += ' · ' + BATIMENTS[b.type].nom;
  }
  ib.textContent = txt;
  ib.hidden = false;
  const zone = $('zoneCarte').getBoundingClientRect();
  ib.style.left = Math.min(zone.width - 220, px + 14) + 'px';
  ib.style.top = (py + 16) + 'px';
}

// ==================== ACTIONS DU JOUEUR ====================
// La terre sauvage visée est-elle reliée par la terre à notre royaume ? (sinon il faut un bateau)
function sauvageAccessible(k) {
  const vu = new Set([k]), file = [k];
  let ok = false;
  for (let i = 0; i < file.length && i < 6000 && !ok; i++) {
    voisins(file[i], (v) => {
      if (ok || !G.terrain[v]) return;
      if (G.proprio[v] === 0) { ok = true; return; }
      if (G.proprio[v] < 0 && !vu.has(v)) { vu.add(v); file.push(v); }
    });
  }
  return ok;
}
function clic(k) {
  if (!G || G.fini || k < 0) return;
  Son.init();
  const moi = G.royaumes[0];
  if (G.phase === 'placement') {
    if (placerJoueur(k)) message('Ton royaume naîtra ici. Clique ailleurs pour changer, ou commence la guerre.', '#ffe9a8');
    else { message('Choisis une case de terre, pas la mer.', '#ff8a7a'); Son.jouer('non'); }
    return;
  }
  if (G.pause) return;
  if (G.mode) {
    const err = batir(moi, G.mode, k);
    if (err) { message(err, '#ff8a7a'); Son.jouer('non'); }
    else { message(BATIMENTS[G.mode].nom + ' construit' + (G.mode === 'ville' || G.mode === 'mine' ? 'e' : '') + ' !', '#8bd450'); G.mode = null; majAide(); }
    return;
  }
  if (!G.terrain[k]) return;
  const p = G.proprio[k];
  if (p === 0) return;
  const parTerre = p < 0 ? sauvageAccessible(k) : sontVoisins(moi, p);
  if (parTerre) {
    if (attaquer(moi, p, G.ratio)) {
      Son.jouer('attaque');
      effet(k, moi.couleur);
      message('Tu attaques ' + (p < 0 ? 'les terres sauvages' : G.royaumes[p].nom) + '.', '#ffe9a8');
    } else { message('Pas assez de troupes.', '#ff8a7a'); Son.jouer('non'); }
  } else {
    const err = envoyerBateau(moi, k, G.ratio);
    if (err) { message(err, '#ff8a7a'); Son.jouer('non'); }
    else { message('Un bateau part vers ' + (p < 0 ? 'des terres sauvages' : G.royaumes[p].nom) + '.', '#ffe9a8'); effet(k, moi.couleur); }
  }
}

// ==================== SOURIS, CLAVIER, TACTILE ====================
const pointeurs = new Map();
let glisse = null, pince = null;
const posCanvas = (e) => {
  const r = cv.getBoundingClientRect(), s = cv.width / r.width;
  return [(e.clientX - r.left) * s, (e.clientY - r.top) * s, e.clientX - r.left, e.clientY - r.top];
};
cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId);
  pointeurs.set(e.pointerId, posCanvas(e));
  if (pointeurs.size === 2) {
    const [a, b] = [...pointeurs.values()];
    pince = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
    glisse = null;
  } else glisse = { x: e.clientX, y: e.clientY, ox: cam.ox, oy: cam.oy, bouge: false, bouton: e.button };
});
cv.addEventListener('pointermove', (e) => {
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
    if (Math.abs(dx) + Math.abs(dy) > 6) glisse.bouge = true;
    if (glisse.bouge && G) {
      const s = cv.width / cv.getBoundingClientRect().width;
      cam.ox = glisse.ox + dx * s; cam.oy = glisse.oy + dy * s;
      bornerCamera();
    }
  }
  if (G) { G.survol = caseSous(p[0], p[1]); majInfobulle(p[2], p[3], G.survol); }
});
const relacher = (e) => {
  pointeurs.delete(e.pointerId);
  if (pointeurs.size < 2) pince = null;
  if (glisse && !glisse.bouge && glisse.bouton === 0 && G) { const p = posCanvas(e); clic(caseSous(p[0], p[1])); }
  glisse = null;
};
cv.addEventListener('pointerup', relacher);
cv.addEventListener('pointercancel', (e) => { pointeurs.delete(e.pointerId); glisse = null; pince = null; });
cv.addEventListener('pointerleave', () => { if (G) G.survol = -1; $('infobulle').hidden = true; });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('wheel', (e) => {
  if (!G) return;
  e.preventDefault();
  const p = posCanvas(e);
  zoomer(e.deltaY < 0 ? 1.18 : 1 / 1.18, p[0], p[1]);
}, { passive: false });

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !G) return;
  if (e.target && e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
  const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (t === 'Escape') { if (G.mode) { G.mode = null; majAide(); } return; }
  if (t === ' ') { e.preventDefault(); if (G.phase === 'placement') commencerGuerre(); else basculerPause(); return; }
  if (t === 'm') { basculerSon(); return; }
  const i = ['1', '2', '3', '4'].indexOf(t);
  if (i >= 0) { choisirMode(ORDRE_BATIMENTS[i]); return; }
  if (t === 'q' || t === 'e') { changerRatio(G.ratio + (t === 'e' ? 0.1 : -0.1)); return; }
  if (t === 'v') changerVitesse();
  if (t === 'c') recentrer();
});

function changerRatio(v) {
  if (!G) return;
  G.ratio = Math.max(0.05, Math.min(1, Math.round(v * 20) / 20));
  $('ratio').value = Math.round(G.ratio * 100);
  ecrire('ratioTxt', Math.round(G.ratio * 100) + ' %');
  majAide();
}
function basculerPause() { if (G && G.phase === 'jeu' && !G.fini) { G.pause = !G.pause; Son.jouer('clic'); } }
function changerVitesse() { if (G) { G.vitesse = G.vitesse === 1 ? 2 : G.vitesse === 2 ? 4 : 1; Son.jouer('clic'); } }
function basculerSon() { sauvegarde.son = !sauvegarde.son; enregistrer(); if (sauvegarde.son) { Son.init(); Son.jouer('clic'); } }

$('ratio').addEventListener('input', (e) => changerRatio(Number(e.target.value) / 100));
$('btnPause').addEventListener('click', basculerPause);
$('btnVitesse').addEventListener('click', changerVitesse);
$('btnSon').addEventListener('click', basculerSon);
$('btnZoomPlus').addEventListener('click', () => G && zoomer(1.4, cv.width / 2, cv.height / 2));
$('btnZoomMoins').addEventListener('click', () => G && zoomer(1 / 1.4, cv.width / 2, cv.height / 2));
$('btnRecentrer').addEventListener('click', recentrer);
$('btnCommencer').addEventListener('click', () => { Son.init(); commencerGuerre(); });
$('btnRejouer').addEventListener('click', () => lancer());
$('btnMenu').addEventListener('click', ouvrirMenu);
$('btnAbandon').addEventListener('click', () => { if (G && !G.fini && G.phase === 'jeu') { G.pause = false; finPartie(false); } else ouvrirMenu(); });

// ==================== LE MENU ====================
function construireMenu() {
  $('nom').value = sauvegarde.nom;
  const zc = $('couleurs');
  COULEURS.slice(0, 16).forEach((c) => zc.append(el('button', {
    type: 'button', classe: 'pastille', style: 'background:' + c, 'aria-label': 'Couleur ' + c, 'aria-pressed': String(c === sauvegarde.couleur),
    onclick: (e) => { sauvegarde.couleur = c; zc.querySelectorAll('.pastille').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); enregistrer(); }
  })));
  const choix = (zone, liste, cle) => liste.forEach(([id, nom, info]) => $(zone).append(el('button', {
    type: 'button', classe: 'choix', 'aria-pressed': String(sauvegarde[cle] === id), 'data-id': id,
    onclick: (e) => { sauvegarde[cle] = id; $(zone).querySelectorAll('.choix').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); enregistrer(); }
  }, [el('b', { texte: nom }), el('small', { texte: info })])));
  choix('choixCarte', [['monde', 'Le Monde', 'Tous les continents'], ['europe', 'L’Europe', 'Plus grande, plus de détails']], 'carte');
  choix('choixDiff', [['facile', 'Facile', '12 royaumes'], ['normal', 'Normal', '22 royaumes'], ['difficile', 'Difficile', '34 royaumes, plus agressifs']], 'difficulte');
  majStatsMenu();
}
function majStatsMenu() {
  const s = sauvegarde.stats;
  $('statsMenu').textContent = s.parties
    ? 'Parties : ' + s.parties + ' · Victoires : ' + s.victoires + ' · Record : ' + s.meilleur + ' % des terres · Royaumes vaincus : ' + s.royaumes
    : 'Première partie ? Lis « Comment jouer » juste en dessous.';
}
function ouvrirMenu() {
  $('fin').hidden = true;
  $('menu').hidden = false;
  majStatsMenu();
  $('btnJouer').focus();
}
function lancer() {
  Son.init();
  sauvegarde.nom = ($('nom').value || '').replace(/\s+/g, ' ').trim().slice(0, 18);
  enregistrer();
  nouvellePartie(sauvegarde.carte, sauvegarde.difficulte, sauvegarde.nom || 'Ton royaume', sauvegarde.couleur);
  $('menu').hidden = true;
  $('fin').hidden = true;
  $('zoneCarte').style.aspectRatio = G.L + ' / ' + G.H;
  cv.width = 0;
  ajusterCanvas();
  recentrer();
  changerRatio(0.3);
  cleClassement = '';
  majJournal();
  message('Choisis où naît ton royaume : clique sur la carte.', '#ffe9a8');
  Son.jouer('clic');
}
$('btnJouer').addEventListener('click', lancer);
$('formMenu').addEventListener('submit', (e) => { e.preventDefault(); lancer(); });

// ==================== BOUCLE ====================
let dernier = performance.now(), reserve = 0, horloge = 0, dernierHud = 0;
function boucle(t) {
  const dt = Math.min(0.25, (t - dernier) / 1000);
  dernier = t;
  horloge += dt;
  if (G && !G.fini && !G.pause) {
    reserve += dt * (G.phase === 'jeu' ? G.vitesse : 1);
    let n = 0;
    while (reserve >= PAS && n++ < 12) { miseAJour(PAS); reserve -= PAS; }
  } else reserve = 0;
  ajusterCanvas();
  dessiner(horloge);
  if (t - dernierHud > 120) { dernierHud = t; majInterface(); }
  requestAnimationFrame(boucle);
}

// Fond du menu : la carte du monde, sans royaumes
construireBoutons();
construireMenu();
nouvellePartie('monde', 'facile', '', COULEURS[1]);
G.phase = 'menu';
$('zoneCarte').style.aspectRatio = G.L + ' / ' + G.H;
ajusterCanvas();
recentrer();
requestAnimationFrame(boucle);
})();
