{
  // ===================== RÉGLAGES =====================
  const T = 40, VW = 900, VH = 600, ROWS = 15, PAS = 1000 / 60, PAR_MONDE = 6, BONUS = PAR_MONDE;
  const MONDES = [
    { nom: 'PLAINES VERTES', ciel: ['#3f9cff', '#c4ecff'], loin: '#6cc46a', pres: '#3f9a4a', sol: '#c07a3e', sol2: '#6e3f1e', herbe: '#5bd13f', brique: '#c8643a',
      pierre: '#a08a74', astre: 'soleil', relief: 'collines', deco: 'arbres', boss: 'GOLEM DES PLAINES', bossC: '#c0743a', nuages: true,
      niveaux: ['Premiers pas', 'Collines fleuries', 'Forêt des pommiers', 'Ravin des ronces', 'Sentier du géant', 'Château du Golem', 'Salle aux trésors'] },
    { nom: 'DÉSERT DORÉ', ciel: ['#ff9a5a', '#ffe7b0'], loin: '#e8a868', pres: '#c27c42', sol: '#e6bc6c', sol2: '#9a6a30', herbe: '#f7dc94', brique: '#d98a45',
      pierre: '#b08a5a', astre: 'soleil', relief: 'mesas', deco: 'cactus', boss: 'SCARABÉE GÉANT', bossC: '#3f8fd0',
      niveaux: ['Dunes chaudes', 'Canyon rouge', 'Oasis perdue', 'Tempête de sable', 'Tombeau oublié', 'Château du Scarabée', 'Salle aux trésors'] },
    { nom: 'MONTAGNES GELÉES', ciel: ['#6eb2ea', '#eaf7ff'], loin: '#b4cfe6', pres: '#86a9cc', sol: '#8cbfe0', sol2: '#46769c', herbe: '#ffffff', brique: '#7cc4ea',
      pierre: '#6d90b0', astre: 'soleil', relief: 'pics', deco: 'sapins', boss: 'YÉTI DES NEIGES', bossC: '#46a8ff', glace: true, nuages: true,
      niveaux: ['Pente gelée', 'Pont de glace', 'Lac de givre', 'Blizzard', 'Sommet glacé', 'Château du Yéti', 'Salle aux trésors'] },
    { nom: 'VOLCAN ARDENT', ciel: ['#1e0806', '#8a2a10'], loin: '#4a1a10', pres: '#2a0e08', sol: '#5e3e34', sol2: '#2a1410', herbe: '#ff7a2a', brique: '#8a4030',
      pierre: '#6a4a40', astre: 'braise', relief: 'iles', deco: 'fleches', boss: 'ROI DU VOLCAN', bossC: '#ff4a2a', lave: true, nuit: true,
      niveaux: ['Pied du volcan', 'Pont de lave', 'Cheminées de feu', 'Rivière de magma', 'Cratère grondant', 'Château du Volcan', 'Salle aux trésors'] },
    { nom: 'ROYAUME DES NUAGES', ciel: ['#8fcaff', '#ffeefa'], loin: '#ffffff', pres: '#dce9ff', sol: '#f6f9ff', sol2: '#b8cce8', herbe: '#ffcf4a', brique: '#e8b860',
      pierre: '#c4d0ee', astre: 'soleil', relief: 'nuages', deco: 'ballons', boss: 'SEIGNEUR DES VENTS', bossC: '#ff5aa8', gravite: .72, nuages: true,
      niveaux: ['Escalier du ciel', 'Îles flottantes', 'Tempête', 'Orage éternel', 'Pont des éclairs', 'Château des vents', 'Salle aux trésors'] },
    { nom: 'CAVERNES DE CRISTAL', ciel: ['#07071e', '#24184e'], loin: '#2a2456', pres: '#18123a', sol: '#4a3a7a', sol2: '#22183e', herbe: '#7cf7ff', brique: '#6a5aaa',
      pierre: '#5a4a8a', astre: 'aurore', relief: 'pics', deco: 'cristaux', boss: 'ARAIGNÉE DE CRISTAL', bossC: '#7cf7ff', nuit: true,
      niveaux: ['Grotte scintillante', 'Galerie des échos', 'Lac souterrain', 'Mine abandonnée', 'Gouffre sans fond', 'Château de l’Araignée', 'Salle aux trésors'] },
    { nom: 'CITADELLE DU CHAOS', ciel: ['#050210', '#3a0a3a'], loin: '#2a0a2e', pres: '#160618', sol: '#3e2a44', sol2: '#1a0a1e', herbe: '#ff4fb8', brique: '#5a2a4a',
      pierre: '#4a3a54', astre: 'vortex', relief: 'modules', deco: 'tours', boss: 'ROI DU CHAOS', bossC: '#b04ad8', lave: true, nuit: true,
      niveaux: ['Portes du chaos', 'Remparts brisés', 'Forge noire', 'Pont des ombres', 'Salle des miroirs', 'Trône du Chaos', 'Salle aux trésors'] },
  ];
  const NB = MONDES.length * PAR_MONDE;
  // Gardiens de fin de monde (dans leur château) et mini-boss (à la fin des niveaux 3 et 5 de chaque monde)
  const BOSS_MONDE = ['golem', 'scarabee', 'yeti', 'volcan', 'vents', 'araignee', 'chaos'];
  const MINIS = ['glorpRoi', 'carapaxGeant', 'reineZap', 'megaTourelle'];
  const BOSS = {
    // pv : chaque saut sur la tête enlève 2. À la moitié, le boss passe en phase 2 (plus rapide, nouvelles attaques).
    golem: { nom: 'GOLEM DES PLAINES', c: '#c0743a', w: 92, h: 92, pv: 10 },
    scarabee: { nom: 'SCARABÉE GÉANT', c: '#3f8fd0', w: 108, h: 70, pv: 10 },
    yeti: { nom: 'YÉTI DES NEIGES', c: '#46a8ff', w: 86, h: 100, pv: 10 },
    volcan: { nom: 'ROI DU VOLCAN', c: '#ff4a2a', w: 88, h: 98, pv: 12 },
    vents: { nom: 'SEIGNEUR DES VENTS', c: '#ff5aa8', w: 90, h: 80, pv: 12, vole: true },
    araignee: { nom: 'ARAIGNÉE DE CRISTAL', c: '#7cf7ff', w: 96, h: 66, pv: 12, vole: true },
    chaos: { nom: 'ROI DU CHAOS', c: '#b04ad8', w: 80, h: 108, pv: 18 },
    glorpRoi: { nom: 'ROI GLORP', c: '#ff6b8b', w: 72, h: 60, pv: 8, mini: true },
    carapaxGeant: { nom: 'CARAPAX GÉANT', c: '#46c8ff', w: 74, h: 60, pv: 8, mini: true },
    reineZap: { nom: 'REINE ZAPPEUSE', c: '#ffe14d', w: 64, h: 56, pv: 8, mini: true, vole: true },
    megaTourelle: { nom: 'MÉGA-TOURELLE', c: '#ff8a3d', w: 78, h: 64, pv: 8, mini: true },
  };
  const nomNiveau = i => i >= NB ? `${i - NB + 1}-★` : `${Math.floor(i / PAR_MONDE) + 1}-${i % PAR_MONDE + 1}`;
  const MODE = { duo: false, expert: false };

  // Musiques originales, composées à partir de ces réglages (une par monde, plus la carte en dernier)
  const MUSIQUES = [
    { tempo: 125, racine: 220, gamme: [0, 2, 4, 7, 9], prog: [0, 3, 4, 2], lead: 'square', vLead: .03, basse: 'triangle', pat: 'r...r.o.r...f.o.', kick: 'x.......x.......', caisse: '....x.......x...', hh: '..x...x...x...x.', densite: .62, echo: true },
    { tempo: 140, racine: 147, gamme: [0, 1, 4, 5, 7, 8, 10], prog: [0, 0, 5, 4], lead: 'sawtooth', vLead: .018, basse: 'triangle', pat: 'r..rr..or..rf...', kick: 'x..x....x..x....', caisse: '....x.......x..x', hh: 'x.x.x.x.x.x.x.x.', densite: .5 },
    { tempo: 150, racine: 262, gamme: [0, 2, 3, 7, 8], prog: [0, 2, 3, 1], lead: 'sine', vLead: .05, basse: 'sine', pat: 'r.......o.......', kick: 'x...............', caisse: '........x.......', hh: '....x.......x...', densite: .45, echo: true },
    { tempo: 118, racine: 110, gamme: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4], lead: 'square', vLead: .025, basse: 'sawtooth', pat: 'r.r.r.r.o.r.f.r.', kick: 'x...x...x...x...', caisse: '....x.......x.x.', hh: '..x...x...x...xx', densite: .55 },
    { tempo: 122, racine: 196, gamme: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 1, 4], lead: 'triangle', vLead: .05, basse: 'square', pat: 'r.o.r.o.f.o.r.o.', kick: 'x.....x...x.....', caisse: '....x.......x...', hh: 'xxxxxxxxxxxxxxxx', densite: .7, echo: true },
    { tempo: 135, racine: 233, gamme: [0, 2, 3, 7, 10], prog: [0, 5, 3, 4], lead: 'sine', vLead: .045, basse: 'triangle', pat: 'r...o...r.f.o...', kick: 'x.......x.......', caisse: '........x.......', hh: '..x...x...x...x.', densite: .5, echo: true },
    { tempo: 112, racine: 98, gamme: [0, 1, 3, 5, 6, 8, 10], prog: [0, 1, 5, 4], lead: 'sawtooth', vLead: .02, basse: 'sawtooth', pat: 'r.r.o.r.r.r.f.o.', kick: 'x..x..x.x..x..x.', caisse: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.', densite: .6 },
    { tempo: 170, racine: 262, gamme: [0, 2, 4, 7, 9], prog: [0, 4, 3, 2], lead: 'sine', vLead: .04, basse: 'sine', pat: 'r.......f.......', kick: '................', caisse: '................', hh: '................', densite: .4, echo: true },
  ];

  const $ = id => document.getElementById(id);
  const cv = $('jeu'), ctx = cv.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = VW * DPR; cv.height = VH * DPR; ctx.scale(DPR, DPR);
  const CALME = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fmt = n => Math.round(n).toLocaleString('fr-FR');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function graine(txt) { let h = 1779033703; for (const c of String(txt)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function etoile(g, x, y, R, r, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, d = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); }

  // ===================== PROFIL =====================
  function lire(cle, defaut) { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  // stats.version : 3 = 6 niveaux par monde · 4 = 7 mondes (avant : 5 mondes, puis 4 niveaux par monde)
  const VERSION = 4;
  const STATS0 = { parties: 0, finis: 0, ennemis: 0, eclats: 0, boss: 0, mini: 0, morts: 0, sauts: 0, temps: 0, salles: 0, duo: 0, bonus: 0, eclair: 0, combo: 0, distance: 0, points: 0, expertFinis: 0, version: 0 };
  const vierge = () => ({ points: 0, achats: { jour: true, vert: true }, decor: 'jour', tenue: 'vert', fond: 'monde', succes: {}, pseudo: '', debloque: 0, niveaux: {}, debloqueX: 0, niveauxX: {}, stats: { ...STATS0, version: VERSION } });

  // ----- sécurité : on ne fait jamais confiance aux données lues (navigateur ou en ligne) -----
  const MAX_RECORD = 300000, MAX_POINTS = 5000000, MAX_STAT = 1e9, NB_MAX = MONDES.length * (PAR_MONDE + 1);
  const entier = (v, max = MAX_STAT) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? clamp(n, 0, max) : 0; };
  const objet = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const texteSur = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').slice(0, max) : '';
  function assainirNiveaux(src) {
    const res = {};
    for (const [i, n] of Object.entries(objet(src))) {
      const k = Number(i); if (!Number.isInteger(k) || k < 0 || k >= NB_MAX) continue;
      const o = objet(n), et = Array.isArray(o.etoiles) ? o.etoiles : [];
      res[k] = { record: entier(o.record, MAX_RECORD), etoiles: [0, 1, 2].map(j => et[j] === true), fini: o.fini === true };
      const c = entier(o.chrono, 99999); if (c > 0) res[k].chrono = c;
    }
    return res;
  }
  function assainir(v) {
    v = objet(v);
    const st = objet(v.stats), stats = {};
    for (const k of Object.keys(STATS0)) stats[k] = entier(st[k]);
    const achats = { jour: true, vert: true };
    for (const [k, x] of Object.entries(objet(v.achats))) if (x === true && /^[a-z0-9-]{1,20}$/.test(k)) achats[k] = true;
    const succes = {};
    for (const [k, x] of Object.entries(objet(v.succes))) if (x === true && /^[a-z0-9]{1,20}$/.test(k)) succes[k] = true;
    return { points: entier(v.points, MAX_POINTS), achats, succes, stats,
      decor: texteSur(v.decor, 20) || 'jour', tenue: texteSur(v.tenue, 20) || 'vert', fond: texteSur(v.fond, 20) || 'monde', pseudo: texteSur(v.pseudo, 16),
      debloque: entier(v.debloque, NB_MAX), niveaux: assainirNiveaux(v.niveaux), debloqueX: entier(v.debloqueX, NB_MAX), niveauxX: assainirNiveaux(v.niveauxX) };
  }
  // anciennes sauvegardes (4 niveaux par monde, le 4e = boss) : on garde les records au bon endroit
  function migrer(v) {
    v = assainir(v);
    if (v.stats.version >= VERSION) return v;
    const NB5 = 5 * PAR_MONDE; // les 5 premiers mondes (version 3)
    if (v.stats.version < 3) {
      const ANC = 4, NB_ANC = 5 * ANC;
      const conv = i => i >= NB_ANC ? NB5 + (i - NB_ANC) : Math.floor(i / ANC) * PAR_MONDE + (i % ANC === ANC - 1 ? PAR_MONDE - 1 : i % ANC);
      const convDeb = d => d >= NB_ANC ? NB5 - 1 : Math.floor(d / ANC) * PAR_MONDE + (d % ANC === ANC - 1 ? 3 : d % ANC);
      for (const cle of ['niveaux', 'niveauxX']) { const n = {}; for (const [i, info] of Object.entries(v[cle])) n[conv(+i)] = info; v[cle] = n; }
      v.debloque = convDeb(v.debloque); v.debloqueX = convDeb(v.debloqueX);
    }
    // version 4 : deux mondes en plus, les salles aux trésors sont rangées après eux
    for (const cle of ['niveaux', 'niveauxX']) { const n = {}; for (const [i, info] of Object.entries(v[cle])) n[+i >= NB5 ? +i - NB5 + NB : +i] = info; v[cle] = n; }
    if (v.niveaux[NB5 - 1] && v.niveaux[NB5 - 1].fini) v.debloque = Math.max(v.debloque, NB5);
    if (v.niveauxX[NB5 - 1] && v.niveauxX[NB5 - 1].fini) v.debloqueX = Math.max(v.debloqueX, NB5);
    v.stats.version = VERSION;
    return v;
  }
  function charger() {
    const v2 = lire('saut.profil2', null);
    if (v2) return migrer(v2);
    const p = vierge(), v1 = lire('saut.profil', null);
    if (v1) { // très ancienne version : 3 niveaux par monde
      const conv = i => { const m = Math.floor(i / 3), n = i % 3; return m >= 5 ? NB + (m - 5) : m * PAR_MONDE + (n === 2 ? PAR_MONDE - 1 : n); };
      for (const [i, info] of Object.entries(objet(v1.niveaux))) p.niveaux[conv(+i)] = info;
      p.debloque = conv(entier(v1.debloque, 99));
    }
    return assainir(p);
  }
  let P = charger();
  P.achats = { jour: true, vert: true, ...(P.achats || {}) };
  const DECORS = [
    ['jour', 'Ciel de jour', 0, 'linear-gradient(180deg,#3f6fd8,#8fc6ff 60%,#3f8f4f 61%)'],
    ['coucher', 'Coucher de soleil', 300, 'linear-gradient(180deg,#2a1a4a,#e8607a 60%,#4a1f4a 61%)'],
    ['nuit', 'Nuit étoilée', 600, 'radial-gradient(2px 2px at 30% 30%,#fff 99%,transparent),radial-gradient(2px 2px at 70% 20%,#fff 99%,transparent),linear-gradient(180deg,#03061a,#23366e 60%,#0f2834 61%)'],
    ['neige', 'Tempête de neige', 900, 'radial-gradient(3px 3px at 30% 40%,#fff 99%,transparent),radial-gradient(3px 3px at 70% 25%,#fff 99%,transparent),linear-gradient(180deg,#6d88aa,#e8f0f8 60%,#c4d4ea 61%)'],
    ['ocean', 'Fond marin', 1300, 'radial-gradient(circle at 40% 40%,transparent 4px,#fff8 5px,transparent 6px),linear-gradient(180deg,#2ab8d0,#053a66 60%,#c8a060 61%)'],
    ['volcan', 'Volcan en éruption', 1800, 'radial-gradient(2px 2px at 40% 30%,#ffb020 99%,transparent),linear-gradient(180deg,#150404,#ff6a1a 60%,#24100a 61%)'],
    ['espace', 'Galaxie', 2500, 'radial-gradient(circle at 70% 35%,#ffb8e0 0 8%,#b04ad8 14%,transparent 16%),radial-gradient(1.5px 1.5px at 20% 30%,#fff 99%,transparent),linear-gradient(180deg,#02010a,#3a1a6a 60%,#1a1030 61%)'],
    ['arcade', 'Néon rétro', 3500, 'linear-gradient(90deg,#46f2ff55 1px,transparent 1px) 0 0/12px 12px,linear-gradient(180deg,#0a0020,#7a1a6a 60%,#12002a 61%)'],
  ];
  const TENUES = [
    ['vert', 'Forêt', 0, '#2f9e5a', '#23804a', '#ffd166'],
    ['bleu', 'Océan', 400, '#2a7ad8', '#1a5ab0', '#ffd166'],
    ['violet', 'Mage', 800, '#7a4ad8', '#5a2ab0', '#ffd166'],
    ['noir', 'Ninja', 1200, '#2a2a3a', '#14141e', '#ff4a4a'],
    ['blanc', 'Flocon', 1600, '#e8f0ff', '#b8c8e8', '#46a8ff'],
    ['rose', 'Bonbon', 2000, '#ff7ab8', '#e0508a', '#ffffff'],
    ['or', 'Doré', 3000, '#e8b830', '#c08a10', '#fff6c8'],
    ['arc', 'Arc-en-ciel', 5000, 'arc', 'arc', '#ffffff'],
  ];
  // Fonds de jeu : changent le ciel derrière les niveaux (achetés avec les points des pièces étoilées)
  const FONDS = [
    ['monde', 'Ciel du monde', 0, null],
    ['f-aube', 'Aube rose', 250, { ciel: ['#ff9ac2', '#ffe9c8'], astre: 'soleil', nuages: true }],
    ['f-crepuscule', 'Crépuscule', 500, { ciel: ['#2a1a5a', '#ff8a5a'], astre: 'soleil', nuages: true, teinte: 'rgba(60,20,70,.35)' }],
    ['f-lune', 'Pleine lune', 800, { ciel: ['#050a24', '#2a3a7a'], astre: 'lune', nuit: '#ffffff', teinte: 'rgba(10,15,50,.5)' }],
    ['f-aurore', 'Aurore boréale', 1200, { ciel: ['#02101e', '#0a3a4a'], astre: 'aurore', nuit: '#c8fff0', teinte: 'rgba(5,30,40,.5)' }],
    ['f-planete', 'Vue sur la planète', 1600, { ciel: ['#02010a', '#1a1040'], astre: 'planete', nuit: '#ffffff', teinte: 'rgba(20,10,50,.5)' }],
    ['f-bonbons', 'Ciel en bonbons', 2000, { ciel: ['#ffb8e8', '#b8f0ff'], astre: 'soleil', nuages: true, nuageC: 'rgba(255,235,250,.95)', teinte: 'rgba(255,120,200,.18)' }],
    ['f-orage', 'Orage', 2600, { ciel: ['#1a2030', '#5a6478'], astre: 'aucun', nuages: true, nuageC: 'rgba(70,78,96,.9)', teinte: 'rgba(20,25,40,.4)', eclairs: true }],
    ['f-vortex', 'Vortex cosmique', 3200, { ciel: ['#0a0218', '#3a0a4a'], astre: 'vortex', nuit: '#ffb8f0', teinte: 'rgba(40,0,60,.5)' }],
    ['f-neon', 'Ville néon', 4000, { ciel: ['#0a0020', '#7a1a6a'], astre: 'soleil', nuit: '#46f2ff', teinte: 'rgba(30,0,60,.45)', grille: true }],
  ];
  const fondActuel = () => (FONDS.find(f => f[0] === P.fond && (f[0] === 'monde' || P.achats[f[0]])) || FONDS[0]);
  function appliquerDecor() { document.documentElement.dataset.decor = P.decor || 'jour'; }
  appliquerDecor();
  let ptsNiveau = 0;
  function points(n) { P.points = (P.points || 0) + n; P.stats.points = (P.stats.points || 0) + n; ptsNiveau += n; }
  const table = () => MODE.expert ? P.niveauxX : P.niveaux;
  const debloque = () => MODE.expert ? P.debloqueX : P.debloque;
  const infoNiv = (i, t = table()) => (t || {})[i] || { record: 0, etoiles: [false, false, false], fini: false };
  const etoilesMonde = m => [...Array(PAR_MONDE).keys()].reduce((s, k) => s + infoNiv(m * PAR_MONDE + k, P.niveaux).etoiles.filter(Boolean).length, 0);
  const bonusOuvert = m => etoilesMonde(m) >= 5;
  const expertOuvert = () => !!infoNiv(NB - 1, P.niveaux).fini;
  const totalGrandes = (p = P) => Object.entries(p.niveaux || {}).filter(([i]) => +i < NB).map(([, n]) => n).reduce((s, n) => s + (n.etoiles || []).filter(Boolean).length, 0);
  const scoreTotal = (p = P) => [...Object.values(p.niveaux || {}), ...Object.values(p.niveauxX || {})].reduce((s, n) => s + (n.record || 0), 0);
  const nbFinis = (p = P) => Object.entries(p.niveaux || {}).filter(([i, n]) => +i < NB && n.fini).length;

  // ===================== SUCCÈS =====================
  const SUCCES = [
    ['premier', 'Premier pas', 'Finis ton premier niveau.', () => nbFinis() >= 1],
    ['explorateur', 'Explorateur', 'Entre dans une salle secrète.', () => P.stats.salles >= 1],
    ['tresor', 'Chercheur de trésors', 'Finis un niveau bonus.', () => P.stats.bonus >= 1],
    ['etoiles15', 'Chasseur d’étoiles', 'Trouve 15 grandes étoiles.', () => totalGrandes() >= 15],
    ['boss3', 'Tombeur de géants', 'Bats 3 gardiens.', () => P.stats.boss >= 3],
    ['eclair', 'Éclair', 'Finis un niveau en moins de 60 secondes.', () => P.stats.eclair >= 1],
    ['duo', 'Duo de choc', 'Finis un niveau à 2 joueurs.', () => P.stats.duo >= 1],
    ['riche', 'Fortune', 'Ramasse 1 000 pièces.', () => P.stats.eclats >= 1000],
    ['chasseur', 'Nettoyeur', 'Bats 200 ennemis.', () => P.stats.ennemis >= 200],
    ['sauteur', 'Ressort', 'Saute 2 000 fois.', () => P.stats.sauts >= 2000],
    ['heros', 'Héros des royaumes', 'Bats le Roi du Chaos et vois la fin du jeu.', () => !!infoNiv(NB - 1, P.niveaux).fini],
    ['legende', 'Légende', 'Finis le mode expert.', () => !!infoNiv(NB - 1, P.niveauxX).fini],
    ['complet', 'Collection complète', `Trouve les ${NB * 3} grandes étoiles.`, () => totalGrandes() >= NB * 3],
    ['mini5', 'Dompteur', 'Bats 5 mini-boss.', () => P.stats.mini >= 5],
    ['chateaux', 'Maître des châteaux', `Bats les ${MONDES.length} gardiens dans leurs châteaux.`, () => MONDES.map((x, m) => m).every(m => infoNiv(m * PAR_MONDE + PAR_MONDE - 1, P.niveaux).fini)],
    ['boutique', 'Collectionneur', 'Achète 3 fonds de jeu.', () => Object.keys(P.achats).filter(k => k.startsWith('f-')).length >= 3],
  ];
  let annonce = null;
  function verifierSucces() {
    P.succes = P.succes || {};
    for (const [id, nom] of SUCCES) if (!P.succes[id] && SUCCES.find(x => x[0] === id)[3]()) {
      P.succes[id] = true; annonce = { t: nom, vie: 220 }; Son.grande(); points(100);
    }
  }

  // ===================== SON (synthétisé) =====================
  const Son = (() => {
    let ac = null, maitre = null, busMus = null, busEff = null, actif = lire('saut.son', true), minuterie = null, pas = 0;
    let volMus = lire('saut.volMus', 70), volEff = lire('saut.volEff', 80), def = MUSIQUES[0], melodie = null, bossMode = false;
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { ac = new A(); } catch (e) { return; }
      maitre = ac.createGain(); maitre.gain.value = actif ? .45 : 0; maitre.connect(ac.destination);
      busMus = ac.createGain(); busMus.gain.value = volMus / 100; busMus.connect(maitre);
      busEff = ac.createGain(); busEff.gain.value = volEff / 80; busEff.connect(maitre);
    }
    function bip(f, d = .1, type = 'square', vol = .15, glisse = 0, delai = 0, bus) {
      if (!ac || !actif) return;
      const t = ac.currentTime + delai, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * glisse), t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(bus || busEff); o.start(t); o.stop(t + d + .03);
    }
    function bruit(d = .3, vol = .2, f0 = 3000, f1 = 100, bus) {
      if (!ac || !actif) return;
      const n = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + d);
      g.gain.value = vol; s.buffer = buf; s.connect(f); f.connect(g); g.connect(bus || busEff); s.start();
    }
    function composer(d, seed) {
      const r = mulberry(seed), motif = []; let deg = 4;
      for (let i = 0; i < 16; i++) {
        if (i === 0 || r() < d.densite) { deg = clamp(deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)], 0, 9); motif.push(deg); } else motif.push(null);
      }
      const varie = motif.map((x, i) => x === null ? (r() < .25 ? clamp((motif[i - 1] ?? 4) + 1, 0, 9) : null) : clamp(x + (r() < .5 ? 2 : -1), 0, 9));
      const fin = motif.slice(); fin[12] = fin[12] ?? 3; fin[14] = 0; fin[15] = null;
      return [motif, motif.map((x, i) => i >= 12 && x !== null ? clamp(x + 1, 0, 9) : x), varie, fin];
    }
    const freq = (deg, base = def.racine) => { const L = def.gamme.length; return base * Math.pow(2, (def.gamme[((deg % L) + L) % L] + 12 * Math.floor(deg / L)) / 12); };
    function tic() {
      if (!ac || !actif) return;
      const s = pas % 64, bar = Math.floor(s / 16), i = s % 16, c = def.prog[bar], dt = def.tempo / 1000;
      const n = melodie[bar][i];
      if (n !== null) {
        bip(freq(n + c) * (bossMode ? 1 : 2), dt * 1.8, def.lead, def.vLead, 0, 0, busMus);
        if (def.echo) bip(freq(n + c) * 2, dt * 1.5, def.lead, def.vLead * .35, 0, dt * 3, busMus);
      }
      const b = def.pat[i], L = def.gamme.length;
      if (b !== '.') bip(freq(c + (b === 'f' ? (L >= 7 ? 4 : 3) : 0), def.racine / 2) * (b === 'o' ? 2 : 1), dt * 1.6, def.basse, .09, 0, 0, busMus);
      const kick = bossMode ? i % 4 === 0 : def.kick[i] === 'x';
      if (kick) bip(150, .16, 'sine', .22, .25, 0, busMus);
      if (def.caisse[i] === 'x' || (bossMode && i % 8 === 4)) bruit(.12, .1, 5000, 900, busMus);
      if (def.hh[i] === 'x') bruit(.03, .03, 10000, 6000, busMus);
      if (i === 0 && bar === 0) bip(freq(c + 2) * 2, dt * 14, 'sine', .015, 0, 0, busMus);
      pas++;
    }
    return {
      init,
      musique(on, quelle = 0, boss = false) {
        clearInterval(minuterie); minuterie = null; if (!on) return;
        init(); def = MUSIQUES[quelle]; bossMode = boss; melodie = composer(def, 4242 + quelle * 97); pas = 0;
        minuterie = setInterval(tic, boss ? def.tempo * .8 : def.tempo);
      },
      basculer() { init(); actif = !actif; ecrire('saut.son', actif); if (maitre) maitre.gain.setTargetAtTime(actif ? .45 : 0, ac.currentTime, .05); return actif; },
      get actif() { return actif; },
      get volumes() { return [volMus, volEff]; },
      reglerVolume(quoi, v) {
        if (quoi === 'mus') { volMus = v; ecrire('saut.volMus', v); if (busMus) busMus.gain.setTargetAtTime(v / 100, ac.currentTime, .05); }
        else { volEff = v; ecrire('saut.volEff', v); if (busEff) busEff.gain.setTargetAtTime(v / 80, ac.currentTime, .05); }
      },
      saut: () => bip(330, .16, 'square', .07, 2.2),
      piece: () => { bip(1319, .06, 'square', .06); bip(1760, .18, 'square', .06, 0, .06); },
      ecrase: () => bip(260, .12, 'square', .12, .4),
      tok: () => bip(140, .07, 'square', .1),
      casse: () => bruit(.25, .25, 2500, 200),
      sortie: () => [262, 330, 392, 523, 659].forEach((f, i) => bip(f, .07, 'triangle', .1, 0, i * .04)),
      power: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => bip(f, .08, 'square', .06, 0, i * .05)),
      vie: () => [659, 784, 1319, 1047, 1175, 1568].forEach((f, i) => bip(f, .1, 'square', .06, 0, i * .08)),
      touche: () => bip(500, .35, 'square', .1, .3),
      mort: () => { [523, 494, 466, 440].forEach((f, i) => bip(f, .18, 'square', .09, 0, .15 + i * .18)); bip(220, .6, 'triangle', .1, .5, .9); },
      tir: () => bip(900, .08, 'square', .05, .3),
      tourelle: () => bip(300, .12, 'sawtooth', .05, .5),
      coup: () => bruit(.12, .15, 3000, 500),
      grande: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => bip(f, .15, 'triangle', .1, 0, i * .07)),
      balise: () => [523, 784, 1047].forEach((f, i) => bip(f, .14, 'sine', .12, 0, i * .08)),
      portail: () => { bip(200, 1.2, 'sine', .14, 6); bip(300, 1.2, 'triangle', .06, 5, .1); },
      bossCoup: () => { bruit(.4, .3, 1500, 80); bip(120, .4, 'sawtooth', .12, .5); },
      bossMort: () => { bruit(1.4, .4, 3000, 40); [262, 330, 392, 523, 659, 784].forEach((f, i) => bip(f, .25, 'square', .08, 0, .4 + i * .1)); },
      boss: () => { bip(70, 1.2, 'sawtooth', .14, 1.6); bruit(1, .2, 400, 60); },
      alerte: () => bip(880, .08, 'square', .05),
      fin: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => bip(f, .2, 'square', .07, 0, i * .12)),
      compte: () => bip(1500, .03, 'square', .025),
      pas: () => bip(200, .04, 'triangle', .04),
      choix: () => bip(660, .06, 'triangle', .08),
    };
  })();
  const btnSon = $('btnSon');
  const majSon = () => { btnSon.textContent = Son.actif ? 'Son : activé' : 'Son : coupé'; };
  btnSon.onclick = () => { Son.basculer(); majSon(); };
  majSon();

  // ===================== GÉNÉRATION DES NIVEAUX =====================
  function genNiveau(m, n, expert) {
    const r = mulberry(graine('grand-saut-v3-' + m + '-' + n + (expert ? '-x' : '')));
    const R = (a, b) => a + r() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), RC = t => t[Math.floor(r() * t.length)];
    // niveaux 1 à 3 : comme avant · 4 et 5 : niveaux durs de fin de monde · 6 : château du boss
    const estBoss = n === PAR_MONDE - 1, difficile = n === 3 || n === 4, mini = n === 2 || n === 4;
    const diff = m * 3 + Math.min(n, 2) + (n === 2 ? .5 : 0) + (n === 3 ? 2.5 : n === 4 ? 3.5 : 0) + (expert ? 3 : 0);
    const LW = estBoss ? 150 : 250 + Math.round(diff * 10) + (mini ? 30 : 0);
    const t = new Uint8Array(LW * ROWS), contenu = {}, ents = [], cand = [];
    const set = (x, y, v) => { if (x >= 0 && x < LW && y >= 0 && y < ROWS) t[y * LW + x] = v; };
    const get = (x, y) => (x >= 0 && x < LW && y >= 0 && y < ROWS) ? t[y * LW + x] : 0;
    const sol = (x0, x1, g) => { for (let x = x0; x < x1; x++) for (let y = g; y < ROWS; y++) set(x, y, 1); };
    const pieces = (x0, nb, y) => { for (let i = 0; i < nb; i++) if (!get(x0 + i, y)) set(x0 + i, y, 8); };
    const pool = (difficile ? (m === 0 ? ['glorp', 'carapax', 'carapax', 'piqueur'] : ['glorp', 'carapax', 'piqueur', 'piqueur', 'piqueur'])
      : m === 0 ? (n === 0 ? ['glorp'] : ['glorp', 'glorp', 'carapax']) : m === 1 ? ['glorp', 'carapax', 'piqueur'] : ['glorp', 'carapax', 'piqueur', 'piqueur'])
      // nouveaux ennemis : sauteur (dès le niveau 1-2), bombe (dès le monde 2), spectre (dès le monde 3)
      .concat(m === 0 ? (n >= 1 ? ['sauteur'] : []) : m === 1 ? ['sauteur', 'bombe'] : ['sauteur', 'bombe', 'spectre'], difficile ? ['sauteur', 'bombe'] : []);
    const ennemi = (type, cx, g) => ents.push(creerEnnemi(type, cx * T + 5, g * T));
    const bloc = (x, y, quoi) => { set(x, y, 3); contenu[y * LW + x] = quoi; };
    const CHUNKS = [['plat', 3, 0], ['trou', 3, 0], ['blocs', 3, 0], ['colonnes', 2, 0], ['colline', 2, 0], ['ennemis', 2, 0], ['escalier', 1.5, 1],
                    ['pics', 1.6, 1], ['plateformes', 1.6, 2], ['mobile', 1.3, 3], ['volants', 1.2, 3], ['chute', 1.3, 6], ['tourelles', 1.3, 8],
                    ['jets', 1.4, 2], ['scies', 1.3, 4], ['pilons', 1.2, 5]]; // obstacles : jets de flammes, scies, pilons
    let x = 0, g = 12, dernier = '';
    sol(0, 14, g); x = 14;
    const fin = estBoss ? 94 : mini ? LW - 56 : LW - 38, bonusTrou = m === 4 || difficile ? 1 : 0;
    // dans les niveaux durs : tous les pièges sont possibles, et les passages faciles sont plus rares
    const poids = c => difficile && ['plat', 'colline', 'blocs'].includes(c[0]) ? c[1] * .45 : difficile && ['pics', 'chute', 'tourelles', 'volants', 'mobile', 'trou'].includes(c[0]) ? c[1] * 1.6 : c[1];
    while (x < fin) {
      const dispo = CHUNKS.filter(c => (difficile ? c[2] <= diff + 4 : c[2] <= diff) && c[0] !== dernier).map(c => [c[0], poids(c), c[2]]);
      let k = r() * dispo.reduce((s, c) => s + c[1], 0), c = dispo[0];
      for (const d of dispo) { k -= d[1]; if (k <= 0) { c = d; break; } }
      const ch = c[0]; dernier = ch;
      if (ch === 'plat') {
        const len = RI(5, 9); sol(x, x + len, g);
        if (r() < .45 + diff * .03) ennemi(RC(pool), x + len - 2, g);
        if (r() < .5) pieces(x + 1, RI(3, 5), g - 3);
        x += len;
      } else if (ch === 'trou') {
        const lg = RI(2, 2 + Math.min(3, 1 + Math.floor(diff / 3))) + bonusTrou;
        for (let i = 0; i < lg; i++) set(x + i, g - 3 - (i > 0 && i < lg - 1 ? 1 : 0), 8);
        if (r() < .4) cand.push({ x: (x + lg / 2) * T, y: (g - 6) * T });
        x += lg; g = clamp(g + RC([0, 0, -1, 1]), 9, 12); sol(x, x + 3, g); x += 3;
      } else if (ch === 'blocs') {
        const len = 11; sol(x, x + len, g);
        const motif = RC(['23232', '2332', '323', '22322', '232', '3']), y = g - 4;
        let pw = false;
        for (let i = 0; i < motif.length; i++) {
          const bx = x + 3 + i;
          if (motif[i] === '2') set(bx, y, 2);
          else {
            let q = 'piece';
            if (!pw && r() < .55) { q = 'power'; pw = true; }
            else if (r() < .07) q = 'etoile';
            else if (r() < .05) q = 'vie';
            else if (r() < .12) q = 'multi';
            bloc(bx, y, q);
          }
        }
        if (motif.length >= 4 && r() < .5) { bloc(x + 3 + Math.floor(motif.length / 2), g - 8, 'piece'); cand.push({ x: (x + 3 + motif.length / 2) * T, y: (g - 10) * T }); }
        else cand.push({ x: (x + 3 + motif.length / 2) * T - 15, y: (g - 6) * T - 10 });
        if (r() < .7) ennemi(RC(pool), x + 8, g);
        x += len;
      } else if (ch === 'colonnes') {
        const len = 13; sol(x, x + len, g);
        const h1 = RI(2, 3), h2 = RI(2, Math.min(4, 2 + Math.floor(diff / 3)));
        for (const [px, h] of [[x + 3, h1], [x + 9, h2]]) for (let yy = g - h; yy < g; yy++) { set(px, yy, 5); set(px + 1, yy, 5); }
        ennemi(RC(pool), x + 6, g);
        pieces(x + 9, 2, g - h2 - 1);
        if (r() < .5) cand.push({ x: (x + 9.5) * T, y: (g - h2 - 3) * T });
        x += len;
      } else if (ch === 'colline') {
        const ng = clamp(g + RC([-2, -1, 1, 2]), 8, 12), len = RI(6, 10);
        sol(x, x + len, ng); g = ng;
        if (r() < .5) ennemi(RC(pool), x + len - 2, g);
        if (r() < .5 && g >= 10) { for (let i = 2; i < 5; i++) set(x + i, g - 4, 7); pieces(x + 2, 3, g - 5); }
        x += len;
      } else if (ch === 'ennemis') {
        const len = 12; sol(x, x + len, g);
        const nb = RI(2, 3); for (let i = 0; i < nb; i++) ennemi(RC(pool), x + 4 + i * 3, g);
        if (r() < .5) pieces(x + 3, 5, g - 4);
        x += len;
      } else if (ch === 'escalier') {
        const lg = RI(1, 2 + Math.min(1, Math.floor(diff / 4)));
        sol(x, x + 4, g);
        for (let i = 0; i < 4; i++) for (let k2 = 0; k2 <= i; k2++) set(x + i, g - 1 - k2, 5);
        x += 4 + lg;
        sol(x, x + 4, g);
        for (let i = 0; i < 4; i++) for (let k2 = 0; k2 < 4 - i; k2++) set(x + i, g - 1 - k2, 5);
        pieces(x - lg, lg, g - 6);
        if (r() < .5) cand.push({ x: (x - lg / 2) * T, y: (g - 8) * T });
        x += 4; sol(x, x + 2, g); x += 2;
      } else if (ch === 'pics') {
        const len = 9, k2 = RI(2, 3 + (diff > 6 ? 1 : 0)); sol(x, x + len, g);
        for (let i = 0; i < k2; i++) { set(x + 3 + i, g - 1, 6); set(x + 3 + i, g - 4, 8); }
        x += len;
      } else if (ch === 'plateformes') {
        const pw = RI(7, 10) + bonusTrou;
        for (let px = x + 1; px < x + pw - 2; px += 4) {
          const row = g - RI(1, 3); for (let i = 0; i < 3; i++) set(px + i, row, 7);
          if (r() < .5) pieces(px, 3, row - 1);
          if (r() < .3) cand.push({ x: (px + 1) * T, y: (row - 4) * T });
        }
        x += pw; sol(x, x + 3, g); x += 3;
      } else if (ch === 'mobile') {
        const pw = RI(8, 11), vert = r() < .35;
        if (vert) ents.push({ type: 'plat', x: (x + Math.floor(pw / 2) - 1) * T, y: (g - 1) * T, w: 3 * T, h: 14, axe: 'y', min: (g - 5) * T, max: (g + 1) * T, v: 1.2, dx: 0, dy: 0 });
        else ents.push({ type: 'plat', x: (x + 1) * T, y: (g - 1) * T, w: 3 * T, h: 14, axe: 'x', min: (x + 1) * T, max: (x + pw - 4) * T, v: 1.4, dx: 0, dy: 0 });
        pieces(x + 3, pw - 6, g - 4);
        if (r() < .5) cand.push({ x: (x + pw / 2) * T, y: (g - 6) * T });
        x += pw; sol(x, x + 3, g); x += 3;
      } else if (ch === 'volants') {
        const len = 10; sol(x, x + len, g);
        ennemi('zappeur', x + 5, g - 3); if (diff > 7) ennemi('zappeur', x + 8, g - 5);
        x += len;
      } else if (ch === 'chute') {
        const pw = RI(7, 9);
        for (let px = x + 1; px < x + pw - 1; px += 3) ents.push({ type: 'chute', x: px * T, y: (g - 1 - (px % 2)) * T, w: 2 * T, h: 14, t: 0, tombe: false, vy: 0, dx: 0, dy: 0 });
        x += pw; sol(x, x + 3, g); x += 3;
      } else if (ch === 'tourelles') {
        const len = 12; sol(x, x + len, g);
        for (let yy = g - 2; yy < g; yy++) { set(x + 6, yy, 5); set(x + 7, yy, 5); }
        ents.push(creerEnnemi('tourelle', (x + 6) * T + 3, (g - 2) * T));
        pieces(x + 1, 3, g - 3); pieces(x + 9, 2, g - 3);
        if (r() < .4) cand.push({ x: (x + 6.5) * T, y: (g - 6) * T });
        x += len;
      } else if (ch === 'jets') { // jets de flammes qui sortent du sol par intervalles
        const len = 11; sol(x, x + len, g);
        for (const [i, dec] of [[3, 0], [7, 60]]) ents.push({ type: 'jet', piege: true, x: (x + i) * T + 6, y: g * T, w: 28, h: 0, cycle: 0, dec: dec + RI(0, 20), actif: false });
        pieces(x + 4, 3, g - 4);
        x += len;
      } else if (ch === 'scies') { // une scie qui va et vient au ras du sol : saute par-dessus au bon moment
        const len = 12; sol(x, x + len, g);
        ents.push({ type: 'scie', piege: true, x: (x + 3) * T, y: g * T - 40, w: 36, h: 36, min: (x + 2) * T, max: (x + len - 3) * T, v: 1.4 + diff * .05, actif: false });
        pieces(x + 3, 6, g - 4);
        if (r() < .4) cand.push({ x: (x + 6) * T, y: (g - 5) * T });
        x += len;
      } else if (ch === 'pilons') { // blocs de pierre qui s'écrasent sur le sol
        const len = 12; sol(x, x + len, g);
        for (const [i, dec] of [[3, 0], [8, 70]]) ents.push({ type: 'pilon', piege: true, x: (x + i) * T, y: (g - 6) * T, haut: (g - 6) * T, bas: g * T - 40, w: 2 * T - 4, h: 40, phase: 'attend', t: dec, actif: false });
        pieces(x + 5, 2, g - 3);
        x += len;
      }
    }
    let portail = null, arene = null, chateau = null;
    if (estBoss || mini) {
      g = 12; sol(x, LW, g);
      const x0 = x + 5; arene = { x0, x1: x0 + 21, g, verrou: false, mini, sorte: estBoss ? BOSS_MONDE[m] : MINIS[(m + (n === 4 ? 2 : 0)) % MINIS.length] };
      if (estBoss) { chateau = { x0: x - 9 }; sol(chateau.x0, x, 12); for (let c = chateau.x0; c < x; c++) for (let y = 0; y < 12; y++) if (get(c, y) !== 8) set(c, y, 0); }
      for (let y = 0; y < g; y++) set(x0 + 22, y, 5);
      for (let i = 4; i < 7; i++) { set(x0 + i, 8, 7); set(x0 + 11 + i, 8, 7); }
      for (let c = x0 + 23; c < LW; c++) for (let y = 0; y < ROWS; y++) set(c, y, 5);
    } else {
      sol(x, LW, g);
      for (let i = 0; i < 6; i++) for (let k2 = 0; k2 <= i; k2++) set(x + 2 + i, g - 1 - k2, 5);
      portail = { x: (x + 13) * T, y: g * T - 96, w: 56, h: 96 };
    }
    // Balise : sur un sol plat et dégagé, loin des ennemis et hors de portée des tourelles
    if (chateau) for (let i = ents.length - 1; i >= 0; i--) if (ents[i].etat && ents[i].x > chateau.x0 * T) ents.splice(i, 1); // pas d'ennemis dans le hall du château
    let cp = null;
    const cpCible = estBoss ? arene.x0 - 9 : Math.floor(fin / 2), cpFin = estBoss ? arene.x0 - 2 : fin;
    const dist = (e, px) => e.type === 'scie' ? Math.max(0, e.min - px, px - e.max - e.w) : Math.abs(e.x - px); // une scie parcourt tout son rail
    const dangereux = (c, marge) => marge > 0 && ents.some(e => (e.etat || e.piege) && dist(e, c * T) < (e.type === 'tourelle' ? 14 : marge) * T);
    const vide = (c, y) => { const v = get(c, y); return !v || v === 8; }; // une pièce ne gêne pas
    const plat = (c, y) => [c - 1, c, c + 1, c + 2].every(cc => get(cc, y) === 1 && vide(cc, y - 1) && vide(cc, y - 2) && vide(cc, y - 3));
    for (const marge of [6, 4, 0]) {
      for (let c = cpCible; c < cpFin && !cp; c++) for (let y = 4; y < ROWS; y++) {
        if (!vide(c, y)) { if (get(c, y) === 1 && plat(c, y) && !dangereux(c, marge)) cp = { x: c * T + 10, y: y * T, pris: false }; break; }
      }
      if (cp) break;
    }
    if (cp) for (let i = ents.length - 1; i >= 0; i--) if ((ents[i].etat || ents[i].piege) && dist(ents[i], cp.x) < 4 * T) ents.splice(i, 1);
    if (!estBoss) { // porte secrète vers une salle cachée, et sa sortie plus loin
      const haut = c => { for (let y = 4; y < ROWS; y++) { const v = get(c, y); if (v) return v === 1 ? y : -1; } return -1; };
      const essaie = (de, a) => {
        for (let k = 0; k < 60; k++) {
          const c = de + Math.floor(r() * (a - de)), y = haut(c);
          if (y > 0 && haut(c - 1) === y && haut(c + 1) === y && !get(c, y - 2) && !get(c, y - 3) && (!cp || Math.abs(cp.x - c * T) > 3 * T)) return { x: c * T, y: y * T };
        }
        return null;
      };
      const a = essaie(Math.floor(fin * .18), Math.floor(fin * .42)), b = a && essaie(Math.floor(fin * .58), fin - 6);
      if (a && b) { ents.push({ type: 'porte', x: a.x, y: a.y - 56, w: 40, h: 56, entree: true }); ents.push({ type: 'porte', x: b.x, y: b.y - 56, w: 40, h: 56, sortie: true }); }
    }
    // Grandes étoiles : on vérifie qu'on peut vraiment les attraper (pas trop haut, pas dans un mur, pas au-dessus du vide)
    const solide = v => v >= 1 && v <= 5;
    const surface = (cx, y0) => { // première surface sur laquelle on peut se tenir sous (cx, y0)
      for (let y = Math.max(1, y0); y < ROWS; y++) {
        const v = get(cx, y);
        if (!(solide(v) || v === 7)) continue;
        // un bloc tout seul perché très haut ne compte pas : on ne peut pas monter dessus
        const seul = v >= 2 && v <= 4 && !solide(get(cx - 1, y)) && !solide(get(cx + 1, y));
        if (seul) { let k = y + 1; while (k < ROWS && !solide(get(cx, k)) && get(cx, k) !== 7) k++; if (k - y > 3) continue; }
        return y;
      }
      return -1;
    };
    const libre = (px, py) => { // la case de l'étoile ne touche aucun bloc
      for (let cx = Math.floor(px / T); cx <= Math.floor((px + 29) / T); cx++) for (let cy = Math.floor(py / T); cy <= Math.floor((py + 29) / T); cy++) if (solide(get(cx, cy))) return false;
      return true;
    };
    const accessible = (px, py) => {
      for (const dx of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, 6, 7, 8]) {
        const x2 = px + dx * T, cx = Math.floor((x2 + 15) / T);
        if (cx < 4 || cx >= fin) continue;
        const s2 = surface(cx, Math.floor(py / T)), s3 = s2 < 0 ? surface(cx, 1) : s2;
        if (s3 < 0) continue; // au-dessus du vide : on décale
        const haut = s3 * T;
        let y = clamp(py, haut - 3 * T, haut - 36);
        for (const essai of [y, haut - 3 * T, haut - 2.4 * T, haut - 1.6 * T, haut - 36]) if (essai >= 44 && libre(x2, essai)) return { x: x2, y: essai };
      }
      return null;
    };
    cand.sort((a, b) => a.x - b.x);
    const prises = [];
    for (let i = 0; i < 3; i++) {
      const part = cand.filter(c => c.x >= i * (fin * T) / 3 && c.x < (i + 1) * (fin * T) / 3 && !prises.some(p => Math.abs(p.x - c.x) < 4 * T));
      let c = part.length ? part[Math.floor(r() * part.length)] : null;
      if (!c) c = { x: Math.floor((i + .5) * fin / 3) * T, y: 6 * T };
      c = accessible(c.x, Math.max(44, c.y)) || accessible(Math.floor((i + .5) * fin / 3) * T, 6 * T) || { x: 10 * T + i * 3 * T, y: 9 * T };
      prises.push(c);
      ents.push({ type: 'grande', x: c.x, y: c.y, w: 30, h: 30, i, base: c.y });
    }
    return { m, n, LW, t, contenu, ents, cp, portail, arene, chateau, estBoss, mini, difficile, spawn: { x: 3 * T, y: 12 * T }, temps: estBoss ? 300 : difficile ? 450 : 400 };
  }

  function genSalle(m) {
    const LW = 23, t = new Uint8Array(LW * ROWS), contenu = {};
    const set = (x, y, v) => { t[y * LW + x] = v; };
    for (let x = 0; x < LW; x++) { for (let y = 12; y < ROWS; y++) set(x, y, 1); set(x, 0, 2); set(x, 1, 2); }
    for (let y = 2; y < 12; y++) { set(0, y, 5); set(LW - 1, y, 5); }
    for (let x = 3; x < 19; x++) { set(x, 4, 8); set(x, 11, 8); if (x % 2) set(x, 6, 8); }
    for (let x = 3; x < 8; x++) set(x, 8, 7);
    for (let x = 14; x < 19; x++) set(x, 8, 7);
    for (const [x, q] of [[10, 'multi'], [11, m % 2 ? 'power' : 'vie'], [12, 'multi']]) { set(x, 8, 3); contenu[8 * LW + x] = q; }
    return { m, n: -1, salle: true, LW, t, contenu, ents: [{ type: 'porte', x: 20 * T, y: 12 * T - 56, w: 40, h: 56, retour: true }],
             cp: null, portail: null, arene: null, estBoss: false, spawn: { x: 2 * T, y: 12 * T }, temps: 0 };
  }

  function genBonus(m) {
    const r = mulberry(graine('grand-saut-bonus-' + m)), LW = 130, t = new Uint8Array(LW * ROWS), contenu = {};
    const set = (x, y, v) => { if (x >= 0 && x < LW && y >= 0 && y < ROWS) t[y * LW + x] = v; };
    const get = (x, y) => t[y * LW + x];
    const pieces = (x0, nb, y) => { for (let i = 0; i < nb; i++) if (!get(x0 + i, y)) set(x0 + i, y, 8); };
    const bloc = (x, y, q) => { set(x, y, 3); contenu[y * LW + x] = q; };
    for (let x = 0; x < LW; x++) for (let y = 12; y < ROWS; y++) set(x, y, 1);
    bloc(8, 8, 'power'); bloc(9, 8, 'multi');
    let k = 0;
    for (let x = 14; x < LW - 28; x += 9, k++) {
      const type = Math.floor(r() * 4);
      if (type === 0) { pieces(x, 7, 11); pieces(x, 7, 8); pieces(x + 2, 3, 5); }
      else if (type === 1) { for (let i = 0; i < 5; i++) set(x + i, 8, 7); pieces(x, 5, 7); pieces(x + 1, 3, 4); }
      else if (type === 2) { bloc(x + 2, 8, 'multi'); bloc(x + 3, 8, k % 5 === 2 ? 'etoile' : k % 5 === 4 ? 'vie' : 'piece'); bloc(x + 4, 8, 'multi'); pieces(x, 7, 11); }
      else for (let i = 0; i < 7; i++) set(x + i, 11 - Math.min(i, 6 - i) * 2, 8);
    }
    const x = LW - 24;
    for (let i = 0; i < 6; i++) for (let k2 = 0; k2 <= i; k2++) set(x + 2 + i, 11 - k2, 5);
    return { m, n: BONUS, bonus: true, LW, t, contenu, ents: [], cp: null, portail: { x: (x + 13) * T, y: 12 * T - 96, w: 56, h: 96 }, arene: null, estBoss: false,
             spawn: { x: 3 * T, y: 12 * T }, temps: 150 };
  }

  function creerEnnemi(type, x, sol) {
    const tailles = { glorp: [30, 26], carapax: [32, 30], piqueur: [30, 30], zappeur: [30, 28], tourelle: [34, 30], sauteur: [30, 26], bombe: [28, 28], spectre: [30, 30] };
    const [w, h] = tailles[type];
    return { type, x, y: sol - h, w, h, vx: 0, vy: 0, dir: -1, etat: 'marche', t: Math.random() * 100, actif: false, base: sol - h, cd: 90 };
  }

  // ===================== DÉCORS (pré-dessinés) =====================
  let S = {}, spritesDe = -1;
  const fonds = {};
  function toile(w, h, f) { const c = document.createElement('canvas'); c.width = w * DPR; c.height = h * DPR; const g = c.getContext('2d'); g.scale(DPR, DPR); f(g); return c; }
  function creerSprites(m) {
    if (spritesDe === m) return; spritesDe = m;
    const th = MONDES[m], r = mulberry(7);
    const cailloux = (g, c) => { g.fillStyle = c; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(4 + r() * 32, 14 + r() * 22, 2 + r() * 2.5, 1.5 + r() * 1.5, 0, 0, 6.29); g.fill(); } };
    S.solHaut = toile(T, T, g => {
      const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, th.sol); gr.addColorStop(1, th.sol2); g.fillStyle = gr; g.fillRect(0, 0, T, T);
      if (th.relief === 'modules') { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.strokeRect(.5, .5, T - 1, T - 1); g.fillStyle = 'rgba(124,247,201,.25)'; g.fillRect(6, 20, 4, 4); g.fillRect(30, 20, 4, 4); }
      else cailloux(g, 'rgba(0,0,0,.22)');
      g.fillStyle = th.herbe; g.fillRect(0, 0, T, 7); g.globalAlpha = .55; g.fillRect(0, 7, T, 3);
      g.globalAlpha = 1; if (th.relief !== 'modules') for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 7 + 1, 9); g.lineTo(i * 7 + 4, 13 + r() * 3); g.lineTo(i * 7 + 7, 9); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, T, 1.5);
    });
    S.sol = toile(T, T, g => {
      const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, th.sol2); gr.addColorStop(1, '#0a0618'); g.globalAlpha = .9; g.fillStyle = th.sol; g.fillRect(0, 0, T, T);
      g.globalAlpha = .75; g.fillStyle = gr; g.fillRect(0, 0, T, T); g.globalAlpha = 1;
      if (th.relief === 'modules') { g.strokeStyle = 'rgba(255,255,255,.06)'; g.strokeRect(.5, .5, T - 1, T - 1); } else { cailloux(g, 'rgba(0,0,0,.25)'); cailloux(g, 'rgba(255,255,255,.06)'); }
    });
    S.brique = toile(T, T, g => {
      g.fillStyle = th.brique; g.fillRect(0, 0, T, T); g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(0, 19, T, 2); g.fillRect(0, 38, T, 2); g.fillRect(19, 0, 2, 19); g.fillRect(9, 21, 2, 17); g.fillRect(29, 21, 2, 17);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, T, 2); g.fillRect(0, 21, T, 1.5); g.fillRect(0, 0, 2, T);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(T - 2, 0, 2, T);
    });
    const plaque = (g, c1, c2, bord) => {
      const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      rr(g, 1, 1, T - 2, T - 2, 6); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = bord; g.stroke();
      g.fillStyle = 'rgba(0,0,0,.35)'; for (const [a, b] of [[6, 6], [T - 6, 6], [6, T - 6], [T - 6, T - 6]]) { g.beginPath(); g.arc(a, b, 2, 0, 6.29); g.fill(); }
    };
    S.bonus = toile(T, T, g => { plaque(g, '#ffe48f', '#e0912a', '#a8560f'); g.fillStyle = '#fff8dd'; g.shadowColor = '#fff'; g.shadowBlur = 6; etoile(g, T / 2, T / 2, 11, 4, 4, 0); g.fill(); });
    S.vide = toile(T, T, g => plaque(g, '#6a5a6e', '#3a2e44', '#241a2c'));
    S.pierre = toile(T, T, g => {
      g.fillStyle = th.pierre; g.fillRect(0, 0, T, T);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(T, 0); g.lineTo(T - 6, 6); g.lineTo(6, 6); g.lineTo(6, T - 6); g.lineTo(0, T); g.fill();
      g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.moveTo(T, T); g.lineTo(0, T); g.lineTo(6, T - 6); g.lineTo(T - 6, T - 6); g.lineTo(T - 6, 6); g.lineTo(T, 0); g.fill();
      g.strokeStyle = th.herbe; g.globalAlpha = .35; g.lineWidth = 1; g.strokeRect(10.5, 10.5, T - 21, T - 21);
    });
    S.pic = toile(T, T, g => {
      g.fillStyle = '#3a3550'; g.fillRect(2, T - 8, T - 4, 8);
      for (let i = 0; i < 3; i++) {
        const gr = g.createLinearGradient(i * 13, 0, i * 13 + 13, 0); gr.addColorStop(0, '#c9ccdf'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(1, '#7b7f99');
        g.fillStyle = gr; g.beginPath(); g.moveTo(i * 13 + 1, T - 7); g.lineTo(i * 13 + 7.5, 12); g.lineTo(i * 13 + 14, T - 7); g.fill();
        g.fillStyle = th.herbe; g.beginPath(); g.moveTo(i * 13 + 5.5, 17); g.lineTo(i * 13 + 7.5, 12); g.lineTo(i * 13 + 9.5, 17); g.fill();
      }
    });
    S.plate = toile(T, 16, g => {
      const gr = g.createLinearGradient(0, 0, 0, 14); gr.addColorStop(0, th.pierre); gr.addColorStop(1, th.sol2);
      rr(g, 0, 0, T, 13, 4); g.fillStyle = gr; g.fill(); g.fillStyle = th.herbe; g.fillRect(2, 0, T - 4, 3);
    });
  }

  function dessinerAstre(g, th, r, cx, cy, k = 1) {
    if (th.astre === 'lune') {
      const gl = g.createRadialGradient(cx, cy, 30 * k, cx, cy, 170 * k); gl.addColorStop(0, 'rgba(220,215,255,.35)'); gl.addColorStop(1, 'rgba(220,215,255,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, 170 * k, 0, 6.29); g.fill();
      g.fillStyle = '#e8e6ff'; g.beginPath(); g.arc(cx, cy, 58 * k, 0, 6.29); g.fill();
      g.fillStyle = 'rgba(140,130,200,.35)'; for (const [a, b, c] of [[-20, -20, 12], [22, 20, 9], [10, -25, 6], [-16, 25, 7]]) { g.beginPath(); g.arc(cx + a * k, cy + b * k, c * k, 0, 6.29); g.fill(); }
    } else if (th.astre === 'soleil') {
      const s = g.createRadialGradient(cx, cy, 0, cx, cy, 360 * k); s.addColorStop(0, 'rgba(255,250,220,.95)'); s.addColorStop(.18, 'rgba(255,200,110,.7)'); s.addColorStop(.45, 'rgba(255,110,60,.2)'); s.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = s; g.beginPath(); g.arc(cx, cy, 360 * k, 0, 6.29); g.fill();
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(cx, cy, 46 * k, 0, 6.29); g.fill();
    } else if (th.astre === 'braise') {
      const s = g.createRadialGradient(cx, cy + 200 * k, 0, cx, cy + 200 * k, 420 * k); s.addColorStop(0, 'rgba(255,140,40,.7)'); s.addColorStop(.4, 'rgba(255,60,20,.25)'); s.addColorStop(1, 'rgba(255,40,20,0)');
      g.fillStyle = s; g.fillRect(cx - 420 * k, cy - 220 * k, 840 * k, 840 * k);
    } else if (th.astre === 'aurore') {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const y0 = cy - 60 * k + i * 45 * k; g.strokeStyle = i % 2 ? 'rgba(60,255,170,.1)' : 'rgba(60,200,255,.1)'; g.lineWidth = (30 + r() * 25) * k;
        g.beginPath(); g.moveTo(cx - 450 * k, y0); g.bezierCurveTo(cx - 200 * k, y0 - 90 * k, cx + 150 * k, y0 + 90 * k, cx + 450 * k, y0 - 20 * k); g.stroke();
      }
      g.restore();
    } else if (th.astre === 'vortex') {
      const v = g.createRadialGradient(cx, cy, 0, cx, cy, 220 * k); v.addColorStop(0, 'rgba(0,0,0,.95)'); v.addColorStop(.2, 'rgba(255,80,200,.35)'); v.addColorStop(1, 'rgba(120,40,255,0)');
      g.fillStyle = v; g.beginPath(); g.arc(cx, cy, 220 * k, 0, 6.29); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 1100 * k; i++) { const tt = r(), a = tt * 14 + (i % 3) * 2.1, rad = (30 + tt * 200) * k; g.fillStyle = i % 2 ? `rgba(255,90,220,${.1 + r() * .3})` : `rgba(150,110,255,${.1 + r() * .3})`; g.fillRect(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * .5, 1.5, 1.5); }
      g.restore();
    } else {
      const R = 95 * k, gl = g.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.35); gl.addColorStop(0, 'rgba(90,180,255,.45)'); gl.addColorStop(1, 'rgba(90,180,255,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.35, 0, 6.29); g.fill();
      const pl = g.createRadialGradient(cx - R * .4, cy - R * .4, R * .1, cx, cy, R); pl.addColorStop(0, '#7fc8ff'); pl.addColorStop(.7, '#1d5fb0'); pl.addColorStop(1, '#061a3a');
      g.fillStyle = pl; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill();
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.clip(); g.fillStyle = 'rgba(93,200,120,.65)';
      for (const [a, b, w, h] of [[-.3, -.2, .5, .3], [.25, .15, .35, .45], [-.1, .45, .3, .15], [.45, -.45, .2, .15]]) { g.beginPath(); g.ellipse(cx + a * R, cy + b * R, w * R, h * R, .5, 0, 6.29); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(cx - .2 * R, cy - .55 * R, .45 * R, .08 * R, -.2, 0, 6.29); g.fill();
      g.restore();
    }
  }

  function nuage(g, x, y, k, c) {
    g.fillStyle = c; g.beginPath();
    for (const [a, b, rr2] of [[-34, 6, 20], [-12, -8, 26], [16, -4, 22], [36, 8, 16], [0, 10, 22]]) { g.moveTo(x + a * k + rr2 * k, y + b * k); g.arc(x + a * k, y + b * k, rr2 * k, 0, 6.29); }
    g.fill();
  }
  function creerFonds(m) {
    const fd = fondActuel(), cle = m + '|' + fd[0], fj = fd[3];
    if (fonds[cle]) return fonds[cle];
    const th0 = MONDES[m], th = fj ? { ...th0, ciel: fj.ciel, astre: fj.astre, nuages: fj.nuages, nuit: !!fj.nuit } : th0, r = mulberry(m * 31 + 5), L = 1800;
    const ciel = toile(VW, VH, g => {
      const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, th.ciel[0]); gr.addColorStop(1, th.ciel[1]); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
      if (th.nuit) for (let i = 0; i < 170; i++) { g.globalAlpha = .1 + r() * .5; g.fillStyle = fj && fj.nuit ? fj.nuit : 'rgb(255,200,160)'; const s = r() < .1 ? 2 : 1.2; g.fillRect(r() * VW, r() * VH * .6, s, s); }
      g.globalAlpha = 1;
      if (th.astre !== 'aucun') dessinerAstre(g, th, r, th.astre === 'braise' ? 450 : 700, th.astre === 'braise' ? 300 : 110);
      if (fj && fj.grille) { // ville néon : soleil rayé et grille qui file vers l'horizon
        g.fillStyle = th.ciel[0]; for (let i = 0; i < 6; i++) g.fillRect(560, 120 + i * 14, 300, 3 + i);
        g.strokeStyle = 'rgba(70,242,255,.35)'; g.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) { const y = 330 + i * i * 4; g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); }
        for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(VW / 2 + i * 20, 330); g.lineTo(VW / 2 + i * 140, VH); g.stroke(); }
      }
      if (th.nuages) for (let i = 0; i < (fj && fj.eclairs ? 11 : 7); i++) nuage(g, r() * VW, 40 + r() * 220, .6 + r() * .7, fj && fj.nuageC ? fj.nuageC : 'rgba(255,255,255,.9)');
    });
    const silhouette = (g, base, amp, f, couleur, bord) => {
      g.beginPath(); g.moveTo(0, VH);
      for (let x = 0; x <= L; x += 6) g.lineTo(x, base - amp * f(x / L * Math.PI * 2));
      g.lineTo(L, VH); g.closePath(); g.fillStyle = couleur; g.fill();
      g.strokeStyle = bord; g.lineWidth = 2; g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1;
    };
    const p1 = r() * 6, p2 = r() * 6;
    const formes = {
      collines: a => .6 * Math.sin(a * 3 + p1) + .4 * Math.sin(a * 7 + p2),
      mesas: a => clamp(Math.sin(a * 4 + p1) * 3, -1, 1) * .7 + .2 * Math.sin(a * 11),
      pics: a => Math.pow(1 - Math.abs(Math.sin(a * 5 + p1)), 1.6) * 1.6 - .4 + .2 * Math.sin(a * 13),
      iles: a => .3 * Math.sin(a * 2 + p1),
      nuages: a => Math.abs(Math.sin(a * 9 + p1)) * .8 - .3 + .2 * Math.sin(a * 3),
      modules: a => (Math.sin(a * 6 + p1) > 0 ? .7 : -.1) + (Math.sin(a * 17 + p2) > .4 ? .5 : 0),
    };
    const f = formes[th.relief];
    const loin = toile(L, VH, g => {
      silhouette(g, 400, 70, f, th.loin, th.herbe);
      if (th.relief === 'iles') for (let i = 0; i < 7; i++) {
        const x = i * L / 7 + r() * 100, y = 180 + r() * 150, w = 70 + r() * 60;
        g.fillStyle = th.loin; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + w * .3, y + 50 + r() * 30); g.lineTo(x - w * .2, y + 70); g.closePath(); g.fill();
        g.fillRect(x - 12, y - 50 - r() * 40, 24, 60);
        g.fillStyle = 'rgba(255,79,184,.6)'; g.fillRect(x - 3, y - 30, 6, 8);
      }
      if (th.relief === 'modules') for (let x = 20; x < L; x += 24) if (r() < .5) { g.fillStyle = r() < .5 ? 'rgba(124,247,201,.5)' : 'rgba(255,209,102,.4)'; g.fillRect(x, 330 + r() * 50, 6, 4); }
    });
    const pres = toile(L, VH, g => {
      silhouette(g, 500, 40, a => .5 * Math.sin(a * 5 + p2) + .5 * Math.sin(a * 9 + p1), th.pres, th.herbe);
      for (let i = 0; i < 16; i++) {
        const x = (i + r() * .6) * L / 16, y = 500 - 40 * (.5 * Math.sin(x / L * Math.PI * 2 * 5 + p2) + .5 * Math.sin(x / L * Math.PI * 2 * 9 + p1)) + 6;
        g.save(); g.translate(x, y);
        if (th.deco === 'arbres') {
          const h = 30 + r() * 40, R2 = 22 + r() * 14; g.fillStyle = '#6b4226'; g.fillRect(-4, -h, 8, h);
          g.fillStyle = r() < .5 ? '#2f8a3a' : '#3fa44a'; g.beginPath(); g.arc(0, -h - R2 * .6, R2, 0, 6.29); g.arc(-R2 * .6, -h, R2 * .7, 0, 6.29); g.arc(R2 * .6, -h, R2 * .7, 0, 6.29); g.fill();
          if (r() < .5) { g.fillStyle = '#ff5a4a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc((r() - .5) * R2, -h - r() * R2, 3, 0, 6.29); g.fill(); } }
        } else if (th.deco === 'cactus') {
          const h = 40 + r() * 50; g.fillStyle = '#4a9a4a'; rr(g, -7, -h, 14, h, 7); g.fill();
          rr(g, -20, -h * .7, 8, h * .35, 4); g.fill(); g.fillRect(-14, -h * .45, 8, 6);
          rr(g, 12, -h * .8, 8, h * .3, 4); g.fill(); g.fillRect(6, -h * .55, 8, 6);
        } else if (th.deco === 'sapins') {
          const h = 50 + r() * 60; g.fillStyle = '#5a3a26'; g.fillRect(-3, -12, 6, 12);
          for (let k = 0; k < 3; k++) { const y0 = -12 - k * h / 3.4, w = 26 - k * 6; g.fillStyle = '#2f6a5a'; g.beginPath(); g.moveTo(-w, y0); g.lineTo(0, y0 - h / 2.2); g.lineTo(w, y0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-w * .4, y0 - h / 2.2 * .6); g.lineTo(0, y0 - h / 2.2); g.lineTo(w * .4, y0 - h / 2.2 * .6); g.fill(); }
        } else if (th.deco === 'ballons') {
          const h = 70 + r() * 90, c = ['#ff5a7a', '#ffcf4a', '#5ab8ff', '#7ad86a'][Math.floor(r() * 4)];
          g.strokeStyle = 'rgba(80,90,120,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -h / 2, 0, -h); g.stroke();
          g.fillStyle = c; g.beginPath(); g.ellipse(0, -h - 14, 12, 15, 0, 0, 6.29); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-4, -h - 19, 3, 5, -.4, 0, 6.29); g.fill();
        } else if (th.deco === 'champis') {
          const h = 40 + r() * 50; g.fillStyle = th.pres; g.fillRect(-4, -h, 8, h);
          g.shadowColor = th.herbe; g.shadowBlur = 18; g.fillStyle = r() < .5 ? 'rgba(93,255,155,.75)' : 'rgba(157,123,255,.8)';
          g.beginPath(); g.ellipse(0, -h, 22 + r() * 10, 13, 0, Math.PI, 0); g.fill(); g.shadowBlur = 0;
        } else if (th.deco === 'fleches') {
          const h = 60 + r() * 80; g.fillStyle = th.pres; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-6, -h); g.lineTo(4, -h - 10); g.lineTo(14, 0); g.fill();
          g.strokeStyle = 'rgba(255,180,107,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -h); g.lineTo(4, -h - 10); g.stroke();
        } else if (th.deco === 'cristaux') {
          for (let k = 0; k < 3; k++) {
            const h = 30 + r() * 60, a = (k - 1) * .35; g.save(); g.rotate(a);
            g.fillStyle = 'rgba(120,220,255,.35)'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(0, -h); g.lineTo(8, 0); g.fill();
            g.strokeStyle = 'rgba(216,251,255,.6)'; g.lineWidth = 1.5; g.stroke(); g.restore();
          }
        } else if (th.deco === 'antennes') {
          const h = 60 + r() * 90; g.strokeStyle = th.pres; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke();
          g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(-8, -h * k / 4); g.lineTo(8, -h * k / 4); g.stroke(); }
          if (r() < .5) { g.fillStyle = th.pres; g.beginPath(); g.ellipse(0, -h, 18, 8, -.5, 0, Math.PI); g.fill(); }
          g.fillStyle = 'rgba(255,90,90,.85)'; g.shadowColor = '#ff5a5a'; g.shadowBlur = 10; g.beginPath(); g.arc(0, -h - 3, 3, 0, 6.29); g.fill(); g.shadowBlur = 0;
        } else {
          const h = 70 + r() * 90, w = 22 + r() * 14; g.fillStyle = th.pres; g.fillRect(-w / 2, -h, w, h);
          g.beginPath(); g.moveTo(-w / 2 - 4, -h); g.lineTo(0, -h - 26); g.lineTo(w / 2 + 4, -h); g.fill();
          g.fillStyle = 'rgba(255,79,184,.55)'; for (let k = 0; k < 4; k++) if (r() < .6) g.fillRect(-4, -h + 14 + k * 18, 8, 9);
        }
        g.restore();
      }
    });
    if (fj && fj.teinte) for (const c of [loin, pres]) { const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = fj.teinte; g.fillRect(0, 0, c.width, c.height); g.restore(); }
    return (fonds[cle] = { ciel, loin, pres, L, eclairs: !!(fj && fj.eclairs) });
  }

  // ===================== ÉTAT =====================
  let etat = 'menu', N = null, J = null, JOUEURS = [], salle = null, camX = 0, temps = 0, monde = 0, niv = 0;
  let score = 0, scoreDebut = 0, pieces = 0, vies = 5, tempsReste = 300, sousTemps = 0;
  let particules = [], textes = [], plasmas = [], bumps = [], projectiles = [], boss = null;
  let secousse = 0, flash = 0, banniere = 0, minuteur = 0, trouvees = [false, false, false], ennemisVaincus = 0;
  let demoX = 0;
  const carte = { pos: 0, cible: 0, anim: 0, dir: 1, rideau: 0, bonus: -1 };
  const vivants = () => JOUEURS.filter(j => !j.mort);
  const idxCourant = () => niv === BONUS ? NB + monde : monde * PAR_MONDE + niv;

  const tuile = (cx, cy) => { if (cx < 0 || cx >= N.LW) return 5; if (cy < 0 || cy >= ROWS) return 0; return N.t[cy * N.LW + cx]; };
  const poser = (cx, cy, v) => { if (cx >= 0 && cx < N.LW && cy >= 0 && cy < ROWS) N.t[cy * N.LW + cx] = v; };
  const dur = v => v >= 1 && v <= 5;
  const chevauche = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const grav = () => MONDES[monde].gravite || 1;

  function chargerNiveau(m, n, garderEtoiles) {
    monde = m; niv = n; salle = null; N = n === BONUS ? genBonus(m) : genNiveau(m, n, MODE.expert);
    if (MODE.expert && !N.bonus) N.temps = Math.round(N.temps * .75);
    creerSprites(m); creerFonds(m);
    if (!garderEtoiles) trouvees = [false, false, false];
    N.ents = N.ents.filter(e => e.type !== 'grande' || !trouvees[e.i]);
  }

  function demarrerNiveau(m, n, nouvelleSession) {
    if (nouvelleSession) { vies = MODE.expert ? 3 : 5; score = 0; pieces = 0; }
    chargerNiveau(m, n, false);
    scoreDebut = score; ennemisVaincus = 0; ptsNiveau = 0;
    placerJoueur(false);
    P.stats.parties++;
    etat = 'jeu'; afficherCalque(null); majSurCarte(); banniere = 170;
    Son.init(); Son.musique(true, m);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function placerJoueur(depuisBalise) {
    if (depuisBalise) { const pris = N.cp && N.cp.pris; chargerNiveau(monde, niv, true); if (pris && N.cp) N.cp.pris = true; }
    const sp = N.cp && N.cp.pris ? { x: N.cp.x, y: N.cp.y } : N.spawn;
    if (depuisBalise) N.ents = N.ents.filter(e => !((e.etat || e.piege) && (e.type === 'scie' ? Math.max(0, e.min - sp.x, sp.x - e.max - e.w) : Math.abs(e.x - sp.x)) < 4 * T)); // sécurité : rien sur la balise
    const nouveau = (n, x) => ({ n, x, y: sp.y - 30, w: 22, h: 30, vx: 0, vy: 0, taille: 0, dir: 1, sol: false, coyote: 0, tampon: 0, inv: depuisBalise ? 120 : 0, etoile: 0, anim: 0, chaine: 0, plat: null, tirCd: 0, echelle: 1, mort: 0 });
    JOUEURS = [nouveau(0, sp.x)]; if (MODE.duo) JOUEURS.push(nouveau(1, sp.x + 34));
    J = JOUEURS[0];
    tempsReste = N.temps; sousTemps = 0; boss = null; projectiles = []; plasmas = []; bumps = [];
    camX = clamp(J.x - VW * .4, 0, N.LW * T - VW);
  }

  // ===================== CONTRÔLES =====================
  const TOUCHES_DEF = { gauche: 'q', droite: 'd', saut: ' ', action: 'shift', bas: 's' };
  const ALIAS = { gauche: ['arrowleft'], droite: ['arrowright'], saut: ['arrowup'], action: [], bas: ['arrowdown'] };
  const J2 = { gauche: ['arrowleft'], droite: ['arrowright'], saut: ['arrowup'], action: ['l', 'enter'], bas: ['arrowdown'] };
  const ACTIONS = Object.keys(TOUCHES_DEF);
  let commandes = { ...TOUCHES_DEF, ...lire('saut.touches', {}) };
  const nomTouche = k => ({ ' ': 'Espace', shift: 'Maj', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', control: 'Ctrl', enter: 'Entrée' })[k] || (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1));
  const touches = {}, tact = {}, man = [{}, {}], frappe = [{}, {}];
  let attenteTouche = null;
  function cibles(k) {
    const res = [];
    for (const a of ACTIONS) {
      if (commandes[a] === k || (!MODE.duo && ALIAS[a].includes(k))) res.push([0, a]);
      if (MODE.duo && J2[a].includes(k)) res.push([1, a]);
    }
    return res;
  }
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (attenteTouche) {
      e.preventDefault();
      const a = attenteTouche; attenteTouche = null;
      if (k === 'escape') { afficherOptions(); return; }
      if (['p', 'm', 'l', 'enter', 'tab', 'escape'].includes(k) || k.startsWith('arrow')) { afficherOptions('Cette touche est réservée (pause, son ou joueur 2). Choisis-en une autre.'); return; }
      const autre = Object.keys(commandes).find(x => x !== a && commandes[x] === k);
      if (autre) commandes[autre] = commandes[a];
      commandes[a] = k; ecrire('saut.touches', commandes);
      afficherOptions(autre ? 'Touches échangées.' : 'Touche enregistrée.'); return;
    }
    const enSaisie = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (enSaisie) return;
    if ((etat === 'jeu' || etat === 'carte') && (k.startsWith('arrow') || k === ' ')) e.preventDefault();
    if (k === 'm') { Son.basculer(); majSon(); return; }
    if ((k === 'p' || k === 'escape') && etat === 'jeu') { mettreEnPause(); return; }
    if ((k === 'p' || k === 'escape') && etat === 'pause') { reprendre(); return; }
    if (etat === 'fin' && (k === 'enter' || k === 'escape')) { e.preventDefault(); passerFin(); return; }
    if (etat === 'carte') {
      if (k === 'enter') { e.preventDefault(); jouerCarte(); return; }
      if (k === 'escape') { aller('vAccueil'); return; }
    }
    if (etat === 'jeu' && k === 'enter') e.preventDefault();
    if (!e.repeat && !touches[k]) for (const [j, a] of cibles(k)) frappe[j][a] = true;
    touches[k] = true;
  });
  addEventListener('keyup', e => { touches[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in touches) touches[k] = false; });
  const tient = (a, n = J ? J.n : 0) => n === 0
    ? !!(touches[commandes[a]] || (!MODE.duo && ALIAS[a].some(k => touches[k])) || tact[a] || man[0][a])
    : !!(J2[a].some(k => touches[k]) || man[1][a]);

  // manette (une manette joue J2 en mode 2 joueurs, ou J1 et J2 s'il y en a deux)
  let manPrec = [{}, {}], manetteConnue = false;
  function lireManette() {
    let pads = []; try { pads = Array.from((navigator.getGamepads ? navigator.getGamepads() : []) || []).filter(x => x && x.connected); } catch (e) { return; }
    for (const m of man) for (const a in m) m[a] = false;
    if (!pads.length) return;
    if (!manetteConnue) { manetteConnue = true; if (!$('vOptions').hidden) afficherOptions('Manette détectée !'); }
    const assign = MODE.duo ? (pads.length > 1 ? [0, 1] : [1]) : [0];
    pads.slice(0, assign.length).forEach((p, k) => {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const now = { gauche: ax < -.45 || b(14), droite: ax > .45 || b(15), haut: ay < -.5 || b(12), bas: ay > .5 || b(13), saut: b(0), action: b(2) || b(1) || b(3), start: b(9), retour: b(8) };
      const prec = manPrec[k] || {}, front = key => now[key] && !prec[key], n = assign[k];
      for (const a of ACTIONS) { man[n][a] = now[a]; if (front(a)) frappe[n][a] = true; }
      manPrec[k] = now;
      if (k !== 0) return;
      if (etat === 'fin') { if (front('start')) passerFin(); }
      else if (etat === 'carte') { if (front('start')) jouerCarte(); if (front('retour')) aller('vAccueil'); }
      else if (etat === 'jeu') { if (front('start')) mettreEnPause(); }
      else if (etat === 'pause' && front('start')) reprendre();
      else if (etat !== 'mort' && etat !== 'fini') {
        const calque = Object.values(calques).find(c => !c.hidden);
        if (calque) {
          const btns = Array.from(calque.querySelectorAll('button:not(:disabled), input')).filter(x => x.offsetParent !== null);
          let i = btns.indexOf(document.activeElement);
          if (front('droite') || front('bas')) { i = (i + 1) % btns.length; btns[i] && btns[i].focus(); }
          if (front('gauche') || front('haut')) { i = (i - 1 + btns.length) % btns.length; btns[i] && btns[i].focus(); }
          if ((front('saut') || front('start')) && document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.click();
        }
      }
    });
  }

  // tactile
  const zoneTactile = $('tactile');
  let tactileVu = false;
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') tactileVu = true; }, true);
  zoneTactile.querySelectorAll('button').forEach(b => {
    const a = b.dataset.a;
    const on = e => { e.preventDefault(); if (!tact[a]) frappe[0][a] = true; tact[a] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (err) { /* rien */ } };
    const off = () => { tact[a] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });

  // ===================== MENUS =====================
  const calques = { menu: $('menu'), pause: $('pause'), resultat: $('resultat'), perdu: $('perdu'), mortVie: $('mortVie') };
  function afficherCalque(nom) { for (const [k, el] of Object.entries(calques)) el.hidden = k !== nom; }
  function majSurCarte() { $('carteHaut').hidden = $('carteBas').hidden = etat !== 'carte'; }
  const VUES = ['vAccueil', 'vProfil', 'vBoutique', 'vSucces', 'vClassement', 'vOptions', 'vAide'];
  function aller(id) {
    attenteTouche = null;
    for (const v of VUES) $(v).hidden = v !== id;
    afficherCalque('menu'); etat = 'menu'; majSurCarte(); Son.musique(false);
    if (!N || N.m !== 0 || N.n !== 0 || J) { J = null; JOUEURS = []; chargerNiveau(0, 0, false); }
    ({ vAccueil: afficherAccueil, vProfil: afficherProfil, vBoutique: afficherBoutique, vSucces: afficherProfil, vClassement: afficherClassement, vOptions: afficherOptions, vAide: afficherAide })[id]();
    const b = $(id).querySelector('button:not(:disabled), input'); if (b) b.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-aller]').forEach(b => b.addEventListener('click', () => { Son.init(); aller(b.dataset.aller); }));
  // Il faut être connecté pour jouer (même compte que Pong et Esquive cosmique)
  const doitSeConnecter = () => {
    if (auth && !uid) { aller('vProfil'); $('msgProfil').textContent = 'Connecte-toi ou crée un compte pour jouer.'; return true; }
    return false;
  };
  $('btnJouer').onclick = () => { Son.init(); if (doitSeConnecter()) return; ouvrirCarte(); };
  $('btnJouerProfil').onclick = () => { if (doitSeConnecter()) return; ouvrirCarte(); };

  function afficherAccueil() {
    const q = $('qui'); q.textContent = '';
    if (P.pseudo) {
      q.append('Pilote ');
      const b = document.createElement('b'); b.textContent = P.pseudo; q.append(b);
      q.append(` · ${nbFinis()} / ${NB} niveaux · ${totalGrandes()} / ${NB * 3} grandes étoiles · ${fmt(P.points || 0)} points`);
    } else q.textContent = totalGrandes() ? `${totalGrandes()} / ${NB * 3} grandes étoiles trouvées` : 'Connecte-toi pour jouer et apparaître au classement';
  }

  // ===================== CARTE DES MONDES =====================
  const NOEUDS = [], CW = VW / MONDES.length; // largeur d'une colonne de la carte
  for (let m = 0; m < MONDES.length; m++) for (let k = 0; k < PAR_MONDE; k++) {
    const k2 = m % 2 ? PAR_MONDE - 1 - k : k;
    NOEUDS.push({ x: m * CW + CW / 2 + (k % 2 ? 24 : -24), y: 184 + k2 * 59, m, k });
  }
  let fondCarte = null;
  function creerFondCarte() {
    fondCarte = toile(VW, VH, g => {
      g.fillStyle = '#05040d'; g.fillRect(0, 0, VW, VH);
      MONDES.forEach((th, m) => {
        g.save(); g.beginPath(); g.rect(m * CW, 0, CW, VH); g.clip();
        const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, th.ciel[0]); gr.addColorStop(1, th.ciel[1]); g.fillStyle = gr; g.fillRect(m * CW, 0, CW, VH);
        const r = mulberry(m + 50);
        if (th.nuit) for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(255,200,160,${.15 + r() * .4})`; g.fillRect(m * CW + r() * CW, r() * VH, 1.3, 1.3); }
        dessinerAstre(g, th, r, m * CW + CW - 40, th.astre === 'braise' ? 420 : 120, .35);
        if (th.nuages) for (let i = 0; i < 3; i++) nuage(g, m * CW + 20 + r() * (CW - 40), 200 + r() * 300, .45, 'rgba(255,255,255,.55)');
        g.fillStyle = th.loin; g.beginPath(); g.moveTo(m * CW, VH);
        for (let x = 0; x <= CW; x += 6) g.lineTo(m * CW + x, 540 - 30 * Math.abs(Math.sin(x / 30 + m)) - (th.relief === 'pics' ? 25 * (1 - Math.abs(Math.sin(x / 18))) : 0));
        g.lineTo(m * CW + CW, VH); g.fill();
        g.restore();
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(m * CW + CW - 1, 0, 2, VH);
      });
      const v = g.createLinearGradient(0, 0, 0, 120); v.addColorStop(0, 'rgba(5,4,13,.85)'); v.addColorStop(1, 'rgba(5,4,13,0)'); g.fillStyle = v; g.fillRect(0, 0, VW, 120);
    });
  }
  const posCarte = p => { const i0 = Math.floor(p), i1 = Math.min(NB - 1, i0 + 1), t = p - i0, a = NOEUDS[i0], b = NOEUDS[i1]; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; };
  function ouvrirCarte(depuis, vers) {
    if (!fondCarte) creerFondCarte();
    const dernierOuvert = Math.min(debloque(), NB - 1);
    carte.bonus = -1;
    if (vers === undefined) { const c = clamp(carte.cible, 0, dernierOuvert); carte.pos = carte.cible = c; }
    else { carte.pos = clamp(depuis, 0, NB - 1); carte.cible = clamp(vers, 0, dernierOuvert); }
    majBoutonsCarte();
    etat = 'carte'; J = null; JOUEURS = []; afficherCalque(null); majSurCarte(); carte.rideau = 1;
    Son.init(); Son.musique(true, MONDES.length);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function jouerCarte() {
    if (etat !== 'carte' || carte.pos !== carte.cible) return;
    if (carte.bonus >= 0) { demarrerNiveau(carte.bonus, BONUS, true); return; }
    const i = carte.cible; demarrerNiveau(Math.floor(i / PAR_MONDE), i % PAR_MONDE, true);
  }
  const posBonus = m => ({ x: m * CW + CW / 2 + 44, y: 332 });
  function majBoutonsCarte() {
    const d = $('btnDuo'), x = $('btnExpert');
    d.textContent = MODE.duo ? '2 joueurs' : '1 joueur'; d.setAttribute('aria-pressed', String(MODE.duo));
    x.hidden = !expertOuvert(); x.setAttribute('aria-pressed', String(MODE.expert)); x.textContent = MODE.expert ? 'Expert : activé' : 'Mode expert';
  }
  $('btnDuo').onclick = () => { MODE.duo = !MODE.duo; majBoutonsCarte(); Son.choix(); };
  $('btnExpert').onclick = () => {
    MODE.expert = !MODE.expert; carte.bonus = -1; carte.pos = carte.cible = clamp(carte.cible, 0, Math.min(debloque(), NB - 1));
    majBoutonsCarte(); Son.choix(); Son.musique(true, MONDES.length);
  };
  $('btnJouerCarte').onclick = () => { carte.pos = carte.cible; jouerCarte(); };
  $('btnMenuCarte').onclick = () => aller('vAccueil');
  cv.addEventListener('pointerdown', e => {
    if (etat === 'fin') { passerFin(); return; }
    if (etat !== 'carte') return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
    const mb = MONDES.findIndex((th, m) => Math.hypot(posBonus(m).x - x, posBonus(m).y - y) < 26);
    if (mb >= 0) {
      if (!bonusOuvert(mb)) return;
      if (carte.bonus === mb) { carte.pos = carte.cible; jouerCarte(); return; }
      carte.cible = carte.pos = mb * PAR_MONDE + 1; carte.bonus = mb; Son.choix(); return;
    }
    const i = NOEUDS.findIndex(n => Math.hypot(n.x - x, n.y - y) < 32);
    if (i < 0 || i > debloque()) return;
    if (i === carte.cible && carte.pos === carte.cible && carte.bonus < 0) jouerCarte(); else { carte.cible = i; carte.bonus = -1; Son.choix(); }
  });
  function majCarte() {
    if (carte.rideau > 0) carte.rideau = Math.max(0, carte.rideau - .04);
    const ouvert = Math.min(debloque(), NB - 1), f = a => frappe[0][a] || frappe[1][a];
    if (f('droite') && carte.cible < ouvert) { carte.cible++; carte.bonus = -1; Son.choix(); }
    if (f('gauche') && carte.cible > 0) { carte.cible--; carte.bonus = -1; Son.choix(); }
    if (f('bas') && carte.pos === carte.cible) {
      const m = Math.floor(carte.cible / PAR_MONDE);
      if (carte.bonus === m) carte.bonus = -1;
      else if (bonusOuvert(m)) { carte.bonus = m; carte.cible = carte.pos = m * PAR_MONDE + 1; }
      else texteCarte = { t: `Trouve 5 grandes étoiles dans ce monde pour ouvrir son niveau bonus (${etoilesMonde(m)} / 5)`, vie: 150 };
      Son.choix();
    }
    if (carte.pos !== carte.cible) {
      const s = Math.sign(carte.cible - carte.pos), avant = posCarte(carte.pos);
      carte.pos += s * .045;
      if ((s > 0 && carte.pos >= carte.cible) || (s < 0 && carte.pos <= carte.cible)) carte.pos = carte.cible;
      const apres = posCarte(carte.pos); if (Math.abs(apres.x - avant.x) > .05) carte.dir = apres.x > avant.x ? 1 : -1;
      carte.anim += .35; if (temps % 12 === 0) Son.pas();
    } else if (f('saut')) jouerCarte();
    if (texteCarte && --texteCarte.vie <= 0) texteCarte = null;
  }
  let texteCarte = null;
  function dessinerCarte() {
    ctx.drawImage(fondCarte, 0, 0, VW, VH);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    MONDES.forEach((th, m) => {
      ctx.font = '11px Audiowide, sans-serif'; ctx.fillStyle = th.herbe; ctx.fillText(`MONDE ${m + 1}`, m * CW + CW / 2, 84);
      ctx.font = '600 12px Rajdhani, sans-serif'; ctx.fillStyle = '#eef0ff'; ctx.fillText(th.nom, m * CW + CW / 2, 99, CW - 6);
    });
    for (let i = 0; i < NB - 1; i++) {
      const a = NOEUDS[i], b = NOEUDS[i + 1], ok = i < debloque();
      ctx.strokeStyle = ok ? MONDES[a.m].herbe : 'rgba(255,255,255,.2)'; ctx.lineWidth = ok ? 3 : 2;
      ctx.setLineDash(ok ? [] : [5, 7]); ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = ok ? 8 : 0;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.shadowBlur = 0;
    MONDES.forEach((th, m) => {
      const b = posBonus(m), a = NOEUDS[m * PAR_MONDE + 1], ok = bonusOuvert(m), info = infoNiv(NB + m);
      ctx.strokeStyle = ok ? '#ffd166' : 'rgba(255,255,255,.2)'; ctx.lineWidth = 2; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      if (carte.bonus === m) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.globalAlpha = .5 + .4 * Math.sin(temps * .12); ctx.beginPath(); ctx.arc(b.x, b.y, 20, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.fillStyle = info.fini ? '#ffd166' : ok ? '#3a2a08' : '#2a2840'; ctx.strokeStyle = ok ? '#ffd166' : '#55526e'; ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = ok ? 14 : 0; ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, 6.29); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = info.fini ? '#3a2a08' : ok ? '#ffd166' : '#8b88a8'; etoile(ctx, b.x, b.y, 7, 3); ctx.fill();
    });
    NOEUDS.forEach((n, i) => {
      const info = infoNiv(i), th = MONDES[n.m], ouvert = i <= debloque(), bossN = n.k === PAR_MONDE - 1, R = bossN ? 22 : 17;
      const sel = i === carte.cible && carte.bonus < 0;
      if (sel) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.globalAlpha = .5 + .4 * Math.sin(temps * .12); ctx.beginPath(); ctx.arc(n.x, n.y, R + 7, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.fillStyle = info.fini ? th.herbe : ouvert ? '#141030' : '#2a2840';
      ctx.strokeStyle = ouvert ? th.herbe : '#55526e'; ctx.lineWidth = 3;
      ctx.shadowColor = th.herbe; ctx.shadowBlur = info.fini ? 16 : 0;
      ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, 6.29); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      if (bossN) { // petit château
        ctx.fillStyle = ouvert ? '#c9c4dc' : '#55526e'; const cy = n.y - R - 1;
        ctx.fillRect(n.x - 14, cy - 12, 28, 12); ctx.fillRect(n.x - 16, cy - 18, 8, 18); ctx.fillRect(n.x + 8, cy - 18, 8, 18); ctx.fillRect(n.x - 4, cy - 22, 8, 10);
        for (const dx of [-16, -11, 8, 13]) ctx.fillRect(n.x + dx, cy - 21, 3, 3);
        ctx.fillStyle = ouvert ? th.bossC : '#3a3850'; ctx.fillRect(n.x - 1, cy - 30, 2, 8); ctx.fillRect(n.x + 1, cy - 30, 6, 4);
        ctx.fillStyle = '#141030'; ctx.beginPath(); ctx.arc(n.x, cy - 3, 4, Math.PI, 0); ctx.fill(); ctx.fillRect(n.x - 4, cy - 3, 8, 3);
      } else if (n.k === 2 || n.k === 4) { // mini-boss : petite tête cornue
        ctx.fillStyle = ouvert ? '#ff7a8a' : '#55526e'; const cy = n.y - R - 4;
        ctx.beginPath(); ctx.moveTo(n.x - 8, cy); ctx.lineTo(n.x - 10, cy - 9); ctx.lineTo(n.x - 4, cy - 3); ctx.lineTo(n.x + 4, cy - 3); ctx.lineTo(n.x + 10, cy - 9); ctx.lineTo(n.x + 8, cy); ctx.closePath(); ctx.fill();
      }
      if (n.k === 3 || n.k === 4) { ctx.strokeStyle = ouvert ? 'rgba(255,90,110,.7)' : 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n.x, n.y, R + 3.5, 0, 6.29); ctx.stroke(); }
      if (ouvert) { ctx.font = '13px Audiowide, sans-serif'; ctx.fillStyle = info.fini ? '#05040d' : '#eef0ff'; ctx.fillText(nomNiveau(i), n.x, n.y + 1); }
      else { ctx.fillStyle = '#8b88a8'; rr(ctx, n.x - 6, n.y - 2, 12, 9, 2); ctx.fill(); ctx.strokeStyle = '#8b88a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(n.x, n.y - 3, 4, Math.PI, 0); ctx.stroke(); }
      for (let s = 0; s < 3; s++) { ctx.fillStyle = info.etoiles[s] ? '#ffd166' : 'rgba(255,255,255,.18)'; etoile(ctx, n.x - 12 + s * 12, n.y + R + 11, 5, 2.2); ctx.fill(); }
    });
    const p = carte.bonus >= 0 ? posBonus(carte.bonus) : posCarte(carte.pos), marche = carte.pos !== carte.cible;
    dessinerNova(p.x, p.y - 20 - (marche ? Math.abs(Math.sin(carte.anim)) * 3 : Math.sin(temps * .08) * 2), { taille: 0, dir: carte.dir, anim: carte.anim, bouge: marche, enAir: false });
    if (MODE.expert) { ctx.fillStyle = 'rgba(255,30,60,.16)'; ctx.fillRect(0, 0, VW, VH); }
    ctx.textAlign = 'left'; ctx.font = '22px Audiowide, sans-serif'; ctx.fillStyle = MODE.expert ? '#ff7a8a' : '#eef0ff'; ctx.fillText(MODE.expert ? 'CARTE · MODE EXPERT' : 'CARTE DES MONDES', 22, 34);
    ctx.font = '600 15px Rajdhani, sans-serif'; ctx.fillStyle = '#ffd166'; ctx.fillText(`★ ${totalGrandes()} / ${NB * 3} grandes étoiles · ${nbFinis()} / ${NB} niveaux finis`, 24, 60);
    const i = carte.bonus >= 0 ? NB + carte.bonus : carte.cible, info = infoNiv(i), th = MONDES[i >= NB ? i - NB : Math.floor(i / PAR_MONDE)], kNiv = i >= NB ? BONUS : i % PAR_MONDE;
    ctx.fillStyle = 'rgba(5,4,13,.82)'; rr(ctx, 14, VH - 78, VW - 28, 64, 14); ctx.fill(); ctx.strokeStyle = 'rgba(150,140,255,.28)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '19px Audiowide, sans-serif'; ctx.fillStyle = th.herbe; ctx.fillText(`${nomNiveau(i)}  ${th.niveaux[kNiv].toUpperCase()}`, 32, VH - 55);
    ctx.font = '600 15px Rajdhani, sans-serif'; ctx.fillStyle = '#a3a7cf';
    const ligneInfo = kNiv === BONUS ? `Niveau bonus : des pièces partout, aucun ennemi · ${info.record ? 'Record ' + fmt(info.record) : 'Pas encore fini'}`
      : `${kNiv === PAR_MONDE - 1 ? 'Château · boss : ' + th.boss.toLowerCase() + ' · ' : kNiv === 2 || kNiv === 4 ? `${kNiv === 4 ? 'Difficile · ' : ''}Mini-boss : ${BOSS[MINIS[(Math.floor(i / PAR_MONDE) + (kNiv === 4 ? 2 : 0)) % MINIS.length]].nom.toLowerCase()} · ` : kNiv === 3 ? 'Difficile · ' : ''}${info.record ? 'Record ' + fmt(info.record) : 'Pas encore fini'} · ${info.etoiles.filter(Boolean).length} / 3 grandes étoiles${th.gravite ? ' · faible gravité' : ''}`;
    ctx.fillText(texteCarte ? texteCarte.t : ligneInfo, 32, VH - 31);
    ctx.textAlign = 'right'; ctx.fillStyle = '#8a8fb8';
    ctx.fillText(MODE.duo ? 'J1 : tes touches · J2 : ← → ↑ et L' : '← → choisir · ↓ bonus · Entrée : jouer', VW - 190, VH - 31);
    if (carte.rideau > 0) { ctx.fillStyle = `rgba(5,4,13,${carte.rideau})`; ctx.fillRect(0, 0, VW, VH); }
  }

  // ===================== PROFIL =====================
  function afficherProfil() {
    majCompte();
    const s = P.stats, min = Math.floor(s.temps / 3600);
    const recs = Object.values(P.niveaux).concat(Object.values(P.niveauxX));
    const meilleur = recs.reduce((m, n) => Math.max(m, n.record || 0), 0), chronos = recs.map(n => n.chrono).filter(v => v > 0);
    const cases = [['Niveaux finis', `${nbFinis()} / ${NB}`], ['Grandes étoiles', `${totalGrandes()} / ${NB * 3}`], ['Score total', fmt(scoreTotal())], ['Meilleur score', fmt(meilleur)],
                   ['Boss vaincus', fmt(s.boss)], ['Ennemis vaincus', fmt(s.ennemis)], ['Meilleur combo', `× ${s.combo || 0}`], ['Pièces ramassées', fmt(s.eclats)],
                   ['Sauts', fmt(s.sauts)], ['Distance', `${fmt(s.distance || 0)} m`], ['Vies perdues', fmt(s.morts)], ['Parties jouées', fmt(s.parties)],
                   ['Salles secrètes', fmt(s.salles)], ['Niveaux bonus', fmt(s.bonus)], ['Niveaux experts', `${s.expertFinis || 0} / ${NB}`], ['Chrono le plus rapide', chronos.length ? `${Math.min(...chronos)} s` : '—'],
                   ['Points gagnés', fmt(s.points || 0)], ['Objets achetés', `${Object.keys(P.achats).length - 2} / ${DECORS.length + TENUES.length + FONDS.length - 3}`], ['Succès', `${SUCCES.filter(x => (P.succes || {})[x[0]]).length} / ${SUCCES.length}`], ['Temps de jeu', min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`]];
    $('soldeProfil').textContent = `★ ${fmt(P.points || 0)} points à dépenser`;
    const g = $('grilleStats'); g.textContent = '';
    verifierSucces(); annonce = null;
    const gs = $('grilleSucces'); gs.textContent = '';
    for (const [id, nom, desc] of SUCCES) {
      const d = document.createElement('div'); if (P.succes[id]) d.className = 'ok';
      const b = document.createElement('b'); b.textContent = (P.succes[id] ? '🏆 ' : '🔒 ') + nom; d.append(b, desc); gs.appendChild(d);
    }
    const nbS = SUCCES.filter(x => P.succes[x[0]]).length;
    $('titreSucces').textContent = `SUCCÈS · ${nbS} / ${SUCCES.length}`; $('btnSucces').textContent = `🏆 Succès ${nbS} / ${SUCCES.length}`;
    for (const [n, v] of cases) { const d = document.createElement('div'); d.className = 'stat'; const b = document.createElement('b'); b.textContent = v; const sp = document.createElement('span'); sp.textContent = n; d.append(b, sp); g.appendChild(d); }
  }

  // ===================== CLASSEMENT PARTAGÉ =====================
  let partage = false, dbRef = null, uid = null, classement = [], ecriture = Promise.resolve(), lectureSeule = false;
  // Progression enregistrée sur l'appareil (une par compte) et dans le classement partagé
  const cleProfil = () => uid ? 'saut.profil2.' + uid : 'saut.profil2';
  // ce qui part en ligne : toujours nettoyé et borné (le reste ne quitte pas l'appareil)
  const ligneProfil = () => {
    const Q = assainir(P);
    return { points: Q.points, achats: Q.achats, decor: Q.decor, tenue: Q.tenue, succes: Q.succes, pseudo: Q.pseudo, debloque: Q.debloque, niveaux: Q.niveaux,
      debloqueX: Q.debloqueX, niveauxX: Q.niveauxX, stats: Q.stats, total: scoreTotal(Q), etoiles: totalGrandes(Q), finis: nbFinis(Q), maj: Date.now() };
  };
  function sauver(distant) {
    ecrire(cleProfil(), P);
    if (distant && partage && uid && !lectureSeule && P.pseudo) {
      const ligne = ligneProfil();
      ecriture = ecriture.then(() => dbRef.doc(COLL + '/' + uid).set(ligne)).catch(err => {
        console.error(err);
        $('msgProfil').textContent = 'Ta progression n’a pas pu être envoyée au classement.';
      });
    }
  }
  function fusionner(enLigne) {
    if (!enLigne) return;
    enLigne = migrer(enLigne);
    if (!P.pseudo && enLigne.pseudo) P.pseudo = enLigne.pseudo;
    P.debloque = Math.max(P.debloque, enLigne.debloque || 0);
    P.debloqueX = Math.max(P.debloqueX || 0, enLigne.debloqueX || 0);
    for (const [cle, src] of [['niveaux', enLigne.niveaux], ['niveauxX', enLigne.niveauxX]]) for (const [i, n] of Object.entries(src || {})) {
      const a = infoNiv(i, P[cle]);
      P[cle][i] = { record: Math.max(a.record || 0, n.record || 0), etoiles: [0, 1, 2].map(k => !!(a.etoiles[k] || (n.etoiles || [])[k])), fini: !!(a.fini || n.fini),
        chrono: [a.chrono, n.chrono].filter(v => v > 0).reduce((x, y) => Math.min(x, y), Infinity) };
      if (P[cle][i].chrono === Infinity) delete P[cle][i].chrono;
    }
    P.succes = { ...(enLigne.succes || {}), ...(P.succes || {}) };
    P.achats = { ...(enLigne.achats || {}), ...(P.achats || {}) };
    P.points = Math.max(P.points || 0, enLigne.points || 0);
    if (enLigne.decor && P.decor === 'jour' && P.achats[enLigne.decor]) P.decor = enLigne.decor; if (enLigne.tenue && P.tenue === 'vert' && P.achats[enLigne.tenue]) P.tenue = enLigne.tenue;
    appliquerDecor();
    for (const k of Object.keys(STATS0)) P.stats[k] = Math.max(P.stats[k] || 0, (enLigne.stats || {})[k] || 0);
  }
  const ONGLETS = {
    total: { nom: 'Score total', col: 'Score', val: r => r.total || 0 },
    etoiles: { nom: 'Grandes étoiles', col: 'Étoiles', val: r => r.etoiles || 0 },
    niveau: { nom: 'Par niveau', col: 'Score', val: r => ((r.niveaux || {})[ongletNiv] || {}).record || 0 },
    chrono: { nom: 'Chrono', col: 'Temps', val: r => ((r.niveaux || {})[ongletNiv] || {}).chrono || 0, croissant: true, format: v => `${v} s` },
    succes: { nom: 'Succès', col: 'Succès', val: r => Object.keys(r.succes || {}).length },
  };
  let onglet = 'total', ongletNiv = 0;
  $('nivPrec').onclick = () => { ongletNiv = (ongletNiv - 1 + NB) % NB; afficherClassement(); };
  $('nivSuiv').onclick = () => { ongletNiv = (ongletNiv + 1) % NB; afficherClassement(); };
  function afficherClassement() {
    const bo = $('onglets'); bo.textContent = '';
    for (const [id, o] of Object.entries(ONGLETS)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'onglet'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(id === onglet)); b.textContent = o.nom;
      b.onclick = () => { onglet = id; afficherClassement(); };
      bo.appendChild(b);
    }
    $('selNiv').hidden = onglet !== 'niveau' && onglet !== 'chrono';
    $('nomNiv').textContent = `${nomNiveau(ongletNiv)} · ${MONDES[Math.floor(ongletNiv / PAR_MONDE)].niveaux[ongletNiv % PAR_MONDE]}`;
    const O = ONGLETS[onglet], moiId = partage ? uid : 'moi';
    const moi = { succes: P.succes, pseudo: P.pseudo, niveaux: P.niveaux, total: scoreTotal(), etoiles: totalGrandes(), finis: nbFinis(), id: moiId };
    const source = partage ? classement : (P.pseudo ? [moi] : []);
    const liste = source.filter(r => r.pseudo && O.val(r) > 0).sort((a, b) => O.croissant ? O.val(a) - O.val(b) : O.val(b) - O.val(a));
    const en = $('entete'); en.textContent = '';
    for (const t of ['#', 'Pilote', O.col, 'Niveaux finis']) { const th = document.createElement('th'); th.textContent = t; en.appendChild(th); }
    const tb = $('lignes'); tb.textContent = '';
    if (!liste.length) {
      const tr = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 4; td.className = 'vide';
      td.textContent = onglet === 'niveau' || onglet === 'chrono' ? 'Personne n’a encore fini ce niveau.' : 'Personne n’est encore classé. Finis un niveau pour apparaître ici !';
      tr.appendChild(td); tb.appendChild(tr);
    }
    liste.slice(0, 100).forEach((r, i) => {
      const tr = document.createElement('tr'); if (r.id === moiId) tr.className = 'moi';
      const c1 = document.createElement('td'); c1.textContent = i + 1; if (i < 3) c1.className = 'rang' + (i + 1);
      const c2 = document.createElement('td'); c2.textContent = r.pseudo + (r.id === moiId ? ' (toi)' : '');
      const c3 = document.createElement('td'); c3.textContent = O.format ? O.format(O.val(r)) : fmt(O.val(r));
      const c4 = document.createElement('td'); c4.textContent = `${r.finis || 0} / ${NB}`;
      tr.append(c1, c2, c3, c4); tb.appendChild(tr);
    });
    $('noteClassement').textContent = partage ? 'Classement partagé entre tous les joueurs. Il se met à jour à chaque niveau fini.'
      : 'Classement de cet appareil : tes records restent enregistrés dans ce navigateur.';
  }
  // ===================== COMPTES (communs à Pong et Esquive cosmique) =====================
  const FIREBASE_CONFIG = { apiKey: 'AIzaSyBr4kWih_MQX67NtFTJ2hNZSeQ-cherHog', authDomain: 'jeux-matixxs.firebaseapp.com', projectId: 'jeux-matixxs', storageBucket: 'jeux-matixxs.firebasestorage.app', messagingSenderId: '996073941478', appId: '1:996073941478:web:cc76beddcd6949ae3ace27' };
  const COLL = 'saut_joueurs';
  const AUTRES_COLL = ['pong_joueurs', 'esquive_joueurs']; // les autres jeux qui partagent le même compte
  let auth = null, pseudoEnAttente = null;
  // Le pseudo sert d'identifiant : il est transformé en adresse technique, jamais affichée (même compte que les autres jeux)
  const courriel = p => 'j-' + p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '_') + '@joueurs.jeux-matixxs.fr';
  const ERREURS = {
    'auth/invalid-credential': 'Pseudo ou mot de passe incorrect.', 'auth/wrong-password': 'Pseudo ou mot de passe incorrect.', 'auth/user-not-found': 'Ce compte n’existe pas. Clique sur « Créer un compte ».',
    'auth/email-already-in-use': 'Ce pseudo est déjà pris, choisis-en un autre.', 'auth/weak-password': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/password-does-not-meet-requirements': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/admin-restricted-operation': 'Les inscriptions sont fermées pour le moment.',
    'auth/too-many-requests': 'Trop d’essais. Attends un peu avant de réessayer.', 'auth/network-request-failed': 'Pas de connexion internet.',
  };
  const msgCompte = t => { $('msgProfil').textContent = t; };
  const normaliser = v => v && Object.keys(v).length ? migrer(v) : vierge();
  function majCompte() {
    const co = !!uid;
    $('formPseudo').hidden = co; $('compteConnecte').hidden = !co;
    $('nomConnecte').textContent = co ? P.pseudo : '';
    if (!co) { $('zoneNouveauPseudo').hidden = true; $('btnModifPseudo').hidden = false; }
  }
  function rafraichirMenu() {
    if (etat !== 'menu') return;
    if (!$('vProfil').hidden || !$('vSucces').hidden) afficherProfil();
    if (!$('vAccueil').hidden) afficherAccueil();
    if (!$('vClassement').hidden) afficherClassement();
    if (!$('vBoutique').hidden) afficherBoutique();
  }
  async function compte(inscription) {
    const p = $('pseudo').value.replace(/\s+/g, ' ').trim(), m = $('mdp').value;
    if (p.length < 2) { msgCompte('Ton pseudo doit faire au moins 2 caractères.'); return; }
    if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) { msgCompte('Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».'); return; }
    if (m.length < 8) { msgCompte('Le mot de passe doit faire au moins 8 caractères.'); return; }
    if (!auth) { msgCompte('Connexion impossible pour le moment. Vérifie ta connexion internet et recharge la page.'); return; }
    msgCompte(inscription ? 'Création du compte…' : 'Connexion…');
    try {
      if (inscription) {
        // 1 compte par personne : un seul compte peut être créé sur cet appareil (commun à tous les jeux)
        if (lire('jeux.compteCree', false)) { msgCompte('Un compte existe déjà sur cet appareil (1 compte par personne). Connecte-toi avec ton pseudo.'); return; }
        pseudoEnAttente = p; await auth.createUserWithEmailAndPassword(courriel(p), m); ecrire('jeux.compteCree', true);
      }
      else await auth.signInWithEmailAndPassword(courriel(p), m);
      $('mdp').value = '';
    } catch (e) { pseudoEnAttente = null; msgCompte(ERREURS[e.code] || 'Erreur : ' + (e.code || e.message)); }
  }
  $('formPseudo').addEventListener('submit', e => { e.preventDefault(); compte(false); });
  $('btnInscription').onclick = () => compte(true);
  $('btnDeconnexion').onclick = () => { if (auth) auth.signOut(); msgCompte('Tu es déconnecté.'); };

  // ----- changer de pseudo -----
  // Le pseudo de connexion ne change pas (il sert d'identifiant) : seul le pseudo affiché change, dans tous les jeux du compte.
  function ouvrirChangePseudo(ouvrir) {
    $('zoneNouveauPseudo').hidden = !ouvrir; $('btnModifPseudo').hidden = ouvrir;
    if (ouvrir) { msgCompte(''); $('nouveauPseudo').value = P.pseudo || ''; setTimeout(() => $('nouveauPseudo').select(), 30); }
  }
  async function changerPseudo() {
    const p = $('nouveauPseudo').value.replace(/\s+/g, ' ').trim();
    if (!uid || !auth || !auth.currentUser || !dbRef) { msgCompte('Connecte-toi pour changer de pseudo.'); return; }
    if (p === P.pseudo) { ouvrirChangePseudo(false); return; }
    if (p.length < 2) { msgCompte('Ton pseudo doit faire au moins 2 caractères.'); return; }
    if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) { msgCompte('Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».'); return; }
    const meme = r => r.id !== uid && String(r.pseudo || '').toLowerCase() === p.toLowerCase();
    if (classement.some(meme)) { msgCompte('Ce pseudo est déjà pris, choisis-en un autre.'); return; }
    msgCompte('Changement du pseudo…');
    for (const c of AUTRES_COLL) {
      try {
        const s = await dbRef.collection(c).where('pseudo', '==', p).limit(3).get();
        if (s.docs.some(x => x.id !== uid)) { msgCompte('Ce pseudo est déjà pris, choisis-en un autre.'); return; }
      } catch (e) { /* vérification impossible : on continue */ }
    }
    const ancien = P.pseudo;
    P.pseudo = p;
    try {
      const ligne = ligneProfil();
      const tache = ecriture.then(() => dbRef.doc(COLL + '/' + uid).set(ligne));
      ecriture = tache.catch(() => {});
      await tache;
    } catch (e) {
      console.error(e); P.pseudo = ancien; msgCompte('Impossible de changer de pseudo pour le moment, réessaie plus tard.'); return;
    }
    ecrire(cleProfil(), P);
    // même pseudo dans les autres jeux, si le compte y a déjà joué
    for (const c of AUTRES_COLL) {
      try { const ref = dbRef.doc(c + '/' + uid), s = await ref.get(); if (s.exists) await ref.update({ pseudo: p, maj: Date.now() }); }
      catch (e) { console.error(e); }
    }
    try { const k = 'esquive.profil.' + uid, lp = lire(k, null); if (lp) { lp.pseudo = p; ecrire(k, lp); } } catch (e) { /* rien */ }
    auth.currentUser.updateProfile({ displayName: p }).catch(() => {});
    ouvrirChangePseudo(false); afficherProfil();
    msgCompte('Pseudo changé : « ' + ancien + ' » devient « ' + p + ' ». Pour te connecter, garde ton pseudo de départ.');
  }
  $('btnModifPseudo').onclick = () => ouvrirChangePseudo(true);
  $('btnAnnulerPseudo').onclick = () => { ouvrirChangePseudo(false); msgCompte(''); };
  $('btnValiderPseudo').onclick = () => changerPseudo();
  $('nouveauPseudo').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); changerPseudo(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ouvrirChangePseudo(false); }
  });

  // ----- connexion à la base et classement partagé -----
  (() => {
    if (!window.firebase) { $('noteClassement').textContent = 'Classement en ligne indisponible pour le moment.'; return; }
    try {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth(); dbRef = firebase.firestore();
    } catch (e) { auth = null; return; }
    partage = true;
    dbRef.collection(COLL).onSnapshot(snap => {
      classement = snap.docs.map(d => { // données des autres joueurs : nettoyées avant affichage
        const v = d.data() || {}, q = migrer(v);
        return { id: d.id, pseudo: q.pseudo, niveaux: q.niveaux, succes: q.succes, total: entier(v.total, MAX_RECORD * NB_MAX), etoiles: entier(v.etoiles, NB_MAX * 3), finis: entier(v.finis, NB_MAX) };
      });
      if (etat === 'menu' && (!$('vClassement').hidden || !$('vAccueil').hidden)) rafraichirMenu();
    }, () => { $('noteClassement').textContent = 'Le classement partagé n’est pas disponible pour le moment.'; });
    auth.onAuthStateChanged(async user => {
      if (!user) { uid = null; P = normaliser({}); appliquerDecor(); majCompte(); rafraichirMenu(); return; }
      let enLigne = null;
      try { const s = await dbRef.doc(COLL + '/' + user.uid).get(); if (s.exists) enLigne = s.data(); } catch (e) { /* hors ligne */ }
      ecrire('jeux.compteCree', true);
      const local = lire('saut.profil2.' + user.uid, null);
      uid = user.uid; lectureSeule = false;
      // premier passage avec ce compte : on reprend la progression déjà faite sur cet appareil
      P = local ? normaliser(local) : enLigne ? normaliser({}) : normaliser(charger());
      fusionner(enLigne);
      P.pseudo = (enLigne && enLigne.pseudo) || pseudoEnAttente || user.displayName || $('pseudo').value.replace(/\s+/g, ' ').trim();
      if (!user.displayName && P.pseudo) user.updateProfile({ displayName: P.pseudo }).catch(() => {});
      pseudoEnAttente = null; appliquerDecor();
      sauver(true);
      msgCompte('Connecté ! Tu peux jouer.');
      majCompte(); rafraichirMenu();
    });
  })();

  // ===================== BOUTIQUE =====================
  let ongletBoutique = 'fonds';
  function afficherBoutique(message) {
    $('solde').textContent = `★ ${fmt(P.points || 0)} points`;
    const bo = $('ongletsBoutique'); bo.textContent = '';
    for (const [id, nom] of [['fonds', 'Fonds de jeu'], ['decors', 'Décors de la page'], ['tenues', 'Tenues de Léo']]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'onglet'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(id === ongletBoutique)); b.textContent = nom;
      b.onclick = () => { ongletBoutique = id; afficherBoutique(); }; bo.appendChild(b);
    }
    const g = $('grilleBoutique'); g.textContent = '';
    const type = ongletBoutique, decors = type === 'decors', liste = type === 'fonds' ? FONDS : decors ? DECORS : TENUES, actuel = type === 'fonds' ? fondActuel()[0] : decors ? P.decor : P.tenue;
    for (const art of liste) {
      const [id, nom, prix] = art, a = document.createElement('div'); a.className = 'article' + (actuel === id ? ' porte-le' : '');
      const ap = document.createElement('div'); ap.className = 'apercu';
      if (type === 'fonds') {
        const f = art[3], th = MONDES[0], c = f ? f.ciel : ['#3f6fd8', '#c4ecff'], astre = { soleil: 'radial-gradient(circle at 75% 28%,#fff6c8 0 9%,transparent 11%),', lune: 'radial-gradient(circle at 75% 28%,#e8e6ff 0 9%,transparent 11%),', planete: 'radial-gradient(circle at 72% 32%,#7fc8ff 0 12%,#1d5fb0 16%,transparent 18%),', vortex: 'radial-gradient(circle at 70% 35%,#000 0 5%,#ff50c8 9%,transparent 18%),', aurore: 'linear-gradient(160deg,transparent 30%,#3cffaa55 40%,transparent 55%),' }[f ? f.astre : 'soleil'] || '';
        ap.style.background = `${astre}${f && f.nuit ? `radial-gradient(1.5px 1.5px at 20% 20%,${f.nuit} 99%,transparent),radial-gradient(1.5px 1.5px at 45% 12%,${f.nuit} 99%,transparent),` : ''}linear-gradient(180deg,${c[0]},${c[1]} 68%,${th.pres} 69%)`;
      } else if (decors) ap.style.background = art[3];
      else if (id === 'arc') ap.style.background = 'linear-gradient(90deg,#ff5a5a,#ffd166,#5bd13f,#46a8ff,#b04ad8)';
      else { ap.style.background = `linear-gradient(135deg, ${art[3]} 0 55%, ${art[4]} 55% 85%, ${art[5]} 85%)`; }
      const t = document.createElement('b'); t.textContent = nom;
      const btn = document.createElement('button'); btn.type = 'button';
      if (actuel === id) { btn.className = 'bouton petit'; btn.textContent = '✓ Équipé'; btn.disabled = true; }
      else if (P.achats[id] || !prix) { btn.className = 'bouton petit'; btn.textContent = 'Équiper'; btn.onclick = () => equiper(type, id); }
      else { btn.className = 'bouton petit prix'; btn.textContent = `${fmt(prix)} pts`; btn.disabled = (P.points || 0) < prix; btn.onclick = () => acheter(type, id, nom); }
      a.append(ap, t, btn); g.appendChild(a);
    }
    $('msgBoutique').textContent = message || '';
  }
  const listeDe = type => type === 'fonds' ? FONDS : type === 'decors' ? DECORS : TENUES;
  function equiper(type, id) {
    const art = listeDe(type).find(a => a[0] === id); if (!art || (art[2] > 0 && !P.achats[id])) return; // on n'équipe que ce qui est acheté
    if (type === 'fonds') P.fond = id; else if (type === 'decors') { P.decor = id; appliquerDecor(); } else P.tenue = id;
    sauver(true); Son.choix(); afficherBoutique();
  }
  function acheter(type, id, nom) {
    const art = listeDe(type).find(a => a[0] === id); if (!art) return;
    const prix = art[2]; // le prix vient toujours de la liste du jeu, jamais du bouton
    if (!(prix > 0) || (P.points || 0) < prix || P.achats[id]) return;
    P.points -= prix; P.achats[id] = true; Son.vie(); verifierSucces();
    equiper(type, id); afficherBoutique(`${nom} acheté et équipé !`);
  }

  // ===================== OPTIONS ET AIDE =====================
  function afficherOptions(message) {
    const g = $('reglages'); g.textContent = '';
    const libelles = { gauche: 'Aller à gauche', droite: 'Aller à droite', saut: 'Sauter', action: 'Courir / tirer', bas: 'Entrer dans une porte' };
    for (const a of Object.keys(TOUCHES_DEF)) {
      const l = document.createElement('span'); l.textContent = libelles[a];
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bouton petit touche' + (attenteTouche === a ? ' ecoute' : '');
      b.textContent = attenteTouche === a ? 'Appuie…' : nomTouche(commandes[a]);
      b.onclick = () => { attenteTouche = a; afficherOptions('Appuie sur la nouvelle touche (Échap pour annuler).'); };
      g.append(l, b);
    }
    const [vm, ve] = Son.volumes;
    for (const [id, nom, val, quoi] of [['volMusique', 'Volume de la musique', vm, 'mus'], ['volEffets', 'Volume des effets', ve, 'eff']]) {
      const l = document.createElement('label'); l.htmlFor = id; l.textContent = nom;
      const r = document.createElement('input'); r.type = 'range'; r.id = id; r.min = 0; r.max = 100; r.step = 5; r.value = val;
      r.oninput = () => Son.reglerVolume(quoi, Number(r.value));
      r.onchange = () => { Son.init(); if (quoi === 'eff') Son.piece(); };
      g.append(l, r);
    }
    const lm = document.createElement('span'); lm.textContent = 'Manette';
    const vmn = document.createElement('span'); vmn.style.color = manetteConnue ? 'var(--vert)' : 'var(--doux)';
    vmn.textContent = manetteConnue ? 'Connectée' : 'Branche-la et appuie sur un bouton';
    g.append(lm, vmn);
    $('msgOptions').textContent = message || 'Les flèches marchent toujours, en plus de tes touches.';
    majAideBarre();
  }
  function majAideBarre() {
    const ab = $('aideBarre'); ab.textContent = '';
    const b = t => Object.assign(document.createElement('b'), { textContent: t });
    ab.append(b(`${nomTouche(commandes.gauche)} ${nomTouche(commandes.droite)}`), ' bouger · ', b(nomTouche(commandes.saut)), ' sauter · ', b(nomTouche(commandes.action)), ' courir / tirer · ', b(nomTouche(commandes.bas)), ' porte · ', b('P'), ' pause · ', b('M'), ' son');
  }
  $('btnDefaut').onclick = () => { commandes = { ...TOUCHES_DEF }; ecrire('saut.touches', commandes); afficherOptions('Touches remises par défaut.'); };
  function afficherAide() {
    const g = $('grilleAide'); g.textContent = '';
    const sec = t => { const h = document.createElement('h4'); h.textContent = t; g.appendChild(h); };
    const c = (t, d, col) => { const x = document.createElement('div'); x.className = 'aide-carte'; const b = document.createElement('b'); b.textContent = t; if (col) b.style.color = col; x.append(b, d); g.appendChild(x); };
    sec('COMMANDES');
    c('Bouger', `${nomTouche(commandes.gauche)} / ${nomTouche(commandes.droite)} ou les flèches (seul). Sur téléphone : les boutons à l’écran.`);
    c('Sauter', `${nomTouche(commandes.saut)} ou ↑. Garde la touche appuyée pour sauter plus haut.`);
    c('Courir et tirer', `${nomTouche(commandes.action)} : tiens pour courir. Avec le piment, appuie pour lancer des boules de feu.`);
    c('Manette', 'Stick ou croix : bouger · A : sauter · X ou B : courir / tirer · Start : pause.');
    c('Touches', 'Tu peux changer toutes les touches dans les Options.');
    sec('BUT DU JEU');
    c('Carte des mondes', 'Léo marche de niveau en niveau. Finis un niveau pour ouvrir le suivant.', '#7cf7c9');
    c('Portail', 'Atteins le portail au bout de chaque niveau avant la fin du temps.', '#46f2ff');
    c('Châteaux', 'Le 6e niveau de chaque monde est le château de son gardien. Chaque gardien attaque à sa façon : observe-le, puis saute-lui sur la tête (5 fois ou plus).', '#ff4fb8');
    c('Mini-boss', 'Les niveaux 3 et 5 de chaque monde se terminent par un mini-boss. Bats-le pour faire apparaître le portail.', '#ff7a8a');
    c('Phase 2', 'À la moitié de leur vie, les boss et les mini-boss se mettent en colère : ils deviennent plus rapides et ont de nouvelles attaques.', '#ff2a5a');
    c('Niveaux difficiles', 'Les niveaux 4 et 5 (cercle rouge sur la carte) ont plus de pièges, de trous et d’ennemis.', '#ff7a8a');
    c('Grandes étoiles', 'Trois par niveau, souvent bien cachées mais toujours atteignables. Elles comptent pour le classement.', '#ffd166');
    c('Boutique', 'Les pièces étoilées et les grandes étoiles rapportent des points : achète de nouveaux fonds de jeu, des décors et des tenues.', '#ffd166');
    c('Balise', 'À mi-parcours : si tu perds une vie après l’avoir touchée, tu repars d’elle.', '#5dff9b');
    c('Royaume des nuages', 'Le 5e monde : la gravité est faible, tes sauts vont plus haut et plus loin.', '#7cf7c9');
    c('Portes secrètes', `Une porte en bois dans un niveau ? Mets-toi devant et appuie sur ${nomTouche(commandes.bas)} ou ↓ : elle mène à une salle pleine de pièces.`, '#ffb46b');
    c('Niveaux bonus', 'Trouve 5 grandes étoiles dans un monde : sa salle aux trésors s’ouvre sur la carte (↓ ou clic sur l’étoile).', '#ffd166');
    c('Mondes 6 et 7', 'Après le royaume des nuages : les cavernes de cristal, puis la citadelle du chaos et son roi, le boss final. Bats-le pour voir la fin du jeu !', '#b04ad8');
    c('Mode expert', 'Finis le jeu pour l’ouvrir sur la carte : niveaux plus durs, ennemis plus rapides, moins de temps et 3 vies.', '#ff7a8a');
    c('2 joueurs', 'Bouton « 1 joueur / 2 joueurs » sur la carte. J1 : tes touches. J2 : ← → pour bouger, ↑ pour sauter, ↓ pour les portes, L ou Entrée pour courir. Une manette peut jouer J2. Les vies sont partagées.', '#5ab8ff');
    sec('BONUS');
    c('Cristal', 'Léo grandit : il encaisse un coup de plus et peut casser les briques.', '#46f2ff');
    c('Piment', 'Léo lance des boules de feu qui rebondissent.', '#ff6a2a');
    c('Étoile arc-en-ciel', 'Invincible quelques secondes : fonce dans les ennemis !', '#ffd166');
    c('Cœur +1', 'Une vie en plus. 100 pièces donnent aussi une vie.', '#5dff9b');
    sec('ENNEMIS');
    c('Glorp', 'Une gelée lente. Saute dessus pour l’écraser.', '#ff6b8b');
    c('Carapax', 'Saute dessus : il se cache dans sa carapace. Pousse-la pour faucher les autres !', '#46c8ff');
    c('Piqueur', 'Couvert de pics : ne saute jamais dessus. Boule de feu, carapace ou étoile seulement.', '#c08cff');
    c('Zappeur', 'Il vole en vagues. On peut l’écraser en l’attrapant par le haut.', '#ffe14d');
    c('Tourelle', 'Elle tire des boulets en cloche. Saute-lui dessus pour la casser.', '#ff8a3d');
    c('Sauteur', 'Une grenouille qui bondit vers toi. Écrase-la quand elle retombe.', '#5bd13f');
    c('Bombe', 'Saute dessus : sa mèche s’allume et elle explose 1 seconde plus tard. Éloigne-toi ! L’explosion détruit aussi les ennemis autour.', '#ff8a2a');
    c('Spectre', 'Il traverse les murs et s’approche quand tu lui tournes le dos. Regarde-le pour le figer, puis saute-lui dessus.', '#c8d0ff');
    sec('OBSTACLES');
    c('Jets de flammes', 'Des flammes sortent du sol par moments. Des étincelles préviennent juste avant.', '#ff6a1a');
    c('Scie', 'Elle va et vient au ras du sol : saute par-dessus au bon moment.', '#c9ccdf');
    c('Pilon', 'Un bloc de pierre qui s’écrase. Ses yeux deviennent rouges et il tremble avant de tomber. On peut monter dessus quand il est posé.', '#ffd166');
  }
  function mettreEnPause() { etat = 'pause'; Son.musique(false); afficherCalque('pause'); $('btnReprendre').focus(); }
  function reprendre() { etat = 'jeu'; Son.musique(true, monde, !!boss); afficherCalque(null); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  $('btnReprendre').onclick = reprendre;
  $('btnRecommencer').onclick = () => { score = scoreDebut; demarrerNiveau(monde, niv, false); };
  $('btnCartePause').onclick = () => { sauver(false); ouvrirCarte(); };
  $('btnCartePerdu').onclick = () => ouvrirCarte();
  $('btnRejouer').onclick = () => { score = scoreDebut; demarrerNiveau(monde, niv, false); };
  $('btnReessayer').onclick = () => demarrerNiveau(monde, niv, true);
  $('btnSuivant').onclick = () => {
    if (niv === BONUS) { const m = monde; ouvrirCarte(); carte.cible = carte.pos = m * PAR_MONDE + 1; carte.bonus = m; return; }
    const i = monde * PAR_MONDE + niv; ouvrirCarte(i, Math.min(i + 1, NB - 1));
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && etat === 'jeu') mettreEnPause(); });

  // ===================== EFFETS =====================
  function eclats(x, y, c, n, f = 1, gr = 0) {
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(1, 5) * f; particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (gr ? 3 : 0), vie: 1, dec: rnd(.015, .035), c, t: rnd(2, 4.5), g: gr }); }
  }
  function texte(t, x, y, c = '#ffffff', taille = 18) { textes.push({ t, x, y, c, vie: 1, taille }); }
  function gagner(pts, x, y, c = '#ffffff') { score += pts; if (x !== undefined) texte(String(pts), x, y, c); }
  function ajouterPiece(x, y) {
    pieces++; P.stats.eclats++; points(1); gagner(100); Son.piece();
    if (x !== undefined) eclats(x, y, '#ffd166', 6, .6);
    if (pieces >= 100) { pieces -= 100; vies++; Son.vie(); texte('+1 VIE', J.x, J.y - 20, '#5dff9b', 22); }
  }

  // ===================== PHYSIQUE =====================
  function bouger(b) {
    const basAvant = b.y + b.h; b.mur = 0;
    b.x += b.vx;
    const y0 = Math.floor(b.y / T), y1 = Math.floor((b.y + b.h - .01) / T);
    if (b.vx > 0) { const cx = Math.floor((b.x + b.w - .01) / T); for (let cy = y0; cy <= y1; cy++) if (dur(tuile(cx, cy))) { b.x = cx * T - b.w; b.mur = 1; break; } }
    else if (b.vx < 0) { const cx = Math.floor(b.x / T); for (let cy = y0; cy <= y1; cy++) if (dur(tuile(cx, cy))) { b.x = (cx + 1) * T; b.mur = -1; break; } }
    b.y += b.vy; b.sol = false; b.tete = null;
    const x0 = Math.floor(b.x / T), x1 = Math.floor((b.x + b.w - .01) / T);
    if (b.vy > 0) {
      const cy = Math.floor((b.y + b.h - .01) / T);
      for (let cx = x0; cx <= x1; cx++) { const v = tuile(cx, cy); if (dur(v) || (v === 7 && basAvant <= cy * T + .5)) { b.y = cy * T - b.h; b.vy = 0; b.sol = true; break; } }
    } else if (b.vy < 0) {
      const cy = Math.floor(b.y / T); let best = null, bd = 1e9;
      for (let cx = x0; cx <= x1; cx++) if (dur(tuile(cx, cy))) { const d = Math.abs((cx + .5) * T - (b.x + b.w / 2)); if (d < bd) { bd = d; best = cx; } }
      if (best !== null) { b.y = (cy + 1) * T; b.vy = 0; b.tete = { cx: best, cy }; }
    }
  }

  function frapperBloc(cx, cy) {
    const v = tuile(cx, cy), idx = cy * N.LW + cx, px = cx * T + T / 2, py = cy * T;
    for (const e of N.ents) if (e.etat && e.etat !== 'tombe' && Math.abs(e.y + e.h - py) < 4 && e.x + e.w > cx * T && e.x < cx * T + T) tuer(e, 0);
    if (v === 3) {
      let q = N.contenu[idx] || 'piece';
      if (q === 'multi') {
        N.multi = N.multi || {}; N.multi[idx] = (N.multi[idx] || 0) + 1;
        ajouterPiece(px, py - 10); particules.push({ piece: true, x: px, y: py - 10, vy: -8, vie: 1, dec: .03 });
        bumps.push({ cx, cy, t: 10 });
        if (N.multi[idx] >= 8) poser(cx, cy, 4);
        return;
      }
      poser(cx, cy, 4); bumps.push({ cx, cy, t: 10 });
      if (q === 'piece') { ajouterPiece(px, py - 10); particules.push({ piece: true, x: px, y: py - 10, vy: -8, vie: 1, dec: .03 }); }
      else {
        if (q === 'power') q = J.taille === 0 ? 'cristal' : 'orbe';
        N.ents.push({ type: 'item', sorte: q, x: cx * T + 6, y: cy * T, w: 28, h: 28, vx: 0, vy: 0, sortie: 30, actif: true, dir: 1 });
        Son.sortie();
      }
    } else if (v === 2) {
      if (J.taille > 0) {
        poser(cx, cy, 0); Son.casse(); gagner(50);
        const c = MONDES[monde].brique;
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) particules.push({ bloc: true, x: px + dx * 8, y: py + T / 2 + dy * 8, vx: dx * 2.5, vy: -7 + dy * 3, vie: 1, dec: .012, c, rot: 0 });
      } else { bumps.push({ cx, cy, t: 10 }); Son.tok(); }
    } else Son.tok();
  }

  function tuer(e, dirX) {
    if (e.etat === 'tombe') return;
    e.etat = 'tombe'; e.vy = -7; e.vx = dirX || (Math.random() < .5 ? -1.5 : 1.5); ennemisVaincus++; P.stats.ennemis++;
    gagner(200, e.x + e.w / 2, e.y); Son.coup();
  }

  function blesser() {
    if (J.inv > 0 || J.etoile > 0 || J.mort || etat !== 'jeu') return;
    if (J.taille > 0) {
      J.taille--; J.inv = 120; Son.touche();
      if (J.taille === 0) { J.y += 24; J.h = 30; }
      secousse = CALME ? 0 : 6; return;
    }
    mourir();
  }
  function mourir(tous) {
    if (etat !== 'jeu' || (J.mort && !tous)) return;
    if (!tous && vies > 1 && JOUEURS.some(j => j !== J && !j.mort)) { // en duo, l'autre continue
      vies--; P.stats.morts++; J.mort = 1; J.vy = -9; J.vx = 0; J.inv = 0; J.etoile = 0; if (J.taille) { J.taille = 0; J.y += J.h - 30; J.h = 30; } Son.touche(); return;
    }
    if (J.mort) J = vivants()[0] || J;
    etat = 'mort'; minuteur = 0; J.vy = -11; J.vx = 0; J.taille = 0; P.stats.morts++; Son.musique(false); Son.mort();
  }
  function grandir(t) {
    if (J.taille === 0) { J.y -= 24; J.h = 54; }
    J.taille = Math.max(J.taille, t);
  }

  // ===================== MISE À JOUR =====================
  function maj() { majInterne(); for (const fr of frappe) for (const k in fr) fr[k] = false; }
  function majInterne() {
    temps++;
    for (const p of particules) {
      if (p.piece) { p.y += p.vy; p.vy += .5; p.vie -= p.dec; continue; }
      p.x += p.vx; p.y += p.vy; if (p.g || p.bloc) p.vy += .4; else { p.vx *= .96; p.vy *= .96; } p.vie -= p.dec; if (p.bloc) p.rot += .2;
    }
    particules = particules.filter(p => p.vie > 0 && p.y < VH + 60);
    for (const t of textes) { t.vie -= .02; t.y -= .7; }
    textes = textes.filter(t => t.vie > 0);
    secousse *= .86; flash = Math.max(0, flash - .04);
    for (const b of bumps) b.t--; bumps = bumps.filter(b => b.t > 0);

    if (etat === 'carte') { majCarte(); return; }
    if (etat === 'fin') { majFinJeu(); return; }
    if (etat === 'menu') { demoX += 1.2; if (N) camX = demoX % Math.max(1, N.LW * T - VW - 200); return; }
    if (etat === 'mort') {
      minuteur++;
      if (minuteur > 30) { J.vy += .5; J.y += J.vy; }
      if (minuteur === 140) perdreVie();
      return;
    }
    if (etat === 'fini') { majFin(); return; }
    if (etat !== 'jeu') return;

    P.stats.temps++;
    if (temps % 120 === 0) verifierSucces();
    if (banniere > 0) banniere--;
    if (++sousTemps >= 60) {
      sousTemps = 0; tempsReste--;
      if (tempsReste === 60) { texte('PLUS QUE 60 SECONDES !', camX + VW / 2, 160, '#ff4fb8', 26); Son.alerte(); }
      if (tempsReste <= 0) { J = vivants()[0] || JOUEURS[0]; mourir(true); return; }
    }
    for (const j of JOUEURS) { J = j; if (j.mort) majFantome(); else majJoueur(); if (etat !== 'jeu') return; }
    J = vivants()[0] || JOUEURS[0];
    majEntites();
    majPlasma();
    if (boss) majBoss();
    for (const p of projectiles) {
      if (p.attente > 0) { p.attente--; continue; } // stalactites et météores : un petit temps pour les voir venir
      p.x += p.vx; p.y += p.vy; p.vy += p.g === undefined ? .18 : p.g; p.t++;
      if (p.sol) { p.vy = 0; p.rot = (p.rot || 0) + p.vx * .06; }
      const r = Math.max(6, (p.r || 9) - 2);
      for (const j of vivants()) if (etat === 'jeu' && p.t < 999 && chevauche({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 }, j)) { J = j; blesser(); p.t = 999; }
    }
    projectiles = projectiles.filter(p => p.y < VH + 40 && p.t < 420 && (p.attente > 0 || p.y < 0 || !dur(tuile(Math.floor((p.x + (p.sol ? Math.sign(p.vx) * (p.r || 9) : 0)) / T), Math.floor(p.y / T)))));

    if (N.arene && N.arene.verrou) camX += (N.arene.x0 * T - 10 - camX) * .08;
    else {
      const v = vivants().length ? vivants() : JOUEURS;
      const mx = v.reduce((s, j) => s + j.x + j.w / 2, 0) / v.length, mv = v.reduce((s, j) => s + j.vx, 0) / v.length;
      const cible = clamp(mx - VW * .42 + mv * 18, 0, N.LW * T - VW); camX += (cible - camX) * .12;
    }
    camX = clamp(camX, 0, N.LW * T - VW);
    if (JOUEURS.length > 1) for (const j of vivants()) j.x = clamp(j.x, camX, camX + VW - j.w);
  }

  function majFantome() {
    J.mort++;
    if (J.mort < 70) { J.vy += .5; J.y += J.vy; return; }
    const o = vivants()[0];
    if (J.mort >= 130 && o) {
      Object.assign(J, { mort: 0, x: o.x, y: o.y - 20, vx: 0, vy: -5, inv: 150, taille: 0, h: 30, sol: false, plat: null, echelle: 1 });
      eclats(J.x + 11, J.y + 15, '#ffffff', 20, 1); Son.balise();
    }
  }
  function passerPorte(e) {
    if (e.entree) { P.stats.salles++; verifierSucces(); e.entree = false; salle = { N, sortie: N.ents.find(o => o.type === 'porte' && o.sortie) }; N = genSalle(monde); placerTous(N.spawn.x, N.spawn.y); }
    else if (e.retour && salle) { const s = salle.sortie; N = salle.N; salle = null; placerTous(s.x + 8, s.y + s.h); }
    projectiles = []; plasmas = []; flash = .6; Son.portail();
    camX = clamp(J.x - VW * .42, 0, N.LW * T - VW);
  }
  function placerTous(x, y) {
    for (const j of JOUEURS) Object.assign(j, { x: x + j.n * 14, y: y - j.h, vx: 0, vy: 0, plat: null, mort: 0 });
  }
  function majJoueur() {
    const F = frappe[J.n];
    const glace = !!MONDES[monde].glace, court = tient('action'), G = grav();
    const g = tient('gauche'), d = tient('droite'), saut = tient('saut');
    const maxV = court ? 4.5 : 2.8;
    const acc = J.sol ? (glace ? .11 : .27) : .19;
    if (g && !d) { J.vx -= acc * (J.vx > 0 && J.sol ? 2 : 1); J.dir = -1; }
    else if (d && !g) { J.vx += acc * (J.vx < 0 && J.sol ? 2 : 1); J.dir = 1; }
    else if (J.sol) { J.vx *= glace ? .965 : .78; if (Math.abs(J.vx) < .08) J.vx = 0; }
    if (Math.abs(J.vx) > maxV) J.vx = Math.sign(J.vx) * Math.max(maxV, Math.abs(J.vx) - .3);
    if (F.saut) J.tampon = 8; else if (J.tampon > 0) J.tampon--;
    if (J.sol) J.coyote = 7; else if (J.coyote > 0) J.coyote--;
    if (J.tampon > 0 && J.coyote > 0) {
      J.vy = -(9.9 + Math.abs(J.vx) * .2) * (G < 1 ? .85 : 1); J.tampon = 0; J.coyote = 0; J.sol = false; J.plat = null; Son.saut(); P.stats.sauts++;
      for (let i = 0; i < 6; i++) particules.push({ x: J.x + J.w / 2, y: J.y + J.h, vx: rnd(-1.5, 1.5), vy: rnd(-1, 0), vie: .7, dec: .05, c: 'rgba(255,255,255,.7)', t: rnd(1.5, 3) });
    }
    J.vy += ((J.vy < 0 && saut) ? .34 : .62) * G; if (J.y < 0 && J.vy < 0) { J.y = 0; J.vy = 0; } J.vy = Math.min(J.vy, 12 * (G < 1 ? .8 : 1));
    if (J.tirCd > 0) J.tirCd--;
    if (J.taille === 2 && F.action && J.tirCd === 0 && plasmas.filter(p => p.j === J.n).length < 2) {
      plasmas.push({ x: J.x + J.w / 2 + J.dir * 14, y: J.y + 18, vx: J.dir * 7, vy: 2, vie: 160, j: J.n }); J.tirCd = 10; Son.tir();
    }
    if (J.plat) { J.x += J.plat.dx; if (J.plat.dy) J.y = J.plat.y - J.h; }
    const ancienBas = J.y + J.h;
    bouger(J);
    J.plat = null;
    for (const p of N.ents) {
      if (p.type !== 'plat' && p.type !== 'chute') continue;
      if (J.vy >= 0 && ancienBas <= p.y + 2 + Math.max(0, p.dy) && J.y + J.h >= p.y && J.x + J.w > p.x + 2 && J.x < p.x + p.w - 2) {
        J.y = p.y - J.h; J.vy = 0; J.sol = true; J.plat = p;
      }
    }
    if (J.tete) frapperBloc(J.tete.cx, J.tete.cy);
    if (F.bas && J.sol) for (const e of N.ents) if (e.type === 'porte' && (e.entree || e.retour) && J.x + J.w / 2 > e.x && J.x + J.w / 2 < e.x + e.w && Math.abs(J.y + J.h - (e.y + e.h)) < 6) { passerPorte(e); return; }
    if (J.sol) J.chaine = 0;
    J.anim += J.sol ? Math.abs(J.vx) * .09 : 0; P.stats.distance = (P.stats.distance || 0) + Math.abs(J.vx) / T;
    if (J.inv > 0) J.inv--;
    if (J.etoile > 0) { J.etoile--; if (temps % 3 === 0) particules.push({ x: J.x + rnd(0, J.w), y: J.y + rnd(0, J.h), vx: 0, vy: -.5, vie: 1, dec: .05, c: `hsl(${temps * 9 % 360},100%,70%)`, t: 3 }); }
    if (Math.abs(J.vx) > 4.5 && J.sol && temps % 4 === 0) particules.push({ x: J.x + J.w / 2, y: J.y + J.h - 2, vx: -J.vx * .2, vy: -.6, vie: .6, dec: .05, c: 'rgba(255,255,255,.5)', t: 2.5 });
    const x0 = Math.floor(J.x / T), x1 = Math.floor((J.x + J.w - .01) / T), y0 = Math.floor(J.y / T), y1 = Math.floor((J.y + J.h - .01) / T);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const v = tuile(cx, cy);
      if (v === 8) { poser(cx, cy, 0); ajouterPiece(cx * T + T / 2, cy * T + T / 2); }
      else if (v === 6 && J.y + J.h > cy * T + T * .45 && J.x + J.w > cx * T + 5 && J.x < cx * T + T - 5) blesser();
    }
    if (N.cp && !N.cp.pris && J.x + J.w > N.cp.x && J.x < N.cp.x + 14) { N.cp.pris = true; Son.balise(); texte('BALISE ACTIVÉE', N.cp.x, N.cp.y - 130, '#5dff9b', 20); eclats(N.cp.x + 5, N.cp.y - 110, '#5dff9b', 30, 1); }
    if (N.portail && chevauche(J, { x: N.portail.x + 10, y: N.portail.y, w: N.portail.w - 20, h: N.portail.h })) { finNiveau(); return; }
    if (N.arene && !N.arene.verrou && J.x > (N.arene.x0 + 2) * T) {
      N.arene.verrou = true;
      for (const o of JOUEURS) if (o !== J && !o.mort) { o.x = J.x - 30; o.y = J.y; o.vx = 0; }
      for (let y = 0; y < N.arene.g; y++) poser(N.arene.x0 - 1, y, 5);
      boss = creerBoss(N.arene.sorte);
      Son.musique(false); Son.boss(); texte(`⚠ ${boss.mini ? 'MINI-BOSS · ' : ''}${boss.nom} ⚠`, (N.arene.x0 + 11) * T, 200, '#ff4fb8', 30); secousse = CALME ? 0 : 10;
      setTimeout(() => { if (etat === 'jeu' && boss) Son.musique(true, monde, true); }, 1800);
    }
    if (J.y > VH + 40) mourir();
  }

  function majEntites() {
    for (const e of N.ents) {
      if (!e.actif && e.x < camX + VW + 80) e.actif = true;
      if (!e.actif) continue;
      e.t = (e.t || 0) + 1;
      if (e.type === 'plat') {
        const ax = e.axe === 'x' ? 'x' : 'y', avant = e[ax];
        e[ax] += e.v; if (e[ax] < e.min || e[ax] > e.max) { e.v = -e.v; e[ax] = clamp(e[ax], e.min, e.max); }
        e.dx = ax === 'x' ? e[ax] - avant : 0; e.dy = ax === 'y' ? e[ax] - avant : 0;
        continue;
      }
      if (e.type === 'chute') {
        if (!e.tombe && e.tremble === undefined && JOUEURS.some(j => j.plat === e)) e.tremble = 0;
        if (e.tremble !== undefined && !e.tombe) { e.tremble++; if (e.tremble > 32) e.tombe = true; }
        if (e.tombe) { e.vy = Math.min(e.vy + .35, 9); e.y += e.vy; e.dy = e.vy; }
        continue;
      }
      if (e.type === 'grande') {
        e.y = e.base + Math.sin(temps * .05 + e.i) * 5;
        if (vivants().some(j => chevauche(j, e))) {
          e.pris = true; trouvees[e.i] = true; points(25); Son.grande(); gagner(1000, e.x + 15, e.y, '#ffd166');
          texte(`GRANDE ÉTOILE ${trouvees.filter(Boolean).length} / 3`, e.x + 15, e.y - 30, '#ffd166', 22);
          eclats(e.x + 15, e.y + 15, '#ffd166', 40, 1.4);
        }
        continue;
      }
      if (e.type === 'porte') continue;
      if (e.piege) { majPiege(e); if (etat !== 'jeu') return; continue; }
      if (e.type === 'item') { majItem(e); continue; }
      majEnnemi(e);
      if (etat !== 'jeu') return;
    }
    N.ents = N.ents.filter(e => !e.pris && !e.suppr && !(e.y > VH + 120));
  }

  function majItem(e) {
    if (e.sortie > 0) { e.sortie--; e.y -= 28 / 30; if (e.sortie === 0 && e.sorte !== 'orbe') e.vx = 2; return; }
    if (e.sorte !== 'orbe') {
      e.vy = Math.min(e.vy + .5 * grav(), 10); bouger(e);
      if (e.mur) e.vx = -e.mur * Math.abs(e.vx || 2);
      if (e.sorte === 'etoile' && e.sol) e.vy = -8;
      if (e.sorte === 'etoile') e.vx = Math.sign(e.vx || 1) * 2.6;
    }
    const qui = vivants().find(j => chevauche(j, e));
    if (qui) {
      J = qui; e.pris = true;
      if (e.sorte === 'cristal') { grandir(1); Son.power(); gagner(1000, e.x, e.y, '#46f2ff'); }
      else if (e.sorte === 'orbe') { grandir(2); Son.power(); gagner(1000, e.x, e.y, '#ff6a2a'); }
      else if (e.sorte === 'etoile') { J.etoile = 600; Son.power(); gagner(1000, e.x, e.y, '#ffd166'); }
      else { vies++; Son.vie(); texte('+1 VIE', e.x, e.y, '#5dff9b', 22); }
      eclats(e.x + 14, e.y + 14, '#ffffff', 20, 1);
    }
  }

  // Pièges : ils ne meurent pas, il faut les éviter
  function majPiege(e) {
    if (e.type === 'jet') {
      const c = (temps + e.dec) % 150; e.allume = c < 55; e.previent = c >= 125;
      e.h = e.allume ? Math.min(110, c * 8) : 0; e.yh = e.y - e.h;
      if (e.allume && e.h > 20) for (const j of vivants()) if (chevauche(j, { x: e.x + 4, y: e.yh, w: e.w - 8, h: e.h })) { J = j; blesser(); }
      if (e.allume && c === 1 && e.x > camX - 40 && e.x < camX + VW + 40) Son.casse();
    } else if (e.type === 'scie') {
      e.x += e.v; if (e.x < e.min || e.x > e.max) { e.v = -e.v; e.x = clamp(e.x, e.min, e.max); }
      const boite = { x: e.x + 6, y: e.y + 6, w: e.w - 12, h: e.h - 6 };
      for (const j of vivants()) if (chevauche(j, boite)) { J = j; blesser(); }
    } else if (e.type === 'pilon') {
      e.t++;
      if (e.phase === 'attend' && e.t > 90) { e.phase = 'tremble'; e.t = 0; }
      else if (e.phase === 'tremble' && e.t > 30) { e.phase = 'tombe'; e.vy = 0; }
      else if (e.phase === 'tombe') { e.vy = Math.min((e.vy || 0) + 1.2, 16); e.y += e.vy; if (e.y >= e.bas) { e.y = e.bas; e.phase = 'pose'; e.t = 0; if (e.x > camX - 40 && e.x < camX + VW + 40) { secousse = CALME ? 0 : 4; Son.casse(); } } }
      else if (e.phase === 'pose' && e.t > 35) e.phase = 'monte';
      else if (e.phase === 'monte') { e.y -= 2; if (e.y <= e.haut) { e.y = e.haut; e.phase = 'attend'; e.t = 0; } }
      if (e.phase === 'tombe') for (const j of vivants()) if (chevauche(j, e)) { J = j; if (j.sol || j.y + j.h > e.bas + e.h - 4) mourir(); else blesser(); }
      // on peut marcher dessus quand il est posé
      if (e.phase === 'pose' || e.phase === 'monte' || e.phase === 'attend') for (const j of vivants()) if (j.vy >= 0 && j.y + j.h <= e.y + 8 && j.y + j.h >= e.y - 2 && j.x + j.w > e.x + 2 && j.x < e.x + e.w - 2) { j.y = e.y - j.h; j.vy = 0; j.sol = true; }
    }
  }
  function exploser(e) {
    e.suppr = true; e.etat = 'tombe'; const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    eclats(cx, cy, '#ff8a2a', 40, 2); eclats(cx, cy, '#ffe14d', 20, 1.4); Son.bossCoup(); secousse = CALME ? 0 : 6;
    for (const o of N.ents) if (o !== e && o.etat && o.etat !== 'tombe' && Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy) < 90) tuer(o, Math.sign(o.x - cx) * 2 || 1);
    for (const j of vivants()) if (Math.hypot(j.x + j.w / 2 - cx, j.y + j.h / 2 - cy) < 70) { J = j; blesser(); }
    if (boss && !boss.mort && Math.hypot(boss.x + boss.w / 2 - cx, boss.y + boss.h / 2 - cy) < 100 && boss.inv <= 0 && !boss.blinde) { boss.pv -= 1; boss.inv = 40; if (boss.pv <= 0) vaincreBoss(); }
  }
  function majEnnemi(e) {
    if (e.etat === 'tombe') { e.vy += .5; e.y += e.vy; e.x += e.vx; return; }
    if (e.etat === 'ecrase') { if (--e.ecrase <= 0) e.suppr = true; return; }
    if (e.etat === 'meche') { e.vx = 0; e.vy = Math.min(e.vy + .5, 10); bouger(e); if (--e.meche <= 0) exploser(e); else if (e.meche % 10 === 0) Son.alerte(); return; }
    if (e.type === 'sauteur') { // saute vers toi par petits bonds
      e.vy = Math.min(e.vy + .5, 10);
      if (e.sol) { e.vx = 0; if (--e.cd <= 0) { e.dir = J.x < e.x ? -1 : 1; e.vy = -8.5; e.vx = e.dir * (2.2 + (MODE.expert ? .8 : 0)); e.cd = 60 + Math.floor(Math.random() * 40); } }
      bouger(e); if (e.mur) e.vx = -e.vx;
    } else if (e.type === 'spectre') { // il avance quand tu lui tournes le dos, et se cache quand tu le regardes
      const regarde = (J.x < e.x) === (J.dir > 0), dx = J.x + J.w / 2 - (e.x + e.w / 2), dy = J.y + J.h / 2 - (e.y + e.h / 2), d = Math.hypot(dx, dy) || 1;
      e.cache = regarde; e.dir = dx < 0 ? -1 : 1;
      if (!regarde && d < 520) { const v = .8 * (MODE.expert ? 1.3 : 1); e.x += dx / d * v; e.y += dy / d * v; }
    } else if (e.type === 'zappeur') {
      e.x += e.dir * 1.3 * (MODE.expert ? 1.3 : 1); e.y = e.base + Math.sin(e.t * .045) * 46;
    } else if (e.type === 'tourelle') {
      e.vx = 0; e.vy = Math.min(e.vy + .5, 10); bouger(e);
      const dx = J.x - e.x; e.dir = dx < 0 ? -1 : 1;
      if (e.x > camX - 20 && e.x < camX + VW + 20 && Math.abs(dx) < 560 && --e.cd <= 0) {
        projectiles.push({ x: e.x + e.w / 2 + e.dir * 14, y: e.y + 6, vx: clamp(dx / 70, -4.5, 4.5), vy: -5.5, t: 0, c: '#ff8a3d' });
        e.cd = MODE.expert ? 105 : 150; e.recul = 8; Son.tourelle();
      }
      if (e.recul > 0) e.recul--;
    } else {
      const vit = e.etat === 'glisse' ? 7.5 : e.etat === 'coquille' ? 0 : (e.type === 'glorp' ? .9 : e.type === 'carapax' ? .8 : e.type === 'bombe' ? .75 : .7) * (MODE.expert ? 1.4 : 1);
      e.vx = e.dir * vit; e.vy = Math.min(e.vy + .5, 10);
      bouger(e);
      if (e.mur) { e.dir = -e.mur; if (e.etat === 'glisse' && e.x > camX - 40 && e.x < camX + VW + 40) Son.tok(); }
      if (e.etat === 'coquille' && --e.reveil <= 0) { e.etat = 'marche'; e.h = 30; e.y -= 8; }
      if (e.etat === 'glisse') {
        if (e.grace > 0) e.grace--;
        for (const o of N.ents) if (o !== e && o.etat && o.etat !== 'tombe' && o.etat !== 'ecrase' && o.actif && chevauche(e, o)) tuer(o, e.dir * 2);
      }
    }
    for (const j of vivants()) {
      if (etat !== 'jeu' || e.etat === 'tombe' || e.etat === 'ecrase' || e.etat === 'meche') return;
      J = j; if (chevauche(J, e)) { contactEnnemi(e); return; }
    }
  }
  function contactEnnemi(e) {
    if (J.etoile > 0) { tuer(e, J.dir * 2); return; }
    const surDessus = J.vy > 0 && J.y + J.h - J.vy <= e.y + 12;
    if (e.etat === 'coquille') {
      e.etat = 'glisse'; e.dir = J.x + J.w / 2 < e.x + e.w / 2 ? 1 : -1; e.grace = 12; Son.ecrase(); gagner(400, e.x, e.y);
      if (surDessus) J.vy = -8; else J.x = e.dir > 0 ? e.x - J.w - 1 : e.x + e.w + 1;
      return;
    }
    if (surDessus && e.type !== 'piqueur') {
      J.chaine++; P.stats.combo = Math.max(P.stats.combo || 0, J.chaine); const pts = [100, 200, 400, 800, 1000, 2000][Math.min(J.chaine - 1, 5)];
      J.vy = tient('saut') ? -10 : -7.5; J.y = e.y - J.h;
      Son.ecrase(); gagner(pts, e.x + e.w / 2, e.y); ennemisVaincus++; P.stats.ennemis++;
      if (J.chaine >= 7) { vies++; Son.vie(); texte('+1 VIE', e.x, e.y - 20, '#5dff9b', 22); }
      eclats(e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 10, .8);
      if (e.type === 'carapax' && e.etat !== 'glisse') { e.etat = 'coquille'; e.h = 22; e.y += 8; e.reveil = 420; }
      else if (e.type === 'carapax') { e.etat = 'coquille'; e.reveil = 420; }
      else if (e.type === 'zappeur') { e.etat = 'tombe'; e.vy = -4; e.vx = 0; }
      else if (e.type === 'tourelle') { e.etat = 'tombe'; e.vy = -6; e.vx = J.dir * 1.5; eclats(e.x + 17, e.y + 10, '#ff8a3d', 18, 1.2); }
      else if (e.type === 'bombe') { e.etat = 'meche'; e.meche = 70; texte('ATTENTION !', e.x + 14, e.y - 10, '#ff8a2a', 14); } // elle explose : éloigne-toi !
      else if (e.type === 'spectre') { e.etat = 'tombe'; e.vy = -3; e.vx = 0; eclats(e.x + 15, e.y + 15, '#ffffff', 16, 1); }
      else { e.etat = 'ecrase'; e.ecrase = 30; }
      return;
    }
    if (e.etat === 'glisse' && e.grace > 0) return;
    blesser();
  }

  function majPlasma() {
    for (const p of plasmas) {
      p.vie--; p.vy = Math.min(p.vy + .55, 9);
      p.x += p.vx;
      if (dur(tuile(Math.floor(p.x / T), Math.floor(p.y / T)))) { p.vie = 0; eclats(p.x, p.y, '#ff8a2a', 8, .6); continue; }
      p.y += p.vy;
      const sous = tuile(Math.floor(p.x / T), Math.floor((p.y + 7) / T));
      if (dur(sous) || sous === 7) { p.y = Math.floor((p.y + 7) / T) * T - 7; p.vy = -6; }
      if (p.x < camX - 20 || p.x > camX + VW + 20) p.vie = 0;
      const boite = { x: p.x - 7, y: p.y - 7, w: 14, h: 14 };
      for (const e of N.ents) if (e.actif && e.etat && e.etat !== 'tombe' && e.etat !== 'ecrase' && chevauche(boite, e)) { tuer(e, Math.sign(p.vx) * 2); p.vie = 0; eclats(p.x, p.y, '#ff8a2a', 10, .8); break; }
      if (p.vie > 0 && boss && !boss.mort && chevauche(boite, boss)) { p.vie = 0; eclats(p.x, p.y, '#ff8a2a', 12, 1); if (boss.inv <= 0 && !boss.blinde) { boss.pv -= .5; boss.inv = 12; Son.coup(); if (boss.pv <= 0) vaincreBoss(); } }
    }
    plasmas = plasmas.filter(p => p.vie > 0);
  }

  // ===================== BOSS ET MINI-BOSS =====================
  // Chaque gardien a son style d'attaque. On les bat en leur sautant sur la tête (ou avec des boules de feu).
  function creerBoss(sorte) {
    const d = BOSS[sorte], a = N.arene, pv = d.pv + (MODE.expert ? 2 : 0);
    return { sorte, nom: d.nom, c: d.c, mini: !!d.mini, vole: !!d.vole, x: (a.x0 + 15) * T, y: d.vole ? -d.h - 20 : -d.h - 40, w: d.w, h: d.h, vx: 0, vy: 0,
      pv, pvMax: pv, inv: 0, t: 0, dir: -1, cd: 140, cd2: 260, cd3: 120, phase: d.vole ? 'arrivee' : 'normal', ph: 0, mort: 0, sol: false, blinde: false };
  }
  function tirer(x, y, vx, vy, o = {}) { projectiles.push({ x, y, vx, vy, t: 0, c: o.c || boss.c, r: o.r || 9, g: o.g === undefined ? .18 : o.g, forme: o.forme || 'boule', sol: !!o.sol, attente: o.attente || 0 }); }
  function choc(b, fort = 1) { secousse = CALME ? 0 : 7 * fort; Son.casse(); eclats(b.x + b.w / 2, b.y + b.h, MONDES[monde].herbe, 14, 1); }
  const IA = {
    golem(b, k) { // marche lourdement, saute et écrase le sol : deux rochers roulent de chaque côté
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.sol) { b.dir = k.dirJ; b.vx = b.dir * .9 * k.vit; }
      const air = !b.sol; bouger(b);
      if (b.sol && air && b.t > 10) {
        choc(b, 1.3);
        if (b.saute) { b.saute = false; for (const d of [-1, 1]) tirer(b.x + b.w / 2 + d * (b.w / 2 + 6), k.sol - 14, d * 3.3 * k.vit, 0, { sol: true, forme: 'roc', c: '#8a6a4a', r: 13 }); }
      }
      if (--b.cd <= 0 && b.sol) { b.vy = -12.5; b.vx = k.dirJ * 2.2; b.saute = true; b.cd = k.rage ? 95 : 145; }
    },
    scarabee(b, k) { // se prépare, fonce d'un mur à l'autre, se cogne, puis lance du sable
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.phase === 'normal') { if (b.sol) { b.dir = k.dirJ; b.vx = b.dir * 1.1 * k.vit; } if (--b.cd <= 0 && b.sol) { b.phase = 'prepare'; b.ph = 45; b.vx = 0; Son.alerte(); } }
      else if (b.phase === 'prepare') { b.vx = 0; b.dir = k.dirJ; if (--b.ph <= 0) { b.phase = 'charge'; b.vx = b.dir * 7 * k.vit; Son.boss(); } }
      else if (b.phase === 'charge') { b.vx = b.dir * 7 * k.vit; if (temps % 3 === 0) eclats(b.x + b.w / 2 - b.dir * b.w / 2, b.y + b.h - 4, '#e6bc6c', 2, .6); }
      else if (b.phase === 'sonne') { b.vx = 0; if (--b.ph <= 0) { b.phase = 'normal'; b.cd = k.rage ? 100 : 160; } }
      bouger(b);
      if (b.phase === 'charge' && b.mur) {
        b.phase = 'sonne'; b.ph = 80; choc(b, 1.6);
        for (let i = 0; i < 3; i++) tirer(b.x + b.w / 2, b.y + 10, (i - 1) * 2.2 - b.dir * 1.5, -8 - i % 2, { c: '#e6bc6c', forme: 'sable' });
      }
    },
    yeti(b, k) { // lance de grosses boules de neige ; quand il retombe, des stalactites tombent du plafond
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.sol && b.phase !== 'lance') { b.dir = k.dirJ; b.vx = b.dir * .8 * k.vit; }
      const air = !b.sol; bouger(b);
      if (b.sol && air && b.t > 10) {
        choc(b, 1.4);
        for (const j of vivants()) if (j.sol) j.vy = -5;
        if (b.pilonne) {
          b.pilonne = false; const n = k.rage ? 6 : 4;
          for (let i = 0; i < n; i++) tirer(k.ax0 + 40 + Math.random() * (k.ax1 - k.ax0 - 80), 18, 0, 0, { c: '#bfe8ff', forme: 'glacon', r: 9, g: .3, attente: 35 + i * 10 });
        }
      }
      if (b.phase === 'lance') { b.vx = 0; if (--b.ph <= 0) { b.phase = 'normal'; const dx = J.x - (b.x + b.w / 2); tirer(b.x + b.w / 2, b.y + 10, clamp(dx / 55, -5.5, 5.5), -7, { c: '#ffffff', forme: 'neige', r: 13 }); Son.tir(); } }
      else if (--b.cd <= 0 && b.sol) { b.phase = 'lance'; b.ph = 24; b.cd = k.rage ? 80 : 115; }
      if (--b.cd2 <= 0 && b.sol && b.phase === 'normal') { b.vy = -13; b.pilonne = true; b.cd2 = k.rage ? 190 : 260; }
    },
    volcan(b, k) { // bondit, crache trois boules de feu, et appelle une pluie de météores
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.phase === 'appel') {
        b.vx = 0; if (temps % 4 === 0) eclats(b.x + b.w / 2 + rnd(-30, 30), b.y + 10, '#ffb020', 2, .8);
        if (--b.ph <= 0) {
          b.phase = 'normal'; const n = k.rage ? 7 : 5;
          for (let i = 0; i < n; i++) tirer(k.ax0 + 30 + (i + Math.random() * .7) * (k.ax1 - k.ax0 - 60) / n, -20, rnd(-.6, .6), 1, { c: '#ff6a1a', forme: 'meteore', r: 12, g: .2, attente: i * 14 });
        }
      } else if (b.sol) { b.dir = k.dirJ; b.vx = b.dir * 1.2 * k.vit; }
      const air = !b.sol; bouger(b);
      if (b.sol && air && b.t > 10) choc(b);
      if (b.phase !== 'appel') {
        if (--b.cd <= 0 && b.sol) { b.vy = -11 - Math.random() * 2; b.vx = b.dir * (k.vit + 2); b.cd = k.rage ? 70 : 110; }
        if (--b.tirCd <= 0) { const dx = J.x - (b.x + b.w / 2); for (let i = 0; i < 3; i++) tirer(b.x + b.w / 2, b.y + 20, clamp(dx / 60, -5, 5) + (i - 1) * 1.4, -6.5, { c: '#ff4a2a' }); b.tirCd = k.rage ? 90 : 130; Son.tir(); }
        if (--b.cd2 <= 0 && b.sol) { b.phase = 'appel'; b.ph = 50; b.cd2 = k.rage ? 230 : 320; Son.boss(); }
      }
    },
    vents(b, k) { // vole, souffle des bourrasques, puis pique sur toi : c'est là qu'il faut lui sauter dessus
      const hautX = clamp(k.ax0 + 50 + (k.ax1 - k.ax0 - 100 - b.w) * (.5 + .5 * Math.sin(b.t * .013)), k.ax0 + 10, k.ax1 - b.w - 10), hautY = 70 + Math.sin(b.t * .04) * 26;
      if (b.phase === 'arrivee') { b.y += (hautY - b.y) * .04; b.x += (hautX - b.x) * .04; if (Math.abs(b.y - hautY) < 4) b.phase = 'normal'; return; }
      if (b.phase === 'normal') {
        b.x += (hautX - b.x) * .05; b.y += (hautY - b.y) * .08; b.dir = k.dirJ;
        if (--b.tirCd <= 0) { const sx = b.x + b.w / 2, sy = b.y + b.h, dx = J.x - sx, dy = J.y - sy, d = Math.hypot(dx, dy) || 1; tirer(sx, sy, dx / d * 4.2, dy / d * 4.2, { c: '#ffd2f0', forme: 'vent', g: 0, r: 10 }); b.tirCd = k.rage ? 60 : 85; Son.tir(); }
        if (--b.cd2 <= 0) { b.phase = 'vise'; b.ph = 36; b.cibleX = clamp(J.x - b.w / 2, k.ax0 + 10, k.ax1 - b.w - 10); Son.alerte(); }
      } else if (b.phase === 'vise') { b.x += (b.cibleX - b.x) * .12; if (--b.ph <= 0) b.phase = 'pique'; }
      else if (b.phase === 'pique') { b.y += 9; if (b.y >= k.sol - b.h) { b.y = k.sol - b.h; b.phase = 'pose'; b.ph = k.rage ? 70 : 95; choc(b, 1.2); } }
      else if (b.phase === 'pose') { if (--b.ph <= 0) { b.phase = 'normal'; b.cd2 = k.rage ? 170 : 230; } }
      b.sol = b.phase === 'pose';
    },
    glorpRoi(b, k) { // bondit vers toi, et chaque atterrissage fait naître un petit glorp
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.sol) b.vx *= .8;
      const air = !b.sol; bouger(b);
      if (b.sol && air && b.t > 10) {
        choc(b, .7);
        if (N.ents.filter(e => e.type === 'glorp' && e.etat === 'marche').length < (k.rage ? 3 : 2)) { const e = creerEnnemi('glorp', b.x + b.w / 2 - 15, k.sol); e.actif = true; e.dir = -k.dirJ; N.ents.push(e); }
      }
      if (--b.cd <= 0 && b.sol) { b.dir = k.dirJ; b.vy = -9.5; b.vx = b.dir * 2.6 * k.vit; b.cd = k.rage ? 45 : 70; }
    },
    carapaxGeant(b, k) { // quand tu l'écrases, il rentre dans sa carapace et fonce partout : saute par-dessus !
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      if (b.phase === 'normal') { b.blinde = false; if (b.sol) { b.dir = k.dirJ; b.vx = b.dir * 1.1 * k.vit; } }
      else if (b.phase === 'coquille') { b.blinde = true; b.vx = 0; if (--b.ph <= 0) { b.phase = 'glisse'; b.ph = k.rage ? 220 : 170; b.dir = k.dirJ; Son.ecrase(); } }
      else if (b.phase === 'glisse') { b.blinde = true; b.vx = b.dir * 6 * k.vit; if (--b.ph <= 0) b.phase = 'normal'; }
      bouger(b);
      if (b.mur) { b.dir = -b.mur; if (b.phase === 'glisse') Son.tok(); }
    },
    reineZap(b, k) { // vole en vagues, lâche des étincelles, et fonce sur toi de temps en temps
      const hautX = clamp(k.ax0 + 40 + (k.ax1 - k.ax0 - 80 - b.w) * (.5 + .5 * Math.sin(b.t * .018)), k.ax0 + 10, k.ax1 - b.w - 10), hautY = 130 + Math.sin(b.t * .06) * 40;
      if (b.phase === 'arrivee') { b.y += (hautY - b.y) * .05; b.x += (hautX - b.x) * .05; if (Math.abs(b.y - hautY) < 5) b.phase = 'normal'; return; }
      if (b.phase === 'normal') {
        b.x += (hautX - b.x) * .06; b.y += (hautY - b.y) * .1; b.dir = k.dirJ;
        if (--b.tirCd <= 0) { for (let i = -1; i <= 1; i++) tirer(b.x + b.w / 2, b.y + b.h, i * 1.6, 1.5, { c: '#ffe14d', forme: 'eclair', r: 7, g: .12 }); b.tirCd = k.rage ? 70 : 100; Son.tir(); }
        if (--b.cd2 <= 0) { b.phase = 'pique'; b.cx = J.x - b.w / 2; b.cy = Math.min(k.sol - b.h, J.y - 10); Son.alerte(); }
      } else if (b.phase === 'pique') {
        const dx = b.cx - b.x, dy = b.cy - b.y, d = Math.hypot(dx, dy);
        if (d < 8) { b.phase = 'remonte'; b.ph = 50; } else { b.x += dx / d * 6.5; b.y += dy / d * 6.5; }
      } else if (b.phase === 'remonte') { if (--b.ph <= 0) { b.phase = 'normal'; b.cd2 = k.rage ? 130 : 180; } }
      b.x = clamp(b.x, k.ax0 + 4, k.ax1 - b.w - 4);
    },
    araignee(b, k) { // pendue à son fil au plafond : elle lâche des éclats de cristal, puis descend sur toi
      const hautY = 64 + Math.sin(b.t * .05) * 10;
      if (b.phase === 'arrivee') { b.y += (hautY - b.y) * .05; if (Math.abs(b.y - hautY) < 4) b.phase = 'normal'; return; }
      if (b.phase === 'normal') {
        const cx = clamp(J.x + J.w / 2 - b.w / 2, k.ax0 + 10, k.ax1 - b.w - 10);
        b.x += clamp(cx - b.x, -1.6 * k.vit, 1.6 * k.vit); b.y += (hautY - b.y) * .1;
        if (--b.tirCd <= 0) { const n = k.rage ? 5 : 3; for (let i = 0; i < n; i++) tirer(b.x + b.w / 2, b.y + b.h, (i - (n - 1) / 2) * 1.7, 2, { c: '#7cf7ff', forme: 'cristal', r: 8, g: .16 }); b.tirCd = k.rage ? 75 : 105; Son.tir(); }
        if (--b.cd2 <= 0) { b.phase = 'tremble'; b.ph = 30; Son.alerte(); }
      } else if (b.phase === 'tremble') { if (--b.ph <= 0) { b.phase = 'descend'; b.vy = 2; } }
      else if (b.phase === 'descend') { b.vy = Math.min(b.vy + .6, 11); b.y += b.vy; if (b.y >= k.sol - b.h) { b.y = k.sol - b.h; b.phase = 'pose'; b.ph = k.rage ? 75 : 100; choc(b, 1.2); for (const d of [-1, 1]) tirer(b.x + b.w / 2 + d * 40, k.sol - 10, d * 3, -5, { c: '#7cf7ff', forme: 'cristal', r: 8 }); } }
      else if (b.phase === 'pose') { if (--b.ph <= 0) b.phase = 'remonte'; }
      else if (b.phase === 'remonte') { b.y -= 4; if (b.y <= hautY) { b.phase = 'normal'; b.cd2 = k.rage ? 150 : 210; } }
      b.sol = b.phase === 'pose';
    },
    chaos(b, k) { // boss final en trois étapes : il reprend les attaques des autres gardiens, en plus fort
      const etape = b.pv > b.pvMax * 2 / 3 ? 1 : b.pv > b.pvMax / 3 ? 2 : 3;
      if (etape !== b.etape) {
        const premier = !b.etape; b.etape = etape; b.cd = 80; b.cd2 = 160; b.tirCd = 90; b.blinde = false;
        if (!premier) { flash = .8; secousse = CALME ? 0 : 12; Son.boss(); texte(etape === 2 ? 'LE ROI DU CHAOS SE TÉLÉPORTE !' : 'LE ROI DU CHAOS S’ENVOLE !', camX + VW / 2, 150, '#ff4fb8', 24); }
        if (etape === 3) { b.vole = true; b.phase = 'arrivee'; b.vy = 0; } else b.phase = 'normal';
      }
      if (etape === 1) { // comme le golem, avec des boules de feu
        IA.golem(b, k);
        if (--b.tirCd <= 0) { const dx = J.x - (b.x + b.w / 2); for (let i = 0; i < 3; i++) tirer(b.x + b.w / 2, b.y + 20, clamp(dx / 60, -5, 5) + (i - 1) * 1.4, -6.5, { c: '#b04ad8' }); b.tirCd = 120; Son.tir(); }
      } else if (etape === 2) { // disparaît, réapparaît ailleurs, puis appelle des météores
        b.vy = Math.min(b.vy + .55 * k.G, 14);
        if (b.phase === 'normal') {
          b.blinde = false; if (b.sol) { b.dir = k.dirJ; b.vx = b.dir * 1.3 * k.vit; }
          if (--b.tirCd <= 0) { const dx = J.x - (b.x + b.w / 2); for (let i = 0; i < 5; i++) tirer(b.x + b.w / 2, b.y + 20, clamp(dx / 60, -5, 5) + (i - 2) * 1.2, -7, { c: '#ff4fb8' }); b.tirCd = k.rage ? 80 : 110; Son.tir(); }
          if (--b.cd <= 0 && b.sol) { b.phase = 'disparait'; b.ph = 30; b.blinde = true; b.vx = 0; Son.portail(); }
          if (--b.cd2 <= 0 && b.sol) { b.cd2 = 260; for (let i = 0; i < 6; i++) tirer(k.ax0 + 30 + (i + Math.random() * .7) * (k.ax1 - k.ax0 - 60) / 6, -20, rnd(-.6, .6), 1, { c: '#b04ad8', forme: 'meteore', r: 12, g: .2, attente: i * 12 }); }
        } else if (b.phase === 'disparait') {
          b.vx = 0; if (--b.ph <= 0) { b.x = clamp(J.x + (J.x > (k.ax0 + k.ax1) / 2 ? -260 : 220), k.ax0 + 10, k.ax1 - b.w - 10); b.y = k.sol - b.h - 120; b.vy = 0; b.phase = 'apparait'; b.ph = 30; eclats(b.x + b.w / 2, b.y + b.h / 2, '#b04ad8', 30, 1.4); }
        } else if (b.phase === 'apparait') { b.vx = 0; if (--b.ph <= 0) { b.phase = 'normal'; b.blinde = false; b.cd = k.rage ? 120 : 170; } }
        bouger(b);
      } else IA.vents(b, k); // vole et pique comme le Seigneur des vents
    },
    megaTourelle(b, k) { // roule doucement en gardant ses distances, et tire trois boulets à la fois
      b.vy = Math.min(b.vy + .55 * k.G, 14);
      const dist = (J.x + J.w / 2) - (b.x + b.w / 2); b.dir = dist < 0 ? -1 : 1;
      b.vx = Math.abs(dist) < 260 ? -b.dir * .7 * k.vit : Math.abs(dist) > 420 ? b.dir * .5 : 0;
      bouger(b);
      if (b.recul > 0) b.recul--;
      if (--b.tirCd <= 0) {
        const n = k.rage ? 4 : 3;
        for (let i = 0; i < n; i++) tirer(b.x + b.w / 2 + b.dir * 30, b.y + 8, clamp(dist / 70, -5, 5) + (i - (n - 1) / 2) * 1.3, -6 - (i % 2), { c: '#ff8a3d' });
        b.tirCd = k.rage ? 80 : 110; b.recul = 10; Son.tourelle();
      }
    },
  };
  // Nouvelles attaques de la phase 2 : chaque fonction attaque et renvoie le temps avant la suivante
  const pluie = (k, n, o) => { for (let i = 0; i < n; i++) tirer(k.ax0 + 30 + (i + Math.random() * .7) * (k.ax1 - k.ax0 - 60) / n, 18, 0, 0, { attente: 35 + i * 8, ...o }); };
  const PHASE2 = {
    golem: (b, k) => { pluie(k, 4, { forme: 'roc', c: '#8a6a4a', r: 13, g: .3 }); Son.casse(); return 200; }, // des rochers tombent du plafond
    scarabee: (b, k) => { for (let i = 0; i < 5; i++) tirer(b.x + b.w / 2, b.y + 10, (i - 2) * 1.8, -9, { c: '#e6bc6c', forme: 'sable' }); return 140; },
    yeti: (b, k) => { const dx = J.x - (b.x + b.w / 2); for (let i = -1; i <= 1; i++) tirer(b.x + b.w / 2, b.y + 10, clamp(dx / 55, -5.5, 5.5) + i * 1.6, -7, { c: '#ffffff', forme: 'neige', r: 11 }); return 150; },
    volcan: (b, k) => { for (let i = 0; i < 4; i++) tirer(k.ax0 + 60 + Math.random() * (k.ax1 - k.ax0 - 120), k.sol - 12, 0, -10, { c: '#ff6a1a', forme: 'flamme', r: 12, g: .28, attente: 45 }); return 190; }, // colonnes de feu
    vents: (b, k) => { const d = J.x < (k.ax0 + k.ax1) / 2 ? 1 : -1; tirer(d > 0 ? k.ax0 + 20 : k.ax1 - 20, k.sol - 22, d * 3.2, 0, { c: '#ffe6f6', forme: 'tornade', r: 18, g: 0, sol: true }); return 210; }, // tornade au sol
    araignee: (b, k) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; tirer(b.x + b.w / 2, b.y + b.h / 2, Math.cos(a) * 3.5, Math.sin(a) * 3.5, { c: '#7cf7ff', forme: 'cristal', r: 8, g: .05 }); } return 170; },
    chaos: (b, k) => { pluie(k, 5, { forme: 'meteore', c: '#46f2ff', r: 12, g: .22 }); return 230; },
    glorpRoi: (b, k) => { for (let i = 0; i < 4; i++) tirer(b.x + b.w / 2, b.y + 10, (i - 1.5) * 2, -7, { c: '#ff6b8b' }); return 120; }, // il crache de la gelée
    carapaxGeant: (b, k) => { if (b.phase === 'glisse') for (const d of [-1, 1]) tirer(b.x + b.w / 2, b.y, d * 2.5, -7, { c: '#e8f8ff', forme: 'cristal', r: 7 }); return 45; },
    reineZap: (b, k) => { for (let i = 0; i < 3; i++) tirer(clamp(J.x + (i - 1) * 90, k.ax0 + 20, k.ax1 - 20), 18, 0, 6, { c: '#ffe14d', forme: 'eclair', r: 9, g: .4, attente: 30 + i * 6 }); Son.alerte(); return 150; }, // éclairs du ciel
    megaTourelle: (b, k) => { tirer(b.x + b.w / 2, b.y, clamp((J.x - b.x) / 110, -4, 4), -12, { c: '#ff4a2a', r: 12 }); return 90; }, // obus en cloche
  };
  function majBoss() {
    const b = boss;
    if (b.mort) {
      b.mort++;
      if (b.mort % 6 === 0) { eclats(b.x + rnd(0, b.w), b.y + rnd(0, b.h), b.c, 20, 1.4); Son.coup(); }
      if (b.mort === 90) {
        eclats(b.x + b.w / 2, b.y + b.h / 2, '#ffffff', 80, 2.2); eclats(b.x + b.w / 2, b.y + b.h / 2, b.c, 80, 2);
        flash = 1; secousse = CALME ? 0 : 16; Son.bossMort();
        const a = N.arene; N.portail = { x: (a.x0 + 10) * T, y: a.g * T - 96, w: 56, h: 96, apparition: 0 };
        for (const e of N.ents) if (e.etat && e.etat !== 'tombe' && e.x > a.x0 * T) tuer(e, 0);
        boss = null; Son.musique(true, monde);
      }
      return;
    }
    b.t++; if (b.inv > 0) b.inv--;
    if (b.tirCd === undefined) b.tirCd = 120;
    const a = N.arene, rage = b.pv <= b.pvMax / 2;
    const k = { G: grav(), rage, vit: (MODE.expert ? 1.3 : 1) * (rage ? 1.25 : 1) * (1 + monde * .08), dirJ: J.x + J.w / 2 < b.x + b.w / 2 ? -1 : 1,
      ax0: a.x0 * T, ax1: (a.x0 + 22) * T, sol: a.g * T };
    if (!b.vole && b.y < -40) { b.vy += .5; b.y += b.vy; return; }
    if (rage && !b.phase2) { // PHASE 2 : le boss se met en colère
      b.phase2 = true; b.inv = 90; flash = .7; secousse = CALME ? 0 : 10; Son.boss(); projectiles = [];
      texte(`${b.nom} SE MET EN COLÈRE !`, camX + VW / 2, 170, '#ff2a5a', 22); eclats(b.x + b.w / 2, b.y + b.h / 2, '#ff2a5a', 50, 1.8);
    }
    IA[b.sorte](b, k);
    if (rage && --b.cd3 <= 0) { // attaques en plus pendant la phase 2
      b.cd3 = 1e9; const f = PHASE2[b.sorte]; if (f) b.cd3 = f(b, k);
    }
    for (const j of vivants()) {
      J = j; if (!chevauche(J, b) || b.mort) continue;
      const surDessus = J.vy > 0 && J.y + J.h - J.vy <= b.y + 20;
      if (b.blinde) { if (surDessus) { J.vy = -9; J.y = b.y - J.h; Son.tok(); } else if (b.phase === 'glisse') blesser(); else J.x += J.x < b.x ? -4 : 4; continue; }
      if ((surDessus || J.etoile > 0) && b.inv <= 0) {
        b.pv -= 2; b.inv = 70; J.vy = -11; J.y = b.y - J.h; Son.bossCoup(); secousse = CALME ? 0 : 10; flash = .5;
        gagner(b.mini ? 500 : 1000, b.x + b.w / 2, b.y); eclats(b.x + b.w / 2, b.y, '#ffffff', 25, 1.2);
        if (b.sorte === 'carapaxGeant' && b.pv > 0) { b.phase = 'coquille'; b.ph = 40; }
        if (b.vole && b.phase === 'pose') b.ph = Math.min(b.ph, 20);
        if (b.pv <= 0) vaincreBoss();
      } else if (surDessus) J.vy = -9;
      else blesser();
    }
  }
  function vaincreBoss() {
    if (!boss || boss.mort) return;
    boss.mort = 1; boss.pv = 0; projectiles = []; ennemisVaincus++;
    if (boss.mini) { P.stats.mini = (P.stats.mini || 0) + 1; points(60); gagner(2500, boss.x + boss.w / 2, boss.y - 20, '#ffd166'); }
    else { P.stats.boss++; points(150); gagner(5000, boss.x + boss.w / 2, boss.y - 20, '#ffd166'); }
    texte(`${boss.nom} VAINCU !`, camX + VW / 2, 180, '#ffd166', 30);
  }

  // ===================== FIN DE NIVEAU =====================
  let fin = null;
  function finNiveau() { etat = 'fini'; Son.musique(false); Son.portail(); fin = { t: 0, reste: tempsReste, depart: tempsReste }; J.vx = 0; J.vy = 0; }
  function majFin() {
    fin.t++;
    const p = N.portail, cx = p.x + p.w / 2 - J.w / 2, cy = p.y + p.h / 2 - J.h / 2;
    if (fin.t < 60) { for (const j of vivants()) { j.x += (cx - j.x) * .1; j.y += (cy - j.y) * .1; j.echelle = 1 - fin.t / 60; } if (fin.t % 3 === 0) eclats(p.x + p.w / 2, p.y + p.h / 2, '#46f2ff', 3, .8); return; }
    for (const j of JOUEURS) j.echelle = 0;
    if (fin.t === 60) Son.fin();
    if (fin.t > 90 && fin.reste > 0) { const k = Math.min(3, fin.reste); fin.reste -= k; tempsReste -= k; score += k * 10; if (fin.t % 2 === 0) Son.compte(); }
    if (fin.reste <= 0 && !fin.fait) fin.fait = fin.t;
    if (fin.fait && fin.t - fin.fait === 50) montrerResultat();
  }
  function montrerResultat() {
    etat = 'resultat';
    const idx = idxCourant(), T2 = table(), info = infoNiv(idx), pts = score - scoreDebut;
    const nouveau = pts > info.record;
    if (!info.fini) P.stats.finis++;
    const chrono = N.temps - fin.depart, ancienChrono = info.chrono || 0;
    T2[idx] = { record: Math.max(info.record, pts), etoiles: info.etoiles.map((e, i) => e || (!N.bonus && trouvees[i])), fini: true, chrono: ancienChrono ? Math.min(ancienChrono, chrono) : chrono };
    points(info.fini ? 50 : 100); if (MODE.expert && !info.fini && !N.bonus) P.stats.expertFinis++;
    if (N.bonus) P.stats.bonus++;
    if (JOUEURS.length > 1) P.stats.duo++;
    if (chrono < 60 && !N.bonus) P.stats.eclair++;
    verifierSucces();
    if (!N.bonus) { if (MODE.expert) P.debloqueX = Math.max(P.debloqueX, Math.min(NB - 1, idx + 1)); else P.debloque = Math.max(P.debloque, Math.min(NB - 1, idx + 1)); }
    sauver(true);
    const dernier = idx === NB - 1;
    if (dernier && !N.bonus) { lancerFin(); return; } // la vraie fin du jeu
    $('titreRes').textContent = N.bonus ? 'TRÉSOR RAMASSÉ !' : dernier ? (MODE.expert ? 'LÉGENDE ! MODE EXPERT FINI' : 'VICTOIRE ! LE VILLAGE EST SAUVÉ') : N.arene ? `${BOSS[N.arene.sorte].nom} VAINCU !` : 'NIVEAU TERMINÉ !';
    $('scoreRes').textContent = fmt(pts);
    $('recordRes').hidden = !nouveau;
    $('resPieces').textContent = pieces;
    $('resGrandes').textContent = N.bonus ? '—' : `${trouvees.filter(Boolean).length} / 3`;
    $('resTemps').textContent = `${fin.depart} s`;
    $('resEnnemis').textContent = ennemisVaincus;
    const ligneChrono = `+${fmt(ptsNiveau)} points · Chrono : ${chrono} s${ancienChrono && chrono < ancienChrono ? ' (nouveau record !)' : ancienChrono ? ` (record ${ancienChrono} s)` : ''}. `;
    $('noteRes').textContent = ligneChrono + (dernier && !MODE.expert ? 'Tu as fini les sept royaumes ! Le mode expert est maintenant ouvert sur la carte.'
      : dernier ? 'Tu as fini le mode expert. Bravo !'
      : N.estBoss ? `Le monde ${monde + 2} est ouvert : ${MONDES[monde + 1].nom.toLowerCase()}.` : (P.pseudo && partage ? 'Ton score est envoyé au classement.' : `Score total de la partie : ${fmt(score)}`));
    afficherCalque('resultat'); $('btnSuivant').focus();
  }
  function perdreVie() {
    vies--;
    if (vies <= 0) { etat = 'perdu'; sauver(true); afficherCalque('perdu'); $('btnReessayer').focus(); return; }
    // le jeu se met en pause : on choisit de repartir de la balise, de recommencer ou de revenir à la carte
    etat = 'mortPause'; sauver(false);
    const balise = N.cp && N.cp.pris && !salle;
    $('texteMort').textContent = `Il te reste ${vies} vie${vies > 1 ? 's' : ''}. ${balise ? 'Tu repars de la balise.' : 'Tu repars du début du niveau.'}`;
    $('btnContinuer').textContent = balise ? 'REPARTIR DE LA BALISE' : 'REPARTIR';
    afficherCalque('mortVie'); $('btnContinuer').focus();
  }
  function continuerApresMort() { if (etat !== 'mortPause') return; afficherCalque(null); placerJoueur(true); etat = 'jeu'; banniere = 120; Son.musique(true, monde); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  $('btnContinuer').onclick = continuerApresMort;
  $('btnRecommencerMort').onclick = () => { score = scoreDebut; afficherCalque(null); demarrerNiveau(monde, niv, false); };
  $('btnCarteMort').onclick = () => { afficherCalque(null); ouvrirCarte(); };

  // ===================== LA FIN DU JEU =====================
  // Après le Roi du Chaos : défilé des gardiens, retour au village, générique, puis « FIN ».
  const FIN_DEFILE = 300, FIN_VILLAGE = 1500, FIN_GENERIQUE = 2160, FIN_MOT = 3300;
  let finJeu = null;
  function lancerFin() {
    etat = 'fin'; afficherCalque(null); majSurCarte(); creerSprites(0); projectiles = []; boss = null;
    finJeu = { t: 0, expert: MODE.expert, feux: [], gens: [...Array(9)].map((_, i) => ({ k: i, saut: rnd(0, 6), c: ['#ff5a7a', '#ffcf4a', '#5ab8ff', '#7ad86a', '#c08cff'][i % 5] })) };
    Son.musique(true, 0); Son.fin();
  }
  function passerFin() {
    if (!finJeu) return;
    if (finJeu.t < FIN_GENERIQUE) finJeu.t = FIN_GENERIQUE;
    else if (finJeu.t < FIN_MOT) finJeu.t = FIN_MOT;
    else if (finJeu.t > FIN_MOT + 60) { finJeu = null; Son.musique(false); ouvrirCarte(); }
  }
  function majFinJeu() {
    const f = finJeu; if (!f) return; f.t++;
    if (frappe[0].saut || frappe[0].action || frappe[1].saut) passerFin();
    if (!finJeu) return;
    if ((f.t < FIN_DEFILE || (f.t > FIN_VILLAGE && f.t < FIN_GENERIQUE) || f.t > FIN_MOT) && f.t % 40 === 0 && !CALME) { // feux d'artifice
      const x = rnd(120, VW - 120), y = rnd(90, 260), c = `hsl(${Math.floor(rnd(0, 360))},100%,65%)`;
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, v = rnd(2, 4); f.feux.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, c }); }
      Son.compte();
    }
    for (const p of f.feux) { p.x += p.vx; p.y += p.vy; p.vy += .05; p.vx *= .98; p.vie -= .012; }
    f.feux = f.feux.filter(p => p.vie > 0);
  }
  function dessinerFinJeu() {
    const f = finJeu; if (!f) return;
    const t = f.t, F = creerFonds(0), sol = 470, defile = t * 2;
    // décor : les plaines du début, qui défilent pendant que Léo rentre chez lui
    ctx.drawImage(F.ciel, 0, 0, VW, VH);
    const stop = t > FIN_VILLAGE + 200, d = stop ? (FIN_VILLAGE + 200) * 2 : defile;
    for (const [c, k] of [[F.loin, .12], [F.pres, .3]]) { const off = -((d * k) % F.L); ctx.drawImage(c, off, 0, F.L, VH); ctx.drawImage(c, off + F.L, 0, F.L, VH); }
    const solX = -(d % T);
    for (let x = solX; x < VW + T; x += T) { ctx.drawImage(S.solHaut, x, sol, T, T); ctx.drawImage(S.sol, x, sol + T, T, T); ctx.drawImage(S.sol, x, sol + 2 * T, T, T); }
    // le village arrive à droite
    if (t > FIN_VILLAGE - 200) {
      const vx = VW + 40 - Math.min(t - (FIN_VILLAGE - 200), 400) * 1.6;
      const maison = (x, w, h, mur, toit) => {
        ctx.fillStyle = mur; ctx.fillRect(x, sol - h, w, h); ctx.fillStyle = toit; ctx.beginPath(); ctx.moveTo(x - 10, sol - h); ctx.lineTo(x + w / 2, sol - h - w * .55); ctx.lineTo(x + w + 10, sol - h); ctx.fill();
        ctx.fillStyle = '#6b4226'; ctx.fillRect(x + w / 2 - 10, sol - 34, 20, 34); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(x + 10, sol - h + 16, 16, 14); ctx.fillRect(x + w - 26, sol - h + 16, 16, 14);
      };
      maison(vx, 110, 90, '#f2e2c4', '#c8643a'); maison(vx + 150, 90, 74, '#e8d4b0', '#8a3a2a'); maison(vx + 270, 120, 100, '#f6ead2', '#3f7ac8');
      ctx.fillStyle = '#8a6a40'; ctx.fillRect(vx - 60, sol - 120, 6, 120); ctx.fillRect(vx + 410, sol - 120, 6, 120);
      ctx.fillStyle = '#ff4fb8'; ctx.fillRect(vx - 60, sol - 120, 476, 26); ctx.fillStyle = '#ffffff'; ctx.font = '15px Audiowide, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('BIENVENUE LÉO !', vx + 178, sol - 107);
      for (let i = 0; i < 12; i++) { ctx.fillStyle = ['#ff5a7a', '#ffcf4a', '#5ab8ff', '#7ad86a'][i % 4]; ctx.beginPath(); ctx.moveTo(vx - 60 + i * 40, sol - 94); ctx.lineTo(vx - 40 + i * 40, sol - 94); ctx.lineTo(vx - 50 + i * 40, sol - 80); ctx.fill(); }
      if (t > FIN_VILLAGE) for (const g of f.gens) { // les habitants sautent de joie
        const gx = vx + 150 + g.k * 34, gy = sol - Math.abs(Math.sin(t * .1 + g.saut)) * 26;
        ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(gx, gy - 30, 9, 0, 6.29); ctx.fill();
        ctx.fillStyle = g.c; rr(ctx, gx - 9, gy - 22, 18, 22, 6); ctx.fill(); ctx.beginPath(); ctx.arc(gx, gy - 36, 9, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(gx + 2, gy - 32, 2, 3);
      }
    }
    // Léo marche vers la droite, puis s'arrête devant le village
    const lx = t < FIN_VILLAGE ? 260 : 260 + Math.min(t - FIN_VILLAGE, 200) * .5;
    dessinerNova(lx, sol, { taille: 0, dir: 1, anim: t * .3, bouge: t < FIN_VILLAGE + 200, enAir: false });
    // défilé des gardiens vaincus, de retour au calme
    if (t > FIN_DEFILE && t < FIN_VILLAGE + 100) {
      const sauveJ = J, sauveB = boss, sauveC = camX;
      J = { x: lx, y: sol - 30, w: 22, h: 30 }; camX = 0;
      BOSS_MONDE.forEach((sorte, i) => {
        const x = VW + 60 - (t - FIN_DEFILE - i * 160) * 1.5; if (x < -160 || x > VW + 160) return;
        const d = BOSS[sorte], b = { sorte, nom: d.nom, c: d.c, x: x - d.w / 2, y: sol - d.h - (sorte === 'vents' || sorte === 'araignee' ? 60 : 0), w: d.w, h: d.h, pv: d.pv, pvMax: d.pv, inv: 0, t, dir: -1, phase: 'normal', sol: true, mort: 0, etape: 1, blinde: false, tirCd: 99 };
        boss = b; ctx.save(); ctx.globalAlpha = .95; dessinerBoss(); ctx.restore();
        ctx.font = '12px Audiowide, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = d.c; ctx.shadowBlur = 8; ctx.fillText(d.nom, x, b.y - 30); ctx.shadowBlur = 0;
      });
      J = sauveJ; boss = sauveB; camX = sauveC;
    }
    for (const p of f.feux) { ctx.globalAlpha = Math.max(0, p.vie); ctx.fillStyle = p.c; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
    ctx.globalAlpha = 1;
    // textes
    const bulle = (txt, debut, duree, y = 130, taille = 26) => {
      if (t < debut || t > debut + duree) return;
      const a = clamp(Math.min((t - debut) / 30, (debut + duree - t) / 30), 0, 1);
      ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${taille}px Audiowide, sans-serif`;
      const w = Math.min(VW - 40, ctx.measureText(txt).width + 60);
      ctx.fillStyle = 'rgba(5,4,13,.65)'; rr(ctx, VW / 2 - w / 2, y - taille, w, taille * 2, 16); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14; ctx.fillText(txt, VW / 2, y); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    };
    bulle(f.expert ? 'LÉGENDE ! LE CHAOS EST VAINCU EN MODE EXPERT' : 'LE ROI DU CHAOS EST VAINCU !', 20, 270, 140, 28);
    bulle('Les gardiens des sept royaumes retrouvent leur calme…', FIN_DEFILE + 20, 560, 120, 19);
    bulle('…et rentrent chez eux, un par un.', FIN_DEFILE + 600, 560, 120, 19);
    bulle('Léo est de retour au village. Tout le monde l’acclame !', FIN_VILLAGE + 20, 600, 120, 19);
    // générique
    if (t > FIN_GENERIQUE) {
      const a = clamp((t - FIN_GENERIQUE) / 60, 0, .85); ctx.fillStyle = `rgba(5,4,13,${a})`; ctx.fillRect(0, 0, VW, VH);
      const s = P.stats, min = Math.floor((s.temps || 0) / 3600);
      const lignes = [['GRAND SAUT', 40, '#ffd166'], ['', 20], ['Un jeu imaginé et créé par', 16, '#a3a7cf'], ['Mathéo Guéant', 30, '#ffffff'], ['', 30],
        ['Héros', 16, '#a3a7cf'], ['Léo', 22, '#5bd13f'], ['', 20], ['Gardiens', 16, '#a3a7cf'], ...BOSS_MONDE.map(b => [BOSS[b].nom, 18, BOSS[b].c]), ['', 20],
        ['Mini-boss', 16, '#a3a7cf'], ...MINIS.map(b => [BOSS[b].nom, 16, BOSS[b].c]), ['', 30],
        ['Ton aventure', 16, '#a3a7cf'], [`${nbFinis()} niveaux finis · ${totalGrandes()} / ${NB * 3} grandes étoiles`, 18, '#ffd166'],
        [`${fmt(s.ennemis)} ennemis vaincus · ${fmt(s.sauts)} sauts · ${min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min' : min + ' min'} de jeu`, 18, '#ffffff'], ['', 30],
        ['Musique et bruitages', 16, '#a3a7cf'], ['composés en direct par le programme', 18, '#ffffff'], ['', 30],
        [f.expert ? 'Tu es une légende !' : 'Le mode expert est maintenant ouvert sur la carte.', 18, '#ff7a8a'], ['', 20], ['Merci d’avoir joué !', 26, '#5dff9b']];
      let y = VH + 20 - (t - FIN_GENERIQUE) * 1.4;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [txt, taille, c] of lignes) { y += taille * 1.5; if (y > -40 && y < VH + 40 && txt) { ctx.font = `${taille}px ${taille >= 22 ? 'Audiowide' : 'Rajdhani'}, sans-serif`; ctx.fillStyle = c; ctx.fillText(txt, VW / 2, y); } }
    }
    if (t > FIN_MOT) {
      const a = clamp((t - FIN_MOT) / 60, 0, 1);
      ctx.fillStyle = `rgba(5,4,13,${.97 * a})`; ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '96px Audiowide, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#ff4fb8'; ctx.shadowBlur = 30; ctx.fillText('FIN', VW / 2, VH / 2 - 20); ctx.shadowBlur = 0;
      if (t > FIN_MOT + 60) { ctx.font = '600 18px Rajdhani, sans-serif'; ctx.fillStyle = '#a3a7cf'; ctx.globalAlpha = .6 + .4 * Math.sin(t * .08); ctx.fillText('Appuie sur Entrée ou clique pour revenir à la carte', VW / 2, VH / 2 + 60); }
      ctx.globalAlpha = 1;
    } else if (t > 120) { ctx.font = '600 13px Rajdhani, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillText('Entrée : passer', VW - 16, VH - 14); }
  }

  // ===================== CHÂTEAUX DES GARDIENS =====================
  let motifMur = null;
  function creerChateau() {
    if (motifMur) return;
    const brique = toile(80, 40, g => {
      g.fillStyle = '#2e2a3e'; g.fillRect(0, 0, 80, 40);
      g.fillStyle = '#3a3550'; for (const [x, y] of [[1, 1], [41, 1], [-19, 21], [21, 21], [61, 21]]) { rr(g, x, y, 38, 18, 2); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.05)'; for (const [x, y] of [[1, 1], [41, 1], [21, 21], [61, 21]]) g.fillRect(x + 2, y + 2, 34, 3);
    });
    motifMur = ctx.createPattern(brique, 'repeat');
    S.dalle = toile(T, T, g => {
      g.fillStyle = '#5a5470'; g.fillRect(0, 0, T, T); g.fillStyle = '#6e6888'; rr(g, 1, 1, T - 2, T - 2, 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(2, 2, T - 4, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(2, T - 5, T - 4, 3);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(T / 2, 6); g.lineTo(T / 2, T - 6); g.stroke();
    });
    S.murCh = toile(T, T, g => {
      g.fillStyle = '#3e3852'; g.fillRect(0, 0, T, T); g.fillStyle = '#4c4664'; rr(g, 1, 1, T / 2 - 2, T / 2 - 2, 2); g.fill(); rr(g, T / 2 + 1, 1, T / 2 - 2, T / 2 - 2, 2); g.fill();
      rr(g, -T / 4 + 1, T / 2 + 1, T / 2 - 2, T / 2 - 2, 2); g.fill(); rr(g, T / 4 + 1, T / 2 + 1, T / 2 - 2, T / 2 - 2, 2); g.fill(); rr(g, T * .75 + 1, T / 2 + 1, T / 2 - 2, T / 2 - 2, 2); g.fill();
    });
  }
  function torche(x, y) {
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 3, y, 6, 22); ctx.fillStyle = '#8a8aa8'; ctx.fillRect(x - 7, y - 2, 14, 5);
    const f = Math.sin(temps * .4 + x) * 3;
    const gl = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, 70); gl.addColorStop(0, 'rgba(255,170,60,.35)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 70, y - 80, 140, 140);
    ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.moveTo(x - 7, y - 2); ctx.quadraticCurveTo(x - 6, y - 16, x + f * .4, y - 26 - f); ctx.quadraticCurveTo(x + 6, y - 16, x + 7, y - 2); ctx.fill();
    ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.moveTo(x - 3, y - 2); ctx.quadraticCurveTo(x, y - 12, x + f * .2, y - 16 - f * .5); ctx.quadraticCurveTo(x + 3, y - 10, x + 3, y - 2); ctx.fill();
  }
  function dessinerChateau() {
    creerChateau();
    const ch = N.chateau, F = ch.x0 * T, solY = 12 * T, fin = N.LW * T, coul = BOSS[N.arene.sorte].c;
    const debut = F + 4 * T;
    // mur du fond (intérieur)
    if (debut - camX < VW) {
      const x0 = Math.max(debut, camX) - camX;
      ctx.save(); ctx.translate(-camX, 0); ctx.fillStyle = motifMur; ctx.fillRect(x0 + camX, 0, Math.min(VW, fin - camX) - x0, solY); ctx.restore();
      const ombre = ctx.createLinearGradient(0, 0, 0, solY); ombre.addColorStop(0, 'rgba(5,4,13,.55)'); ombre.addColorStop(.5, 'rgba(5,4,13,.15)'); ombre.addColorStop(1, 'rgba(5,4,13,.45)');
      ctx.fillStyle = ombre; ctx.fillRect(x0, 0, VW - x0, solY);
      for (let px = debut + 2 * T; px < fin; px += 7 * T) {
        const sx = px - camX; if (sx < -120 || sx > VW + 120) continue;
        ctx.fillStyle = '#4c4664'; ctx.fillRect(sx - 16, 26, 32, solY - 26); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(sx - 16, 26, 5, solY - 26); // pilier
        ctx.fillStyle = '#5a5470'; ctx.fillRect(sx - 22, solY - 24, 44, 24); ctx.fillRect(sx - 22, 26, 44, 16);
        const wx = sx + 3.5 * T; // fenêtre avec le ciel du monde
        if (wx < N.arene.x0 * T - camX - 20 || wx > (N.arene.x0 + 22) * T - camX + 20) {
          const ciel = ctx.createLinearGradient(0, 90, 0, 190); ciel.addColorStop(0, MONDES[monde].ciel[0]); ciel.addColorStop(1, MONDES[monde].ciel[1]);
          ctx.fillStyle = '#1a1626'; rr(ctx, wx - 26, 84, 52, 112, 26); ctx.fill(); ctx.fillStyle = ciel; rr(ctx, wx - 20, 90, 40, 100, 20); ctx.fill();
          ctx.fillStyle = '#1a1626'; ctx.fillRect(wx - 2, 90, 4, 100); ctx.fillRect(wx - 20, 136, 40, 4);
        }
        // bannière aux couleurs du gardien
        const bx = sx + 3.5 * T, ond = Math.sin(temps * .05 + px) * 3;
        if (!(wx < N.arene.x0 * T - camX - 20 || wx > (N.arene.x0 + 22) * T - camX + 20)) {
          ctx.fillStyle = '#8a7a40'; ctx.fillRect(bx - 30, 56, 60, 5);
          ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(bx - 24, 60); ctx.lineTo(bx + 24, 60); ctx.lineTo(bx + 24 + ond, 210); ctx.lineTo(bx + ond, 190); ctx.lineTo(bx - 24 + ond, 210); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(bx - 24, 60, 8, 140);
          ctx.fillStyle = '#ffd166'; etoile(ctx, bx + ond * .5, 120, 14, 6); ctx.fill();
        }
        torche(sx, 300);
      }
      // trône et blason derrière l'arène
      const ax = (N.arene.x0 + 11) * T - camX;
      if (ax > -200 && ax < VW + 200) {
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(ax, 250, 120, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#6a5a2a'; rr(ctx, ax - 54, 300, 108, 180, 10); ctx.fill(); ctx.fillStyle = '#8a1a3a'; rr(ctx, ax - 40, 320, 80, 160, 8); ctx.fill();
        ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.moveTo(ax - 54, 304); ctx.lineTo(ax - 40, 260); ctx.lineTo(ax - 20, 290); ctx.lineTo(ax, 246); ctx.lineTo(ax + 20, 290); ctx.lineTo(ax + 40, 260); ctx.lineTo(ax + 54, 304); ctx.closePath(); ctx.fill();
        ctx.fillStyle = coul; ctx.shadowColor = coul; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(ax, 120); ctx.lineTo(ax + 40, 140); ctx.lineTo(ax + 34, 200); ctx.lineTo(ax, 226); ctx.lineTo(ax - 34, 200); ctx.lineTo(ax - 40, 140); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffd166'; etoile(ctx, ax, 172, 18, 8); ctx.fill();
      }
      // plafond voûté
      ctx.fillStyle = '#1e1a2c'; ctx.fillRect(x0, 0, VW - x0, 26);
      for (let px = Math.floor(Math.max(debut, camX) / 80) * 80; px < Math.min(fin, camX + VW + 80); px += 80) { const sx = px - camX; ctx.beginPath(); ctx.arc(sx + 40, 26, 40, Math.PI, 0); ctx.lineTo(sx + 80, 26); ctx.lineTo(sx + 80, 0); ctx.lineTo(sx, 0); ctx.lineTo(sx, 26); ctx.fill(); }
    }
    // façade : deux tours, des créneaux et une grande porte
    const fx = F - camX;
    if (fx > -260 && fx < VW + 60) {
      const pierre = (x, y, w, h) => { ctx.save(); ctx.translate(-camX, 0); ctx.fillStyle = motifMur; ctx.fillRect(x + camX, y, w, h); ctx.restore(); ctx.fillStyle = 'rgba(120,110,160,.25)'; ctx.fillRect(x, y, w, h); };
      pierre(fx, 70, 4 * T, solY - 70);
      ctx.fillStyle = '#1a1626'; rr(ctx, fx + T, solY - 170, 2 * T, 172, 40); ctx.fill(); // passage
      ctx.fillStyle = '#2a2030'; for (let i = 0; i < 5; i++) ctx.fillRect(fx + T + 6 + i * 15, solY - 168, 3, 24); ctx.fillRect(fx + T + 2, solY - 150, 2 * T - 4, 3); // herse levée
      for (const tx of [fx - 50, fx + 4 * T - 30]) {
        pierre(tx, 20, 80, solY - 20);
        ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(tx + 62, 20, 18, solY - 20);
        for (let i = 0; i < 4; i++) { ctx.fillStyle = '#3a3550'; ctx.fillRect(tx - 4 + i * 24, 2, 16, 20); }
        ctx.fillStyle = '#ffd166'; ctx.globalAlpha = .6 + .3 * Math.sin(temps * .1 + tx); rr(ctx, tx + 32, 120, 16, 30, 8); ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = '#5a5470'; ctx.fillRect(tx + 38, -40, 4, 44); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(tx + 42, -38); ctx.lineTo(tx + 70 + Math.sin(temps * .1) * 4, -30); ctx.lineTo(tx + 42, -22); ctx.fill();
      }
      for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3a3550'; ctx.fillRect(fx + 6 + i * 26, 52, 16, 20); }
      torche(fx + T - 14, solY - 120); torche(fx + 3 * T + 14, solY - 120);
    }
  }

  // ===================== DESSIN =====================
  function dessinerFond() {
    if (N.salle) {
      const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#1a1020'); gr.addColorStop(1, '#3a2418'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
      ctx.fillStyle = 'rgba(255,209,102,.06)'; for (let x = 0; x < VW; x += 60) for (let y = 80; y < 480; y += 40) ctx.fillRect(x + (y / 40 % 2) * 30 - camX % 60, y, 56, 36);
      return;
    }
    const F = creerFonds(monde);
    ctx.drawImage(F.ciel, 0, 0, VW, VH);
    if (F.eclairs && !CALME && temps % 400 < 8) { ctx.fillStyle = `rgba(230,240,255,${temps % 400 < 3 ? .5 : .2})`; ctx.fillRect(0, 0, VW, VH); }
    for (const [c, k] of [[F.loin, .12], [F.pres, .3]]) {
      const off = -((camX * k) % F.L);
      ctx.drawImage(c, off, 0, F.L, VH); ctx.drawImage(c, off + F.L, 0, F.L, VH);
    }
    if (N.chateau) dessinerChateau();
  }
  function dessinerTuiles() {
    const c0 = Math.max(0, Math.floor(camX / T)), c1 = Math.min(N.LW - 1, c0 + Math.ceil(VW / T) + 1), th = MONDES[monde];
    for (let cx = c0; cx <= c1; cx++) {
      const sx = Math.round(cx * T - camX);
      if (th.lave && !tuile(cx, ROWS - 1)) {
        const gr = ctx.createLinearGradient(0, VH - 40, 0, VH); gr.addColorStop(0, 'rgba(255,79,184,0)'); gr.addColorStop(.4, 'rgba(255,90,60,.8)'); gr.addColorStop(1, '#ffd166');
        ctx.fillStyle = gr; const h = 26 + Math.sin(temps * .08 + cx) * 4; ctx.fillRect(sx, VH - h, T, h);
      }
      for (let cy = 0; cy < ROWS; cy++) {
        const v = N.t[cy * N.LW + cx]; if (!v) continue;
        let sy = cy * T;
        const b = bumps.find(q => q.cx === cx && q.cy === cy); if (b) sy -= Math.sin(b.t / 10 * Math.PI) * 10;
        if (N.chateau && cx >= N.chateau.x0 && (v === 1 || v === 5)) ctx.drawImage(v === 1 && !(cy > 0 && tuile(cx, cy - 1) === 1) ? (creerChateau(), S.dalle) : (creerChateau(), S.murCh), sx, sy, T, T);
        else if (v === 1) ctx.drawImage(cy > 0 && tuile(cx, cy - 1) === 1 ? S.sol : S.solHaut, sx, sy, T, T);
        else if (v === 2) ctx.drawImage(S.brique, sx, sy, T, T);
        else if (v === 3) {
          ctx.drawImage(S.bonus, sx, sy, T, T);
          const a = .25 + .25 * Math.sin(temps * .1 + cx); ctx.fillStyle = `rgba(255,255,255,${a})`; rr(ctx, sx + 3, sy + 3, T - 6, 6, 3); ctx.fill();
        } else if (v === 4) ctx.drawImage(S.vide, sx, sy, T, T);
        else if (v === 5) ctx.drawImage(S.pierre, sx, sy, T, T);
        else if (v === 6) ctx.drawImage(S.pic, sx, sy, T, T);
        else if (v === 7) ctx.drawImage(S.plate, sx, sy, T, 16);
        else if (v === 8) dessinerPiece(sx + T / 2, sy + T / 2, cx);
      }
    }
  }
  function dessinerPiece(x, y, k = 0) {
    const w = Math.abs(Math.cos(temps * .07 + k * .6)) * 10 + 2;
    ctx.save(); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
    const gr = ctx.createLinearGradient(x - w, y - 13, x + w, y + 13); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(1, '#f0a020');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y, w, 13, 0, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
    if (w > 6) { ctx.fillStyle = 'rgba(255,255,255,.8)'; etoile(ctx, x, y, 6 * w / 12, 2.4 * w / 12, 4, 0); ctx.fill(); }
    ctx.restore();
  }

  // Léo, dessiné à partir de ses pieds (x, y)
  function dessinerNova(x, y, o) {
    const big = o.taille > 0;
    const lh = big ? 15 : 8, bh = big ? 20 : 10, hr = big ? 12.5 : 11;
    const te = TENUES.find(x => x[0] === P.tenue) || TENUES[0], arc = te[0] === 'arc' ? `hsl(${temps * 3 % 360},80%,55%)` : null;
    let suit = o.taille === 2 ? '#ff7a2a' : o.p2 ? '#3a78d8' : arc || te[3], trim = o.taille === 2 ? '#ffe14d' : o.p2 ? '#ffd166' : te[5], capuche = o.taille === 2 ? '#e0501a' : o.p2 ? '#2a58b0' : arc ? `hsl(${(temps * 3 + 120) % 360},80%,45%)` : te[4];
    if (o.etoile > 0) { suit = capuche = `hsl(${temps * 9 % 360},90%,60%)`; trim = '#ffffff'; }
    ctx.save(); ctx.translate(x, y);
    if (o.echelle !== undefined && o.echelle !== 1) { ctx.translate(0, -o.h / 2); ctx.scale(o.echelle, o.echelle); ctx.rotate((1 - o.echelle) * 8); ctx.translate(0, o.h / 2); }
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale(o.dir, 1);
    const sw = o.enAir ? 0 : Math.sin(o.anim) * (o.bouge ? 1 : 0);
    const jambe = (jx, dec) => { ctx.save(); ctx.translate(jx, -lh); ctx.rotate(dec); ctx.fillStyle = '#4a3a6a'; rr(ctx, -3.5, 0, 7, lh, 3); ctx.fill(); ctx.fillStyle = '#6b4226'; rr(ctx, -4, lh - 4, 10, 5, 2); ctx.fill(); ctx.restore(); };
    jambe(-4, o.enAir ? .5 : sw * .6); jambe(4, o.enAir ? -.3 : -sw * .6);
    ctx.fillStyle = '#8a5a30'; rr(ctx, -13, -lh - bh + 2, 6, bh - 2, 2); ctx.fill();
    ctx.fillStyle = suit; rr(ctx, -9, -lh - bh, 18, bh + 3, 5); ctx.fill();
    ctx.fillStyle = '#6b4226'; ctx.fillRect(-9, -lh - 3, 18, 3);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-1, -lh - 3, 4, 3);
    ctx.save(); ctx.translate(2, -lh - bh + 4); ctx.rotate(o.enAir ? -2.2 : -sw * .7); ctx.fillStyle = suit; rr(ctx, -3, 0, 6, bh * .8 + 2, 3); ctx.fill(); ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(0, bh * .8 + 3, 3, 0, 6.29); ctx.fill(); ctx.restore();
    const hy = -lh - bh - hr + 4;
    ctx.fillStyle = trim; rr(ctx, -9, -lh - bh - 2, 18, 5, 2.5); ctx.fill();
    ctx.save(); ctx.translate(-8, -lh - bh); ctx.rotate(.4 + Math.sin(temps * .2) * (o.bouge || o.enAir ? .3 : .05)); rr(ctx, -10, -2, 11, 4, 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(2, hy + 1, hr * .9, 0, 6.29); ctx.fill();
    ctx.fillStyle = capuche; ctx.beginPath(); ctx.arc(0, hy, hr, Math.PI * .95, Math.PI * 2.08); ctx.lineTo(-hr * .4, hy - hr * .2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-hr * .9, hy - hr * .3); ctx.quadraticCurveTo(-hr * 1.6, hy - hr * .2, -hr * 1.5, hy + hr * .5); ctx.lineTo(-hr * .6, hy + hr * .3); ctx.fill();
    ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(-hr * 1.5, hy + hr * .55, 2.8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(6, hy + 1, 1.8, 2.8, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,120,.5)'; ctx.beginPath(); ctx.arc(8, hy + 5, 2.4, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function dessinerJoueur() {
    if (!J) return;
    for (const j of JOUEURS) {
      if (j.mort > 70) continue;
      if (j.inv > 0 && Math.floor(j.inv / 4) % 2 && etat === 'jeu') continue;
      const tombe = j.mort || (etat === 'mort' && j === J);
      dessinerNova(j.x - camX + j.w / 2, j.y + j.h, { taille: j.taille, dir: j.dir, anim: j.anim, bouge: Math.abs(j.vx) > .2, enAir: !j.sol && etat === 'jeu',
        etoile: j.etoile, echelle: j.echelle, h: j.h, p2: j.n === 1, rot: tombe ? Math.sin((j.mort || minuteur) * .3) * .3 : 0 });
      if (JOUEURS.length > 1 && !j.mort && j.echelle > .5) {
        ctx.font = '11px Audiowide, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = j.n ? '#5ab8ff' : '#5bd13f';
        ctx.fillText(j.n ? 'J2' : 'J1', j.x - camX + j.w / 2, j.y - 16);
      }
    }
  }

  function dessinerEnnemi(e) {
    const x = e.x - camX, y = e.y;
    if (x < -80 || x > VW + 80) return;
    ctx.save();
    if (e.etat === 'tombe') { ctx.translate(x + e.w / 2, y + e.h / 2); ctx.rotate(Math.PI); ctx.translate(-x - e.w / 2, -y - e.h / 2); }
    const regard = (cx, cy, r) => { const dx = clamp((J ? J.x - e.x : 0) / 200, -1, 1) * r * .4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill(); ctx.fillStyle = '#120a24'; ctx.beginPath(); ctx.arc(cx + dx, cy + 1, r * .5, 0, 6.29); ctx.fill(); };
    if (e.type === 'glorp') {
      if (e.etat === 'ecrase') { ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.ellipse(x + 15, y + e.h - 4, 18, 5, 0, 0, 6.29); ctx.fill(); ctx.restore(); return; }
      const sq = 1 + Math.sin(e.t * .2) * .07;
      ctx.translate(x + 15, y + e.h); ctx.scale(1 / sq, sq);
      const gr = ctx.createRadialGradient(-5, -18, 2, 0, -12, 20); gr.addColorStop(0, '#ffb3c4'); gr.addColorStop(1, '#e0335e');
      ctx.fillStyle = gr; ctx.shadowColor = '#ff4f7a'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(-15, 0); ctx.bezierCurveTo(-17, -30, 17, -30, 15, 0); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      regard(-5, -14, 4.5); regard(5, -14, 4.5);
      ctx.strokeStyle = '#7a0f2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, -21); ctx.lineTo(-2, -19); ctx.moveTo(9, -21); ctx.lineTo(2, -19); ctx.stroke();
    } else if (e.type === 'carapax') {
      const coq = e.etat === 'coquille' || e.etat === 'glisse';
      ctx.translate(x + 16, y + e.h);
      if (!coq) {
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(e.dir * 13, -16, 7, 0, 6.29); ctx.fill();
        regard(e.dir * 15, -18, 3);
        ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 3; const pa = Math.sin(e.t * .25) * 3;
        ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-8 + pa, 0); ctx.moveTo(8, -4); ctx.lineTo(8 - pa, 0); ctx.stroke();
      }
      const gr = ctx.createLinearGradient(0, -26, 0, 0); gr.addColorStop(0, '#9ff0ff'); gr.addColorStop(1, '#1f7fb8');
      ctx.fillStyle = gr; ctx.shadowColor = '#46c8ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(0, coq ? -2 : -6, 16, 20, 0, Math.PI, 0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(10,40,80,.55)'; ctx.lineWidth = 2.5;
      const dec = e.etat === 'glisse' ? (e.t * 3) % 12 : 0;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 8 + dec - 6, coq ? -2 : -6); ctx.lineTo(i * 5 + dec * .5 - 3, coq ? -20 : -24); ctx.stroke(); }
      ctx.fillStyle = '#0d3050'; ctx.fillRect(-16, coq ? -3 : -7, 32, 3);
    } else if (e.type === 'piqueur') {
      ctx.translate(x + 15, y + 15); const rot = e.x * .04;
      ctx.rotate(rot); ctx.fillStyle = '#ffd166';
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a - .25) * 11, Math.sin(a - .25) * 11); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.lineTo(Math.cos(a + .25) * 11, Math.sin(a + .25) * 11); ctx.fill(); }
      ctx.rotate(-rot);
      const gr = ctx.createRadialGradient(-4, -4, 2, 0, 0, 13); gr.addColorStop(0, '#d9b8ff'); gr.addColorStop(1, '#6a2fb0');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.29); ctx.fill();
      regard(-4, -1, 3.5); regard(4, -1, 3.5);
      ctx.strokeStyle = '#2a0a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(-1, -5); ctx.moveTo(8, -7); ctx.lineTo(1, -5); ctx.stroke();
    } else if (e.type === 'zappeur') {
      ctx.translate(x + 15, y + 14);
      const bat = Math.sin(e.t * .5) * .6;
      ctx.fillStyle = 'rgba(200,240,255,.55)';
      for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.rotate(bat); ctx.beginPath(); ctx.ellipse(14, -6, 11, 5, -.5, 0, 6.29); ctx.fill(); ctx.restore(); }
      const gr = ctx.createRadialGradient(-3, -3, 1, 0, 0, 12); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, '#e0b000');
      ctx.fillStyle = gr; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      regard(-4, -1, 3.2); regard(4, -1, 3.2);
      if (e.t % 20 < 6) { ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(-9, 12); ctx.lineTo(-12, 16); ctx.moveTo(14, 8); ctx.lineTo(9, 13); ctx.lineTo(12, 17); ctx.stroke(); }
    } else if (e.type === 'sauteur') {
      ctx.translate(x + 15, y + e.h); const air = !e.sol, ecr = e.etat === 'ecrase';
      if (ecr) { ctx.fillStyle = '#5bd13f'; ctx.beginPath(); ctx.ellipse(0, -4, 18, 5, 0, 0, 6.29); ctx.fill(); ctx.restore(); return; }
      ctx.scale(e.dir, 1);
      ctx.fillStyle = '#3a9a2a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 10, air ? -2 : -4, 7, air ? 9 : 4, s * (air ? .6 : 0), 0, 6.29); ctx.fill(); }
      const gr = ctx.createRadialGradient(-4, -18, 2, 0, -12, 18); gr.addColorStop(0, '#b8ff8a'); gr.addColorStop(1, '#2f9a2a');
      ctx.fillStyle = gr; ctx.shadowColor = '#5bd13f'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(0, -12, 15, 12, 0, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      regard(-6, -22, 4.5); regard(6, -22, 4.5);
      ctx.strokeStyle = '#1a5a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -10, 7, .2, Math.PI - .2); ctx.stroke();
    } else if (e.type === 'bombe') {
      ctx.translate(x + 14, y + e.h - 14); const meche = e.etat === 'meche', cl = meche && Math.floor(e.meche / (e.meche < 30 ? 3 : 6)) % 2;
      if (meche) ctx.scale(1 + (70 - e.meche) * .004, 1 + (70 - e.meche) * .004);
      ctx.fillStyle = cl ? '#ffffff' : '#2a2840'; ctx.shadowColor = '#ff8a2a'; ctx.shadowBlur = meche ? 18 : 6; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(-4, -5, 4, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#8a8aa8'; ctx.fillRect(-3, -17, 6, 5); ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(5, -24, 2, -28); ctx.stroke();
      ctx.fillStyle = temps % 6 < 3 ? '#ffe14d' : '#ff6a1a'; ctx.beginPath(); ctx.arc(2, -29, meche ? 4 : 2.5, 0, 6.29); ctx.fill();
      if (!meche) { regard(-4, 1, 3.5); regard(5, 1, 3.5); const pa = Math.sin(e.t * .3) * 3; ctx.fillStyle = '#ffb46b'; ctx.fillRect(-8 + pa, 11, 6, 4); ctx.fillRect(3 - pa, 11, 6, 4); }
    } else if (e.type === 'spectre') {
      ctx.translate(x + 15, y + 15); ctx.globalAlpha = e.cache ? .45 : .9; ctx.scale(e.dir, 1);
      ctx.fillStyle = '#eef2ff'; ctx.shadowColor = '#c8d0ff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(0, -2, 14, Math.PI, 0); ctx.lineTo(14, 12); for (let i = 0; i < 4; i++) ctx.lineTo(14 - i * 7 - 3.5, 12 - (i % 2 ? 0 : 5) + Math.sin(temps * .2 + i) * 2); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      if (e.cache) { ctx.fillStyle = '#c8d0ff'; ctx.fillRect(-10, -8, 8, 10); ctx.fillRect(2, -8, 8, 10); }
      else { ctx.fillStyle = '#2a2a4a'; ctx.beginPath(); ctx.ellipse(-5, -4, 3, 4.5, 0, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, -4, 3, 4.5, 0, 0, 6.29); ctx.fill(); ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.ellipse(1, 5, 4, 3, 0, 0, 6.29); ctx.fill(); }
    } else if (e.type === 'tourelle') {
      ctx.translate(x + 17, y + e.h);
      const a = J ? Math.atan2(J.y - (e.y + 6), (J.x - e.x) || 1) : Math.PI;
      ctx.save(); ctx.translate(0, -18); ctx.rotate(clamp(a, -Math.PI, 0) || -Math.PI / 2); ctx.fillStyle = '#5a5f80'; rr(ctx, 2 - (e.recul || 0), -4, 22, 8, 3); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#2a2840'; rr(ctx, -17, -10, 34, 10, 3); ctx.fill();
      const gr = ctx.createRadialGradient(-5, -24, 2, 0, -14, 16); gr.addColorStop(0, '#ffd2a8'); gr.addColorStop(1, '#d0561a');
      ctx.fillStyle = gr; ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, 0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = e.cd < 30 && Math.floor(e.cd / 4) % 2 ? '#ffffff' : '#ff2a5a'; ctx.beginPath(); ctx.arc(0, -15, 4, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }

  function dessinerItem(e) {
    const x = e.x - camX + 14, y = e.y + 14;
    ctx.save();
    if (e.sortie > 0) { ctx.beginPath(); ctx.rect(x - 20, -50, 40, (e.y + e.sortie * 28 / 30) + 50); ctx.clip(); }
    ctx.translate(x, y);
    if (e.sorte === 'cristal') {
      ctx.shadowColor = '#46f2ff'; ctx.shadowBlur = 16; const gr = ctx.createLinearGradient(-12, -14, 12, 14); gr.addColorStop(0, '#e0fdff'); gr.addColorStop(1, '#1fa8d6');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(11, -4); ctx.lineTo(0, 14); ctx.lineTo(-11, -4); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.moveTo(0, -14); ctx.lineTo(-4, -4); ctx.lineTo(0, 14); ctx.stroke();
    } else if (e.sorte === 'orbe') {
      ctx.shadowColor = '#ff5a2a'; ctx.shadowBlur = 16; ctx.rotate(-.5);
      const gr = ctx.createLinearGradient(-6, -12, 6, 12); gr.addColorStop(0, '#ff7a5a'); gr.addColorStop(1, '#c81e1e');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-8, 6, 2, 14); ctx.quadraticCurveTo(8, 4, 6, -8); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#3fa44a'; rr(ctx, -6, -12, 12, 5, 2); ctx.fill(); ctx.fillRect(-1, -16, 3, 5);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-2, -2, 1.5, 4, .2, 0, 6.29); ctx.fill();
    } else if (e.sorte === 'etoile') {
      ctx.rotate(temps * .08); ctx.shadowColor = '#fff'; ctx.shadowBlur = 16; ctx.fillStyle = `hsl(${temps * 8 % 360},100%,70%)`; etoile(ctx, 0, 0, 14, 6); ctx.fill();
    } else {
      ctx.shadowColor = '#5dff9b'; ctx.shadowBlur = 14; ctx.fillStyle = '#5dff9b';
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.bezierCurveTo(-16, 0, -10, -14, 0, -6); ctx.bezierCurveTo(10, -14, 16, 0, 0, 11); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#05301a'; ctx.font = '700 11px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+1', 0, 2);
    }
    ctx.restore();
  }

  function dessinerPiege(e) {
    const x = e.x - camX; if (x < -80 || x > VW + 80) return;
    ctx.save();
    if (e.type === 'jet') {
      ctx.fillStyle = '#3a3550'; rr(ctx, x, e.y - 8, e.w, 10, 3); ctx.fill(); ctx.fillStyle = '#1a1626'; ctx.fillRect(x + 6, e.y - 6, e.w - 12, 4);
      if (e.previent) { ctx.fillStyle = `rgba(255,140,40,${.4 + .4 * Math.sin(temps * .8)})`; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 7 + i * 7, e.y - 10 - (temps * 2 + i * 5) % 14, 2.5, 0, 6.29); ctx.fill(); } }
      if (e.allume && e.h > 0) {
        const gr = ctx.createLinearGradient(0, e.yh, 0, e.y); gr.addColorStop(0, 'rgba(255,225,77,0)'); gr.addColorStop(.25, '#ffb020'); gr.addColorStop(1, '#ff4a2a');
        ctx.fillStyle = gr; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(x + 2, e.y - 6);
        for (let i = 0; i <= 6; i++) ctx.lineTo(x + 2 + i * (e.w - 4) / 6, e.yh + (i % 2 ? 10 : 0) + Math.sin(temps * .6 + i) * 6);
        ctx.lineTo(x + e.w - 2, e.y - 6); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,220,.8)'; ctx.fillRect(x + e.w / 2 - 3, e.yh + 20, 6, e.h - 26);
      }
    } else if (e.type === 'scie') {
      const cx = x + e.w / 2, cy = e.y + e.h / 2;
      ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(e.min - camX + e.w / 2, e.y + e.h - 2); ctx.lineTo(e.max - camX + e.w / 2, e.y + e.h - 2); ctx.stroke(); // le rail
      ctx.translate(cx, cy); ctx.rotate(temps * .35 * Math.sign(e.v));
      ctx.fillStyle = '#c9ccdf'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 6; ctx.beginPath();
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr2 = i % 2 ? 14 : 19; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#7b7f99'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.29); ctx.fill(); ctx.fillStyle = '#ff4a4a'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, 6.29); ctx.fill();
    } else if (e.type === 'pilon') {
      const th = MONDES[monde], tr = e.phase === 'tremble' ? rnd(-2, 2) : 0;
      ctx.strokeStyle = 'rgba(40,30,50,.8)'; ctx.lineWidth = 3; for (const dx of [8, e.w - 8]) { ctx.beginPath(); ctx.moveTo(x + dx, 0); ctx.lineTo(x + dx + tr, e.y); ctx.stroke(); } // chaînes
      const gr = ctx.createLinearGradient(0, e.y, 0, e.y + e.h); gr.addColorStop(0, th.pierre); gr.addColorStop(1, '#2a2840');
      ctx.fillStyle = gr; rr(ctx, x + tr, e.y, e.w, e.h, 4); ctx.fill();
      ctx.fillStyle = '#1a1626'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + tr + 4 + i * (e.w - 8) / 4, e.y + e.h); ctx.lineTo(x + tr + 4 + (i + .5) * (e.w - 8) / 4, e.y + e.h + 9); ctx.lineTo(x + tr + 4 + (i + 1) * (e.w - 8) / 4, e.y + e.h); ctx.fill(); }
      ctx.fillStyle = e.phase === 'tremble' || e.phase === 'tombe' ? '#ff2a5a' : '#ffd166'; ctx.beginPath(); ctx.arc(x + tr + e.w / 2 - 9, e.y + 17, 4, 0, 6.29); ctx.arc(x + tr + e.w / 2 + 9, e.y + 17, 4, 0, 6.29); ctx.fill();
      if (e.phase === 'attend' || e.phase === 'tremble') { ctx.fillStyle = `rgba(0,0,0,${e.phase === 'tremble' ? .35 : .15})`; ctx.beginPath(); ctx.ellipse(x + e.w / 2, e.bas + e.h, e.w / 2, 5, 0, 0, 6.29); ctx.fill(); } // ombre au sol
    }
    ctx.restore();
  }
  function dessinerDecorsNiveau() {
    const th = MONDES[monde];
    for (const e of N.ents) {
      if (e.type !== 'plat' && e.type !== 'chute') continue;
      const x = e.x - camX + (e.tremble && !e.tombe ? Math.sin(e.tremble) * 2 : 0); if (x < -150 || x > VW + 20) continue;
      const gr = ctx.createLinearGradient(0, e.y, 0, e.y + e.h); gr.addColorStop(0, e.type === 'chute' ? th.brique : th.pierre); gr.addColorStop(1, th.sol2);
      ctx.fillStyle = gr; rr(ctx, x, e.y, e.w, e.h, 5); ctx.fill();
      ctx.fillStyle = e.type === 'chute' ? '#ffb46b' : th.herbe; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.fillRect(x + 4, e.y, e.w - 8, 3); ctx.shadowBlur = 0;
      if (e.type === 'plat') { ctx.fillStyle = 'rgba(70,242,255,.6)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + e.w / 2 + (i - 1) * 14, e.y + e.h + 4 + Math.sin(temps * .3 + i) * 2, 2.5, 0, 6.29); ctx.fill(); } }
    }
    for (const e of N.ents) {
      if (e.type !== 'porte') continue;
      const x = e.x - camX; if (x < -60 || x > VW + 20) continue;
      ctx.fillStyle = '#4a3a2a'; rr(ctx, x - 4, e.y - 4, e.w + 8, e.h + 4, 20); ctx.fill();
      const gr = ctx.createLinearGradient(x, 0, x + e.w, 0); gr.addColorStop(0, e.entree || e.retour ? '#a8682a' : '#6a5040'); gr.addColorStop(1, e.entree || e.retour ? '#7a4418' : '#4a3828');
      ctx.fillStyle = gr; rr(ctx, x, e.y, e.w, e.h, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; for (const dx of [13, 27]) { ctx.beginPath(); ctx.moveTo(x + dx, e.y + 6); ctx.lineTo(x + dx, e.y + e.h); ctx.stroke(); }
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 31, e.y + 32, 3, 0, 6.29); ctx.fill();
      if ((e.entree || e.retour) && J && vivants().some(j => Math.abs(j.x + j.w / 2 - (e.x + e.w / 2)) < 50)) {
        ctx.fillStyle = '#ffffff'; ctx.font = '18px Audiowide, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('↓', x + e.w / 2, e.y - 16 + Math.sin(temps * .15) * 3);
      }
    }
    if (N.cp) {
      const x = N.cp.x - camX, y = N.cp.y, c = N.cp.pris ? '#5dff9b' : '#8b90b8';
      if (x > -40 && x < VW + 40) {
        ctx.fillStyle = '#3a3460'; ctx.fillRect(x - 6, y - 8, 22, 8);
        ctx.fillStyle = '#c9cce0'; ctx.fillRect(x + 2, y - 112, 5, 104);
        ctx.shadowColor = c; ctx.shadowBlur = N.cp.pris ? 22 : 6; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 4.5, y - 118, 8, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
        if (N.cp.pris) { ctx.globalAlpha = .25 + .15 * Math.sin(temps * .1); ctx.beginPath(); ctx.moveTo(x + 4.5, y - 118); ctx.lineTo(x - 30, y - 30); ctx.lineTo(x + 40, y - 30); ctx.fill(); ctx.globalAlpha = 1; }
      }
    }
    if (N.portail) {
      const p = N.portail, x = p.x - camX + p.w / 2, y = p.y + p.h / 2;
      if (p.apparition !== undefined && p.apparition < 1) p.apparition = Math.min(1, p.apparition + .02);
      const k = p.apparition === undefined ? 1 : p.apparition;
      if (x > -100 && x < VW + 100) {
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 80); gl.addColorStop(0, 'rgba(255,255,255,.9)'); gl.addColorStop(.3, 'rgba(70,242,255,.5)'); gl.addColorStop(1, 'rgba(255,79,184,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(0, 0, 80, 90, 0, 0, 6.29); ctx.fill();
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = i % 2 ? '#ff4fb8' : '#46f2ff'; ctx.lineWidth = 3; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.ellipse(0, 0, 26 - i * 4, 46 - i * 7, 0, temps * .05 * (i % 2 ? -1 : 1) + i, temps * .05 * (i % 2 ? -1 : 1) + i + 4.4); ctx.stroke();
        }
        ctx.shadowBlur = 0; ctx.restore();
        ctx.fillStyle = '#3a3460'; rr(ctx, x - 36, p.y + p.h - 6, 72, 8, 3); ctx.fill();
      }
    }
  }

  function dessinerBoss() {
    const b = boss, x = b.x - camX, y = b.y, c = b.c;
    if (b.inv > 0 && Math.floor(b.inv / 4) % 2 && !b.mort) return;
    ctx.save(); ctx.translate(x + b.w / 2, y + b.h);
    if (b.mort) ctx.translate(rnd(-3, 3), rnd(-3, 3));
    const rage = b.pv <= b.pvMax / 2, dx = clamp((J.x - b.x) / 150, -1, 1) * 5, t = b.t;
    if (b.phase2 && !b.mort) { const gl = ctx.createRadialGradient(0, -b.h / 2, 10, 0, -b.h / 2, b.w); gl.addColorStop(0, `rgba(255,42,90,${.25 + .1 * Math.sin(t * .2)})`); gl.addColorStop(1, 'rgba(255,42,90,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -b.h / 2, b.w, 0, 6.29); ctx.fill(); }
    const oeil = (ex, ey, r, coul = '#fff') => { ctx.fillStyle = coul; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 6.29); ctx.fill(); ctx.fillStyle = rage ? '#ff2a5a' : '#120a24'; ctx.beginPath(); ctx.arc(ex + dx * r / 8, ey + 1, r * .5, 0, 6.29); ctx.fill(); };
    const sourcils = (ex, ey, l) => { ctx.strokeStyle = '#120a24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-ex - l, ey - 6); ctx.lineTo(-ex + l * .6, ey); ctx.moveTo(ex + l, ey - 6); ctx.lineTo(ex - l * .6, ey); ctx.stroke(); };
    const halo = (r = 26) => { ctx.shadowColor = c; ctx.shadowBlur = r; };
    if (b.sorte === 'golem') {
      const pas = b.sol ? Math.sin(t * .15) * 6 : 0;
      ctx.fillStyle = '#5a4a3a'; rr(ctx, -34, -22 + pas * .3, 22, 22, 5); ctx.fill(); rr(ctx, 12, -22 - pas * .3, 22, 22, 5); ctx.fill(); // jambes
      const gr = ctx.createLinearGradient(0, -80, 0, -10); gr.addColorStop(0, '#b0987a'); gr.addColorStop(1, '#6a5440');
      ctx.fillStyle = gr; halo(18); rr(ctx, -42, -80, 84, 62, 14); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#7a6450'; ctx.save(); ctx.translate(-46, -66); ctx.rotate(.15 + pas * .03); rr(ctx, -12, 0, 18, 46, 7); ctx.fill(); ctx.restore(); // bras
      ctx.save(); ctx.translate(46, -66); ctx.rotate(-.15 - pas * .03); rr(ctx, -6, 0, 18, 46, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#9a8268'; rr(ctx, -26, -96, 52, 26, 8); ctx.fill(); // tête
      ctx.fillStyle = '#4fae3a'; rr(ctx, -28, -98, 56, 8, 4); ctx.fill(); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 8, -90, 3.5, 0, 6.29); ctx.fill(); } // mousse
      ctx.fillStyle = rage ? '#ff4a2a' : '#ffb020'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; rr(ctx, -16 + dx, -86, 10, 6, 2); ctx.fill(); rr(ctx, 6 + dx, -86, 10, 6, 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(40,25,10,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-20, -70); ctx.lineTo(-8, -52); ctx.lineTo(-14, -34); ctx.moveTo(18, -74); ctx.lineTo(10, -56); ctx.stroke();
      ctx.fillStyle = 'rgba(255,176,32,.5)'; ctx.beginPath(); ctx.arc(0, -50, 7 + Math.sin(t * .1) * 2, 0, 6.29); ctx.fill(); // cœur de pierre
    } else if (b.sorte === 'scarabee') {
      const tremble = b.phase === 'prepare' ? rnd(-2, 2) : 0; ctx.translate(tremble, 0); ctx.scale(-b.dir, 1);
      ctx.strokeStyle = '#1a2a40'; ctx.lineWidth = 5; const pa = b.sol ? Math.sin(t * (b.phase === 'charge' ? .8 : .3)) * 6 : 0;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 26, -16); ctx.lineTo(i * 26 - 8 + pa * (i % 2 ? 1 : -1), 0); ctx.stroke(); }
      ctx.fillStyle = '#2a3a58'; ctx.beginPath(); ctx.ellipse(-50, -26, 18, 15, 0, 0, 6.29); ctx.fill(); // tête
      ctx.fillStyle = '#e8d8a0'; ctx.beginPath(); ctx.moveTo(-56, -34); ctx.quadraticCurveTo(-82, -40, -76, -70); ctx.quadraticCurveTo(-70, -48, -50, -40); ctx.fill(); // corne
      oeil(-58, -26, 5, '#ffe14d');
      const gr = ctx.createLinearGradient(0, -70, 0, -10); gr.addColorStop(0, '#9fd4ff'); gr.addColorStop(.4, c); gr.addColorStop(1, '#0d2440');
      ctx.fillStyle = gr; halo(); ctx.beginPath(); ctx.ellipse(6, -24, 50, 44, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-44, -24, 100, 10); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(5,20,40,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, -68); ctx.lineTo(6, -16); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-12, -52, 14, 6, -.4, 0, 6.29); ctx.fill();
      if (b.phase === 'sonne') { ctx.scale(-b.dir, 1); ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = t * .15 + i * 2.1; etoile(ctx, Math.cos(a) * 30 - 40 * -b.dir, -78 + Math.sin(a) * 8, 6, 2.5); ctx.fill(); } }
    } else if (b.sorte === 'yeti') {
      const bras = b.phase === 'lance' ? -2.4 : Math.sin(t * .12) * .3;
      ctx.fillStyle = '#e8f2ff'; halo(16);
      ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * Math.PI, r = (i % 2 ? 44 : 48); ctx.lineTo(Math.cos(a) * r, -48 + Math.sin(a) * (r + 6)); } ctx.lineTo(44, 0); ctx.lineTo(-44, 0); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 40, -62); ctx.rotate(s * (bras + .3)); ctx.fillStyle = '#d6e6fa'; rr(ctx, -9, 0, 18, 44, 9); ctx.fill(); ctx.fillStyle = '#7a9ab8'; ctx.beginPath(); ctx.arc(0, 44, 9, 0, 6.29); ctx.fill(); ctx.restore(); }
      if (b.phase === 'lance') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -112, 14, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#7a9ab8'; rr(ctx, -24, -84, 48, 40, 14); ctx.fill(); // visage
      ctx.fillStyle = '#e8e0c8'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 18, -92); ctx.quadraticCurveTo(s * 34, -104, s * 30, -118); ctx.quadraticCurveTo(s * 26, -102, s * 10, -94); ctx.fill(); } // cornes
      oeil(-10, -72, 6); oeil(10, -72, 6); sourcils(10, -80, 8);
      ctx.fillStyle = '#2a1a30'; rr(ctx, -14, -58, 28, 10, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-10, -58); ctx.lineTo(-7, -52); ctx.lineTo(-4, -58); ctx.moveTo(4, -58); ctx.lineTo(7, -52); ctx.lineTo(10, -58); ctx.fill();
    } else if (b.sorte === 'volcan') {
      const appel = b.phase === 'appel';
      ctx.fillStyle = '#2a1410'; rr(ctx, -30, -20, 22, 20, 5); ctx.fill(); rr(ctx, 8, -20, 22, 20, 5); ctx.fill();
      const gr = ctx.createLinearGradient(0, -90, 0, -10); gr.addColorStop(0, '#4a2a22'); gr.addColorStop(1, '#1a0a08');
      ctx.fillStyle = gr; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = appel ? 40 : 22; ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(-44, -60); ctx.lineTo(-26, -86); ctx.lineTo(26, -86); ctx.lineTo(44, -60); ctx.lineTo(40, -16); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255,${120 + Math.sin(t * .2) * 60},30,.9)`; ctx.lineWidth = 3; // fissures de lave
      ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-18, -50); ctx.lineTo(-26, -30); ctx.moveTo(28, -74); ctx.lineTo(16, -54); ctx.lineTo(24, -36); ctx.moveTo(-4, -40); ctx.lineTo(6, -24); ctx.stroke();
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 42, -66); ctx.rotate(s * (appel ? 2.6 : .35 + Math.sin(t * .1) * .1)); ctx.fillStyle = '#3a1a14'; rr(ctx, -8, 0, 16, 40, 8); ctx.fill(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(0, 40, 8, 0, 6.29); ctx.fill(); ctx.restore(); }
      for (let i = -2; i <= 2; i++) { const h = 16 + Math.sin(t * .3 + i * 1.7) * 6 + (2 - Math.abs(i)) * 6; ctx.fillStyle = i % 2 ? '#ffb020' : '#ff4a2a'; ctx.beginPath(); ctx.moveTo(i * 10 - 7, -86); ctx.lineTo(i * 10, -86 - h); ctx.lineTo(i * 10 + 7, -86); ctx.fill(); } // couronne de flammes
      ctx.fillStyle = '#ffe14d'; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.ellipse(-12 + dx, -66, 7, 5, .3, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(12 + dx, -66, 7, 5, -.3, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff6a1a'; rr(ctx, -14, -46, 28, 7, 3); ctx.fill();
    } else if (b.sorte === 'vents') {
      ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, -40, 62 + i * 6, 16 + i * 3, Math.sin(t * .02 + i) * .25, t * .08 + i * 2, t * .08 + i * 2 + 3.6); ctx.stroke(); }
      ctx.restore();
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 40, -50); ctx.scale(s, 1); ctx.rotate(Math.sin(t * .2) * .3); ctx.fillStyle = 'rgba(255,220,245,.85)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -30, 44, -6); ctx.quadraticCurveTo(26, -8, 0, 10); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#ffe6f6'; halo(22);
      for (const [px, py, pr] of [[-26, -36, 22], [0, -48, 28], [26, -36, 22], [-12, -20, 20], [14, -20, 20]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.29); ctx.fill(); }
      ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(0, -38, 30, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1;
      oeil(-11, -44, 7); oeil(11, -44, 7); sourcils(11, -52, 9);
      ctx.strokeStyle = '#7a2a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -22, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (b.phase === 'vise') { ctx.fillStyle = `rgba(255,79,184,${.3 + .3 * Math.sin(t * .6)})`; ctx.beginPath(); ctx.arc(0, -40, 50, 0, 6.29); ctx.fill(); }
      if (b.phase === 'pose') { ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = t * .15 + i * 2.1; etoile(ctx, Math.cos(a) * 30, -86 + Math.sin(a) * 8, 6, 2.5); ctx.fill(); } }
    } else if (b.sorte === 'araignee') {
      ctx.strokeStyle = 'rgba(220,250,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -b.h + 10); ctx.lineTo(0, 26 - (b.y + b.h)); ctx.stroke(); // le fil
      const tremble = b.phase === 'tremble' ? rnd(-2, 2) : 0; ctx.translate(tremble, 0);
      ctx.strokeStyle = '#3a4a7a'; ctx.lineWidth = 4;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Math.sin(t * .15 + i) * (b.sol ? .25 : .1); ctx.beginPath(); ctx.moveTo(s * 18, -30 + i * 6); ctx.lineTo(s * (40 + i * 3), -48 + i * 10 + a * 20); ctx.lineTo(s * (46 + i * 4), -4 + i * 2); ctx.stroke(); }
      const gr = ctx.createRadialGradient(-10, -42, 3, 0, -32, 36); gr.addColorStop(0, '#e8feff'); gr.addColorStop(.5, c); gr.addColorStop(1, '#1a3a6a');
      ctx.fillStyle = gr; halo(); ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(26, -44); ctx.lineTo(22, -18); ctx.lineTo(0, -8); ctx.lineTo(-22, -18); ctx.lineTo(-26, -44); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, -8); ctx.moveTo(-26, -44); ctx.lineTo(26, -44); ctx.stroke();
      for (const [ex, ey] of [[-9, -30], [9, -30], [-4, -24], [4, -24]]) { ctx.fillStyle = rage ? '#ff2a5a' : '#ff4fb8'; ctx.beginPath(); ctx.arc(ex, ey, ex === -9 || ex === 9 ? 4 : 2.5, 0, 6.29); ctx.fill(); }
      if (b.phase === 'pose') { ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = t * .15 + i * 2.1; etoile(ctx, Math.cos(a) * 28, -76 + Math.sin(a) * 8, 6, 2.5); ctx.fill(); } }
    } else if (b.sorte === 'chaos') {
      const e = b.etape || 1, coulE = e === 1 ? '#b04ad8' : e === 2 ? '#ff4fb8' : '#46f2ff';
      if (b.phase === 'disparait') ctx.globalAlpha = Math.max(.1, b.ph / 30); else if (b.phase === 'apparait') ctx.globalAlpha = 1 - b.ph / 30;
      ctx.strokeStyle = coulE; ctx.lineWidth = 3; ctx.globalAlpha *= .6; ctx.beginPath(); ctx.ellipse(0, -54, 54 + Math.sin(t * .1) * 4, 62, 0, 0, 6.29); ctx.stroke(); ctx.globalAlpha = b.phase === 'disparait' ? Math.max(.1, b.ph / 30) : b.phase === 'apparait' ? 1 - b.ph / 30 : 1;
      const ond = Math.sin(t * .12) * 5; // cape
      ctx.fillStyle = '#1a0624'; ctx.beginPath(); ctx.moveTo(-18, -86); ctx.lineTo(18, -86); ctx.lineTo(40 + ond, 0); ctx.lineTo(-40 - ond, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = coulE; ctx.globalAlpha *= .5; ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(14, -84); ctx.lineTo(32 + ond, -4); ctx.lineTo(-32 - ond, -4); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      const gr = ctx.createLinearGradient(0, -90, 0, -20); gr.addColorStop(0, '#5a3a6a'); gr.addColorStop(1, '#22102e');
      ctx.fillStyle = gr; halo(30); rr(ctx, -22, -86, 44, 66, 12); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#2a1436'; ctx.beginPath(); ctx.arc(0, -94, 18, 0, 6.29); ctx.fill(); // tête
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-18, -104); ctx.lineTo(-20, -126); ctx.lineTo(-10, -112); ctx.lineTo(0, -132); ctx.lineTo(10, -112); ctx.lineTo(20, -126); ctx.lineTo(18, -104); ctx.closePath(); ctx.fill();
      ctx.fillStyle = coulE; ctx.beginPath(); ctx.arc(0, -116, 3.5, 0, 6.29); ctx.fill();
      ctx.fillStyle = coulE; ctx.shadowColor = coulE; ctx.shadowBlur = 16; ctx.beginPath(); ctx.ellipse(-7 + dx * .6, -95, 5, 3, .3, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(7 + dx * .6, -95, 5, 3, -.3, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = coulE; ctx.globalAlpha = .7 + .3 * Math.sin(t * .2); ctx.beginPath(); ctx.arc(0, -56, 9, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1; // cœur du chaos
      if (e === 3) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 22, -76); ctx.scale(s, 1); ctx.rotate(Math.sin(t * .2) * .3); ctx.fillStyle = '#2a1436'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(50, -30); ctx.lineTo(40, -8); ctx.lineTo(56, -4); ctx.lineTo(36, 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
      if (b.phase === 'pose') { ctx.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = t * .15 + i * 2.1; etoile(ctx, Math.cos(a) * 30, -140 + Math.sin(a) * 8, 6, 2.5); ctx.fill(); } }
    } else if (b.sorte === 'glorpRoi') {
      const sq = b.sol ? 1 + Math.sin(t * .2) * .06 : .9; ctx.scale(1 / sq, sq);
      const gr = ctx.createRadialGradient(-12, -42, 4, 0, -28, 44); gr.addColorStop(0, '#ffc4d2'); gr.addColorStop(1, '#c8204e');
      ctx.fillStyle = gr; halo(); ctx.beginPath(); ctx.moveTo(-36, 0); ctx.bezierCurveTo(-40, -70, 40, -70, 36, 0); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      oeil(-12, -32, 8); oeil(12, -32, 8); sourcils(12, -42, 8);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-18, -50); ctx.lineTo(-20, -70); ctx.lineTo(-9, -60); ctx.lineTo(0, -74); ctx.lineTo(9, -60); ctx.lineTo(20, -70); ctx.lineTo(18, -50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#46f2ff'; ctx.beginPath(); ctx.arc(0, -58, 3, 0, 6.29); ctx.fill();
    } else if (b.sorte === 'carapaxGeant') {
      const coq = b.blinde;
      if (!coq) { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(b.dir * 32, -34, 14, 0, 6.29); ctx.fill(); oeil(b.dir * 36, -38, 5); ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 5; const pa = Math.sin(t * .25) * 5; ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-18 + pa, 0); ctx.moveTo(18, -8); ctx.lineTo(18 - pa, 0); ctx.stroke(); }
      if (coq && b.phase === 'glisse') ctx.rotate(Math.sin(t * .5) * .08);
      const gr = ctx.createLinearGradient(0, -60, 0, 0); gr.addColorStop(0, '#c8f8ff'); gr.addColorStop(1, '#1a6ea8');
      ctx.fillStyle = gr; halo(); ctx.beginPath(); ctx.ellipse(0, coq ? -4 : -10, 36, 46, 0, Math.PI, 0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#e8f8ff'; for (let i = -2; i <= 2; i++) { const a = Math.PI * 1.5 + i * .5, r = 44; ctx.beginPath(); ctx.moveTo(Math.cos(a - .15) * 34, (coq ? -4 : -10) + Math.sin(a - .15) * 40); ctx.lineTo(Math.cos(a) * (r + 12), (coq ? -4 : -10) + Math.sin(a) * (r + 10)); ctx.lineTo(Math.cos(a + .15) * 34, (coq ? -4 : -10) + Math.sin(a + .15) * 40); ctx.fill(); }
      ctx.fillStyle = '#0d3050'; ctx.fillRect(-36, coq ? -6 : -12, 72, 5);
    } else if (b.sorte === 'reineZap') {
      const bat = Math.sin(t * .6) * .6; ctx.translate(0, -28);
      ctx.fillStyle = 'rgba(200,240,255,.6)';
      for (const s of [-1, 1]) for (const k2 of [0, 1]) { ctx.save(); ctx.scale(s, 1); ctx.rotate(bat * (k2 ? -1 : 1)); ctx.beginPath(); ctx.ellipse(28, -8 + k2 * 14, 22, 9, k2 ? .4 : -.5, 0, 6.29); ctx.fill(); ctx.restore(); }
      const gr = ctx.createRadialGradient(-6, -6, 2, 0, 0, 26); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, '#d09a00');
      ctx.fillStyle = gr; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      oeil(-8, -2, 6); oeil(8, -2, 6);
      ctx.fillStyle = '#ff4fb8'; ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-14, -34); ctx.lineTo(-5, -26); ctx.lineTo(0, -38); ctx.lineTo(5, -26); ctx.lineTo(14, -34); ctx.lineTo(12, -20); ctx.closePath(); ctx.fill();
      if (t % 16 < 6) { ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, 14); ctx.lineTo(-18, 22); ctx.lineTo(-24, 30); ctx.moveTo(26, 14); ctx.lineTo(18, 22); ctx.lineTo(24, 30); ctx.stroke(); }
    } else if (b.sorte === 'megaTourelle') {
      ctx.fillStyle = '#2a2840'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 24, -10, 10, 0, 6.29); ctx.fill(); ctx.strokeStyle = '#6a6890'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * 24, -10); ctx.lineTo(s * 24 + Math.cos(b.x * .05) * 9, -10 + Math.sin(b.x * .05) * 9); ctx.stroke(); }
      ctx.save(); ctx.translate(0, -40); ctx.scale(b.dir, 1); ctx.fillStyle = '#5a5f80';
      for (const a of [-.55, -.3, -.05]) { ctx.save(); ctx.rotate(a); rr(ctx, 8 - (b.recul || 0), -6, 40, 12, 4); ctx.fill(); ctx.restore(); }
      ctx.restore();
      ctx.fillStyle = '#3a3860'; rr(ctx, -38, -24, 76, 16, 5); ctx.fill();
      const gr = ctx.createRadialGradient(-10, -56, 3, 0, -36, 34); gr.addColorStop(0, '#ffd2a8'); gr.addColorStop(1, '#c0461a');
      ctx.fillStyle = gr; halo(); ctx.beginPath(); ctx.arc(0, -24, 32, Math.PI, 0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = b.tirCd < 30 && Math.floor(b.tirCd / 4) % 2 ? '#ffffff' : '#ff2a5a'; ctx.beginPath(); ctx.arc(0, -36, 8, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }
  function dessinerProjectile(p) {
    const x = p.x - camX, y = p.y;
    if (x < -40 || x > VW + 40) return;
    ctx.save(); ctx.translate(x, y);
    if (p.attente > 0) { // annonce : on voit l'objet trembler avant qu'il tombe
      ctx.globalAlpha = .55 + .45 * Math.sin(temps * .6); ctx.translate(rnd(-1.5, 1.5), 0);
      if (p.y < 0) { ctx.restore(); ctx.fillStyle = 'rgba(255,90,40,.7)'; ctx.beginPath(); ctx.moveTo(x - 8, 6); ctx.lineTo(x + 8, 6); ctx.lineTo(x, 18); ctx.fill(); return; }
    }
    const r = p.r || 9;
    if (p.forme === 'roc') {
      ctx.rotate(p.rot || 0); ctx.fillStyle = '#7a6450'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, d = r * (i % 2 ? .85 : 1); ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.fill();
      ctx.fillStyle = '#4fae3a'; ctx.fillRect(-4, -r + 1, 8, 3);
    } else if (p.forme === 'glacon') {
      ctx.fillStyle = '#d8f4ff'; ctx.shadowColor = '#9fe0ff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    } else if (p.forme === 'neige') {
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#bfe8ff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(120,170,220,.35)'; ctx.beginPath(); ctx.arc(3, 3, r * .55, 0, 6.29); ctx.fill();
    } else if (p.forme === 'meteore') {
      ctx.fillStyle = 'rgba(255,180,40,.5)'; ctx.beginPath(); ctx.moveTo(-r * .8, -2); ctx.lineTo(-p.vx * 3, -r * 3.2); ctx.lineTo(r * .8, -2); ctx.fill();
      ctx.fillStyle = '#5a2a1a'; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.arc(-3, -3, r * .45, 0, 6.29); ctx.fill();
    } else if (p.forme === 'vent') {
      ctx.rotate(temps * .3); ctx.strokeStyle = '#ffe6f6'; ctx.lineWidth = 3; ctx.shadowColor = '#ff5aa8'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 4.4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .5, 2, 6); ctx.stroke();
    } else if (p.forme === 'flamme') {
      const f = Math.sin(temps * .5) * 3; ctx.fillStyle = '#ffb020'; ctx.shadowColor = '#ff4a2a'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(-r, 4); ctx.quadraticCurveTo(-r, -r, f, -r * 2.2); ctx.quadraticCurveTo(r, -r, r, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(0, -2, r * .4, 0, 6.29); ctx.fill();
    } else if (p.forme === 'tornade') {
      ctx.strokeStyle = 'rgba(255,240,250,.85)'; ctx.lineWidth = 3; ctx.shadowColor = '#ff5aa8'; ctx.shadowBlur = 10;
      for (let i = 0; i < 5; i++) { const w = 6 + i * 4, yy = 12 - i * 8; ctx.beginPath(); ctx.ellipse(Math.sin(temps * .3 + i) * 3, yy, w, 3, 0, temps * .4 + i, temps * .4 + i + 4.5); ctx.stroke(); }
    } else if (p.forme === 'cristal') {
      ctx.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2); ctx.fillStyle = '#c8fbff'; ctx.shadowColor = '#7cf7ff'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(6, 0); ctx.lineTo(0, 11); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
    } else if (p.forme === 'eclair') {
      ctx.fillStyle = '#ffe14d'; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(4, -2); ctx.lineTo(0, -1); ctx.lineTo(3, 9); ctx.lineTo(-4, 1); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    } else if (p.forme === 'sable') {
      ctx.fillStyle = '#e6bc6c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill(); ctx.fillStyle = 'rgba(120,80,30,.5)'; ctx.beginPath(); ctx.arc(-3, 2, 2, 0, 6.29); ctx.arc(3, -2, 1.5, 0, 6.29); ctx.fill();
    } else {
      ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }

  function dessinerHUD() {
    ctx.save();
    const gr = ctx.createLinearGradient(0, 0, 0, 56); gr.addColorStop(0, 'rgba(5,4,13,.75)'); gr.addColorStop(1, 'rgba(5,4,13,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, 56);
    ctx.textBaseline = 'top';
    const lab = (t, x, y, al = 'left') => { ctx.font = '600 12px Rajdhani, sans-serif'; ctx.fillStyle = '#a3a7cf'; ctx.textAlign = al; ctx.fillText(t, x, y); };
    const val = (t, x, y, al = 'left', c = '#eef0ff') => { ctx.font = '20px Audiowide, sans-serif'; ctx.fillStyle = c; ctx.textAlign = al; ctx.fillText(t, x, y); };
    lab('SCORE', 20, 8); val(String(Math.round(score)).padStart(7, '0'), 20, 22);
    lab('PIÈCES', 190, 8); dessinerPiece(200, 33, 0); val('× ' + String(pieces).padStart(2, '0'), 216, 22, 'left', '#ffd166');
    lab(N.salle ? 'SALLE SECRÈTE' : `${MODE.expert ? 'EXPERT · ' : ''}MONDE ${nomNiveau(idxCourant())}`, VW / 2, 8, 'center');
    for (let i = 0; i < 3 && !N.bonus; i++) {
      ctx.fillStyle = trouvees[i] ? '#ffd166' : 'rgba(255,255,255,.15)'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = trouvees[i] ? 10 : 0;
      etoile(ctx, VW / 2 - 26 + i * 26, 35, 10, 4.2); ctx.fill(); ctx.shadowBlur = 0;
    }
    lab('VIES', VW - 200, 8);
    ctx.fillStyle = '#ff4fb8'; ctx.beginPath(); const hx = VW - 192, hy = 33; ctx.moveTo(hx, hy + 8); ctx.bezierCurveTo(hx - 12, hy, hx - 8, hy - 10, hx, hy - 4); ctx.bezierCurveTo(hx + 8, hy - 10, hx + 12, hy, hx, hy + 8); ctx.fill();
    val('× ' + vies, VW - 176, 22);
    lab('TEMPS', VW - 20, 8, 'right'); val(String(Math.max(0, tempsReste)), VW - 20, 22, 'right', tempsReste <= 60 ? '#ff4fb8' : '#eef0ff');
    if (boss) {
      const w = 320, x = VW / 2 - w / 2, y = VH - 34;
      ctx.fillStyle = 'rgba(5,4,13,.7)'; rr(ctx, x - 8, y - 22, w + 16, 40, 8); ctx.fill();
      lab(`${boss.mini ? 'MINI-BOSS · ' : ''}${boss.nom}${boss.phase2 ? ' · PHASE 2' : ''}`, VW / 2, y - 18, 'center');
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, x, y, w, 8, 4); ctx.fill();
      ctx.fillStyle = boss.c; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; rr(ctx, x, y, Math.max(0, w * boss.pv / boss.pvMax), 8, 4); ctx.fill(); ctx.shadowBlur = 0;
    }
    if (annonce && etat !== 'menu') {
      annonce.vie--; if (annonce.vie <= 0) annonce = null;
      else {
        const a = clamp(Math.min(annonce.vie / 30, (220 - annonce.vie) / 15), 0, 1);
        ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(30,20,5,.85)'; rr(ctx, VW / 2 - 200, 70, 400, 46, 23); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = '16px Audiowide, sans-serif'; ctx.fillStyle = '#ffd166'; ctx.fillText(`🏆 SUCCÈS : ${annonce.t.toUpperCase()}`, VW / 2, 94); ctx.globalAlpha = 1;
      }
    }
    if (banniere > 0 && etat === 'jeu') {
      const a = Math.min(1, banniere / 30, (170 - banniere) / 20 + .2);
      ctx.globalAlpha = clamp(a, 0, 1); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(5,4,13,.6)'; rr(ctx, VW / 2 - 270, 200, 540, 110, 16); ctx.fill();
      ctx.font = '15px Audiowide, sans-serif'; ctx.fillStyle = MONDES[monde].herbe; ctx.fillText(`MONDE ${monde + 1} · ${MONDES[monde].nom}${MONDES[monde].gravite ? ' · FAIBLE GRAVITÉ' : ''}${MODE.expert ? ' · EXPERT' : ''}`, VW / 2, 232);
      ctx.font = '30px Audiowide, sans-serif'; ctx.fillStyle = '#eef0ff'; ctx.shadowColor = MONDES[monde].herbe; ctx.shadowBlur = 16;
      ctx.fillText(`${nomNiveau(idxCourant())}  ${MONDES[monde].niveaux[niv].toUpperCase()}`, VW / 2, 274); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function dessiner() {
    if (etat === 'carte') { dessinerCarte(); return; }
    if (etat === 'fin') { dessinerFinJeu(); return; }
    ctx.save();
    if (secousse > .5) ctx.translate(rnd(-secousse, secousse), rnd(-secousse, secousse));
    if (!N) { ctx.fillStyle = '#05040d'; ctx.fillRect(0, 0, VW, VH); ctx.restore(); return; }
    dessinerFond();
    dessinerDecorsNiveau();
    dessinerTuiles();
    for (const e of N.ents) {
      if (e.type === 'item') dessinerItem(e);
      else if (e.type === 'grande') {
        const x = e.x - camX + 15, y = e.y + 15; if (x < -40 || x > VW + 40) continue;
        ctx.save(); ctx.translate(x, y);
        ctx.globalAlpha = .35; ctx.rotate(temps * .02); ctx.fillStyle = '#ffd166'; etoile(ctx, 0, 0, 26, 6, 8); ctx.fill(); ctx.rotate(-temps * .02); ctx.globalAlpha = 1;
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 20; const gr = ctx.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(1, '#ffb020');
        ctx.fillStyle = gr; etoile(ctx, 0, 0, 17, 7.5); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#5a3a00'; ctx.fillRect(-4, -4, 2.5, 5); ctx.fillRect(2, -4, 2.5, 5); ctx.restore();
      } else if (e.piege) dessinerPiege(e);
      else if (e.etat) dessinerEnnemi(e);
    }
    if (boss) dessinerBoss();
    for (const p of projectiles) dessinerProjectile(p);
    for (const p of plasmas) {
      ctx.fillStyle = '#ff6a1a'; ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(p.x - camX, p.y, 7, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(p.x - camX, p.y, 3.5, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
    }
    if (etat !== 'menu') dessinerJoueur();
    for (const p of particules) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vie));
      if (p.piece) dessinerPiece(p.x - camX, p.y);
      else if (p.bloc) { ctx.save(); ctx.translate(p.x - camX, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-8, -8, 16, 16); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-8, 2, 16, 2); ctx.restore(); }
      else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x - camX, p.y, p.t * Math.max(.3, p.vie), 0, 6.29); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const t of textes) {
      ctx.globalAlpha = Math.min(1, t.vie * 2); ctx.font = `${t.taille}px Audiowide, sans-serif`; ctx.fillStyle = t.c; ctx.shadowColor = t.c; ctx.shadowBlur = 10;
      ctx.fillText(t.t, t.x - camX, t.y);
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * .5})`; ctx.fillRect(-20, -20, VW + 40, VH + 40); }
    ctx.restore();
    if (etat !== 'menu') dessinerHUD();
  }

  // ===================== BOUCLE =====================
  let dernier = performance.now(), cumul = 0;
  function boucle(t) {
    try {
      cumul += Math.min(100, t - dernier); dernier = t;
      lireManette();
      while (cumul >= PAS) { maj(); cumul -= PAS; }
      const voirTactile = tactileVu && etat === 'jeu';
      if (zoneTactile.hidden === voirTactile) zoneTactile.hidden = !voirTactile;
      dessiner();
    } catch (err) { console.error(err); }
    requestAnimationFrame(boucle);
  }
  // (pas d'accès au jeu depuis la console : ça évite de tricher sur les points et le classement)
  majAideBarre();
  aller('vAccueil');
  requestAnimationFrame(boucle);
}
