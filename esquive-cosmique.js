(() => {
  // ===================== RÉGLAGES =====================
  const W = 900, H = 600, PAS = 1000 / 60;
  const DUREE_ZONE = 30 * 60;
  const ZONES = [
    { nom: 'NÉBULEUSE D’ORION', boss: 'GARDIEN D’ORION', decor: 'galaxie', c1: [120, 60, 255], c2: [40, 160, 255], roche: [150, 135, 200] },
    { nom: 'CEINTURE DE ROCHES', boss: 'BROYEUR DE ROCHES', decor: 'planete', c1: [255, 140, 50], c2: [180, 60, 120], roche: [190, 140, 110] },
    { nom: 'TEMPÊTE SOLAIRE', boss: 'SOLEIL NOIR', decor: 'soleil', c1: [255, 80, 60], c2: [255, 200, 60], roche: [210, 110, 80] },
    { nom: 'ABYSSES GLACÉES', boss: 'SENTINELLE DE GLACE', decor: 'aurore', c1: [40, 220, 255], c2: [60, 255, 170], roche: [140, 190, 220] },
    { nom: 'CŒUR DU VIDE', boss: 'L’ŒIL DU VIDE', decor: 'vortex', c1: [255, 60, 200], c2: [120, 40, 255], roche: [190, 120, 200] },
  ];
  const MODES = {
    classique: { nom: 'CLASSIQUE', desc: '3 vies, zones et boss', c: '#46f2ff', vies: 3, mult: 1, boss: true, rang: true },
    chrono: { nom: 'CONTRE LA MONTRE', desc: '2 minutes, un choc coûte des points', c: '#ffd166', vies: 99, mult: 1, duree: 120 * 60, rang: true },
    unevie: { nom: 'UNE VIE', desc: 'Aucune seconde chance, points x2', c: '#ff4fb8', vies: 1, mult: 2, boss: true, rang: true },
    jour: { nom: 'DÉFI DU JOUR', desc: 'La même partie pour tous', c: '#5dff9b', vies: 3, mult: 1, boss: true, rang: true },
    rafale: { nom: 'RAFALE DE BOSS', desc: 'Que des boss, à la suite', c: '#ff8a3d', vies: 3, mult: 1, boss: true, rafale: true, rang: true },
    miroir: { nom: 'MIROIR', desc: 'Commandes parfois inversées, points x1,5', c: '#c9c3ff', vies: 3, mult: 1.5, boss: true, miroir: true, rang: true },
    zen: { nom: 'ZEN', desc: 'Rien ne te détruit, détends-toi', c: '#7cf7c9', vies: 99, mult: 1, zen: true },
    entrainement: { nom: 'ENTRAÎNEMENT', desc: 'Affronte le boss de ton choix', c: '#a3a7cf', vies: 99, mult: 1, boss: true, entrainement: true },
  };
  const VAISSEAUX = [
    { id: 'eclair', nom: 'ÉCLAIR', c: '#46f2ff', desc: 'Équilibré', vitesse: 1, rayon: 9, ruee: 120, dureeRuee: 14, cond: { record: 0 } },
    { id: 'faucon', nom: 'FAUCON', c: '#5dff9b', desc: 'Plus rapide', vitesse: 1.15, rayon: 9, ruee: 120, dureeRuee: 14, cond: { record: 10000 } },
    { id: 'ombre', nom: 'OMBRE', c: '#b28cff', desc: 'Plus petit', vitesse: 1.05, rayon: 7, ruee: 120, dureeRuee: 14, cond: { record: 25000 } },
    { id: 'phenix', nom: 'PHÉNIX', c: '#ffd166', desc: 'Ruée rapide', vitesse: 1.1, rayon: 8, ruee: 70, dureeRuee: 14, cond: { record: 50000 } },
    { id: 'spectre', nom: 'SPECTRE', c: '#c9c3ff', desc: 'Ruée plus longue', vitesse: 1.08, rayon: 8, ruee: 110, dureeRuee: 26, cond: { succes: 5 } },
    { id: 'nova', nom: 'NOVA', c: '#ff8a3d', desc: 'Bouclier à chaque vie', vitesse: 1.1, rayon: 8, ruee: 100, dureeRuee: 16, bouclier: true, cond: { succes: 10 } },
  ];
  const COULEURS = [
    { id: 'origine', nom: 'D’origine', niveau: 0 }, { id: 'rose', nom: 'Rose', c: '#ff4fb8', niveau: 1 }, { id: 'or', nom: 'Or', c: '#ffd166', niveau: 2 },
    { id: 'vert', nom: 'Vert', c: '#5dff9b', niveau: 3 }, { id: 'blanc', nom: 'Blanc', c: '#f4f6ff', niveau: 4 }, { id: 'arcenciel', nom: 'Arc-en-ciel', arc: true, niveau: 5 },
  ];
  const TRAINEES = [
    { id: 'classique', nom: 'Flamme', c: '#ffb46b', succes: 0 }, { id: 'plasma', nom: 'Plasma', c: '#46f2ff', succes: 2 },
    { id: 'etincelles', nom: 'Étincelles', c: '#ffd166', succes: 4 }, { id: 'arcenciel', nom: 'Arc-en-ciel', arc: true, succes: 8 },
  ];
  const TITRES = [
    { id: 'recrue', nom: 'Aucun' }, { id: 'froleur', nom: 'Frôleur', succes: 'froleur' }, { id: 'chasseur', nom: 'Chasseur de boss', succes: 'boss1' },
    { id: 'cassecou', nom: 'Casse-cou', succes: 'cassecou' }, { id: 'explorateur', nom: 'Explorateur du vide', succes: 'zone5' },
    { id: 'nettoyeur', nom: 'Nettoyeur', succes: 'nettoyeur' }, { id: 'zen', nom: 'Maître zen', succes: 'zen' }, { id: 'fidele', nom: 'Pilote fidèle', succes: 'missions10' },
    { id: 'legende', nom: 'Légende des étoiles', succes: 'score100' }, { id: 'vainqueur', nom: 'Vainqueur du Vide', succes: 'vainqueur' },
    { id: 'mystere', nom: 'Pilote mystère', succes: 'kamikaze' },
  ];
  const CADRES = [
    { id: 'aucun', nom: 'Aucun', niveau: 0 }, { id: 'bronze', nom: 'Bronze', c: '#e3a173', niveau: 1 }, { id: 'argent', nom: 'Argent', c: '#d4dbef', niveau: 2 },
    { id: 'or', nom: 'Or', c: '#ffd166', niveau: 3 }, { id: 'neon', nom: 'Néon', c: '#46f2ff', lueur: true, niveau: 4 },
    { id: 'cosmique', nom: 'Cosmique', c: '#ff4fb8', lueur: true, succes: 'vainqueur' },
  ];
  const NIVEAUX = [['CADET', 0], ['PILOTE', 300], ['AS', 800], ['COMMANDANT', 1600], ['AMIRAL', 3000], ['LÉGENDE', 5000]];
  const BONUS = {
    bouclier: { nom: 'BOUCLIER', c: '#46f2ff', l: 'B', desc: 'Absorbe un choc.' },
    ralenti: { nom: 'RALENTI', c: '#9d7bff', l: 'R', duree: 300, desc: 'Le temps ralentit 5 s.' },
    aimant: { nom: 'AIMANT', c: '#ffd166', l: 'A', duree: 480, desc: 'Les étoiles viennent à toi 8 s.' },
    laser: { nom: 'LASER', c: '#ff4fb8', l: 'L', duree: 360, desc: 'Tir automatique 6 s : détruit roches et ennemis, abîme les boss.' },
    vie: { nom: 'VIE EN PLUS', c: '#5dff9b', l: '+1', desc: 'Une vie en plus (5 au maximum).' },
    bombe: { nom: 'BOMBE', c: '#ff8a3d', l: 'X', desc: 'Nettoie tout l’écran et frappe le boss.' },
    double: { nom: 'DOUBLE SCORE', c: '#ffffff', l: 'x2', duree: 480, desc: 'Tous les points comptent double 8 s.' },
    mini: { nom: 'MINI-VAISSEAU', c: '#7cf7c9', l: 'm', duree: 480, desc: 'Ton vaisseau rétrécit 8 s.' },
    tele: { nom: 'TÉLÉPORTATION', c: '#c9c3ff', l: 'T', duree: 480, desc: 'Pendant 8 s, la ruée te téléporte et se recharge vite.' },
  };
  const AMELIO = [
    { id: 'ruee', nom: 'RÉACTEUR', desc: 'La ruée se recharge 15 % plus vite par niveau' },
    { id: 'bouclier', nom: 'BOUCLIER', desc: ['Un bouclier au départ', 'Un bouclier à chaque boss', 'Un bouclier à chaque nouvelle zone'] },
    { id: 'batterie', nom: 'BATTERIE', desc: 'Les bonus durent 25 % plus longtemps par niveau' },
    { id: 'radar', nom: 'RADAR', desc: 'Les bonus arrivent 15 % plus souvent par niveau' },
    { id: 'combo', nom: 'STABILISATEUR', desc: 'Le combo tient 25 % plus longtemps par niveau' },
  ];
  const COUTS = [150, 400, 900];
  const MISSIONS = [
    { id: 'froles', t: n => `Frôler ${n} obstacles`, n: 30, cle: 'froles' },
    { id: 'etoiles', t: n => `Ramasser ${n} étoiles`, n: 80, cle: 'etoiles' },
    { id: 'boss', t: n => `Vaincre ${n} boss`, n: 2, cle: 'boss' },
    { id: 'zone', t: n => `Atteindre la zone ${n}`, n: 3, cle: 'zone', max: true },
    { id: 'score', t: n => `Faire ${fmt(n)} points en une partie`, n: 10000, cle: 'score', max: true },
    { id: 'parties', t: n => `Jouer ${n} parties`, n: 3, cle: 'parties' },
    { id: 'ruees', t: n => `Utiliser ${n} ruées`, n: 25, cle: 'ruees' },
    { id: 'bonus', t: n => `Ramasser ${n} bonus`, n: 6, cle: 'bonus' },
    { id: 'ennemis', t: n => `Détruire ${n} ennemis au laser`, n: 8, cle: 'ennemis' },
    { id: 'combo', t: n => `Atteindre un combo x${n}`, n: 4, cle: 'multMax', max: true },
    { id: 'unevie', t: () => 'Jouer une partie en mode Une vie', n: 1, cle: 'unevie' },
    { id: 'rafale', t: () => 'Jouer une partie en Rafale de boss', n: 1, cle: 'rafale' },
  ];
  const SUCCES = [
    { id: 'premiere', nom: 'Premier décollage', desc: 'Jouer ta première partie', test: r => true },
    { id: 'froleur', nom: 'Frôleur', desc: '20 frôlés en une partie', test: r => r.froles >= 20 },
    { id: 'cassecou', nom: 'Casse-cou', desc: '50 frôlés en une partie', test: r => r.froles >= 50 },
    { id: 'zone3', nom: 'Explorateur', desc: 'Atteindre la zone 3', test: r => r.zone >= 3 },
    { id: 'zone5', nom: 'Cœur du vide', desc: 'Atteindre la zone 5', test: r => r.zone >= 5 },
    { id: 'combo5', nom: 'Combo stellaire', desc: 'Atteindre un combo x5', test: r => r.multMax >= 5 },
    { id: 'intouchable', nom: 'Intouchable', desc: 'Tenir 3 minutes sans être touché', test: r => r.sansChoc >= 180 * 60 },
    { id: 'boss1', nom: 'Chasseur de boss', desc: 'Vaincre un boss', test: r => r.boss >= 1 },
    { id: 'boss3', nom: 'Fléau des boss', desc: 'Vaincre 3 boss en une partie', test: r => r.boss >= 3 },
    { id: 'vainqueur', nom: 'Vainqueur du Vide', desc: 'Vaincre le boss final de la zone 5', test: r => r.final },
    { id: 'score25', nom: 'As du pilotage', desc: '25 000 points en une partie', test: r => r.score >= 25000 },
    { id: 'score100', nom: 'Légende des étoiles', desc: '100 000 points en une partie', test: r => r.score >= 100000 },
    { id: 'sansfilet', nom: 'Sans filet', desc: 'Zone 3 en mode Une vie', test: r => r.mode === 'unevie' && r.zone >= 3 },
    { id: 'chrono', nom: 'Sprinteur', desc: '15 000 points en Contre la montre', test: r => r.mode === 'chrono' && r.score >= 15000 },
    { id: 'rafale3', nom: 'Marathon de boss', desc: '3 boss vaincus en Rafale de boss', test: r => r.mode === 'rafale' && r.boss >= 3 },
    { id: 'miroir', nom: 'Tête à l’envers', desc: 'Zone 3 en mode Miroir', test: r => r.mode === 'miroir' && r.zone >= 3 },
    { id: 'zen', nom: 'Maître zen', desc: '150 étoiles en une partie Zen', test: r => r.mode === 'zen' && r.etoiles >= 150 },
    { id: 'quotidien', nom: 'Rendez-vous quotidien', desc: 'Jouer un défi du jour', test: r => r.mode === 'jour' },
    { id: 'bombe', nom: 'Table rase', desc: 'Utiliser une bombe', test: r => r.bombes >= 1 },
    { id: 'nettoyeur', nom: 'Nettoyeur', desc: 'Détruire 10 ennemis au laser en une partie', test: r => r.ennemis >= 10 },
    { id: 'noir', nom: 'Vision nocturne', desc: 'Traverser une zone sombre sans être touché', test: r => r.noirOk },
    { id: 'etoiles500', nom: 'Collectionneur', desc: '500 étoiles au total', test: (r, P) => P.stats.etoiles >= 500 },
    { id: 'habitue', nom: 'Habitué', desc: 'Jouer 25 parties', test: (r, P) => P.stats.parties >= 25 },
    { id: 'missions10', nom: 'Pilote fidèle', desc: 'Accomplir 10 missions', test: (r, P) => P.stats.missions >= 10 },
    { id: 'mecano', nom: 'Mécanicien', desc: 'Monter une amélioration au maximum', test: (r, P) => Object.values(P.amelio).some(n => n >= 3) },
    { id: 'flotte', nom: 'Flotte complète', desc: 'Débloquer les 6 vaisseaux', test: (r, P) => VAISSEAUX.every(v => debloque(v, P)) },
    { id: 'kamikaze', nom: 'Décollage raté', desc: 'Perdre une vie dans les 5 premières secondes', secret: true, test: r => r.chocRapide },
    { id: 'pacifiste', nom: 'Sans les mains', desc: 'Atteindre la zone 3 sans jamais utiliser la ruée', secret: true, test: r => r.zone >= 3 && r.ruees === 0 && r.mode !== 'zen' },
    { id: 'horizon', nom: 'Horizon des événements', desc: 'Frôler le cœur d’un trou noir', secret: true, test: r => r.horizon },
  ];

  const $ = id => document.getElementById(id);
  const cv = $('jeu'), ctx = cv.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * DPR; cv.height = H * DPR; ctx.scale(DPR, DPR);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const choisir = t => t[(Math.random() * t.length) | 0];
  const melange = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const fmt = n => Math.round(n).toLocaleString('fr-FR');
  const CALME = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  // Hasard du défi du jour : le même pour tout le monde ce jour-là
  const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function graine(txt) { let h = 1779033703; for (const c of String(txt)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let alea = Math.random;
  const A = (a, b) => a + alea() * (b - a);
  const AC = t => t[(alea() * t.length) | 0];

  // ===================== PROFIL =====================
  function lire(cle, defaut) { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  const profilVierge = () => ({ details: {}, historique: [], pseudo: '', xp: 0, poussiere: 0, records: { classique: 0, chrono: 0, unevie: 0, rafale: 0, miroir: 0 }, jour: { date: '', score: 0 },
    stats: { parties: 0, etoiles: 0, froles: 0, boss: 0, comboMax: 1, zoneMax: 1, temps: 0, missions: 0, ennemis: 0 }, succes: [],
    amelio: { ruee: 0, bouclier: 0, batterie: 0, radar: 0, combo: 0 }, missions: { date: '', liste: [] },
    vaisseau: 'eclair', couleur: 'origine', trainee: 'classique', titre: 'recrue', cadre: 'aucun' });
  function fusion(...sources) {
    const p = profilVierge();
    for (const src of sources) {
      if (!src) continue;
      for (const k of Object.keys(p)) if (src[k] !== undefined && src[k] !== null) p[k] = typeof p[k] === 'object' && !Array.isArray(p[k]) ? { ...p[k], ...src[k] } : src[k];
    }
    return p;
  }
  let P = profilVierge();
  let modeChoisi = lire('esquive.mode', 'classique'); if (!MODES[modeChoisi]) modeChoisi = 'classique';
  let bossChoisi = 0;
  const meilleurRecord = (p = P) => Math.max(0, ...Object.values(p.records || {}), (p.jour || {}).score || 0);
  function debloque(v, p = P) { return v.cond.record !== undefined ? meilleurRecord(p) >= v.cond.record : (p.succes || []).length >= v.cond.succes; }
  function niveau(xp) {
    let i = 0; while (i + 1 < NIVEAUX.length && xp >= NIVEAUX[i + 1][1]) i++;
    return { i, nom: NIVEAUX[i][0], min: NIVEAUX[i][1], max: i + 1 < NIVEAUX.length ? NIVEAUX[i + 1][1] : null };
  }
  function missionsDuJour() {
    if (P.missions.date !== aujourdhui() || !Array.isArray(P.missions.liste) || P.missions.liste.length !== 3) {
      const r = mulberry(graine('missions-' + aujourdhui())), pool = MISSIONS.map(m => m.id), liste = [];
      while (liste.length < 3) { const i = Math.floor(r() * pool.length); liste.push({ id: pool[i], prog: 0, fait: false }); pool.splice(i, 1); }
      P.missions = { date: aujourdhui(), liste };
    }
    return P.missions.liste;
  }

  // ===================== COMMANDES =====================
  const TOUCHES_DEF = { haut: 'z', bas: 's', gauche: 'q', droite: 'd', ruee: ' ' };
  let commandes = { ...TOUCHES_DEF, ...lire('esquive.touches', {}) };
  const ALIAS = { haut: ['arrowup', 'w'], bas: ['arrowdown'], gauche: ['arrowleft', 'a'], droite: ['arrowright'], ruee: [] };
  const nomTouche = k => ({ ' ': 'Espace', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' })[k] || (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1));

  // ===================== SON (synthétisé) =====================
  const Son = (() => {
    let ac = null, maitre = null, busMus = null, busEff = null, actif = lire('esquive.son', true), minuterie = null, pas = 0, tension = false;
    let volMus = lire('esquive.volMusique', 70), volEff = lire('esquive.volEffets', 80);
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AudioC = window.AudioContext || window.webkitAudioContext; if (!AudioC) return;
      try { ac = new AudioC(); } catch (e) { return; }
      maitre = ac.createGain(); maitre.gain.value = actif ? .45 : 0; maitre.connect(ac.destination);
      busMus = ac.createGain(); busMus.gain.value = volMus / 70; busMus.connect(maitre);
      busEff = ac.createGain(); busEff.gain.value = volEff / 80; busEff.connect(maitre);
    }
    function bip(f, d = .1, type = 'square', vol = .15, glisse = 0, delai = 0, bus = 'eff') {
      if (!ac || !actif) return;
      const t = ac.currentTime + delai, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * glisse), t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(bus === 'mus' ? busMus : busEff); o.start(t); o.stop(t + d + .03);
    }
    function bruit(d = .4, vol = .3, f0 = 3000, f1 = 100, bus = 'eff') {
      if (!ac || !actif) return;
      const n = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + d);
      g.gain.value = vol; s.buffer = buf; s.connect(f); f.connect(g); g.connect(bus === 'mus' ? busMus : busEff); s.start();
    }
    const GAMME = [[110, 130.8, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 123.5, 155.6]];
    let doux = false;
    function tic() {
      if (!ac || !actif) return;
      const acc = GAMME[Math.floor(pas / 16) % 4], i = pas % 16;
      if (doux) { if (i % 4 === 0) bip(acc[0], .9, 'sine', .05, 0, 0, 'mus'); bip(acc[i % 3] * 4, .4, 'sine', .015, 0, 0, 'mus'); pas++; return; }
      if (i % 2 === 0) bip(acc[0] / 2, .16, 'sawtooth', tension ? .07 : .05, 0, 0, 'mus');
      bip(acc[i % 3] * (i % 8 < 4 ? 4 : 8), .12, 'triangle', .022, 0, 0, 'mus');
      if (i % 4 === 0 || (tension && i % 2 === 0)) bruit(.05, .05, 8000, 3000, 'mus');
      pas++;
    }
    return {
      init,
      musique(on, calme = false) { clearInterval(minuterie); minuterie = null; doux = calme; if (on) { init(); minuterie = setInterval(tic, calme ? 190 : 125); } },
      tension(on) { tension = on; },
      basculer() { init(); actif = !actif; ecrire('esquive.son', actif); if (maitre) maitre.gain.setTargetAtTime(actif ? .45 : 0, ac.currentTime, .05); return actif; },
      get actif() { return actif; },
      get volumes() { return [volMus, volEff]; },
      reglerVolume(quoi, v) {
        if (quoi === 'mus') { volMus = v; ecrire('esquive.volMusique', v); if (busMus) busMus.gain.setTargetAtTime(v / 70, ac.currentTime, .05); }
        else { volEff = v; ecrire('esquive.volEffets', v); if (busEff) busEff.gain.setTargetAtTime(v / 80, ac.currentTime, .05); }
      },
      etoile: c => bip(880 * Math.pow(1.06, Math.min(c, 12)), .09, 'triangle', .12),
      frole: () => bip(1500, .05, 'sine', .08, 1.4),
      ruee: () => bruit(.25, .18, 5000, 400),
      tele: () => { bip(1800, .14, 'sine', .12, .3); bip(600, .14, 'sine', .08, 3, .05); },
      bonus: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, .1, 'triangle', .12, 0, i * .05)),
      choc: () => { bruit(.7, .4, 2500, 60); bip(180, .6, 'sawtooth', .14, .2); },
      bouclier: () => bip(700, .3, 'sine', .18, .4),
      laser: () => bip(1200, .05, 'square', .04, .5),
      boum: () => bruit(.25, .16, 2000, 200),
      bombe: () => { bruit(1.2, .5, 4000, 40); bip(90, 1, 'sawtooth', .16, .3); },
      zone: () => { bip(220, .8, 'sawtooth', .07, 4); bip(330, .8, 'triangle', .07, 4, .1); },
      alerte: () => bip(880, .07, 'square', .06),
      miroir: () => { bip(500, .3, 'triangle', .1, 2); bip(1000, .3, 'triangle', .1, .5, .15); },
      tir: () => bip(420, .06, 'square', .03, .6),
      boss: () => { bip(70, 1.2, 'sawtooth', .16, 1.6); bruit(1, .2, 400, 60); },
      bossMort: () => { bruit(1.4, .45, 3000, 40); [262, 330, 392, 523, 659].forEach((f, i) => bip(f, .25, 'square', .09, 0, .3 + i * .1)); },
      victoire: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => bip(f, .22, 'square', .08, 0, .4 + i * .13)),
      achat: () => [784, 988, 1319].forEach((f, i) => bip(f, .12, 'triangle', .12, 0, i * .06)),
      fin: () => [392, 330, 262, 196].forEach((f, i) => bip(f, .3, 'triangle', .14, 0, i * .18)),
      record: () => [523, 659, 784, 1047, 1319].forEach((f, i) => bip(f, .2, 'square', .08, 0, i * .1)),
    };
  })();
  const btnSon = $('btnSon');
  const majSon = () => { btnSon.textContent = Son.actif ? 'Son : activé' : 'Son : coupé'; };
  btnSon.onclick = () => { Son.basculer(); majSon(); };
  majSon();

  // ===================== DÉCOR =====================
  const couches = [0.25, 0.6, 1.2].map((v, k) => Array.from({ length: [110, 60, 28][k] }, () => ({ x: rnd(0, W), y: rnd(0, H), v, t: rnd(0, 6) })));
  let couleurA = ZONES[0].c1.slice(), couleurB = ZONES[0].c2.slice();
  const decors = {};
  function decorZone(i) {
    if (decors[i]) return decors[i];
    const c = document.createElement('canvas'); c.width = W + 80; c.height = H;
    const g = c.getContext('2d'), r = mulberry(i * 997 + 13), Z = ZONES[i];
    const pt = (x, y, s, col) => { g.fillStyle = col; g.fillRect(x, y, s, s); };
    if (Z.decor === 'galaxie') {
      const cx = 690, cy = 190;
      const coeur = g.createRadialGradient(cx, cy, 0, cx, cy, 70); coeur.addColorStop(0, 'rgba(255,240,220,.55)'); coeur.addColorStop(1, 'rgba(160,110,255,0)');
      g.fillStyle = coeur; g.beginPath(); g.ellipse(cx, cy, 120, 60, -.25, 0, 6.29); g.fill();
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 1600; k++) {
        const bras = k % 2, t = Math.pow(r(), .8) * 3.3, a = t * 1.9 + bras * Math.PI, rad = 10 + t * 50;
        const x = cx + Math.cos(a) * rad * 1.7 + (r() - .5) * 20, y = cy + Math.sin(a) * rad * .62 + (r() - .5) * 12;
        const xr = cx + (x - cx) * Math.cos(-.25) - (y - cy) * Math.sin(-.25), yr = cy + (x - cx) * Math.sin(-.25) + (y - cy) * Math.cos(-.25);
        pt(xr, yr, r() < .1 ? 2 : 1.3, r() < .5 ? `rgba(190,170,255,${.2 + r() * .4})` : `rgba(120,200,255,${.15 + r() * .35})`);
      }
    } else if (Z.decor === 'planete') {
      const cx = 740, cy = 470, R = 110;
      g.save(); g.translate(cx, cy); g.rotate(-.32);
      g.strokeStyle = 'rgba(255,190,130,.22)'; g.lineWidth = 14; g.beginPath(); g.ellipse(0, 0, R * 1.9, R * .45, 0, Math.PI, 2 * Math.PI); g.stroke();
      g.restore();
      const pl = g.createRadialGradient(cx - 40, cy - 40, 10, cx, cy, R); pl.addColorStop(0, '#ffcf9a'); pl.addColorStop(.55, '#b8612e'); pl.addColorStop(1, '#2a0f18');
      g.fillStyle = pl; g.globalAlpha = .75; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill();
      g.globalAlpha = .18; g.strokeStyle = '#ffe2c0'; g.lineWidth = 6;
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(cx, cy + k * 28, R * Math.sqrt(1 - Math.pow(k * 28 / R, 2)), 6, 0, 0, 6.29); g.stroke(); }
      g.globalAlpha = 1;
      g.save(); g.translate(cx, cy); g.rotate(-.32);
      g.strokeStyle = 'rgba(255,200,140,.4)'; g.lineWidth = 14; g.beginPath(); g.ellipse(0, 0, R * 1.9, R * .45, 0, 0, Math.PI); g.stroke();
      g.strokeStyle = 'rgba(255,230,200,.25)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, R * 2.15, R * .52, 0, 0, Math.PI); g.stroke();
      g.restore();
    } else if (Z.decor === 'soleil') {
      const cx = W + 80, cy = 130;
      const s = g.createRadialGradient(cx, cy, 0, cx, cy, 420); s.addColorStop(0, 'rgba(255,250,220,.9)'); s.addColorStop(.25, 'rgba(255,190,80,.55)'); s.addColorStop(.5, 'rgba(255,90,50,.18)'); s.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = s; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,170,80,.08)'; g.lineWidth = 3;
      for (let k = 0; k < 40; k++) { const a = Math.PI / 2 + r() * Math.PI, l = 200 + r() * 260; g.beginPath(); g.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.stroke(); }
    } else if (Z.decor === 'aurore') {
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 6; k++) {
        const y0 = 80 + k * 70 + r() * 30;
        g.strokeStyle = k % 2 ? 'rgba(60,255,170,.07)' : 'rgba(60,200,255,.07)'; g.lineWidth = 40 + r() * 40;
        g.shadowColor = k % 2 ? '#3cffaa' : '#3cc8ff'; g.shadowBlur = 40;
        g.beginPath(); g.moveTo(-50, y0); g.bezierCurveTo(250, y0 - 120 + r() * 80, 600, y0 + 120 - r() * 80, W + 50, y0 - 30); g.stroke();
      }
      g.shadowBlur = 0;
      for (let k = 0; k < 60; k++) pt(r() * W, r() * H, 2, 'rgba(200,255,255,.5)');
    } else {
      const cx = 640, cy = 300;
      const v = g.createRadialGradient(cx, cy, 0, cx, cy, 260); v.addColorStop(0, 'rgba(0,0,0,.9)'); v.addColorStop(.18, 'rgba(255,80,220,.25)'); v.addColorStop(1, 'rgba(120,40,255,0)');
      g.fillStyle = v; g.beginPath(); g.arc(cx, cy, 260, 0, 6.29); g.fill();
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 1400; k++) {
        const t = r(), a = t * 14 + (k % 3) * 2.1, rad = 40 + t * 240;
        pt(cx + Math.cos(a) * rad + (r() - .5) * 10, cy + Math.sin(a) * rad * .55 + (r() - .5) * 8, 1.5, k % 2 ? `rgba(255,90,220,${.1 + r() * .3})` : `rgba(150,110,255,${.1 + r() * .3})`);
      }
    }
    return (decors[i] = c);
  }
  let decorPrec = -1, transDecor = 1;
  function dessinerDecor(vitesse, t) {
    ctx.fillStyle = '#05040d'; ctx.fillRect(0, 0, W, H);
    const n1 = ctx.createRadialGradient(W * .25, H * .3, 0, W * .25, H * .3, 380);
    n1.addColorStop(0, rgb(couleurA, .3)); n1.addColorStop(1, rgb(couleurA, 0)); ctx.fillStyle = n1; ctx.fillRect(0, 0, W, H);
    const n2 = ctx.createRadialGradient(W * .8, H * .75, 0, W * .8, H * .75, 420);
    n2.addColorStop(0, rgb(couleurB, .24)); n2.addColorStop(1, rgb(couleurB, 0)); ctx.fillStyle = n2; ctx.fillRect(0, 0, W, H);
    const di = zone % ZONES.length, glisse = Math.min(60, (etat === 'menu' ? 0 : tZone) * .03);
    transDecor = Math.min(1, transDecor + .012);
    if (decorPrec >= 0 && transDecor < 1) { ctx.globalAlpha = 1 - transDecor; ctx.drawImage(decorZone(decorPrec), -60, 0); }
    ctx.globalAlpha = transDecor * .9; ctx.drawImage(decorZone(di), -glisse, 0); ctx.globalAlpha = 1;
    for (const c of couches) for (const s of c) {
      s.x -= s.v * vitesse; if (s.x < -20) { s.x = W + rnd(0, 40); s.y = rnd(0, H); }
      const a = .35 + .5 * Math.abs(Math.sin(t * .02 + s.t));
      ctx.strokeStyle = `rgba(230,235,255,${a * (s.v > 1 ? 1 : .7)})`; ctx.lineWidth = s.v > 1 ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.max(1, s.v * vitesse * 3), s.y); ctx.stroke();
    }
  }

  // ===================== ÉTAT =====================
  let etat = 'menu';
  let J = null, M = MODES.classique, modeJeu = 'classique', U = P.amelio;
  let objets = [], etoiles = [], bonusSol = [], tirs = [], particules = [], textes = [], alertes = [], balles = [], rayons = [];
  let temps = 0, tJeu = 0, tZone = 0, score = 0, combo = 0, tCombo = 0, secousse = 0, flash = 0, flashC = [255, 255, 255];
  let ralentiMort = 0, zone = 0, banniere = 0, prochain = {}, boss = null, phase = 'zone', evenement = null;
  let eff = {}, effMax = {}, miroir = { actif: 0, alerte: 0, prochain: 0 };
  let stats = {};

  function vaisseauActuel() { return VAISSEAUX.find(v => v.id === P.vaisseau && debloque(v)) || VAISSEAUX[0]; }
  function couleurVaisseau(v) {
    const c = COULEURS.find(x => x.id === P.couleur);
    if (!c || c.id === 'origine') return v.c;
    if (c.arc) return `hsl(${(temps * 3) % 360},100%,65%)`;
    return c.c;
  }
  const rayonJoueur = () => J.v.rayon * (eff.mini > 0 ? .55 : 1);
  const tempsCombo = () => Math.round(120 * (1 + .25 * U.combo));
  const rechargeRuee = () => eff.tele > 0 ? 25 : Math.round(J.v.ruee * (1 - .15 * U.ruee));

  function changerZone(nouvelle) {
    decorPrec = zone % ZONES.length; transDecor = 0;
    zone = nouvelle; tZone = 0; banniere = 150; evenement = null; Son.zone();
    if (U.bouclier >= 3 && J) J.bouclier = true;
  }

  function nouvellePartie() {
    if (etat === 'jeu' || etat === 'pause') abandonEsq();   // relancée en cours = abandon
    setTimeout(commencerSuiviEsq, 0);
    modeJeu = modeChoisi; M = MODES[modeJeu];
    alea = modeJeu === 'jour' ? mulberry(graine('esquive-' + aujourdhui())) : Math.random;
    U = modeJeu === 'jour' ? { ruee: 0, bouclier: 0, batterie: 0, radar: 0, combo: 0 } : P.amelio;
    const v = vaisseauActuel();
    J = { x: 160, y: H / 2, vx: 0, vy: 0, vies: M.vies, invincible: 90, bouclier: !!v.bouclier || U.bouclier >= 1, ruee: 0, recharge: 0, v, angle: 0, dernierChoc: 0 };
    objets = []; etoiles = []; bonusSol = []; tirs = []; particules = []; textes = []; alertes = []; balles = []; rayons = [];
    tJeu = 0; tZone = 0; score = 0; combo = 0; tCombo = 0; secousse = 0; flash = 0; ralentiMort = 0;
    eff = { ralenti: 0, aimant: 0, laser: 0, double: 0, mini: 0, tele: 0 }; effMax = { ...eff };
    zone = 0; banniere = 150; boss = null; phase = 'zone'; evenement = null; decorPrec = -1; transDecor = 1;
    miroir = { actif: 0, alerte: 0, prochain: Math.round(A(500, 700)) };
    if (M.entrainement || M.rafale) {
      zone = M.entrainement ? bossChoisi : 0; tZone = DUREE_ZONE - 150;
    }
    couleurA = ZONES[zone].c1.slice(); couleurB = ZONES[zone].c2.slice();
    prochain = { roche: 40, comete: 600, essaim: 900, etoile: 60, bonus: 480, mine: 900, chasseur: 700, trou: 1000 };
    stats = { etoiles: 0, froles: 0, boss: 0, multMax: 1, sansChoc: 0, chocs: 0, ruees: 0, bonus: 0, ennemis: 0, bombes: 0,
              final: false, noirOk: false, horizon: false, chocRapide: false, courbe: [0], marques: [] };
    etat = 'jeu'; afficherCalque(null);
    Son.init(); Son.musique(true, !!M.zen); Son.tension(false); Son.zone();
  }

  // ===================== CONTRÔLES =====================
  const touches = {};
  let attenteTouche = null;
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (attenteTouche) {
      e.preventDefault();
      const action = attenteTouche; attenteTouche = null;
      if (k === 'escape') { afficherOptions(); return; }
      if (['p', 'm', 'enter', 'tab'].includes(k)) { afficherOptions('Cette touche sert déjà (pause, son, menu…). Choisis-en une autre.'); return; }
      const autre = Object.keys(commandes).find(a => a !== action && commandes[a] === k);
      if (autre) commandes[autre] = commandes[action];
      commandes[action] = k; ecrire('esquive.touches', commandes);
      afficherOptions(autre ? 'Touches échangées.' : 'Touche enregistrée.'); return;
    }
    const enSaisie = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (etat === 'jeu' && (k.startsWith('arrow') || k === ' ')) e.preventDefault();
    if (k === 'm' && !enSaisie) { Son.basculer(); majSon(); return; }
    if ((k === 'p' || k === 'escape') && etat === 'jeu') { mettreEnPause(); return; }
    if ((k === 'p' || k === 'escape') && etat === 'pause') { reprendre(); return; }
    if (k === commandes.ruee && etat === 'jeu') { ruee(); return; }
    touches[k] = true;
  });
  addEventListener('keyup', e => { touches[e.key.toLowerCase()] = false; });
  const appui = action => touches[commandes[action]] || ALIAS[action].some(k => touches[k]);

  // tactile : joystick virtuel, bouton de ruée en bas à droite (le doigt seulement, jamais la souris)
  let tactile = false, joy = null;
  const versJeu = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    tactile = true;
    const p = versJeu(e);
    if (etat !== 'jeu') return;
    if (p.x > W * .72 && p.y > H * .55) { ruee(); return; }
    joy = { id: e.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sans conséquence */ }
  });
  cv.addEventListener('pointermove', e => {
    if (!joy || e.pointerId !== joy.id) return;
    const p = versJeu(e), dx = p.x - joy.ox, dy = p.y - joy.oy, d = Math.hypot(dx, dy), max = 60;
    joy.dx = d > max ? dx / d : dx / max; joy.dy = d > max ? dy / d : dy / max;
  });
  const lacher = e => { if (joy && e.pointerId === joy.id) joy = null; };
  cv.addEventListener('pointerup', lacher); cv.addEventListener('pointercancel', lacher);

  function directions() {
    const d = joy ? [joy.dx, joy.dy] : [(appui('droite') ? 1 : 0) - (appui('gauche') ? 1 : 0), (appui('bas') ? 1 : 0) - (appui('haut') ? 1 : 0)];
    return miroir.actif > 0 ? [-d[0], -d[1]] : d;
  }
  function ruee() {
    if (!J || J.recharge > 0) return;
    let [dx, dy] = directions();
    if (!dx && !dy) dx = 1;
    const d = Math.hypot(dx, dy), c = couleurVaisseau(J.v);
    stats.ruees++;
    if (eff.tele > 0) {
      for (let i = 0; i < 16; i++) particules.push({ x: J.x, y: J.y, vx: rnd(-3, 3), vy: rnd(-3, 3), vie: 1, dec: .05, c: '#c9c3ff', t: rnd(2, 4) });
      J.x = Math.max(20, Math.min(W - 20, J.x + dx / d * 170)); J.y = Math.max(20, Math.min(H - 20, J.y + dy / d * 170));
      for (let i = 0; i < 16; i++) particules.push({ x: J.x, y: J.y, vx: rnd(-3, 3), vy: rnd(-3, 3), vie: 1, dec: .05, c: '#ffffff', t: rnd(2, 4) });
      J.invincible = Math.max(J.invincible, 20); J.recharge = rechargeRuee(); Son.tele(); return;
    }
    J.vx = dx / d * 17; J.vy = dy / d * 17; J.ruee = J.v.dureeRuee; J.recharge = rechargeRuee();
    for (let i = 0; i < 18; i++) particules.push({ x: J.x, y: J.y, vx: rnd(-2, 2) - dx * 3, vy: rnd(-2, 2) - dy * 3, vie: 1, dec: .04, c, t: rnd(2, 4) });
    Son.ruee();
  }

  // ===================== MENUS =====================
  const calques = { menu: $('menu'), pause: $('pause'), fin: $('fin') };
  const VUES = ['vAccueil', 'vJouer', 'vClassement', 'vProfil', 'vStats', 'vSucces', 'vPerso', 'vHangar', 'vOptions', 'vAide'];
  function afficherCalque(nom) { for (const [k, el] of Object.entries(calques)) el.hidden = k !== nom; }
  function aller(id) {
    attenteTouche = null;
    if (id === 'vJouer' && !uid) { id = 'vProfil'; $('msgProfil').textContent = 'Connecte-toi ou crée un compte pour jouer.'; }
    else $('msgProfil').textContent = '';
    for (const v of VUES) $(v).hidden = v !== id;
    afficherCalque('menu');
    ({ vAccueil: afficherAccueil, vJouer: afficherJouer, vClassement: afficherClassement, vProfil: afficherProfil, vSucces: afficherSucces,
       vPerso: afficherPerso, vStats: afficherStatsEsq, vHangar: afficherHangar, vOptions: afficherOptions, vAide: afficherAide })[id]();
    const b = $(id).querySelector('button:not(:disabled), input'); if (b) b.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-aller]').forEach(b => b.addEventListener('click', () => aller(b.dataset.aller)));
  function mettreEnPause() { etat = 'pause'; Son.musique(false); afficherCalque('pause'); $('btnReprendre').focus(); }
  function reprendre() { etat = 'jeu'; Son.musique(true, !!M.zen); afficherCalque(null); }
  $('btnLancer').onclick = nouvellePartie; $('btnRejouer').onclick = nouvellePartie;
  $('btnReprendre').onclick = reprendre;
  $('btnTerminer').onclick = () => { etat = 'jeu'; finPartie(M.zen ? 'BELLE BALADE !' : 'PARTIE TERMINÉE'); };
  $('btnQuitter').onclick = () => { abandonEsq(); etat = 'menu'; Son.musique(false); zone = 0; aller('vAccueil'); };
  $('btnMenuFin').onclick = () => { etat = 'menu'; zone = 0; decorPrec = -1; aller('vAccueil'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && etat === 'jeu') mettreEnPause(); });

  function dessinerVaisseau(c2, v, x, y, echelle = 1, flamme = 0, couleur = v.c) {
    c2.save(); c2.translate(x, y); c2.scale(echelle, echelle);
    if (flamme > 0) {
      const g = c2.createLinearGradient(-30 - flamme * 18, 0, -10, 0);
      g.addColorStop(0, 'rgba(255,120,60,0)'); g.addColorStop(.6, 'rgba(255,170,80,.8)'); g.addColorStop(1, '#fff3c4');
      c2.fillStyle = g; c2.beginPath(); c2.moveTo(-10, -5); c2.lineTo(-30 - flamme * 18, 0); c2.lineTo(-10, 5); c2.fill();
    }
    c2.shadowColor = couleur; c2.shadowBlur = 16; c2.fillStyle = couleur; c2.strokeStyle = '#ffffff'; c2.lineWidth = 1.5;
    c2.beginPath();
    if (v.id === 'faucon') { c2.moveTo(22, 0); c2.lineTo(-6, -16); c2.lineTo(-12, -6); c2.lineTo(-8, 0); c2.lineTo(-12, 6); c2.lineTo(-6, 16); }
    else if (v.id === 'ombre') { c2.moveTo(18, 0); c2.lineTo(-10, -10); c2.lineTo(-4, 0); c2.lineTo(-10, 10); }
    else if (v.id === 'phenix') { c2.moveTo(20, 0); c2.lineTo(2, -6); c2.lineTo(-10, -18); c2.lineTo(-6, -4); c2.lineTo(-12, 0); c2.lineTo(-6, 4); c2.lineTo(-10, 18); c2.lineTo(2, 6); }
    else if (v.id === 'spectre') { c2.moveTo(20, 0); c2.quadraticCurveTo(0, -18, -12, -14); c2.lineTo(-6, 0); c2.lineTo(-12, 14); c2.quadraticCurveTo(0, 18, 20, 0); }
    else if (v.id === 'nova') { c2.moveTo(22, 0); c2.lineTo(6, -8); c2.lineTo(-4, -16); c2.lineTo(-12, -12); c2.lineTo(-8, 0); c2.lineTo(-12, 12); c2.lineTo(-4, 16); c2.lineTo(6, 8); }
    else { c2.moveTo(20, 0); c2.lineTo(-10, -12); c2.lineTo(-5, 0); c2.lineTo(-10, 12); }
    c2.closePath(); c2.fill(); c2.shadowBlur = 0; c2.globalAlpha = .7; c2.stroke(); c2.globalAlpha = 1;
    c2.fillStyle = '#0b0820'; c2.beginPath(); c2.ellipse(5, 0, 5, 3, 0, 0, 6.29); c2.fill();
    c2.restore();
  }

  function afficherAccueil() {
    const q = $('qui'); q.textContent = '';
    if (P.pseudo) {
      q.append('Pilote ');
      const b = document.createElement('b'); b.textContent = P.pseudo; q.append(b);
      q.append(` · ${niveau(P.xp).nom} · record ${fmt(meilleurRecord())} · ${fmt(P.poussiere)} ✦`);
    } else q.textContent = 'Connecte-toi pour jouer et apparaître au classement';
    const bloc = $('missions'); bloc.textContent = '';
    const h = document.createElement('h3'); h.textContent = 'MISSIONS DU JOUR · 100 XP + 50 ✦ CHACUNE'; bloc.appendChild(h);
    for (const m of missionsDuJour()) {
      const d = MISSIONS.find(x => x.id === m.id); if (!d) continue;
      const l = document.createElement('div'); l.className = 'mission' + (m.fait ? ' fait' : '');
      const t = document.createElement('span'); t.textContent = (m.fait ? '✔ ' : '') + d.t(d.n);
      const p = document.createElement('span'); p.textContent = m.fait ? 'Fait' : `${fmt(Math.min(m.prog, d.n))} / ${fmt(d.n)}`;
      const b = document.createElement('div'); b.className = 'barre-xp'; const i = document.createElement('i'); i.style.width = Math.min(100, m.prog / d.n * 100) + '%'; b.appendChild(i);
      l.append(t, p, b); bloc.appendChild(l);
    }
  }

  function afficherJouer() {
    const bm = $('choixMode'); bm.textContent = '';
    for (const [id, m] of Object.entries(MODES)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'carte'; b.style.setProperty('--c', m.c);
      b.setAttribute('aria-pressed', String(modeChoisi === id));
      const t = document.createElement('b'); t.textContent = m.nom;
      const d = document.createElement('small'); d.textContent = m.desc;
      const rec = document.createElement('small'); rec.style.color = 'var(--texte)';
      rec.textContent = id === 'jour' ? (P.jour.date === aujourdhui() ? `Aujourd’hui : ${fmt(P.jour.score)}` : 'Pas encore joué')
        : m.rang ? `Record : ${fmt(P.records[id] || 0)}` : m.zen ? 'Sans classement' : 'Sans points';
      b.append(t, d, rec);
      b.onclick = () => { modeChoisi = id; ecrire('esquive.mode', id); afficherJouer(); };
      bm.appendChild(b);
    }
    $('blocBoss').hidden = modeChoisi !== 'entrainement';
    const bb = $('choixBoss'); bb.textContent = '';
    ZONES.forEach((Z, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pastille'; b.style.setProperty('--c', rgb(Z.c1));
      const ok = i === 0 || P.stats.zoneMax > i;
      b.disabled = !ok; b.setAttribute('aria-pressed', String(bossChoisi === i));
      const pt = document.createElement('i'); b.append(pt, ok ? (Z.boss.charAt(0) + Z.boss.slice(1).toLowerCase()).replace('orion', 'Orion').replace('vide', 'Vide') : `Zone ${i + 1} à atteindre`);
      b.onclick = () => { bossChoisi = i; afficherJouer(); };
      bb.appendChild(b);
    });
    if (bossChoisi > 0 && P.stats.zoneMax <= bossChoisi) bossChoisi = 0;
    const bv = $('choixVaisseau'); bv.textContent = '';
    for (const v of VAISSEAUX) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'carte'; b.style.setProperty('--c', v.c);
      const ok = debloque(v);
      b.disabled = !ok; b.setAttribute('aria-pressed', String(vaisseauActuel().id === v.id));
      const c = document.createElement('canvas'); c.width = 128; c.height = 88; const c2 = c.getContext('2d'); c2.scale(2, 2);
      dessinerVaisseau(c2, v, 34, 22, 1, ok ? .6 : 0, ok ? couleurVaisseau(v) : '#5a5f80');
      const nom = document.createElement('b'); nom.textContent = v.nom;
      const d = document.createElement('small');
      d.textContent = ok ? v.desc : v.cond.record !== undefined ? `Record ${fmt(v.cond.record)}` : `${v.cond.succes} succès`;
      b.append(c, nom, d);
      b.onclick = () => { P.vaisseau = v.id; sauverProfil(true); afficherJouer(); };
      bv.appendChild(b);
    }
  }

  // ===================== PROFIL, CLASSEMENT PARTAGÉ =====================
  const FIREBASE_CONFIG = { apiKey: 'AIzaSyBr4kWih_MQX67NtFTJ2hNZSeQ-cherHog', authDomain: 'jeux-matixxs.firebaseapp.com', projectId: 'jeux-matixxs', storageBucket: 'jeux-matixxs.firebasestorage.app', messagingSenderId: '996073941478', appId: '1:996073941478:web:cc76beddcd6949ae3ace27' };
const COLL = 'esquive_joueurs';
let partage = false, dbRef = null, auth = null, uid = null, classement = [], ecriture = Promise.resolve(), pseudoEnAttente = null;
// Le pseudo sert d'identifiant : il est transformé en adresse technique, jamais affichée
const courriel = p => 'j-' + p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '_') + '@joueurs.jeux-matixxs.fr';
function sauverProfil(distant) {
  if (!uid) return;
  ecrire('esquive.profil.' + uid, P);
  if (distant && dbRef && P.pseudo) {
    const ligne = JSON.parse(JSON.stringify({ ...P, maj: Date.now() }));
    ecriture = ecriture.then(() => dbRef.collection(COLL).doc(uid).set(ligne)).catch(() => { $('msgProfil').textContent = 'Impossible d’enregistrer en ligne pour le moment.'; });
  }
}
const msgCompte = t => { $('msgProfil').textContent = t; };
const ERREURS = {
  'auth/invalid-credential': 'Pseudo ou mot de passe incorrect.', 'auth/wrong-password': 'Pseudo ou mot de passe incorrect.', 'auth/user-not-found': 'Ce compte n’existe pas. Clique sur « Créer un compte ».',
  'auth/email-already-in-use': 'Ce pseudo est déjà pris, choisis-en un autre.', 'auth/weak-password': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/password-does-not-meet-requirements': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/admin-restricted-operation': 'Les inscriptions sont fermées pour le moment.',
  'auth/too-many-requests': 'Trop d’essais. Attends un peu avant de réessayer.', 'auth/network-request-failed': 'Pas de connexion internet.',
};
function majCompte() {
  const co = !!uid;
  $('formPseudo').hidden = co; $('compteConnecte').hidden = !co;
  $('nomConnecte').textContent = co ? P.pseudo : '';
  if (!co) { $('zoneNouveauPseudo').hidden = true; $('btnModifPseudo').hidden = false; }
}
function rafraichir() {
  if (!$('vProfil').hidden) afficherProfil();
  if (!$('vAccueil').hidden) afficherAccueil();
  if (!$('vClassement').hidden) afficherClassement();
}
async function compte(inscription) {
  const p = $('pseudo').value.replace(/\s+/g, ' ').trim(), m = $('mdp').value;
  if (p.length < 2) return msgCompte('Ton pseudo doit faire au moins 2 caractères.');
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) return msgCompte('Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».');
  if (m.length < 8) return msgCompte('Le mot de passe doit faire au moins 8 caractères.');
  if (!auth) return msgCompte('Connexion impossible pour le moment. Vérifie ta connexion internet et recharge la page.');
  msgCompte(inscription ? 'Création du compte…' : 'Connexion…');
  try {
    if (inscription) {
      // 1 compte par personne : un seul compte peut être créé sur cet appareil (commun aux deux jeux)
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
const AUTRES_COLL = ['pong_joueurs', 'saut_joueurs']; // collections des autres jeux qui partagent le même compte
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
    const ligne = JSON.parse(JSON.stringify({ ...P, maj: Date.now() }));
    const tache = ecriture.then(() => dbRef.collection(COLL).doc(uid).set(ligne));
    ecriture = tache.catch(() => {});
    await tache;
  } catch (e) {
    console.error(e); P.pseudo = ancien; msgCompte('Impossible de changer de pseudo pour le moment, réessaie plus tard.'); return;
  }
  ecrire('esquive.profil.' + uid, P);
  // même pseudo dans les autres jeux, si le compte y a déjà joué
  for (const c of AUTRES_COLL) {
    try { const ref = dbRef.collection(c).doc(uid), s = await ref.get(); if (s.exists) await ref.update({ pseudo: p, maj: Date.now() }); }
    catch (e) { console.error(e); }
  }
  auth.currentUser.updateProfile({ displayName: p }).catch(() => {});
  ouvrirChangePseudo(false); majCompte(); rafraichir();
  msgCompte('Pseudo changé : « ' + ancien + ' » devient « ' + p + ' ». Pour te connecter, garde ton pseudo de départ.');
}
$('btnModifPseudo').onclick = () => ouvrirChangePseudo(true);
$('btnAnnulerPseudo').onclick = () => { ouvrirChangePseudo(false); msgCompte(''); };
$('btnValiderPseudo').onclick = () => changerPseudo();
$('nouveauPseudo').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); changerPseudo(); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ouvrirChangePseudo(false); }
});
function afficherProfil() {
    majCompte();
    const nv = niveau(P.xp);
    $('nivNom').textContent = nv.nom;
    $('nivTexte').textContent = nv.max ? `Niveau ${nv.i + 1} · ${fmt(P.xp)} / ${fmt(nv.max)} XP` : `Niveau max · ${fmt(P.xp)} XP`;
    $('nivBarre').style.width = (nv.max ? Math.min(100, (P.xp - nv.min) / (nv.max - nv.min) * 100) : 100) + '%';
    const s = P.stats, t = Math.floor(s.temps / 60);
    const cases = [['Parties', fmt(s.parties)], ['Meilleur score', fmt(meilleurRecord())], ['Zone max', s.zoneMax], ['Combo max', 'x' + s.comboMax],
                   ['Étoiles', fmt(s.etoiles)], ['Boss vaincus', fmt(s.boss)], ['Missions', fmt(s.missions)], ['Temps de vol', `${Math.floor(t / 60)} min`]];
    const g = $('grilleStats'); g.textContent = '';
    for (const [n, v] of cases) { const d = document.createElement('div'); d.className = 'stat'; const b = document.createElement('b'); b.textContent = v; const sp = document.createElement('span'); sp.textContent = n; d.append(b, sp); g.appendChild(d); }
    $('btnSucces').textContent = `Succès (${P.succes.length} / ${SUCCES.length})`;
  }
  function afficherSucces() {
    const g = $('grilleSucces'), faits = new Set(P.succes); g.textContent = '';
    for (const x of SUCCES) {
      const ok = faits.has(x.id), cache = x.secret && !ok;
      const d = document.createElement('div'); d.className = 'succes' + (ok ? ' ok' : '');
      const b = document.createElement('b'); b.textContent = (ok ? '★ ' : '☆ ') + (cache ? '???' : x.nom);
      const sp = document.createElement('span'); sp.textContent = cache ? 'Succès secret' : x.desc; d.append(b, sp); g.appendChild(d);
    }
    $('noteSucces').textContent = `${faits.size} sur ${SUCCES.length} · ils débloquent des vaisseaux, des traînées et des titres`;
  }
  function afficherPerso() {
    const nvi = niveau(P.xp).i, ns = P.succes.length, a = id => P.succes.includes(id);
    const remplir = (boite, liste, cle, ok, cond, couleur) => {
      boite.textContent = '';
      for (const it of liste) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pastille';
        b.style.setProperty('--c', couleur(it));
        const libre = ok(it); b.disabled = !libre; b.setAttribute('aria-pressed', String(P[cle] === it.id));
        const i = document.createElement('i'); if (it.arc) i.style.background = 'conic-gradient(#ff4f6e,#ffd166,#5dff9b,#46f2ff,#b28cff,#ff4f6e)';
        b.append(i, it.nom);
        if (!libre) { const s = document.createElement('small'); s.textContent = cond(it); b.append(s); }
        b.onclick = () => { P[cle] = it.id; sauverProfil(true); Son.init(); Son.bonus(); afficherPerso(); };
        boite.appendChild(b);
      }
    };
    const nomSucces = id => { const s = SUCCES.find(x => x.id === id); return s.secret ? 'succès secret' : `succès « ${s.nom} »`; };
    remplir($('choixCouleur'), COULEURS, 'couleur', it => nvi >= it.niveau, it => `niveau ${NIVEAUX[it.niveau][0].toLowerCase()}`, it => it.arc ? '#c08cff' : (it.c || vaisseauActuel().c));
    remplir($('choixTrainee'), TRAINEES, 'trainee', it => ns >= it.succes, it => `${it.succes} succès`, it => it.arc ? '#c08cff' : it.c);
    remplir($('choixTitre'), TITRES, 'titre', it => !it.succes || a(it.succes), it => nomSucces(it.succes), () => '#ffd166');
    remplir($('choixCadre'), CADRES, 'cadre', it => it.succes ? a(it.succes) : nvi >= it.niveau,
      it => it.succes ? nomSucces(it.succes) : `niveau ${NIVEAUX[it.niveau][0].toLowerCase()}`, it => it.c || '#5a5f80');
  }

  function afficherHangar(message) {
    $('soldeHangar').textContent = `${fmt(P.poussiere)} ✦`;
    const l = $('listeHangar'); l.textContent = '';
    for (const a of AMELIO) {
      const n = P.amelio[a.id] || 0;
      const d = document.createElement('div'); d.className = 'amelio';
      const txt = document.createElement('div'); const b = document.createElement('b'); b.textContent = a.nom;
      const s = document.createElement('small'); s.textContent = Array.isArray(a.desc) ? (n < 3 ? 'Prochain niveau : ' + a.desc[n] : a.desc[2]) : a.desc;
      txt.append(b, s);
      const crans = document.createElement('div'); crans.className = 'crans'; crans.setAttribute('aria-label', `Niveau ${n} sur 3`);
      for (let k = 0; k < 3; k++) { const i = document.createElement('i'); if (k < n) i.className = 'on'; crans.appendChild(i); }
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bouton petit';
      if (n >= 3) { btn.textContent = 'Maximum'; btn.disabled = true; }
      else {
        btn.textContent = `Améliorer · ${fmt(COUTS[n])} ✦`; btn.disabled = P.poussiere < COUTS[n];
        btn.onclick = () => {
          if (P.poussiere < COUTS[n]) return;
          P.poussiere -= COUTS[n]; P.amelio[a.id] = n + 1; Son.init(); Son.achat();
          let extra = '';
          if (!P.succes.includes('mecano') && P.amelio[a.id] >= 3) { P.succes.push('mecano'); extra = ' Succès débloqué : Mécanicien !'; }
          sauverProfil(true); afficherHangar(`${a.nom.charAt(0) + a.nom.slice(1).toLowerCase()} amélioré au niveau ${n + 1} !${extra}`);
        };
      }
      d.append(txt, crans, btn); l.appendChild(d);
    }
    $('msgHangar').textContent = message || '';
  }

  const ONGLETS = {
    classique: { nom: 'Classique', val: r => (r.records || {}).classique || 0 },
    chrono: { nom: 'Contre la montre', val: r => (r.records || {}).chrono || 0 },
    unevie: { nom: 'Une vie', val: r => (r.records || {}).unevie || 0 },
    rafale: { nom: 'Rafale de boss', val: r => (r.records || {}).rafale || 0 },
    miroir: { nom: 'Miroir', val: r => (r.records || {}).miroir || 0 },
    jour: { nom: 'Défi du jour', val: r => (r.jour && r.jour.date === aujourdhui()) ? r.jour.score : 0 },
    niveau: { nom: 'Niveau', val: r => r.xp || 0, xp: true },
  };
  let onglet = 'classique';
  function afficherClassement() {
    const bo = $('onglets'); bo.textContent = '';
    for (const [id, o] of Object.entries(ONGLETS)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'onglet'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(id === onglet)); b.textContent = o.nom;
      b.onclick = () => { onglet = id; afficherClassement(); };
      bo.appendChild(b);
    }
    const O = ONGLETS[onglet], moiId = partage ? uid : 'moi';
    const liste = (partage ? classement : (P.pseudo ? [{ ...P, id: 'moi' }] : [])).filter(r => r.pseudo && O.val(r) > 0).sort((a, b) => O.val(b) - O.val(a)).slice(0, 30); // top 30 seulement
    const en = $('entete'); en.textContent = '';
    for (const t of ['#', 'Pilote', O.xp ? 'XP' : 'Score', 'Vaisseau']) { const th = document.createElement('th'); th.textContent = t; en.appendChild(th); }
    const tb = $('lignes'); tb.textContent = '';
    if (!liste.length) {
      const tr = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 4; td.className = 'vide';
      td.textContent = onglet === 'jour' ? 'Personne n’a encore joué le défi d’aujourd’hui.' : 'Personne n’est encore classé ici. Joue une partie !';
      tr.appendChild(td); tb.appendChild(tr);
    }
    liste.forEach((r, i) => {
      const tr = document.createElement('tr'); if (r.id === moiId) tr.className = 'moi';
      const rang = document.createElement('td'); rang.textContent = i + 1; if (i < 3) rang.className = 'rang' + (i + 1);
      const nom = document.createElement('td');
      const ps = document.createElement('span'); ps.className = 'pseudo'; ps.textContent = r.pseudo + (r.id === moiId ? ' (toi)' : '');
      const cad = CADRES.find(c => c.id === r.cadre);
      if (cad && cad.c) { ps.classList.add('cadre'); ps.style.borderColor = cad.c; if (cad.lueur) ps.style.boxShadow = `0 0 8px ${cad.c}`; }
      const tag = document.createElement('span'); tag.className = 'niv-tab';
      const ti = TITRES.find(t => t.id === r.titre);
      tag.textContent = (ti && ti.id !== 'recrue' ? ti.nom + ' · ' : '') + niveau(r.xp || 0).nom;
      nom.append(ps, tag);
      const sc = document.createElement('td'); sc.textContent = fmt(O.val(r));
      const va = document.createElement('td'); va.textContent = (VAISSEAUX.find(v => v.id === r.vaisseau) || VAISSEAUX[0]).nom;
      tr.append(rang, nom, sc, va); tb.appendChild(tr);
    });
    $('noteClassement').textContent = partage ? (onglet === 'jour' ? `Défi du ${aujourdhui().split('-').reverse().join('/')} : la même partie pour tout le monde.` : 'Top 30 des pilotes.')
                                              : 'Classement en ligne indisponible pour le moment (vérifie ta connexion internet).';
  }

  // ===================== OPTIONS ET AIDE =====================
  function afficherOptions(message) {
    const g = $('reglages'); g.textContent = '';
    const libelles = { haut: 'Monter', bas: 'Descendre', gauche: 'Reculer', droite: 'Avancer', ruee: 'Ruée' };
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
      r.onchange = () => { Son.init(); if (quoi === 'eff') Son.etoile(3); };
      g.append(l, r);
    }
    $('msgOptions').textContent = message || 'Les flèches marchent toujours, en plus de tes touches.';
    const ab = $('aideBarre'); ab.textContent = '';
    ab.append(Object.assign(document.createElement('b'), { textContent: nomTouche(commandes.ruee) }), ' ruée · ', Object.assign(document.createElement('b'), { textContent: 'P' }), ' pause · ', Object.assign(document.createElement('b'), { textContent: 'M' }), ' son');
  }
  $('btnDefaut').onclick = () => { commandes = { ...TOUCHES_DEF }; ecrire('esquive.touches', commandes); afficherOptions('Touches remises par défaut.'); };
  function afficherAide() {
    const g = $('grilleAide'); g.textContent = '';
    const section = t => { const h = document.createElement('h4'); h.textContent = t; g.appendChild(h); };
    const carte = (t, d, c) => { const x = document.createElement('div'); x.className = 'aide-carte'; const b = document.createElement('b'); b.textContent = t; if (c) b.style.color = c; x.append(b, d); g.appendChild(x); };
    const joli = s => s.charAt(0) + s.slice(1).toLowerCase();
    section('COMMANDES');
    carte('Bouger', `${nomTouche(commandes.haut)} ${nomTouche(commandes.gauche)} ${nomTouche(commandes.bas)} ${nomTouche(commandes.droite)} ou les flèches. Sur téléphone : glisse le doigt.`);
    carte('Ruée', `${nomTouche(commandes.ruee)} : une accélération qui te rend invincible un instant. Elle se recharge (cercle autour du vaisseau).`);
    carte('Pendant la partie', 'P ou Échap : pause (tu peux y terminer la partie) · M : couper le son.');
    section('MARQUER DES POINTS');
    carte('Étoiles', 'Enchaîne-les pour monter le combo (x2, x3…). Chacune donne aussi 1 poussière d’étoile ✦.', '#ffd166');
    carte('Frôlés', 'Passer tout près d’un obstacle sans le toucher rapporte des points.', '#46f2ff');
    carte('Zones et boss', 'Toutes les 30 s, un boss arrive. Survis jusqu’à ce que sa barre se vide (le laser l’accélère). Le boss de la zone 5 est le boss final, en 3 phases.', '#ff4fb8');
    section('MODES');
    for (const m of Object.values(MODES)) carte(joli(m.nom), m.desc + '.', m.c);
    section('ENNEMIS ET DANGERS');
    carte('Mines', 'Elles s’activent quand tu approches et explosent 1 s plus tard. Éloigne-toi vite !', '#ff8a3d');
    carte('Chasseurs', 'Petits vaisseaux rouges qui te suivent. Le laser les détruit.', '#ff5a5a');
    carte('Trous noirs', 'Ils t’attirent vers leur cœur. Ne t’en approche pas trop.', '#b28cff');
    carte('Comètes et murs', 'Une alerte rouge prévient les comètes. Les murs de débris ont un passage.', '#ff5a82');
    carte('Événements', 'Dès la zone 2, au milieu de la zone : pluie d’étoiles, tempête de roches ou zone sombre.', '#7cf7c9');
    section('BONUS');
    for (const b of Object.values(BONUS)) carte(joli(b.nom), b.desc, b.c);
    section('PROGRESSION');
    carte('Missions du jour', '3 missions chaque jour, sur l’accueil. Chacune rapporte 100 XP et 50 ✦.', '#5dff9b');
    carte('Hangar', 'Dépense ta poussière d’étoile pour améliorer ton vaisseau.', '#ffd166');
    carte('Niveaux et succès', 'Les niveaux débloquent couleurs et cadres ; les succès débloquent vaisseaux, traînées et titres. Certains succès sont secrets !', '#ff4fb8');
  }

  // ===================== APPARITIONS =====================
  function niveauDiff() { return zone + tZone / (DUREE_ZONE * 1.5); }
  function nouvelleRoche(y, taille, vitesse) {
    const r = taille || AC([14, 18, 24, 30, 38]);
    const forme = Array.from({ length: 11 }, (_, i) => ({ a: i / 11 * 6.283, k: A(.74, 1.08) }));
    const crateres = Array.from({ length: r > 20 ? 3 : 1 }, () => ({ a: A(0, 6.28), d: A(.15, .5), t: A(.14, .24) }));
    const tempete = evenement && evenement.type === 'tempete';
    objets.push({ type: 'roche', x: W + r + 10, y: y ?? A(20, H - 20), r, vx: -(vitesse || A(2.4, 4.4) * (1 + niveauDiff() * .12) * (tempete ? 1.3 : 1)), vy: A(-.6, .6) * (tempete ? 2.5 : 1),
                  rot: A(0, 6.28), vr: A(-.03, .03), forme, crateres, frole: false });
  }
  function apparitions() {
    const n = niveauDiff(), calme = phase === 'boss' || M.rafale || M.entrainement, zen = M.zen ? 1.6 : 1;
    const tempete = evenement && evenement.type === 'tempete' ? 2.6 : 1;
    if (!calme && --prochain.roche <= 0) { nouvelleRoche(); prochain.roche = Math.max(8, Math.round((A(30, 55) - n * 7) * zen / tempete)); }
    if (!calme && --prochain.comete <= 0) { alertes.push({ y: A(40, H - 40), t: 60 }); prochain.comete = Math.max(140, Math.round((A(420, 600) - n * 60) * zen)); }
    if (!calme && zone >= 1 && --prochain.essaim <= 0) {
      const trou = A(110, H - 110), v = A(3.2, 4) * (1 + n * .1);
      for (let y = 20; y < H; y += 44) if (Math.abs(y - trou) > 70) nouvelleRoche(y, 13, v);
      textes.push({ t: 'TROUVE LE PASSAGE', x: W / 2, y: 70, c: '#ff9d5c', vie: 1, taille: 20 });
      prochain.essaim = Math.max(420, Math.round(A(800, 1000) - n * 60));
    }
    if (!calme && tJeu > 900 && --prochain.mine <= 0) {
      objets.push({ type: 'mine', x: W + 20, y: A(50, H - 50), r: 11, vx: -A(1.4, 2), vy: 0, arm: 0, puls: 0 });
      prochain.mine = Math.round(A(520, 760) * zen / (1 + zone * .15));
    }
    if (!calme && zone >= 1 && --prochain.chasseur <= 0) {
      const nb = zone >= 3 ? 2 : 1;
      for (let k = 0; k < nb; k++) objets.push({ type: 'chasseur', x: W + 30 + k * 60, y: A(60, H - 60), r: 12, vx: -A(3, 3.6), vy: 0, frole: false });
      prochain.chasseur = Math.round(A(420, 620) * zen);
    }
    if (!calme && zone >= 2 && --prochain.trou <= 0) {
      objets.push({ type: 'trou', x: W + 60, y: A(110, H - 110), r: 20, vx: -1.3, vy: 0, rot: 0, frole: false });
      prochain.trou = Math.round(A(900, 1300) * zen);
    }
    const pluie = evenement && evenement.type === 'pluie';
    if (pluie && tJeu % 7 === 0) etoiles.push({ x: W + 20, y: A(30, H - 30), rot: A(0, 6) });
    if (--prochain.etoile <= 0) {
      const motif = AC(['ligne', 'vague', 'seule', 'seule']), y0 = A(60, H - 60), nb = motif === 'seule' ? 1 : 6;
      for (let i = 0; i < nb; i++) etoiles.push({ x: W + 20 + i * 34, y: motif === 'vague' ? y0 + Math.sin(i * .9) * 50 : y0, rot: A(0, 6) });
      prochain.etoile = Math.round(A(50, 90) * (phase === 'boss' ? 1.6 : 1) / (M.zen ? 1.5 : 1));
    }
    if (--prochain.bonus <= 0) {
      const types = J.vies < 3 && M.vies > 1 && M.vies < 99 && alea() < .22 ? ['vie'] : ['bouclier', 'ralenti', 'aimant', 'laser', 'bombe', 'double', 'mini', 'tele'];
      bonusSol.push({ type: AC(types), x: W + 30, y: A(60, H - 60), t: 0 });
      prochain.bonus = Math.round(A(560, 800) * (1 - .15 * U.radar));
    }
  }

  // ===================== BOSS =====================
  function arriveeBoss() {
    phase = 'boss'; Son.boss(); Son.tension(true);
    const final = zone === 4;
    const duree = Math.round((900 + zone * 150) * (final ? 1.5 : 1) * (M.rafale ? .8 : 1));
    boss = { x: W + 140, y: H / 2, vie: 1, duree, t: 0, motif: 0, tMotif: 0, angle: 0, flash: 0, mort: 0, final, phase: 1 };
    textes.push({ t: final ? '⚠ BOSS FINAL ⚠' : '⚠ BOSS ⚠', x: W / 2, y: H / 2 - 60, c: '#ff5a82', vie: 1.6, taille: 40 });
    secousse = CALME ? 0 : 10;
    if (U.bouclier >= 2) J.bouclier = true;
  }
  function tirerBoss(angle, v, c = '#ff5a82') { balles.push({ x: boss.x - 40, y: boss.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, c }); }
  function majBoss(tm) {
    const b = boss, Z = ZONES[zone % ZONES.length];
    b.t++;
    if (b.mort > 0) {
      b.mort--;
      if (b.mort % 6 === 0) { exploser(b.x + rnd(-60, 60), b.y + rnd(-60, 60), rgb(Z.c1), 30, 1.5); Son.boum(); }
      if (b.mort === 0) finBoss();
      return;
    }
    const ph = b.final ? (b.vie > .66 ? 1 : b.vie > .33 ? 2 : 3) : 1;
    if (ph !== b.phase) {
      b.phase = ph; Son.boss(); flash = .8; flashC = [255, 60, 120]; secousse = CALME ? 0 : 14;
      textes.push({ t: `PHASE ${ph} !`, x: W / 2, y: H / 2 - 60, c: '#ff5a82', vie: 1.3, taille: 36 });
    }
    const k = ph === 1 ? 1 : ph === 2 ? 1.35 : 1.6, v = (3.2 + Math.min(zone, 6) * .35) * (ph === 3 ? 1.15 : 1);
    b.x += ((W - 150) - b.x) * .03; b.y = H / 2 + Math.sin(b.t * .012 * k) * (H / 2 - 120); b.flash *= .85;
    b.vie -= tm / b.duree;
    if (b.x < W - 100) {
      const avant = b.tMotif; b.tMotif += tm * k;
      const passe = n => Math.floor(b.tMotif / n) !== Math.floor(avant / n);
      const m = b.motif % 4;
      if ((m === 0 || ph === 3) && passe(m === 0 ? 5 : 9)) { b.angle += .32; tirerBoss(Math.PI + Math.sin(b.angle) * 1.1, v); }
      if (m === 1 && passe(40)) { const a = Math.atan2(J.y - b.y, J.x - b.x + 40); for (let q = -2; q <= 2; q++) tirerBoss(a + q * .14, v * 1.3, '#ffd166'); Son.tir(); }
      if (m === 2 && passe(60)) { const dec = A(0, .4); for (let q = 0; q < 18; q++) tirerBoss(q / 18 * 6.283 + dec, v * .85, '#b28cff'); Son.tir(); }
      if (m === 3 && passe(200) === false && avant < 10 && b.tMotif >= 10) {
        const voies = [A(60, 200), A(240, 360), A(400, 540)];
        for (const y of voies.slice(0, zone > 1 || ph > 1 ? 3 : 2)) rayons.push({ y, t: 0 });
      }
      if (b.tMotif >= 200) { b.tMotif = 0; b.motif++; }
    }
    if (b.vie <= 0) { b.vie = 0; b.mort = b.final ? 100 : 60; balles = []; rayons = []; }
  }
  function finBoss() {
    const Z = ZONES[zone % ZONES.length];
    stats.boss++; stats.marques.push(stats.courbe.length);
    exploser(boss.x, boss.y, '#ffffff', 80, 2.4); exploser(boss.x, boss.y, rgb(Z.c1), 80, 2);
    if (boss.final) {
      stats.final = true; gagner(10000, boss.x, boss.y - 40, '#ffd166');
      textes.push({ t: 'VICTOIRE ! LE VIDE EST VAINCU', x: W / 2, y: H / 2 - 40, c: '#ffd166', vie: 2, taille: 30 });
      Son.victoire();
    } else {
      gagner(2000 * (zone + 1), boss.x, boss.y - 40, '#ffd166');
      textes.push({ t: `${Z.boss} VAINCU !`, x: W / 2, y: H / 2 - 40, c: '#ffd166', vie: 1.5, taille: 28 });
    }
    Son.bossMort(); Son.tension(false); flash = 1; flashC = [255, 230, 160]; secousse = CALME ? 0 : 20;
    for (let i = 0; i < 8; i++) etoiles.push({ x: boss.x + rnd(-40, 40), y: boss.y + rnd(-60, 60), rot: rnd(0, 6) });
    boss = null; phase = 'zone';
    if (M.entrainement) { tZone = -1e9; setTimeout(() => { if (etat === 'jeu') finPartie('BOSS VAINCU !'); }, 1500); return; }
    changerZone(zone + 1);
    if (M.rafale) tZone = DUREE_ZONE - 240;
  }

  // ===================== EFFETS =====================
  function exploser(x, y, c, n, f = 1) {
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(1, 6) * f; particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, dec: rnd(.015, .035), c, t: rnd(1.5, 4) }); }
  }
  function texte(t, x, y, c, taille = 22) { textes.push({ t, x, y, c, vie: 1, taille }); }
  function gagner(pts, x, y, c) {
    if (M.entrainement) return;
    const p = Math.round(pts * M.mult * (eff.double > 0 ? 2 : 1)); score += p;
    if (x !== undefined) texte(`+${fmt(p)}`, x, y, c, 18);
  }

  function toucher() {
    if (J.invincible > 0 || J.ruee > 0) return;
    if (M.zen) {
      combo = 0; J.invincible = 60; J.vx = -9; Son.bouclier(); stats.chocs++;
      exploser(J.x, J.y, '#7cf7c9', 25, 1); texte('OUPS !', J.x, J.y - 40, '#7cf7c9', 20); return;
    }
    stats.sansChoc = Math.max(stats.sansChoc, tJeu - J.dernierChoc); J.dernierChoc = tJeu; stats.chocs++;
    if (evenement) evenement.choc = true;
    if (J.bouclier) { J.bouclier = false; J.invincible = 60; Son.bouclier(); exploser(J.x, J.y, '#46f2ff', 40, 1.4); texte('BOUCLIER BRISÉ', J.x, J.y - 40, '#46f2ff', 20); return; }
    combo = 0; Son.choc(); exploser(J.x, J.y, couleurVaisseau(J.v), 70, 1.8); exploser(J.x, J.y, '#ffffff', 25, 1);
    secousse = CALME ? 0 : 18; flash = 1; flashC = [255, 80, 120]; ralentiMort = 40; J.invincible = 120;
    if (tJeu < 300) stats.chocRapide = true;
    if (modeJeu === 'chrono') { const perte = Math.min(score, 1000); score -= perte; texte(`-${fmt(perte)}`, J.x, J.y - 40, '#ff4fb8', 24); return; }
    if (M.entrainement) { texte('TOUCHÉ', J.x, J.y - 40, '#ff4fb8', 22); return; }
    J.vies--;
    if (J.vies <= 0) { finPartie(); return; }
    if (J.v.bouclier) J.bouclier = true;
    texte(J.vies === 1 ? 'DERNIÈRE VIE !' : `${J.vies} VIES`, J.x, J.y - 40, '#ff4fb8', 24);
  }

  function bombe(x, y) {
    stats.bombes++; Son.bombe(); flash = 1; flashC = [255, 170, 90]; secousse = CALME ? 0 : 16;
    const Z = ZONES[zone % ZONES.length];
    for (const o of objets) if (o.type !== 'trou') { o.mort = true; exploser(o.x, o.y, o.type === 'roche' ? rgb(Z.roche) : '#ff8a3d', 20, 1.2); gagner(25); }
    balles = []; rayons = []; alertes = [];
    if (boss && !boss.mort) { boss.vie -= .12; boss.flash = 1; }
    particules.push({ x, y, vx: 0, vy: 0, vie: 1, dec: .03, c: '#ffb46b', t: 40, onde: true });
  }

  // ===================== FIN DE PARTIE =====================
    // ----- statistiques détaillées (par mode, ce qui t'a détruit, dernières parties) -----
  // Une partie quittée par « Menu » ou en fermant la page compte comme abandon (sans points ni XP).
  var partieSuivie = false, minuteurSuiviEsq = null;   // var : utilisables avant cette ligne
  const ST_MODES = ['classique', 'chrono', 'unevie', 'jour', 'rafale', 'miroir', 'zen', 'entrainement'];
  // ce qui a détruit le vaisseau : un boss (b0…b4, bf = boss final) ou une zone (z0…z4)
  function causeEsq() {
    const zi = Math.max(0, Math.min(zone, ZONES.length - 1));
    if (boss && !boss.mort) return boss.final ? 'bf' : 'b' + zi;
    return 'z' + zi;
  }
  function nomCauseEsq(c) {
    const zi = Number(String(c).slice(1));
    if (c === 'bf') return 'Boss final';
    if (String(c)[0] === 'b' && ZONES[zi]) return ZONES[zi].boss;
    if (String(c)[0] === 'z' && ZONES[zi]) return ZONES[zi].nom;
    return 'Inconnu';
  }
  function resumePartieEsq(issue) {
    return { mode: modeJeu, score: Math.round(score || 0), secs: Math.floor((tJeu || 0) / 60), zone: M && M.zen ? 1 : (zone || 0) + 1, issue,
      cause: issue === 'd' ? causeEsq() : '', etoiles: stats.etoiles || 0, froles: stats.froles || 0, boss: stats.boss || 0,
      ennemis: stats.ennemis || 0, chocs: stats.chocs || 0, combo: stats.multMax || 1 };
  }
  function enregistrerDetailsEsq(r) {
    if (!r || !r.mode) return;
    const det = P.details && typeof P.details === 'object' ? P.details : {};
    const modes = { ...(det.modes || {}) }, causes = { ...(det.causes || {}) };
    const x = { p: 0, d: 0, f: 0, a: 0, best: 0, tot: 0, t: 0, et: 0, fr: 0, bo: 0, en: 0, ch: 0, zm: 0, cm: 1, ...(modes[r.mode] || {}) };
    x.p++; x[r.issue === 'a' ? 'a' : r.issue === 'd' ? 'd' : 'f']++;
    if (r.issue !== 'a') { x.best = Math.max(x.best, r.score); x.tot += r.score; }
    x.t += r.secs; x.et += r.etoiles; x.fr += r.froles; x.bo += r.boss; x.en += r.ennemis; x.ch += r.chocs;
    x.zm = Math.max(x.zm, r.zone); x.cm = Math.max(x.cm, r.combo);
    modes[r.mode] = x;
    if (r.cause) causes[r.cause] = (causes[r.cause] || 0) + 1;
    P.details = { modes, causes };
    const ligne = [Date.now(), r.mode, r.score, r.secs, r.zone, r.issue, r.cause || ''].join('|');
    P.historique = [ligne, ...(Array.isArray(P.historique) ? P.historique : [])].slice(0, 15);
  }
  function sauverSuiviEsq() {
    if (!partieSuivie || !uid || !(etat === 'jeu' || etat === 'pause')) return;
    try { localStorage.setItem('esquive.enCours', JSON.stringify({ uid, r: resumePartieEsq('a') })); } catch (e) { /* stockage bloqué */ }
  }
  function arreterSuiviEsq() {
    partieSuivie = false; clearInterval(minuteurSuiviEsq);
    try { localStorage.removeItem('esquive.enCours'); } catch (e) { /* rien */ }
  }
  function commencerSuiviEsq() {
    arreterSuiviEsq();
    partieSuivie = !!uid;
    if (partieSuivie) { sauverSuiviEsq(); minuteurSuiviEsq = setInterval(sauverSuiviEsq, 2000); }
  }
  function abandonEsq() {
    if (!partieSuivie || !(etat === 'jeu' || etat === 'pause')) { arreterSuiviEsq(); return; }
    const r = resumePartieEsq('a');
    arreterSuiviEsq();
    if (r.secs < 3 && !r.score) return;   // lancée par erreur : on ne compte pas
    enregistrerDetailsEsq(r); sauverProfil(true);
  }
  // partie interrompue par la fermeture de la page : comptée dès que le profil est chargé
  (function rattraperAbandonEsq() {
    let essais = 0;
    const tenter = () => {
      let enCours = null;
      try { enCours = JSON.parse(localStorage.getItem('esquive.enCours') || 'null'); } catch (e) { enCours = null; }
      if (!enCours || !enCours.r || partieSuivie) return;
      if (uid && uid === enCours.uid && P.pseudo) {
        try { localStorage.removeItem('esquive.enCours'); } catch (e) { /* rien */ }
        if (enCours.r.secs >= 3 || enCours.r.score) { enregistrerDetailsEsq({ ...enCours.r, issue: 'a', cause: '' }); sauverProfil(true); }
        return;
      }
      if (++essais < 90) setTimeout(tenter, 1000);
    };
    setTimeout(tenter, 1500);
  })();

  // ----- écran Statistiques -----
  const dureeEsq = s => {
    s = Math.round(s || 0);
    if (s >= 3600) return Math.floor(s / 3600) + ' h ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0');
    if (s >= 60) return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0');
    return s + ' s';
  };
  function stEl(tag, classe, texte) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  function stTable(titres, lignes) {
    const env = stEl('div', 'st-defile'), tb = stEl('table', 'st-table'), th = stEl('thead'), tr0 = stEl('tr'), corps = stEl('tbody');
    titres.forEach(x => tr0.appendChild(stEl('th', '', x)));
    th.appendChild(tr0); tb.appendChild(th);
    for (const l of lignes) {
      const tr = stEl('tr');
      l.forEach((c, i) => {
        const o = c && typeof c === 'object';
        const td = stEl('td', o && c.classe ? c.classe : '', o ? c.texte : String(c));
        if (i === 0 && o && c.couleur) { const pt = stEl('i', 'st-pastille'); pt.style.background = c.couleur; td.prepend(pt); }
        tr.appendChild(td);
      });
      corps.appendChild(tr);
    }
    tb.appendChild(corps); env.appendChild(tb);
    return env;
  }
  function afficherStatsEsq() {
    const zoneEl = $('contenuStats'), note = $('noteStats');
    zoneEl.textContent = '';
    if (!uid || !P.pseudo) { note.textContent = 'Connecte-toi pour voir tes statistiques.'; return; }
    note.textContent = 'Toutes tes parties. Une partie quittée par « Menu » compte comme abandon. Le détail par mode compte depuis l’ajout des statistiques.';
    const s = P.stats || {}, det = P.details || {}, modes = det.modes || {}, causes = det.causes || {};
    const somme = k => Object.values(modes).reduce((a, x) => a + ((x && x[k]) || 0), 0);
    const tuiles = stEl('div', 'st-tuiles');
    [['Parties', fmt(s.parties || 0)], ['Vaisseau détruit', fmt(somme('d'))], ['Abandons', fmt(somme('a'))], ['Meilleur score', fmt(meilleurRecord())],
     ['Temps de jeu', dureeEsq(Math.floor((s.temps || 0) / 60))], ['Étoiles', fmt(s.etoiles || 0)], ['Frôlements', fmt(s.froles || 0)],
     ['Boss vaincus', fmt(s.boss || 0)], ['Ennemis détruits', fmt(s.ennemis || 0)], ['Zone max', s.zoneMax || 1], ['Combo max', 'x' + (s.comboMax || 1)],
     ['Chocs encaissés', fmt(somme('ch'))], ['Missions', fmt(s.missions || 0)], ['Niveau', niveau(P.xp || 0).nom]]
      .forEach(([lbl, val]) => { const t0 = stEl('div', 'st-tuile'); t0.append(stEl('b', '', String(val)), stEl('span', '', lbl)); tuiles.appendChild(t0); });
    zoneEl.append(stEl('h3', '', 'RÉSUMÉ'), tuiles);
    // ce qui t'a détruit
    const listeCauses = Object.entries(causes).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    if (listeCauses.length) {
      zoneEl.appendChild(stEl('div', 'st-alerte', 'Ce qui t’a le plus détruit : ' + nomCauseEsq(listeCauses[0][0]) + ' (' + listeCauses[0][1] + ' fois).'));
    }
    // par mode
    const lignes = ST_MODES.filter(k => modes[k]).map(k => {
      const o = modes[k], fin = (o.p || 0) - (o.a || 0);
      return [{ texte: MODES[k] ? MODES[k].nom : k, couleur: MODES[k] ? MODES[k].c : '#a3a7cf' }, o.p || 0,
        { texte: String(o.d || 0), classe: 'mal' }, o.a || 0, fmt(o.best || 0), fin > 0 ? fmt((o.tot || 0) / fin) : '—',
        o.zm || 1, o.bo || 0, fmt(o.et || 0), fmt(o.fr || 0), dureeEsq(o.t || 0)];
    });
    zoneEl.appendChild(stEl('h3', '', 'PAR MODE DE JEU'));
    zoneEl.appendChild(lignes.length
      ? stTable(['Mode', 'Parties', 'Détruit', 'Abandons', 'Meilleur', 'Moyenne', 'Zone max', 'Boss', 'Étoiles', 'Frôlements', 'Temps'], lignes)
      : stEl('p', 'aide', 'Joue une partie pour remplir ce tableau.'));
    // causes de destruction
    zoneEl.appendChild(stEl('h3', '', 'CE QUI T’A DÉTRUIT'));
    zoneEl.appendChild(listeCauses.length
      ? stTable(['Boss ou zone', 'Fois'], listeCauses.map(([c, n]) => [{ texte: nomCauseEsq(c), couleur: String(c)[0] === 'z' ? '#46f2ff' : '#ff4fb8' }, n]))
      : stEl('p', 'aide', 'Ton vaisseau n’a pas encore été détruit depuis l’ajout des statistiques.'));
    // dernières parties
    zoneEl.appendChild(stEl('h3', '', 'DERNIÈRES PARTIES'));
    const histo = stEl('div', 'st-histo');
    for (const ligne of (Array.isArray(P.historique) ? P.historique : [])) {
      const [ts, md, sc, sec, zn, is, ca] = String(ligne).split('|');
      const d0 = new Date(Number(ts));
      const quand = isNaN(d0) ? '' : d0.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d0.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const h = stEl('div', 'st-ligne');
      const info = stEl('span', '', (MODES[md] ? MODES[md].nom : md) + ' · zone ' + zn + (ca ? ' · ' + nomCauseEsq(ca) : ''));
      info.appendChild(stEl('small', '', ' · ' + dureeEsq(Number(sec))));
      h.append(stEl('small', '', quand), info, stEl('b', '', fmt(Number(sc) || 0)),
        stEl('span', 'st-res ' + (is === 'a' ? 'a' : is === 'd' ? 'd' : 'f'), is === 'a' ? 'ABANDON' : is === 'd' ? 'DÉTRUIT' : 'TERMINÉ'));
      histo.appendChild(h);
    }
    zoneEl.appendChild(histo.children.length ? histo : stEl('p', 'aide', 'Tes prochaines parties apparaîtront ici.'));
  }

  function finPartie(titre) {
    if (etat !== 'jeu' && etat !== 'pause') return;
    etat = 'fin'; Son.musique(false); Son.tension(false);
    arreterSuiviEsq(); enregistrerDetailsEsq(resumePartieEsq(titre ? 'f' : 'd'));
    stats.sansChoc = Math.max(stats.sansChoc, tJeu - J.dernierChoc);
    stats.courbe.push(score);
    const lignes = [];
    let nouveau = false, xpGagne = 0;
    const nvA = niveau(P.xp);
    if (M.entrainement) {
      $('xpFin').textContent = 'Entraînement : pas de points ni de récompenses, juste pour t’exercer.';
    } else {
      const avantRec = modeJeu === 'jour' ? (P.jour.date === aujourdhui() ? P.jour.score : 0) : (P.records[modeJeu] || 0);
      nouveau = M.rang && score > avantRec;
      const avantSucces = new Set(P.succes), avantVaisseaux = new Set(VAISSEAUX.filter(v => debloque(v)).map(v => v.id));
      if (modeJeu === 'jour') { if (P.jour.date !== aujourdhui() || score > P.jour.score) P.jour = { date: aujourdhui(), score }; }
      else if (M.rang) P.records[modeJeu] = Math.max(P.records[modeJeu] || 0, score);
      const s = P.stats;
      s.parties++; s.etoiles += stats.etoiles; s.froles += stats.froles; s.boss += stats.boss; s.temps += tJeu; s.ennemis += stats.ennemis;
      s.comboMax = Math.max(s.comboMax, stats.multMax); if (!M.zen) s.zoneMax = Math.max(s.zoneMax, zone + 1);
      P.poussiere += stats.etoiles;
      xpGagne = 10 + Math.floor(score / 150) + stats.boss * 50;
      // missions du jour
      const valeurs = { froles: stats.froles, etoiles: stats.etoiles, boss: stats.boss, zone: M.zen ? 1 : zone + 1, score, parties: 1, ruees: stats.ruees,
                        bonus: stats.bonus, ennemis: stats.ennemis, multMax: stats.multMax, unevie: modeJeu === 'unevie' ? 1 : 0, rafale: modeJeu === 'rafale' ? 1 : 0 };
      for (const m of missionsDuJour()) {
        const d = MISSIONS.find(x => x.id === m.id); if (!d || m.fait) continue;
        m.prog = d.max ? Math.max(m.prog, valeurs[d.cle]) : m.prog + valeurs[d.cle];
        if (m.prog >= d.n) { m.fait = true; xpGagne += 100; P.poussiere += 50; s.missions++; lignes.push(`✔ Mission accomplie : ${d.t(d.n)}`); }
      }
      P.xp += xpGagne;
      const r = { mode: modeJeu, score, ...stats, zone: M.zen ? 1 : zone + 1, noirOk: !M.zen && stats.noirOk };
      for (let passe = 0; passe < 2; passe++) for (const x of SUCCES) if (!P.succes.includes(x.id) && x.test(r, P)) P.succes.push(x.id);
      for (const x of SUCCES) if (P.succes.includes(x.id) && !avantSucces.has(x.id)) lignes.push(`★ Succès débloqué : ${x.nom}`);
      const nvB = niveau(P.xp);
      for (const v of VAISSEAUX) if (debloque(v) && !avantVaisseaux.has(v.id)) lignes.push(`✦ Nouveau vaisseau : ${v.nom}`);
      for (const c of COULEURS) if (c.niveau > nvA.i && c.niveau <= nvB.i) lignes.push(`✦ Nouvelle couleur : ${c.nom}`);
      for (const c of CADRES) if (!c.succes && c.niveau > nvA.i && c.niveau <= nvB.i) lignes.push(`✦ Nouveau cadre : ${c.nom}`);
      for (const t of TRAINEES) if (t.succes > avantSucces.size && t.succes <= P.succes.length) lignes.push(`✦ Nouvelle traînée : ${t.nom}`);
      for (const t of TITRES) if (t.succes && P.succes.includes(t.succes) && !avantSucces.has(t.succes)) lignes.push(`✦ Nouveau titre : ${t.nom}`);
      sauverProfil(true);
      $('xpFin').textContent = `+${fmt(xpGagne)} XP · +${fmt(stats.etoiles)} ✦` + (nvB.i > nvA.i ? ` · NIVEAU SUPÉRIEUR : ${nvB.nom} !` : '') + ` · ${M.nom}`;
    }
    setTimeout(() => { nouveau ? Son.record() : Son.fin(); }, 500);
    $('titreFin').textContent = titre || (M.zen ? 'BELLE BALADE !' : modeJeu === 'chrono' && tJeu >= M.duree ? 'TEMPS ÉCOULÉ !' : nouveau ? 'RECORD BATTU !' : 'VAISSEAU DÉTRUIT');
    $('scoreFin').textContent = M.entrainement ? '—' : fmt(score);
    $('nouveauRecord').hidden = !nouveau;
    $('stZone').textContent = zone + 1;
    const sec = Math.floor(tJeu / 60); $('stTemps').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    $('stBoss').textContent = stats.boss; $('stEtoiles').textContent = stats.etoiles;
    const lf = $('listeFin'); lf.textContent = '';
    lignes.slice(0, 6).forEach((l, i) => { if (i) lf.append(document.createElement('br')); lf.append(l); });
    if (lignes.length > 6) { lf.append(document.createElement('br')); lf.append(`… et ${lignes.length - 6} autre${lignes.length > 7 ? 's' : ''}`); }
    $('courbe').hidden = M.entrainement || stats.courbe.length < 3;
    setTimeout(() => { if (etat === 'fin') { afficherCalque('fin'); dessinerCourbe(); $('btnRejouer').focus(); } }, 900);
  }

  function dessinerCourbe() {
    const c = $('courbe'); if (c.hidden) return;
    const w = c.clientWidth || 440, h = c.clientHeight || 80; c.width = w * 2; c.height = h * 2;
    const g = c.getContext('2d'); g.scale(2, 2);
    const pts = stats.courbe, max = Math.max(1, ...pts), px = i => 10 + i / (pts.length - 1) * (w - 20), py = v => h - 12 - v / max * (h - 26);
    g.strokeStyle = 'rgba(150,140,255,.15)'; g.lineWidth = 1;
    for (let k = 1; k <= 2; k++) { g.beginPath(); g.moveTo(10, py(max * k / 2)); g.lineTo(w - 10, py(max * k / 2)); g.stroke(); }
    for (const m of stats.marques) {
      const x = px(Math.min(m, pts.length - 1)); g.strokeStyle = 'rgba(255,90,130,.5)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, 6); g.lineTo(x, h - 8); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ff8aa5'; g.font = '700 10px Rajdhani, sans-serif'; g.textAlign = 'center'; g.fillText('BOSS', x, 10);
    }
    const grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#46f2ff'); grad.addColorStop(1, '#ffd166');
    g.beginPath(); pts.forEach((v, i) => i ? g.lineTo(px(i), py(v)) : g.moveTo(px(i), py(v)));
    g.strokeStyle = grad; g.lineWidth = 2.5; g.lineJoin = 'round'; g.shadowColor = '#46f2ff'; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
    g.lineTo(px(pts.length - 1), h - 12); g.lineTo(px(0), h - 12); g.closePath(); g.fillStyle = 'rgba(70,242,255,.08)'; g.fill();
    g.fillStyle = '#a3a7cf'; g.font = '600 11px Rajdhani, sans-serif'; g.textAlign = 'left'; g.fillText('TON SCORE PENDANT LA PARTIE', 12, h - 1);
  }

  // ===================== MISE À JOUR =====================
  function maj() {
    temps++;
    for (const p of particules) { p.x += p.vx; p.y += p.vy; p.vx *= .965; p.vy *= .965; p.vie -= p.dec; }
    particules = particules.filter(p => p.vie > 0);
    for (const t of textes) { t.vie -= .02; t.y -= .5; }
    textes = textes.filter(t => t.vie > 0);
    secousse *= .88; flash = Math.max(0, flash - .04);
    if (etat !== 'jeu') return;

    if (ralentiMort > 0) ralentiMort--;
    const tm = (eff.ralenti > 0 ? .45 : 1) * (ralentiMort > 0 ? .35 : 1);
    tJeu++;
    for (const k in eff) if (eff[k] > 0) eff[k]--;
    if (tJeu % 30 === 0) stats.courbe.push(score);
    if (M.duree && tJeu >= M.duree) { finPartie(); return; }

    if (phase === 'zone') {
      tZone++;
      if (tZone >= DUREE_ZONE) {
        if (M.boss) arriveeBoss();
        else { changerZone(zone + 1); gagner(500 * zone); }
      }
      if (!M.rafale && !M.entrainement && zone >= 1 && tZone === 15 * 60 && !evenement) {
        const type = AC(['pluie', 'tempete', 'noir']);
        evenement = { type, t: 480, choc: false };
        const info = { pluie: ['PLUIE D’ÉTOILES !', '#ffd166'], tempete: ['TEMPÊTE DE ROCHES !', '#ff9d5c'], noir: ['ZONE SOMBRE…', '#a3a7cf'] }[type];
        texte(info[0], W / 2, H / 2 - 100, info[1], 30); Son.alerte();
      }
    }
    if (evenement && --evenement.t <= 0) { if (evenement.type === 'noir' && !evenement.choc) stats.noirOk = true; evenement = null; }
    if (M.miroir) {
      if (miroir.actif > 0) { if (--miroir.actif === 0) { texte('COMMANDES NORMALES', W / 2, H / 2 - 100, '#c9c3ff', 24); miroir.prochain = Math.round(A(600, 900)); } }
      else if (miroir.alerte > 0) {
        if (--miroir.alerte === 0) { miroir.actif = 360; Son.miroir(); texte('MIROIR : COMMANDES INVERSÉES !', W / 2, H / 2 - 100, '#c9c3ff', 26); }
        else if (miroir.alerte % 30 === 0) Son.alerte();
      } else if (--miroir.prochain <= 0) miroir.alerte = 90;
    }
    const Z = ZONES[zone % ZONES.length];
    couleurA = melange(couleurA, Z.c1, .02); couleurB = melange(couleurB, Z.c2, .02);
    if (banniere > 0) banniere--;

    // vaisseau
    const v = J.v, acc = .9 * v.vitesse, max = 6.2 * v.vitesse, rJ = rayonJoueur();
    const [ix, iy] = directions();
    if (J.ruee > 0) J.ruee--;
    else {
      J.vx += ix * acc; J.vy += iy * acc; J.vx *= .86; J.vy *= .86;
      const sp = Math.hypot(J.vx, J.vy); if (sp > max * 1.6) { J.vx *= max * 1.6 / sp; J.vy *= max * 1.6 / sp; }
    }
    J.x = Math.max(20, Math.min(W - 20, J.x + J.vx)); J.y = Math.max(20, Math.min(H - 20, J.y + J.vy));
    J.angle += ((J.vy * .05) - J.angle) * .2;
    if (J.recharge > 0) J.recharge--;
    if (J.invincible > 0) J.invincible--;
    const tr = TRAINEES.find(t => t.id === P.trainee) || TRAINEES[0];
    const cTr = tr.arc ? `hsl(${(temps * 8) % 360},100%,62%)` : tr.c;
    if (temps % 2 === 0) particules.push({ x: J.x - 14, y: J.y + rnd(-3, 3), vx: -rnd(2, 4), vy: rnd(-.4, .4), vie: 1, dec: .07, c: cTr, t: rnd(1.5, 3) * (eff.mini > 0 ? .6 : 1) });
    if (tr.id === 'etincelles' && Math.random() < .5) particules.push({ x: J.x - 14, y: J.y, vx: -rnd(1, 3), vy: rnd(-1.5, 1.5), vie: 1, dec: .04, c: '#fff3a0', t: rnd(.8, 1.6) });
    if (J.ruee > 0) particules.push({ x: J.x, y: J.y, vx: 0, vy: 0, vie: .8, dec: .06, c: couleurVaisseau(v), t: 7 });

    if (eff.laser > 0 && temps % 7 === 0) { tirs.push({ x: J.x + 18, y: J.y }); Son.laser(); }
    for (const t of tirs) t.x += 16;
    tirs = tirs.filter(t => t.x < W + 20);

    apparitions();
    if (boss) majBoss(tm);
    for (const a of alertes) {
      if (a.t % 15 === 0) Son.alerte();
      if (--a.t === 0) objets.push({ type: 'comete', x: W + 40, y: a.y, r: 12, vx: -15 * (1 + niveauDiff() * .06), vy: 0, frole: false });
    }
    alertes = alertes.filter(a => a.t > 0);

    const portee = o => (o.type === 'roche' ? o.r * .82 : o.type === 'trou' ? o.r * .7 : o.r) + rJ;
    for (const o of objets) {
      o.x += o.vx * tm; o.y += o.vy * tm;
      const d = Math.hypot(o.x - J.x, o.y - J.y) || 1;
      if (o.type === 'roche') { o.rot += o.vr * tm; if (o.y < o.r || o.y > H - o.r) o.vy = -o.vy; }
      else if (o.type === 'comete') particules.push({ x: o.x + 8, y: o.y + rnd(-4, 4), vx: rnd(1, 3), vy: rnd(-.5, .5), vie: 1, dec: .05, c: choisir(['#ffffff', '#9fe8ff', '#46f2ff']), t: rnd(2, 4) });
      else if (o.type === 'chasseur') {
        if (o.x > J.x + 50) o.vy += Math.sign(J.y - o.y) * .13 * tm;
        o.vy = Math.max(-2.4, Math.min(2.4, o.vy * .96));
        if (temps % 3 === 0) particules.push({ x: o.x + 12, y: o.y, vx: rnd(1, 2), vy: 0, vie: 1, dec: .08, c: '#ff5a5a', t: 2 });
      } else if (o.type === 'mine') {
        o.puls += .1;
        if (!o.arm && d < 95) { o.arm = 1; Son.alerte(); }
        if (o.arm) {
          o.arm += tm;
          if (Math.floor(o.arm) % 10 === 0) Son.alerte();
          if (o.arm >= 50) {
            o.mort = true; exploser(o.x, o.y, '#ff8a3d', 50, 1.6); exploser(o.x, o.y, '#ffffff', 18, 1); Son.boum();
            particules.push({ x: o.x, y: o.y, vx: 0, vy: 0, vie: 1, dec: .06, c: '#ff8a3d', t: 75, onde: true });
            secousse = Math.max(secousse, CALME ? 0 : 6);
            if (d < 75 + rJ) toucher();
            continue;
          }
        }
      } else if (o.type === 'trou') {
        o.rot += .06;
        if (d < 240 && !M.zen) { const f = .42 * (1 - d / 240); J.vx += (o.x - J.x) / d * f * tm * 2; J.vy += (o.y - J.y) / d * f * tm * 2; }
        for (const e of etoiles) { const dx = o.x - e.x, dy = o.y - e.y, de = Math.hypot(dx, dy); if (de < 200 && de > 4) { e.x += dx / de * 1.4; e.y += dy / de * 1.4; } }
      }
      if (d < portee(o) && !o.mort) {
        toucher();
        if (o.type === 'roche' || o.type === 'chasseur' || o.type === 'mine') { o.mort = true; exploser(o.x, o.y, o.type === 'roche' ? rgb(Z.roche) : '#ff8a3d', 30, 1.2); }
      }
      if (!o.frole && !o.mort && o.type !== 'mine' && o.x < J.x && d < portee(o) + 28 && J.invincible <= 0) {
        o.frole = true; stats.froles++;
        if (o.type === 'trou') { stats.horizon = true; gagner(300, J.x, J.y - 26, '#b28cff'); texte('HORIZON FRÔLÉ !', J.x + 30, J.y - 44, '#d7c4ff', 18); }
        else { gagner(50 + combo * 10, J.x, J.y - 26, '#46f2ff'); texte('FRÔLÉ !', J.x + 30, J.y - 44, '#9fe8ff', 18); }
        Son.frole();
      }
      for (const t of tirs) if (!t.mort && !o.mort && o.type !== 'comete' && o.type !== 'trou' && Math.hypot(t.x - o.x, t.y - o.y) < o.r + 4) {
        t.mort = true; o.mort = true; Son.boum();
        if (o.type === 'roche') { gagner(25, o.x, o.y, '#ff4fb8'); exploser(o.x, o.y, rgb(Z.roche), 24); }
        else { stats.ennemis++; gagner(o.type === 'mine' ? 40 : 60, o.x, o.y, '#ff4fb8'); exploser(o.x, o.y, '#ff8a3d', 30, 1.2); }
      }
    }
    for (const b of balles) {
      b.x += b.vx * tm; b.y += b.vy * tm;
      const d = Math.hypot(b.x - J.x, b.y - J.y);
      if (d < 5 + rJ) { b.mort = true; toucher(); }
      else if (!b.frole && d < 5 + rJ + 18 && J.invincible <= 0) { b.frole = true; stats.froles++; gagner(20); Son.frole(); }
    }
    balles = balles.filter(b => !b.mort && b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20);
    for (const r of rayons) { r.t += tm; if (r.t > 60 && r.t < 100 && Math.abs(J.y - r.y) < 16 + rJ) toucher(); }
    rayons = rayons.filter(r => r.t < 100);
    if (boss && !boss.mort) for (const t of tirs) if (!t.mort && Math.abs(t.x - boss.x) < 60 && Math.abs(t.y - boss.y) < 60) {
      t.mort = true; boss.vie -= .012; boss.flash = 1; gagner(10); exploser(t.x, t.y, '#ff4fb8', 6);
    }
    tirs = tirs.filter(t => !t.mort);
    objets = objets.filter(o => !o.mort && o.x > -80);

    if (tCombo > 0 && --tCombo === 0) combo = 0;
    for (const e of etoiles) {
      e.x -= 3.2 * tm; e.rot += .05;
      if (eff.aimant > 0) { const dx = J.x - e.x, dy = J.y - e.y, d = Math.hypot(dx, dy); if (d < 260 && d > 1) { e.x += dx / d * 9; e.y += dy / d * 9; } }
      if (Math.hypot(e.x - J.x, e.y - J.y) < 22) {
        e.pris = true; combo = Math.min(combo + 1, 20); tCombo = tempsCombo(); stats.etoiles++;
        const mult = 1 + Math.floor(combo / 4); stats.multMax = Math.max(stats.multMax, mult);
        gagner(100 * mult, e.x, e.y - 14, '#ffd166'); Son.etoile(combo); exploser(e.x, e.y, '#ffd166', 10);
      }
    }
    etoiles = etoiles.filter(e => !e.pris && e.x > -20);

    for (const b of bonusSol) {
      b.x -= 2.6 * tm; b.t++;
      if (Math.hypot(b.x - J.x, b.y - J.y) < 26) {
        const B = BONUS[b.type];
        b.pris = true; stats.bonus++; Son.bonus(); exploser(b.x, b.y, B.c, 30, 1.3);
        texte(B.nom, W / 2, H / 2 - 120, B.c, 30);
        if (B.duree) { eff[b.type] = effMax[b.type] = Math.round(B.duree * (1 + .25 * U.batterie)); }
        if (b.type === 'bouclier') J.bouclier = true;
        if (b.type === 'vie') J.vies = Math.min(5, J.vies + 1);
        if (b.type === 'bombe') bombe(b.x, b.y);
        if (b.type === 'tele') J.recharge = 0;
      }
    }
    bonusSol = bonusSol.filter(b => !b.pris && b.x > -30);
    if (tJeu % 6 === 0 && !M.zen) gagner(1 + zone);
  }

  // ===================== DESSIN =====================
  function dessinerRoche(o, Z) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
    const g = ctx.createRadialGradient(-o.r * .4, -o.r * .4, 2, 0, 0, o.r * 1.15);
    g.addColorStop(0, rgb(melange(Z.roche, [255, 255, 255], .35))); g.addColorStop(.6, rgb(Z.roche, 1)); g.addColorStop(1, '#1d1828');
    ctx.fillStyle = g; ctx.strokeStyle = rgb(couleurA, .7); ctx.lineWidth = 1.6; ctx.shadowColor = rgb(couleurA, .8); ctx.shadowBlur = 10;
    ctx.beginPath(); o.forme.forEach((p, i) => { const x = Math.cos(p.a) * o.r * p.k, y = Math.sin(p.a) * o.r * p.k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = 'rgba(15,10,25,.45)';
    for (const c of o.crateres) { ctx.beginPath(); ctx.arc(Math.cos(c.a) * o.r * c.d, Math.sin(c.a) * o.r * c.d, o.r * c.t, 0, 6.29); ctx.fill(); }
    ctx.restore();
  }
  function dessinerMine(o) {
    const arme = o.arm > 0, clign = arme && Math.floor(o.arm / 5) % 2 === 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.puls * .3);
    if (arme) { ctx.strokeStyle = 'rgba(255,138,61,.45)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 75, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3;
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke(); }
    ctx.fillStyle = '#2a1a22'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.shadowColor = '#ff5a2a'; ctx.shadowBlur = clign ? 22 : 8;
    ctx.fillStyle = clign ? '#ffffff' : `rgba(255,${120 + Math.sin(o.puls * 2) * 60},60,1)`; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function dessinerChasseur(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.PI + o.vy * .12);
    ctx.shadowColor = '#ff3a4a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff5a5a'; ctx.strokeStyle = '#ffd0d0'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = '#300a10'; ctx.beginPath(); ctx.arc(3, 0, 3, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function dessinerTrou(o) {
    ctx.save(); ctx.translate(o.x, o.y);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 120); halo.addColorStop(0, 'rgba(178,140,255,.25)'); halo.addColorStop(1, 'rgba(178,140,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 6.29); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = k === 1 ? 'rgba(255,170,90,.55)' : 'rgba(178,140,255,.5)'; ctx.lineWidth = 3 - k * .6;
      ctx.beginPath(); ctx.ellipse(0, 0, 34 + k * 9, 12 + k * 3, .3, o.rot * (1 + k * .3), o.rot * (1 + k * .3) + 4.2); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000'; ctx.shadowColor = '#b28cff'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, o.r * .8, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function dessinerEtoile(x, y, r, rot, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = c; ctx.shadowBlur = 14; ctx.fillStyle = c;
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function dessinerBoss(Z) {
    const b = boss, c = b.final && b.phase === 3 ? '#ff3a5a' : rgb(Z.c1), x = b.x, y = b.y, taille = b.final ? 1.25 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(taille, taille);
    const ar = ctx.createRadialGradient(0, 0, 0, 0, 0, 120); ar.addColorStop(0, b.final && b.phase === 3 ? 'rgba(255,58,90,.4)' : rgb(Z.c1, .35)); ar.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ar; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 6.29); ctx.fill();
    ctx.rotate(Math.sin(b.t * .02) * .08);
    ctx.shadowColor = c; ctx.shadowBlur = 24; ctx.fillStyle = b.flash > .2 ? '#ffffff' : '#1a1430'; ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath();
    const cotes = b.final ? 8 : 6;
    for (let i = 0; i < cotes; i++) { const a = i / cotes * 6.283 + Math.PI / cotes, r = i % 2 ? 62 : 76; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * .85); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-70, -14); ctx.lineTo(-100, -6); ctx.lineTo(-100, 6); ctx.lineTo(-70, 14); ctx.fill();
    if (b.final) { for (let k = 0; k < 6; k++) { const a = b.t * .03 + k / 6 * 6.283; ctx.beginPath(); ctx.arc(Math.cos(a) * 95, Math.sin(a) * 80, 5, 0, 6.29); ctx.fill(); } }
    const coeur = 16 + Math.sin(b.t * .15) * 4;
    ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(-10, 0, coeur, 0, 6.29); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-10, 0, coeur * .55, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function texteCanvas(t, x, y, taille, c, lueur = 0, align = 'center', police = 'Audiowide') {
    ctx.font = `${taille}px ${police}, "Arial Black", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.shadowColor = c; ctx.shadowBlur = lueur; ctx.fillStyle = c; ctx.fillText(t, x, y); ctx.shadowBlur = 0;
  }

  function dessin() {
    const vitesseDecor = etat === 'jeu' ? (eff.ralenti > 0 || ralentiMort > 0 ? .5 : 1) * (2 + Math.min(zone, 6) * .5) : 1.2;
    ctx.save();
    if (secousse > .4) ctx.translate(rnd(-secousse, secousse), rnd(-secousse, secousse));
    dessinerDecor(vitesseDecor, temps);
    const Z = ZONES[zone % ZONES.length];
    if (etat !== 'menu' && J) {
      for (const a of alertes) {
        const k = (a.t % 20) < 10 ? 1 : .4;
        ctx.fillStyle = `rgba(255,80,120,${.08 * k})`; ctx.fillRect(0, a.y - 14, W, 28);
        texteCanvas('!', W - 26, a.y, 30, `rgba(255,90,130,${k})`, 14);
      }
      for (const r of rayons) {
        if (r.t < 60) { const k = (Math.floor(r.t / 8) % 2) ? .5 : .25; ctx.fillStyle = `rgba(255,70,110,${k * .5})`; ctx.fillRect(0, r.y - 16, W, 32); ctx.strokeStyle = `rgba(255,90,130,${k + .3})`; ctx.setLineDash([10, 8]); ctx.strokeRect(-2, r.y - 16, W + 4, 32); ctx.setLineDash([]); }
        else { ctx.save(); ctx.shadowColor = '#ff5a82'; ctx.shadowBlur = 30; ctx.fillStyle = 'rgba(255,90,130,.85)'; ctx.fillRect(0, r.y - 12, W, 24); ctx.fillStyle = '#fff'; ctx.fillRect(0, r.y - 4, W, 8); ctx.restore(); }
      }
      for (const b of bonusSol) {
        const c = BONUS[b.type].c, r = 15 + Math.sin(b.t * .12) * 2;
        ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 20; ctx.strokeStyle = c; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.29); ctx.stroke();
        ctx.fillStyle = c; ctx.font = '700 16px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(BONUS[b.type].l, b.x, b.y + 1);
        ctx.restore();
      }
      for (const e of etoiles) dessinerEtoile(e.x, e.y, 10, e.rot, '#ffd166');
      for (const o of objets) {
        if (o.type === 'roche') dessinerRoche(o, Z);
        else if (o.type === 'mine') dessinerMine(o);
        else if (o.type === 'chasseur') dessinerChasseur(o);
        else if (o.type === 'trou') dessinerTrou(o);
        else {
          const g = ctx.createLinearGradient(o.x, o.y, o.x + 90, o.y); g.addColorStop(0, 'rgba(220,250,255,1)'); g.addColorStop(1, 'rgba(70,242,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(o.x - 10, o.y); ctx.lineTo(o.x + 90, o.y - 8); ctx.lineTo(o.x + 90, o.y + 8); ctx.fill();
          ctx.save(); ctx.shadowColor = '#46f2ff'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.29); ctx.fill(); ctx.restore();
        }
      }
      if (boss) dessinerBoss(Z);
      ctx.save();
      for (const b of balles) { ctx.shadowColor = b.c; ctx.shadowBlur = 12; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, 6.29); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, 6.29); ctx.fill(); }
      ctx.restore();
      ctx.save(); ctx.shadowColor = '#ff4fb8'; ctx.shadowBlur = 12; ctx.strokeStyle = '#ffd1ec'; ctx.lineWidth = 3;
      for (const t of tirs) { ctx.beginPath(); ctx.moveTo(t.x - 14, t.y); ctx.lineTo(t.x + 6, t.y); ctx.stroke(); }
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particules) {
      ctx.globalAlpha = Math.max(0, p.vie);
      if (p.onde) { ctx.strokeStyle = p.c; ctx.lineWidth = 4 * p.vie; ctx.beginPath(); ctx.arc(p.x, p.y, p.t * (1 - p.vie) * 3 + 10, 0, 6.29); ctx.stroke(); }
      else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.t * p.vie, 0, 6.29); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    if (etat !== 'menu' && J && etat !== 'fin') {
      if (!(J.invincible > 0 && Math.floor(J.invincible / 5) % 2)) {
        ctx.save(); ctx.translate(J.x, J.y); ctx.rotate(J.angle);
        dessinerVaisseau(ctx, J.v, 0, 0, eff.mini > 0 ? .6 : 1, .5 + Math.random() * .5 + (J.ruee > 0 ? 1 : 0), couleurVaisseau(J.v));
        ctx.restore();
      }
      if (J.bouclier) { ctx.save(); ctx.strokeStyle = 'rgba(70,242,255,.8)'; ctx.shadowColor = '#46f2ff'; ctx.shadowBlur = 16; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(J.x, J.y, (eff.mini > 0 ? 18 : 26) + Math.sin(temps * .2) * 2, 0, 6.29); ctx.stroke(); ctx.restore(); }
      if (eff.aimant > 0) { ctx.strokeStyle = 'rgba(255,209,102,.25)'; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -temps; ctx.beginPath(); ctx.arc(J.x, J.y, 60, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); }
      if (J.recharge > 0) { ctx.strokeStyle = eff.tele > 0 ? 'rgba(201,195,255,.6)' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(J.x, J.y, 32, -Math.PI / 2, -Math.PI / 2 + (1 - J.recharge / rechargeRuee()) * 6.283); ctx.stroke(); }
    }
    for (const t of textes) { ctx.globalAlpha = Math.min(1, t.vie * 1.5); texteCanvas(t.t, t.x, t.y, t.taille, t.c, 12); }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (etat !== 'menu' && J && evenement && evenement.type === 'noir') {
      const k = Math.min(1, (480 - evenement.t) / 40, evenement.t / 40);
      const nuit = ctx.createRadialGradient(J.x, J.y, 70, J.x, J.y, 230);
      nuit.addColorStop(0, 'rgba(2,1,8,0)'); nuit.addColorStop(1, `rgba(2,1,8,${.94 * k})`);
      ctx.fillStyle = nuit; ctx.fillRect(0, 0, W, H);
    }
    if (flash > 0) { ctx.fillStyle = rgb(flashC, flash * .25); ctx.fillRect(0, 0, W, H); }
    if (etat === 'jeu' && eff.ralenti > 0) { ctx.fillStyle = 'rgba(120,90,255,.08)'; ctx.fillRect(0, 0, W, H); }
    if (etat === 'jeu' && miroir.actif > 0) { ctx.strokeStyle = 'rgba(201,195,255,.5)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6); }
    const vign = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95);
    vign.addColorStop(0, 'rgba(0,0,0,0)'); vign.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = vign; ctx.fillRect(0, 0, W, H);
    if (etat !== 'menu' && J) dessinerHud(Z);
  }

  function dessinerHud(Z) {
    texteCanvas(M.entrainement ? 'ENTRAÎNEMENT' : fmt(score), 22, 30, M.entrainement ? 20 : 30, '#eef0ff', 14, 'left');
    if (!M.entrainement) {
      const rec = modeJeu === 'jour' ? (P.jour.date === aujourdhui() ? P.jour.score : 0) : (P.records[modeJeu] || 0);
      const info = M.rang ? `RECORD ${fmt(Math.max(rec, score))}` : 'MODE ZEN';
      texteCanvas(`${info}${M.mult > 1 ? '  ·  POINTS x' + String(M.mult).replace('.', ',') : ''}${eff.double > 0 ? '  ·  DOUBLE SCORE' : ''}`, 22, 58, 13, '#ffd166', 0, 'left', 'Rajdhani');
    }
    if (combo >= 2) {
      const mult = 1 + Math.floor(combo / 4);
      texteCanvas(`COMBO x${mult}`, 22, 84, 18, '#ffd166', 12, 'left');
      ctx.fillStyle = 'rgba(255,209,102,.25)'; ctx.fillRect(22, 98, 110, 4); ctx.fillStyle = '#ffd166'; ctx.fillRect(22, 98, 110 * tCombo / tempsCombo(), 4);
    }
    if (M.vies < 99) for (let i = 0; i < J.vies; i++) dessinerVaisseau(ctx, J.v, W - 30 - i * 34, 30, .6, 0, couleurVaisseau(J.v));
    if (M.duree) {
      const reste = Math.max(0, Math.ceil((M.duree - tJeu) / 60));
      texteCanvas(`${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}`, W - 30, 32, 26, reste <= 10 ? '#ff5a82' : '#eef0ff', 12, 'right');
    }
    if (boss) {
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W / 2 - 160, 22, 320, 7);
      const cb = boss.final && boss.phase === 3 ? '#ff3a5a' : '#ff5a82';
      ctx.fillStyle = cb; ctx.shadowColor = cb; ctx.shadowBlur = 12; ctx.fillRect(W / 2 - 160, 22, 320 * boss.vie, 7); ctx.shadowBlur = 0;
      if (boss.final) for (const s of [1 / 3, 2 / 3]) { ctx.fillStyle = '#05040d'; ctx.fillRect(W / 2 - 160 + 320 * s - 1, 21, 2, 9); }
      texteCanvas(`${Z.boss}${boss.final ? ' · PHASE ' + boss.phase : ''} · SURVIS !`, W / 2, 44, 13, '#ffb0c0', 0, 'center', 'Rajdhani');
    } else if (!(M.rafale || M.entrainement)) {
      const k = tZone / DUREE_ZONE;
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W / 2 - 120, 22, 240, 5);
      ctx.fillStyle = rgb(Z.c1); ctx.shadowColor = rgb(Z.c1); ctx.shadowBlur = 10; ctx.fillRect(W / 2 - 120, 22, 240 * Math.min(1, k), 5); ctx.shadowBlur = 0;
      texteCanvas(`ZONE ${zone + 1}${modeJeu === 'jour' ? '  ·  DÉFI DU JOUR' : ''}`, W / 2, 42, 13, '#a3a7cf', 0, 'center', 'Rajdhani');
    } else texteCanvas('LE PROCHAIN BOSS ARRIVE…', W / 2, 32, 14, '#ffb0c0', 0, 'center', 'Rajdhani');
    const lst = [['ralenti', 'RALENTI'], ['aimant', 'AIMANT'], ['laser', 'LASER'], ['double', 'x2'], ['mini', 'MINI'], ['tele', 'TÉLÉPORT']].filter(([k]) => eff[k] > 0);
    if (miroir.actif > 0) lst.unshift(['miroir', 'MIROIR']);
    if (evenement) lst.unshift(['ev', { pluie: 'PLUIE', tempete: 'TEMPÊTE', noir: 'SOMBRE' }[evenement.type]]);
    lst.forEach(([k, nom], i) => {
      const y = H - 24 - i * 22, c = k === 'miroir' ? '#c9c3ff' : k === 'ev' ? '#7cf7c9' : BONUS[k].c;
      const val = k === 'miroir' ? miroir.actif / 360 : k === 'ev' ? evenement.t / 480 : eff[k] / effMax[k];
      texteCanvas(nom, 22, y, 13, c, 0, 'left', 'Rajdhani');
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(90, y - 2, 90, 4); ctx.fillStyle = c; ctx.fillRect(90, y - 2, 90 * val, 4);
    });
    if (miroir.alerte > 0 && Math.floor(miroir.alerte / 10) % 2) texteCanvas(`MIROIR DANS ${Math.ceil(miroir.alerte / 30)}…`, W / 2, 76, 18, '#c9c3ff', 10);
    if (banniere > 0 && etat === 'jeu') {
      ctx.globalAlpha = Math.max(0, Math.min(1, banniere / 30, (150 - banniere) / 20 + .2));
      texteCanvas(`ZONE ${zone + 1}`, W / 2, H / 2 - 40, 46, rgb(Z.c1), 26);
      texteCanvas(Z.nom, W / 2, H / 2 + 10, 20, '#eef0ff', 10);
      ctx.globalAlpha = 1;
    }
    if (tactile && etat === 'jeu') {
      const pret = J.recharge <= 0;
      ctx.strokeStyle = pret ? 'rgba(70,242,255,.8)' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W - 90, H - 90, 46, 0, 6.29); ctx.stroke();
      texteCanvas('RUÉE', W - 90, H - 90, 16, pret ? '#46f2ff' : 'rgba(255,255,255,.4)', 0);
      if (joy) { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 60, 0, 6.29); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(joy.ox + joy.dx * 60, joy.oy + joy.dy * 60, 18, 0, 6.29); ctx.fill(); }
    }
  }

  // ===================== CLASSEMENT PARTAGÉ =====================
  (() => {
  if (!window.firebase) return;
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth(); dbRef = firebase.firestore();
  } catch (e) { return; }
  auth.onAuthStateChanged(async user => {
    if (!user) { uid = null; P = profilVierge(); majCompte(); rafraichir(); return; }
    let enLigne = null;
    try { const s = await dbRef.collection(COLL).doc(user.uid).get(); if (s.exists) enLigne = s.data(); } catch (e) { /* hors ligne */ }
    const local = lire('esquive.profil.' + user.uid, null);
    ecrire('jeux.compteCree', true);
    uid = user.uid;
    P = fusion(local && (!enLigne || (local.xp || 0) > (enLigne.xp || 0)) ? local : enLigne);
    if (!P.pseudo) P.pseudo = pseudoEnAttente || user.displayName || $('pseudo').value.replace(/\s+/g, ' ').trim();
    if (!user.displayName && P.pseudo) user.updateProfile({ displayName: P.pseudo }).catch(() => {});
    pseudoEnAttente = null;
    sauverProfil(true);
    msgCompte('Connecté ! Tu peux jouer.');
    majCompte(); rafraichir();
  });
  dbRef.collection(COLL).onSnapshot(snap => {
    classement = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    partage = true;
    if (!$('vClassement').hidden) afficherClassement();
  }, () => { partage = false; });
})();

// ===================== BOUCLE (60 pas par seconde) =====================
  let dernier = 0, reserve = 0;
  function boucle(ts) {
    try {
      if (!dernier) dernier = ts;
      reserve += Math.min(ts - dernier, 100); dernier = ts;
      while (reserve >= PAS) { maj(); reserve -= PAS; }
      dessin();
    } catch (err) { console.error(err); }
    requestAnimationFrame(boucle);
  }
  try { if (matchMedia('(pointer: coarse)').matches) tactile = true; } catch (e) { /* ignoré */ }
  afficherOptions();
  aller('vAccueil');
  requestAnimationFrame(boucle);
})();
