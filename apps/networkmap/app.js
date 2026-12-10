/* NetworkMap — dessiner un schéma réseau : routeurs, switchs, pare-feux, serveurs, postes… reliés par des câbles.
   Glisser pour déplacer, molette pour zoomer, mode « Relier » pour tirer un câble entre deux équipements. */
(function () {
'use strict';
if (!window.MG) return;
const { h, s, $, vider, V, stock, toast, confirmer, telecharger, importerJSON, icone, nouvelId } = window.MG;
const CLE = 'mg.networkmap.v1';
const MAX_N = 300, MAX_L = 600, GRILLE = 20;
// type → [libellé, couleur, dessin de l'icône (tracés fixes)]
const TYPES = {
  internet: ['Internet', '#8B7FE8', (c) => [s('path', { d: 'M-16 6a8 8 0 0 1 1-16 11 11 0 0 1 21-2 8 8 0 0 1 10 9 7 7 0 0 1-3 9z', fill: c, opacity: .9 })]],
  parefeu: ['Pare-feu', '#F06A6A', (c) => [s('rect', { x: -16, y: -13, width: 32, height: 26, rx: 3, fill: c }), s('path', { d: 'M-16-4h32M-16 5h32M-6-13v9M6-4v9M-6 5v8M8 5v8', stroke: '#0A0E14', 'stroke-width': 2 })]],
  routeur: ['Routeur', '#5AA9F0', (c) => [s('circle', { r: 16, fill: c }), s('path', { d: 'M-9-3l5-5 5 5M4-8v9M9 3l-5 5-5-5M-4 8v-9', stroke: '#0A0E14', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' })]],
  switch: ['Switch', '#5FD3A3', (c) => [s('rect', { x: -19, y: -10, width: 38, height: 20, rx: 4, fill: c }), s('path', { d: 'M-12-3h20l-4-3M12 3H-8l4 3', stroke: '#0A0E14', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' })]],
  serveur: ['Serveur', '#E0A649', (c) => [s('rect', { x: -11, y: -17, width: 22, height: 34, rx: 3, fill: c }), s('path', { d: 'M-7-10h14M-7-3h14M-7 4h14', stroke: '#0A0E14', 'stroke-width': 2 }), s('circle', { cx: 5, cy: 11, r: 2, fill: '#0A0E14' })]],
  pc: ['Poste fixe', '#93A2B4', (c) => [s('rect', { x: -16, y: -14, width: 32, height: 22, rx: 3, fill: c }), s('rect', { x: -12, y: -10, width: 24, height: 14, fill: '#0A0E14', opacity: .55 }), s('path', { d: 'M-7 15h14M0 8v7', stroke: c, 'stroke-width': 3 })]],
  portable: ['Portable', '#B9C4D2', (c) => [s('rect', { x: -13, y: -12, width: 26, height: 17, rx: 2, fill: c }), s('rect', { x: -10, y: -9, width: 20, height: 11, fill: '#0A0E14', opacity: .55 }), s('path', { d: 'M-18 9h36l-3 4h-30z', fill: c })]],
  imprimante: ['Imprimante', '#C084FC', (c) => [s('rect', { x: -9, y: -16, width: 18, height: 9, fill: c, opacity: .7 }), s('rect', { x: -16, y: -8, width: 32, height: 16, rx: 3, fill: c }), s('rect', { x: -9, y: 5, width: 18, height: 10, fill: '#EEF2F6' })]],
  wifi: ['Point d’accès Wi-Fi', '#38D6E8', (c) => [s('circle', { r: 5, fill: c }), s('path', { d: 'M-10-7a14 14 0 0 1 20 0M-15-12a21 21 0 0 1 30 0', stroke: c, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }), s('rect', { x: -12, y: 7, width: 24, height: 8, rx: 3, fill: c })]],
  telephone: ['Téléphone IP', '#A3E635', (c) => [s('rect', { x: -15, y: -8, width: 30, height: 20, rx: 4, fill: c }), s('path', { d: 'M-15-4c0-8 30-8 30 0', stroke: c, 'stroke-width': 5, fill: 'none' }), s('path', { d: 'M-6 0h3M2 0h3M-6 5h3M2 5h3', stroke: '#0A0E14', 'stroke-width': 2 })]]
};
const LIENS = { ethernet: ['Ethernet (cuivre)', '#93A2B4', ''], fibre: ['Fibre optique', '#E0A649', ''], wifi: ['Wi-Fi', '#38D6E8', '5 5'], wan: ['WAN / internet', '#8B7FE8', '10 5'], trunk: ['Trunk (VLAN)', '#5FD3A3', ''] };

function validerNoeud(n) {
  if (!n || typeof n !== 'object') return null;
  return { id: V.id(n.id), type: V.parmi(n.type, Object.keys(TYPES), 'pc'), nom: V.ligne(n.nom, 30) || 'Équipement', ip: V.ipv4(n.ip || ''), vlan: V.int(n.vlan, 0, 4094, 0), notes: V.txt(n.notes, 300),
    x: V.nb(n.x, -10000, 10000, 0), y: V.nb(n.y, -10000, 10000, 0) };
}
function validerBase(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.noeuds)) return null;
  const noeuds = V.liste(b.noeuds, validerNoeud, MAX_N), ids = new Set(noeuds.map((n) => n.id)), vus = new Set();
  const liens = V.liste(b.liens, (l) => {
    if (!l || typeof l !== 'object' || !ids.has(l.a) || !ids.has(l.b) || l.a === l.b) return null;
    const cle = [l.a, l.b].sort().join('|');
    if (vus.has(cle)) return null;
    vus.add(cle);
    return { id: V.id(l.id), a: l.a, b: l.b, type: V.parmi(l.type, Object.keys(LIENS)), etiquette: V.ligne(l.etiquette, 24) };
  }, MAX_L);
  return { nom: V.ligne(b.nom, 60) || 'Mon réseau', noeuds, liens };
}
function demo() {
  const N = (type, nom, ip, x, y, vlan) => ({ id: nouvelId(), type, nom, ip, x, y, vlan: vlan || 0, notes: '' });
  const n = {
    net: N('internet', 'Internet', '', 560, 20), fw: N('parefeu', 'pfSense', '192.168.10.254', 560, 160), rt: N('routeur', 'Routeur cœur', '192.168.10.1', 560, 300),
    sw: N('switch', 'Switch cœur', '192.168.10.2', 560, 440), sw1: N('switch', 'Switch étage 1', '192.168.20.2', 280, 580, 20), sw2: N('switch', 'Switch serveurs', '192.168.10.3', 860, 580, 10),
    ad: N('serveur', 'SRV-AD01', '192.168.10.5', 720, 740, 10), web: N('serveur', 'SRV-WEB01', '192.168.10.10', 860, 740, 10), bdd: N('serveur', 'SRV-BDD01', '192.168.10.11', 1000, 740, 10),
    pc1: N('pc', 'PC-COMPTA-01', '192.168.20.21', 60, 740, 20), pc2: N('pc', 'PC-COMPTA-02', '192.168.20.22', 200, 740, 20), lap: N('portable', 'PT-DIRECTION', '192.168.20.30', 340, 740, 20),
    imp: N('imprimante', 'IMP-2E-ETAGE', '192.168.20.50', 480, 740, 20), ap: N('wifi', 'Borne Wi-Fi', '192.168.30.2', 280, 400, 30), tel: N('telephone', 'Poste accueil', '192.168.40.10', 120, 400, 40)
  };
  const L = (a, b, type, etiquette) => ({ id: nouvelId(), a: n[a].id, b: n[b].id, type, etiquette: etiquette || '' });
  return { nom: 'Réseau de l’entreprise', noeuds: Object.values(n), liens: [L('net', 'fw', 'wan', 'Fibre FAI'), L('fw', 'rt', 'ethernet'), L('rt', 'sw', 'trunk', 'Trunk 802.1Q'),
    L('sw', 'sw1', 'fibre', '10 Gb/s'), L('sw', 'sw2', 'fibre', '10 Gb/s'), L('sw2', 'ad', 'ethernet'), L('sw2', 'web', 'ethernet'), L('sw2', 'bdd', 'ethernet'),
    L('sw1', 'pc1', 'ethernet'), L('sw1', 'pc2', 'ethernet'), L('sw1', 'lap', 'ethernet'), L('sw1', 'imp', 'ethernet'), L('sw', 'ap', 'ethernet', 'PoE'), L('sw', 'tel', 'ethernet', 'PoE')] };
}
let base = stock.lire(CLE, validerBase, demo);
let attente = 0;
const sauver = () => { clearTimeout(attente); attente = setTimeout(() => stock.ecrire(CLE, base), 250); };

// ---------- État de l'éditeur ----------
const vue = { x: 0, y: 0, k: 1 };
let sel = null;            // { genre: 'n' | 'l', id }
let modeLien = false, source = null, glisse = null, curseur = null;
const parId = () => new Map(base.noeuds.map((n) => [n.id, n]));

// ---------- Interface ----------
const app = $('app');
const svg = s('svg', { classe: 'plan', tabindex: 0, role: 'application', 'aria-label': 'Schéma réseau. Glisser pour déplacer, molette pour zoomer, Suppr pour effacer la sélection.' });
const monde = s('g');
svg.append(s('defs', null, s('pattern', { id: 'grille', width: GRILLE, height: GRILLE, patternUnits: 'userSpaceOnUse' }, s('path', { d: 'M' + GRILLE + ' 0H0V' + GRILLE, fill: 'none', stroke: 'rgba(238,242,246,.05)' }))),
  s('rect', { classe: 'fond', x: -20000, y: -20000, width: 40000, height: 40000, fill: 'url(#grille)' }), monde);
const fond = svg.querySelector('.fond');
const titre = h('input', { classe: 'entree titre-plan', maxlength: 60, valeur: base.nom, 'aria-label': 'Nom du schéma' });
titre.addEventListener('input', () => { base.nom = V.ligne(titre.value, 60) || 'Mon réseau'; sauver(); });
const btnLien = h('button', { classe: 'btn', type: 'button', title: 'Relier deux équipements (L)', surClic: () => basculerLien() });
const typeLien = h('select', { classe: 'entree', 'aria-label': 'Type de câble' }, Object.entries(LIENS).map(([k, v]) => h('option', { value: k, texte: v[0] })));
const palette = h('div', { classe: 'palette' }, Object.entries(TYPES).map(([k, [nom, coul, dessin]]) =>
  h('button', { classe: 'outil', type: 'button', title: 'Ajouter : ' + nom, surClic: () => ajouter(k) }, s('svg', { viewBox: '-22 -22 44 44', 'aria-hidden': 'true' }, dessin(coul)), h('span', { texte: nom }))));
const panneauSel = h('div', { classe: 'sel' });
const controle = h('div', { classe: 'controle' });
const aide = h('p', { classe: 'aide-plan doux petit' });
app.append(h('div', { classe: 'editeur' },
  h('aside', { classe: 'panneau cote-g' }, h('h2', null, 'Ajouter'), palette, h('h2', null, 'Câbles'), h('div', { classe: 'form' }, typeLien, btnLien), aide),
  h('section', { classe: 'panneau zone-plan' },
    h('div', { classe: 'barre-plan' }, titre,
      h('button', { classe: 'btn petit', type: 'button', title: 'Tout voir', surClic: cadrer }, '⤢ Tout voir'),
      h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger(nomFichier('json'), JSON.stringify(base, null, 1)) }, icone('telecharger'), 'JSON'),
      h('button', { classe: 'btn petit', type: 'button', surClic: exporterPng }, icone('telecharger'), 'Image PNG'),
      h('button', { classe: 'btn petit', type: 'button', surClic: () => importerJSON(validerBase, (b) => { base = b; titre.value = b.nom; sel = null; sauver(); rendre(); cadrer(); toast('Schéma importé : ' + b.noeuds.length + ' équipements.'); }) }, icone('importer'), 'Importer'),
      h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Repartir de zéro ?', 'Le schéma actuel sera effacé (pense à l’exporter avant).', 'Tout effacer')) { base = { nom: 'Nouveau réseau', noeuds: [], liens: [] }; titre.value = base.nom; sel = null; sauver(); rendre(); } } }, 'Vider'),
      h('button', { classe: 'btn petit', type: 'button', surClic: async () => { if (await confirmer('Recharger l’exemple ?', 'Le schéma actuel sera remplacé par le réseau d’exemple.', 'Recharger')) { base = demo(); titre.value = base.nom; sel = null; sauver(); rendre(); cadrer(); } } }, 'Exemple')),
    svg),
  h('aside', { classe: 'panneau cote-d' }, h('h2', null, 'Sélection'), panneauSel, h('h2', null, 'Contrôles'), controle)));
const nomFichier = (ext) => (base.nom.normalize('NFD').replace(/[^\w-]+/g, '-').replace(/-+/g, '-').toLowerCase() || 'reseau') + '.' + ext;

function basculerLien(forcer) {
  modeLien = forcer === undefined ? !modeLien : forcer; source = null;
  vider(btnLien).append(modeLien ? '✕ Annuler' : '⟷ Relier');
  btnLien.classList.toggle('prim', modeLien);
  svg.classList.toggle('mode-lien', modeLien);
  aide.textContent = modeLien ? 'Clique sur le premier équipement, puis sur le second.' : 'Glisse les équipements pour les placer. Molette : zoom. Glisser le fond : se déplacer. Suppr : effacer.';
  rendre();
}
function ajouter(type) {
  if (base.noeuds.length >= MAX_N) { toast(MAX_N + ' équipements au maximum.', 'warn'); return; }
  const r = svg.getBoundingClientRect();
  const cx = (r.width / 2 - vue.x) / vue.k, cy = (r.height / 2 - vue.y) / vue.k;
  const nb = base.noeuds.filter((n) => n.type === type).length + 1;
  const n = validerNoeud({ id: nouvelId(), type, nom: TYPES[type][0].split(' ')[0].toUpperCase().replace('’', '') + '-' + String(nb).padStart(2, '0'), x: Math.round((cx + (Math.random() - 0.5) * 80) / GRILLE) * GRILLE, y: Math.round((cy + (Math.random() - 0.5) * 80) / GRILLE) * GRILLE });
  base.noeuds.push(n); sel = { genre: 'n', id: n.id }; sauver(); rendre();
}
function relier(a, b) {
  if (a === b) return;
  if (base.liens.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) { toast('Ces deux équipements sont déjà reliés.', 'warn'); return; }
  if (base.liens.length >= MAX_L) { toast(MAX_L + ' câbles au maximum.', 'warn'); return; }
  const l = { id: nouvelId(), a, b, type: typeLien.value, etiquette: '' };
  base.liens.push(l); sel = { genre: 'l', id: l.id }; sauver();
}
function supprimerSel() {
  if (!sel) return;
  if (sel.genre === 'n') { base.noeuds = base.noeuds.filter((n) => n.id !== sel.id); base.liens = base.liens.filter((l) => l.a !== sel.id && l.b !== sel.id); }
  else base.liens = base.liens.filter((l) => l.id !== sel.id);
  sel = null; sauver(); rendre();
}

// ---------- Dessin ----------
function rendre(garderPanneau) {
  monde.setAttribute('transform', 'translate(' + vue.x + ' ' + vue.y + ') scale(' + vue.k + ')');
  vider(monde);
  const m = parId();
  for (const l of base.liens) {
    const a = m.get(l.a), b = m.get(l.b);
    if (!a || !b) continue;
    const [nom, coul, tirets] = LIENS[l.type], choisi = sel && sel.genre === 'l' && sel.id === l.id;
    const g = s('g', { classe: 'lien' + (choisi ? ' choisi' : '') });
    g.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'transparent', 'stroke-width': 14 }),
      s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: choisi ? '#EEF2F6' : coul, 'stroke-width': l.type === 'fibre' || l.type === 'trunk' ? 3.5 : 2.2, 'stroke-dasharray': tirets || null }));
    if (l.etiquette) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, w = l.etiquette.length * 6.4 + 10;
      g.append(s('rect', { x: mx - w / 2, y: my - 9, width: w, height: 17, rx: 5, fill: '#0E141C', stroke: coul, 'stroke-width': 1 }), s('text', { x: mx, y: my + 3.5, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#EEF2F6', texte: l.etiquette }));
    }
    g.addEventListener('pointerdown', (e) => { if (modeLien) return; e.stopPropagation(); sel = { genre: 'l', id: l.id }; rendre(); });
    monde.append(g);
  }
  if (modeLien && source && curseur) { const a = m.get(source); if (a) monde.append(s('line', { x1: a.x, y1: a.y, x2: curseur[0], y2: curseur[1], stroke: '#5FD3A3', 'stroke-width': 2, 'stroke-dasharray': '6 4', 'pointer-events': 'none' })); }
  const ipVues = new Map();
  for (const n of base.noeuds) if (n.ip) ipVues.set(n.ip, (ipVues.get(n.ip) || 0) + 1);
  for (const n of base.noeuds) {
    const [, coul, dessin] = TYPES[n.type], choisi = (sel && sel.genre === 'n' && sel.id === n.id) || source === n.id;
    const doublon = n.ip && ipVues.get(n.ip) > 1;
    const g = s('g', { classe: 'noeud' + (choisi ? ' choisi' : ''), transform: 'translate(' + n.x + ' ' + n.y + ')' });
    g.append(s('circle', { r: 27, classe: 'halo', fill: choisi ? 'rgba(95,211,163,.16)' : 'rgba(14,20,28,.85)', stroke: choisi ? '#5FD3A3' : doublon ? '#F06A6A' : 'rgba(238,242,246,.12)', 'stroke-width': choisi ? 2 : 1.2 }),
      ...dessin(coul),
      s('text', { y: 42, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#EEF2F6', classe: 'nom', texte: n.nom }),
      n.ip ? s('text', { y: 55, 'text-anchor': 'middle', 'font-size': 10, fill: doublon ? '#F06A6A' : '#93A2B4', 'font-family': 'monospace', texte: n.ip }) : null,
      n.vlan ? s('g', { transform: 'translate(19 -24)' }, s('rect', { x: -2, y: -8, width: 8 + String(n.vlan).length * 6.2 + 8, height: 15, rx: 7, fill: '#8B7FE8' }), s('text', { x: 3, y: 3, 'font-size': 9.5, 'font-weight': 800, fill: '#0A0E14', texte: 'V' + n.vlan })) : null);
    g.addEventListener('pointerdown', (e) => pressionNoeud(e, n));
    monde.append(g);
  }
  if (!garderPanneau) rendreSel();
  rendreControle();
}
function rendreSel() {
  vider(panneauSel);
  const champ = (lib, el) => h('label', { classe: 'champ' }, lib, el);
  if (!sel) { panneauSel.append(h('p', { classe: 'doux petit', texte: 'Clique sur un équipement ou un câble pour le modifier.' })); return; }
  if (sel.genre === 'n') {
    const n = base.noeuds.find((x) => x.id === sel.id);
    if (!n) { sel = null; return rendreSel(); }
    const nom = h('input', { maxlength: 30, valeur: n.nom }), ip = h('input', { maxlength: 15, valeur: n.ip, classe: 'mono', placeholder: '192.168.1.10' });
    const vlan = h('input', { type: 'number', min: 0, max: 4094, valeur: n.vlan || '' }), notes = h('textarea', { maxlength: 300 }); notes.value = n.notes;
    const type = h('select', null, Object.entries(TYPES).map(([k, v]) => h('option', { value: k, texte: v[0] }))); type.value = n.type;
    nom.addEventListener('input', () => { n.nom = V.ligne(nom.value, 30) || 'Équipement'; sauver(); majVue(); });
    ip.addEventListener('input', () => { const v = V.ipv4(ip.value); ip.classList.toggle('invalide', !!ip.value.trim() && !v); if (v || !ip.value.trim()) { n.ip = v; sauver(); majVue(); } });
    vlan.addEventListener('input', () => { n.vlan = V.int(+vlan.value, 0, 4094, 0); sauver(); majVue(); });
    notes.addEventListener('input', () => { n.notes = V.txt(notes.value, 300); sauver(); });
    type.addEventListener('change', () => { n.type = type.value; sauver(); majVue(); });
    const cables = base.liens.filter((l) => l.a === n.id || l.b === n.id).length;
    panneauSel.append(h('div', { classe: 'form' }, champ('Nom', nom), champ('Type', type), h('div', { classe: 'grille g2' }, champ('Adresse IP', ip), champ('VLAN', vlan)), champ('Notes', notes),
      h('p', { classe: 'doux petit', texte: cables + ' câble(s) branché(s).' }),
      h('div', { classe: 'ligne' }, h('button', { classe: 'btn petit', type: 'button', texte: 'Dupliquer', surClic: () => {
        if (base.noeuds.length >= MAX_N) return;
        const c = validerNoeud({ ...n, id: nouvelId(), nom: n.nom + '-B', ip: '', x: n.x + 60, y: n.y + 20 }); base.noeuds.push(c); sel = { genre: 'n', id: c.id }; sauver(); rendre();
      } }), h('button', { classe: 'btn petit danger', type: 'button', surClic: supprimerSel }, icone('poubelle'), 'Supprimer'))));
  } else {
    const l = base.liens.find((x) => x.id === sel.id);
    if (!l) { sel = null; return rendreSel(); }
    const m = parId(), et = h('input', { maxlength: 24, valeur: l.etiquette, placeholder: 'Ex. 1 Gb/s, port 24…' });
    const ty = h('select', null, Object.entries(LIENS).map(([k, v]) => h('option', { value: k, texte: v[0] }))); ty.value = l.type;
    et.addEventListener('input', () => { l.etiquette = V.ligne(et.value, 24); sauver(); majVue(); });
    ty.addEventListener('change', () => { l.type = ty.value; sauver(); majVue(); });
    panneauSel.append(h('div', { classe: 'form' }, h('p', { classe: 'petit', texte: (m.get(l.a) || {}).nom + '  ⟷  ' + (m.get(l.b) || {}).nom }), champ('Type de câble', ty), champ('Étiquette', et),
      h('button', { classe: 'btn petit danger', type: 'button', surClic: supprimerSel }, icone('poubelle'), 'Supprimer le câble')));
  }
}
// met à jour le dessin sans reconstruire le panneau (pour garder le curseur dans le champ en cours d'édition)
function majVue() { rendre(true); }
function rendreControle() {
  vider(controle);
  const m = parId(), deg = new Map(base.noeuds.map((n) => [n.id, 0]));
  for (const l of base.liens) { deg.set(l.a, deg.get(l.a) + 1); deg.set(l.b, deg.get(l.b) + 1); }
  const isoles = base.noeuds.filter((n) => !deg.get(n.id));
  const ips = new Map(); base.noeuds.forEach((n) => { if (n.ip) ips.set(n.ip, (ips.get(n.ip) || []).concat(n.nom)); });
  const doublons = [...ips].filter(([, l]) => l.length > 1);
  const sansIp = base.noeuds.filter((n) => !n.ip && n.type !== 'internet');
  const parType = {};
  base.noeuds.forEach((n) => { parType[n.type] = (parType[n.type] || 0) + 1; });
  controle.append(
    h('p', { classe: 'petit', texte: base.noeuds.length + ' équipements · ' + base.liens.length + ' câbles' }),
    h('div', { classe: 'compteurs' }, Object.entries(parType).map(([t, n]) => h('span', { classe: 'badge nu', texte: n + ' ' + TYPES[t][0].toLowerCase() }))),
    h('ul', { classe: 'verifs' },
      h('li', { classe: doublons.length ? 'ko' : 'ok', texte: doublons.length ? 'Conflit d’IP : ' + doublons.map(([ip, l]) => ip + ' (' + l.join(', ') + ')').join(' ; ') : 'Aucune adresse IP en double' }),
      h('li', { classe: isoles.length ? 'warn' : 'ok', texte: isoles.length ? isoles.length + ' équipement(s) sans câble : ' + isoles.slice(0, 4).map((n) => n.nom).join(', ') : 'Tous les équipements sont reliés' }),
      h('li', { classe: sansIp.length ? 'warn' : 'ok', texte: sansIp.length ? sansIp.length + ' équipement(s) sans adresse IP' : 'Toutes les adresses sont renseignées' })),
    h('div', { classe: 'legende-liens' }, Object.values(LIENS).map(([nom, coul, t]) => h('span', null, s('svg', { viewBox: '0 0 30 6', 'aria-hidden': 'true' }, s('line', { x1: 0, y1: 3, x2: 30, y2: 3, stroke: coul, 'stroke-width': 2.5, 'stroke-dasharray': t || null })), nom))));
}

// ---------- Souris / doigts ----------
const versMonde = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left - vue.x) / vue.k, (e.clientY - r.top - vue.y) / vue.k]; };
function pressionNoeud(e, n) {
  e.stopPropagation();
  svg.focus({ preventScroll: true });
  if (modeLien) {
    if (!source) { source = n.id; rendre(); }
    else { relier(source, n.id); source = null; rendre(); }
    return;
  }
  sel = { genre: 'n', id: n.id };
  const [mx, my] = versMonde(e);
  glisse = { genre: 'noeud', n, dx: mx - n.x, dy: my - n.y, bouge: false };
  svg.setPointerCapture(e.pointerId);
  rendre();
}
svg.addEventListener('pointerdown', (e) => {
  if (e.target !== fond && e.target !== svg) return;
  if (modeLien) { source = null; rendre(); return; }
  sel = null;
  glisse = { genre: 'fond', x: e.clientX, y: e.clientY, ox: vue.x, oy: vue.y };
  svg.setPointerCapture(e.pointerId);
  svg.focus({ preventScroll: true });
  rendre();
});
svg.addEventListener('pointermove', (e) => {
  if (modeLien && source) { curseur = versMonde(e); rendre(); return; }
  if (!glisse) return;
  if (glisse.genre === 'fond') { vue.x = glisse.ox + e.clientX - glisse.x; vue.y = glisse.oy + e.clientY - glisse.y; monde.setAttribute('transform', 'translate(' + vue.x + ' ' + vue.y + ') scale(' + vue.k + ')'); return; }
  const [mx, my] = versMonde(e);
  glisse.n.x = Math.round((mx - glisse.dx) / GRILLE) * GRILLE; glisse.n.y = Math.round((my - glisse.dy) / GRILLE) * GRILLE;
  glisse.bouge = true;
  rendre();
});
const fin = () => { if (glisse && glisse.bouge) sauver(); glisse = null; };
svg.addEventListener('pointerup', fin);
svg.addEventListener('pointercancel', fin);
svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const r = svg.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  const k = Math.max(0.25, Math.min(3, vue.k * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.0025)));
  vue.x = px - (px - vue.x) * k / vue.k; vue.y = py - (py - vue.y) * k / vue.k; vue.k = k;
  rendre();
}, { passive: false });
svg.addEventListener('keydown', (e) => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); supprimerSel(); }
  else if (e.key === 'Escape') { if (modeLien) basculerLien(false); else { sel = null; rendre(); } }
  else if (e.key.toLowerCase() === 'l') basculerLien();
  else if (sel && sel.genre === 'n' && e.key.startsWith('Arrow')) {
    e.preventDefault();
    const n = base.noeuds.find((x) => x.id === sel.id), d = GRILLE;
    if (n) { if (e.key === 'ArrowLeft') n.x -= d; if (e.key === 'ArrowRight') n.x += d; if (e.key === 'ArrowUp') n.y -= d; if (e.key === 'ArrowDown') n.y += d; sauver(); rendre(); }
  }
});
function cadrer() {
  const r = svg.getBoundingClientRect();
  if (!base.noeuds.length || !r.width) { vue.x = r.width / 2; vue.y = r.height / 2; vue.k = 1; rendre(); return; }
  const xs = base.noeuds.map((n) => n.x), ys = base.noeuds.map((n) => n.y);
  const x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 60, y0 = Math.min(...ys) - 50, y1 = Math.max(...ys) + 70;
  vue.k = Math.max(0.25, Math.min(1.6, Math.min(r.width / (x1 - x0), r.height / (y1 - y0))));
  vue.x = (r.width - (x1 - x0) * vue.k) / 2 - x0 * vue.k; vue.y = (r.height - (y1 - y0) * vue.k) / 2 - y0 * vue.k;
  rendre();
}
function exporterPng() {
  if (!base.noeuds.length) { toast('Le schéma est vide.', 'warn'); return; }
  const xs = base.noeuds.map((n) => n.x), ys = base.noeuds.map((n) => n.y);
  const x0 = Math.min(...xs) - 80, y0 = Math.min(...ys) - 60, w = Math.max(...xs) - x0 + 80, hh = Math.max(...ys) - y0 + 90;
  const copie = s('svg', { viewBox: x0 + ' ' + (y0 - 30) + ' ' + w + ' ' + (hh + 30), width: Math.round(w * 2), height: Math.round((hh + 30) * 2) },
    s('rect', { x: x0, y: y0 - 30, width: w, height: hh + 30, fill: '#0A0E14' }),
    s('text', { x: x0 + 16, y: y0 - 6, 'font-size': 16, 'font-weight': 800, fill: '#EEF2F6', 'font-family': 'Arial, sans-serif', texte: base.nom }));
  const g = monde.cloneNode(true); g.removeAttribute('transform');
  g.querySelectorAll('text').forEach((t) => { if (!t.getAttribute('font-family')) t.setAttribute('font-family', 'Arial, sans-serif'); });
  copie.append(g);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copie)], { type: 'image/svg+xml' }));
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); const a = h('a', { href: u, download: nomFichier('png') }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Export impossible dans ce navigateur.', 'ko'); };
  img.src = url;
}
basculerLien(false);
requestAnimationFrame(cadrer);
window.addEventListener('resize', () => rendre());
})();
