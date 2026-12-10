/* NetWatch — tableau de bord de supervision réseau.
   Le site est statique (sans serveur) : un navigateur ne peut pas « pinguer » des machines.
   Les mesures (latence, perte, CPU, RAM…) sont donc SIMULÉES, avec des pannes aléatoires réalistes.
   La liste des équipements, elle, est la tienne et reste enregistrée dans le navigateur. */
(function () {
'use strict';
if (!window.MG) return;
const { h, s, $, vider, V, stock, toast, fenetre, confirmer, telecharger, importerJSON, icone, nouvelId } = window.MG;
const CLE = 'mg.netwatch.v1';
const TYPES = { 'Serveur': 4, 'Routeur': 1.5, 'Switch': 1, 'Pare-feu': 1.8, 'NAS': 3, 'Imprimante': 6, 'Point d’accès': 3.5, 'Site web': 28 };
const HISTO = 90;   // points gardés par machine (1 point par vérification)

function validerHote(x) {
  if (!x || typeof x !== 'object') return null;
  const ip = V.ipv4(x.ip || '');
  const nom = V.ligne(x.nom, 40);
  if (!ip || !nom) return null;
  return { id: V.id(x.id), nom, ip, type: V.parmi(x.type, Object.keys(TYPES), 'Serveur'), services: V.ligne(x.services, 80), critique: V.bool(x.critique), fragile: V.nb(x.fragile, 0, 1, 0.1) };
}
const validerBase = (b) => (b && Array.isArray(b.hotes) ? { hotes: V.liste(b.hotes, validerHote, 200), intervalle: V.parmi(b.intervalle, [1, 2, 5, 10], 2) } : null);
function demo() {
  return { intervalle: 2, hotes: [
    ['Routeur principal', '192.168.10.1', 'Routeur', 'SSH, SNMP', true, 0.05], ['Pare-feu pfSense', '192.168.10.254', 'Pare-feu', 'HTTPS, VPN', true, 0.05],
    ['Switch cœur', '192.168.10.2', 'Switch', 'SNMP', true, 0.03], ['SRV-AD01 (Active Directory)', '192.168.10.5', 'Serveur', 'DNS, LDAP, Kerberos', true, 0.12],
    ['SRV-WEB01', '192.168.10.10', 'Serveur', 'HTTP, HTTPS', false, 0.25], ['SRV-BDD01 (MariaDB)', '192.168.10.11', 'Serveur', 'MySQL 3306', true, 0.15],
    ['NAS Synology', '192.168.10.20', 'NAS', 'SMB, sauvegardes', false, 0.2], ['Imprimante 2e étage', '192.168.10.50', 'Imprimante', 'IPP 631', false, 0.6],
    ['Borne Wi-Fi accueil', '192.168.10.60', 'Point d’accès', 'Wi-Fi invités', false, 0.35]
  ].map(([nom, ip, type, services, critique, fragile]) => ({ id: nouvelId(), nom, ip, type, services, critique, fragile })) };
}
let base = stock.lire(CLE, validerBase, demo);
const sauver = () => stock.ecrire(CLE, base);

// ---------- Simulation ----------
const mesures = new Map();   // id → état de supervision (non enregistré)
const journal = [];
const alea = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
function etatDe(x) {
  let m = mesures.get(x.id);
  if (!m) {
    m = { etat: 'up', lat: [], perte: 0, ok: 0, total: 0, depuis: Date.now(), cpu: 15 + alea() * 30, ram: 30 + alea() * 30, disque: 35 + alea() * 40, trafic: 5 + alea() * 40, force: null };
    mesures.set(x.id, m);
  }
  return m;
}
function noter(x, avant, apres) {
  const txt = { up: 'de nouveau joignable', degrade: 'répond lentement (dégradé)', down: 'ne répond plus (injoignable)' }[apres];
  journal.unshift({ quand: Date.now(), nom: x.nom, ip: x.ip, etat: apres, texte: txt });
  if (journal.length > 60) journal.length = 60;
  if (apres === 'down' && x.critique) toast('ALERTE : ' + x.nom + ' (' + x.ip + ') ne répond plus !', 'ko');
}
function tick() {
  for (const x of base.hotes) {
    const m = etatDe(x), f = x.fragile, avant = m.etat;
    if (m.force) m.etat = m.force;
    else if (m.etat === 'up') { if (alea() < 0.004 * f * 3) m.etat = 'down'; else if (alea() < 0.012 * f * 3) m.etat = 'degrade'; }
    else if (m.etat === 'degrade') { if (alea() < 0.18) m.etat = 'up'; else if (alea() < 0.03) m.etat = 'down'; }
    else if (alea() < 0.07) m.etat = 'up';
    if (avant !== m.etat) { m.depuis = Date.now(); noter(x, avant, m.etat); }
    const b = TYPES[x.type];
    let l = m.etat === 'down' ? null : m.etat === 'degrade' ? b * (8 + alea() * 25) + 60 * alea() : b * (0.7 + alea() * 0.6) + (alea() < 0.05 ? b * 4 * alea() : 0);
    m.lat.push(l === null ? null : Math.round(l * 10) / 10);
    if (m.lat.length > HISTO) m.lat.shift();
    m.total++; if (l !== null) m.ok++;
    const recents = m.lat.slice(-20);
    m.perte = Math.round(recents.filter((v) => v === null).length / recents.length * 100);
    const deriv = (v, lo, hi, amp) => Math.max(lo, Math.min(hi, v + (alea() - 0.5) * amp));
    m.cpu = m.etat === 'down' ? 0 : deriv(m.cpu + (m.etat === 'degrade' ? 3 : -0.4), 2, 99, 9);
    m.ram = m.etat === 'down' ? 0 : deriv(m.ram, 10, 97, 3);
    m.disque = deriv(m.disque + 0.01, 5, 99, 0.2);
    m.trafic = m.etat === 'down' ? 0 : deriv(m.trafic, 0.5, 940, 12);
  }
  rendre();
}

// ---------- Interface ----------
const app = $('app');
const kpis = h('div', { classe: 'grille g4' });
const corps = h('tbody');
const detail = h('section', { classe: 'panneau detail' });
const evts = h('ol', { classe: 'evts' });
let choisi = null, pause = false, minuteur = 0;
const btnPause = h('button', { classe: 'btn', type: 'button', surClic: () => { pause = !pause; majPause(); } });
const selInt = h('select', { classe: 'entree', 'aria-label': 'Fréquence des vérifications' }, [1, 2, 5, 10].map((v) => h('option', { value: v, texte: 'Toutes les ' + v + ' s' })));
selInt.value = String(base.intervalle);
selInt.addEventListener('change', () => { base.intervalle = +selInt.value; sauver(); relancer(); });
function majPause() { vider(btnPause).append(icone(pause ? 'lecture' : 'pause'), pause ? 'Reprendre' : 'Pause'); }
function relancer() { clearInterval(minuteur); minuteur = setInterval(() => { if (!pause && !document.hidden) tick(); }, base.intervalle * 1000); }
app.append(kpis,
  h('div', { classe: 'cotes' },
    h('section', { classe: 'panneau' },
      h('div', { classe: 'titre-bloc' }, 'Équipements surveillés', h('div', { classe: 'droite' }, selInt, btnPause,
        h('button', { classe: 'btn prim', type: 'button', surClic: () => editer(null) }, icone('plus'), 'Ajouter'))),
      h('div', { classe: 'tableau-zone' }, h('table', { classe: 'tableau' },
        h('thead', null, h('tr', null, ['État', 'Nom', 'Adresse IP', 'Latence', 'Tendance', 'Perte', 'Disponibilité'].map((t) => h('th', { texte: t })))), corps)),
      h('div', { classe: 'ligne fin outils-bas' },
        h('button', { classe: 'btn petit', type: 'button', surClic: rapport }, icone('telecharger'), 'Rapport JSON'),
        h('button', { classe: 'btn petit', type: 'button', surClic: () => importerJSON(validerBase, (b) => { base = b; sauver(); mesures.clear(); choisi = null; rendre(); toast(b.hotes.length + ' équipements importés.'); }) }, icone('importer'), 'Importer une liste'),
        h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Réinitialiser ?', 'La liste sera remplacée par le réseau de démonstration.', 'Réinitialiser')) { base = demo(); sauver(); mesures.clear(); choisi = null; rendre(); } } }, 'Démo'))),
    h('div', { classe: 'colonne' }, detail, h('section', { classe: 'panneau' }, h('h2', null, 'Journal des alertes'), evts))));

function kpi(t, v, sTxt, c) { return h('div', { classe: 'kpi ' + (c || '') }, h('span', { texte: t }), h('b', { texte: v }), sTxt ? h('small', { texte: sTxt }) : null); }
const BADGE = { up: ['En ligne', 'ok'], degrade: ['Dégradé', 'warn'], down: ['Hors ligne', 'ko'] };
const dernier = (m) => { for (let i = m.lat.length - 1; i >= 0; i--) if (m.lat[i] !== null) return m.lat[i]; return null; };
const dispo = (m) => m.total ? m.ok / m.total * 100 : 100;
function sparkline(m) {
  const W = 120, H = 28, l = m.lat.slice(-40), max = Math.max(5, ...l.filter((v) => v !== null));
  const pts = l.map((v, i) => v === null ? null : [i / 39 * W, H - 2 - v / max * (H - 4)]);
  let d = '', lev = true;
  for (const p of pts) { if (!p) { lev = true; continue; } d += (lev ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); lev = false; }
  return s('svg', { viewBox: '0 0 ' + W + ' ' + H, classe: 'spark', 'aria-hidden': 'true' }, s('path', { d: d || 'M0 0', fill: 'none', stroke: m.etat === 'down' ? '#F06A6A' : m.etat === 'degrade' ? '#E0A649' : '#5FD3A3', 'stroke-width': 1.6 }),
    ...pts.map((p, i) => (p ? null : s('rect', { x: i / 39 * W - 1, y: 0, width: 2.5, height: H, fill: 'rgba(240,106,106,.5)' }))).filter(Boolean));
}
function rendre() {
  const H = base.hotes, M = H.map(etatDe);
  const up = M.filter((m) => m.etat === 'up').length, down = H.filter((x, i) => M[i].etat === 'down'), lat = M.map(dernier).filter((v) => v !== null);
  const glob = M.length ? M.reduce((a, m) => a + dispo(m), 0) / M.length : 100;
  vider(kpis).append(
    kpi('Équipements en ligne', up + ' / ' + H.length, M.filter((m) => m.etat === 'degrade').length + ' dégradé(s)', down.length ? 'ko' : up === H.length ? 'ok' : 'warn'),
    kpi('Injoignables', down.length, down.length ? down.map((x) => x.nom).slice(0, 2).join(', ') : 'tout répond', down.length ? 'ko' : 'ok'),
    kpi('Latence moyenne', lat.length ? (lat.reduce((a, b) => a + b, 0) / lat.length).toFixed(1).replace('.', ',') + ' ms' : '—', 'sur les équipements joignables'),
    kpi('Disponibilité globale', glob.toFixed(2).replace('.', ',') + ' %', 'depuis l’ouverture de la page', glob >= 99 ? 'ok' : glob >= 95 ? 'warn' : 'ko'));
  vider(corps);
  if (!H.length) corps.append(h('tr', null, h('td', { colspan: 7, classe: 'vide', texte: 'Aucun équipement : ajoute ton premier serveur.' })));
  H.forEach((x, i) => {
    const m = M[i], [lib, cls] = BADGE[m.etat], l = dernier(m);
    corps.append(h('tr', { classe: 'cliquable' + (choisi === x.id ? ' choisi' : ''), tabindex: 0, surClic: () => { choisi = x.id; rendre(); }, surKeydown: (e) => { if (e.key === 'Enter') { choisi = x.id; rendre(); } } },
      h('td', null, h('span', { classe: 'badge ' + cls, texte: lib })),
      h('td', null, h('b', { texte: x.nom }), x.critique ? h('span', { classe: 'critique', title: 'Équipement critique', texte: ' ★' }) : null, h('div', { classe: 'doux petit', texte: x.type + (x.services ? ' · ' + x.services : '') })),
      h('td', { classe: 'num', texte: x.ip }),
      h('td', { classe: 'num', texte: m.etat === 'down' ? '—' : l === null ? '…' : l.toLocaleString('fr-FR') + ' ms' }),
      h('td', null, sparkline(m)),
      h('td', { classe: 'num' + (m.perte > 10 ? ' rouge' : ''), texte: m.perte + ' %' }),
      h('td', { classe: 'num', texte: dispo(m).toFixed(1).replace('.', ',') + ' %' })));
  });
  rendreDetail();
  vider(evts);
  if (!journal.length) evts.append(h('li', { classe: 'doux', texte: 'Aucun incident pour l’instant.' }));
  for (const e of journal.slice(0, 14)) evts.append(h('li', { classe: e.etat }, h('span', { classe: 'doux petit', texte: new Date(e.quand).toLocaleTimeString('fr-FR') }), ' ', h('b', { texte: e.nom }), ' ', h('span', { texte: e.texte })));
}
function jaugeRonde(nom, v, unite) {
  const r = 26, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, v)) / 100;
  const coul = v > 90 ? '#F06A6A' : v > 75 ? '#E0A649' : '#5FD3A3';
  return h('div', { classe: 'jauge-ronde' }, s('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' },
    s('circle', { cx: 32, cy: 32, r, fill: 'none', stroke: 'rgba(255,255,255,.08)', 'stroke-width': 7 }),
    s('circle', { cx: 32, cy: 32, r, fill: 'none', stroke: coul, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': (c * p).toFixed(1) + ' ' + c.toFixed(1), transform: 'rotate(-90 32 32)' }),
    s('text', { x: 32, y: 36, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#EEF2F6', texte: Math.round(v) + (unite || '%') })), h('span', { texte: nom }));
}
function graphe(m) {
  const W = 320, H = 110, l = m.lat, max = Math.max(5, ...l.filter((v) => v !== null)) * 1.15, n = Math.max(HISTO - 1, 1);
  const pts = l.map((v, i) => v === null ? null : [(HISTO - l.length + i) / n * W, H - v / max * H]);
  let d = '', aire = '', run = [];
  const fermer = () => {
    if (!run.length) return;
    const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    d += 'M' + run.map(f).join('L');
    aire += 'M' + run[0][0].toFixed(1) + ' ' + H + 'L' + run.map(f).join('L') + 'L' + run[run.length - 1][0].toFixed(1) + ' ' + H + 'Z';
    run = [];
  };
  for (const p of pts) { if (p) run.push(p); else fermer(); }
  fermer();
  return s('svg', { viewBox: '0 0 ' + W + ' ' + (H + 16), classe: 'graphe', role: 'img', 'aria-label': 'Latence des ' + HISTO + ' dernières vérifications' },
    [0.25, 0.5, 0.75].map((f) => s('line', { x1: 0, x2: W, y1: H * f, y2: H * f, stroke: 'rgba(255,255,255,.06)' })),
    s('path', { d: aire || 'M0 0', fill: 'rgba(95,211,163,.12)' }),
    s('path', { d: d || 'M0 0', fill: 'none', stroke: '#5FD3A3', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }),
    ...pts.map((p, i) => (p ? null : s('rect', { x: (HISTO - l.length + i) / n * W - 1.5, y: 0, width: 3, height: H, fill: 'rgba(240,106,106,.45)' }))).filter(Boolean),
    s('text', { x: 2, y: 11, 'font-size': 10, fill: '#93A2B4', texte: Math.round(max) + ' ms' }),
    s('text', { x: 2, y: H + 13, 'font-size': 10, fill: '#5C6B7E', texte: 'il y a ' + Math.round(HISTO * base.intervalle / 60 * 10) / 10 + ' min' }),
    s('text', { x: W - 2, y: H + 13, 'font-size': 10, fill: '#5C6B7E', 'text-anchor': 'end', texte: 'maintenant' }));
}
function rendreDetail() {
  vider(detail);
  const x = base.hotes.find((y) => y.id === choisi) || base.hotes[0];
  if (!x) { detail.append(h('p', { classe: 'doux', texte: 'Sélectionne un équipement.' })); return; }
  choisi = x.id;
  const m = etatDe(x), [lib, cls] = BADGE[m.etat], l = m.lat.filter((v) => v !== null);
  const stat = (t, v) => h('div', null, h('span', { classe: 'doux petit', texte: t }), h('b', { classe: 'mono', texte: v }));
  detail.append(
    h('div', { classe: 'titre-bloc' }, h('span', { texte: x.nom }), h('div', { classe: 'droite' }, h('span', { classe: 'badge ' + cls, texte: lib }))),
    h('p', { classe: 'doux petit mono', texte: x.ip + ' · ' + x.type + (x.services ? ' · ' + x.services : '') }),
    graphe(m),
    h('div', { classe: 'grille g3 mini-stats' }, stat('Min', l.length ? Math.min(...l).toLocaleString('fr-FR') + ' ms' : '—'), stat('Moyenne', l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1).replace('.', ',') + ' ms' : '—'), stat('Max', l.length ? Math.max(...l).toLocaleString('fr-FR') + ' ms' : '—')),
    h('div', { classe: 'jauges' }, jaugeRonde('CPU', m.cpu), jaugeRonde('RAM', m.ram), jaugeRonde('Disque', m.disque)),
    h('p', { classe: 'doux petit', texte: 'Trafic : ' + m.trafic.toFixed(1).replace('.', ',') + ' Mb/s · état actuel depuis ' + Math.round((Date.now() - m.depuis) / 1000) + ' s' }),
    h('div', { classe: 'ligne' },
      h('button', { classe: 'btn petit', type: 'button', texte: m.force === 'down' ? 'Rétablir' : 'Simuler une panne', surClic: () => { m.force = m.force === 'down' ? null : 'down'; if (!m.force) m.etat = 'up'; tick(); } }),
      h('button', { classe: 'btn petit', type: 'button', surClic: () => editer(x.id) }, icone('crayon'), 'Modifier'),
      h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Ne plus surveiller ?', x.nom + ' (' + x.ip + ') sera retiré de la supervision.', 'Retirer')) { base.hotes = base.hotes.filter((y) => y.id !== x.id); mesures.delete(x.id); choisi = null; sauver(); rendre(); } } }, icone('poubelle'), 'Retirer')));
}
const champ = (lib, el, aide) => h('label', { classe: 'champ' }, lib, el, aide ? h('span', { classe: 'aide', texte: aide }) : null);
function editer(id) {
  const x = id ? base.hotes.find((y) => y.id === id) : null;
  if (!x && base.hotes.length >= 200) { toast('200 équipements au maximum.', 'warn'); return; }
  const nom = h('input', { maxlength: 40, valeur: x ? x.nom : '', placeholder: 'SRV-FICHIERS' }), ip = h('input', { maxlength: 15, valeur: x ? x.ip : '', placeholder: '192.168.1.10', classe: 'mono' });
  const type = h('select', null, Object.keys(TYPES).map((t) => h('option', { value: t, texte: t }))); type.value = x ? x.type : 'Serveur';
  const serv = h('input', { maxlength: 80, valeur: x ? x.services : '', placeholder: 'HTTP, SSH, SMB…' });
  const crit = h('input', { type: 'checkbox', coche: x ? x.critique : false });
  const d = fenetre(x ? 'Modifier ' + x.nom : 'Surveiller un équipement', h('div', { classe: 'form' },
    h('div', { classe: 'grille g2' }, champ('Nom', nom), champ('Adresse IP', ip, 'IPv4, ex. 192.168.1.10')),
    h('div', { classe: 'grille g2' }, champ('Type', type), champ('Services', serv)),
    h('label', { classe: 'coche' }, crit, 'Équipement critique (alerte immédiate s’il tombe)')), [
    h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
    h('button', { classe: 'btn prim', type: 'button', texte: 'Enregistrer', surClic: () => {
      const v = validerHote({ id: x ? x.id : nouvelId(), nom: nom.value, ip: ip.value, type: type.value, services: serv.value, critique: crit.checked, fragile: x ? x.fragile : 0.1 + alea() * 0.3 });
      if (!V.ligne(nom.value, 40)) { toast('Donne un nom.', 'ko'); nom.focus(); return; }
      if (!v) { toast('Adresse IP invalide.', 'ko'); ip.focus(); return; }
      if (base.hotes.some((y) => y.ip === v.ip && (!x || y.id !== x.id))) { toast('Cette adresse IP est déjà surveillée.', 'ko'); ip.focus(); return; }
      if (x) Object.assign(x, v); else { base.hotes.push(v); choisi = v.id; }
      sauver(); rendre(); d.close(); toast(x ? 'Équipement modifié.' : v.nom + ' ajouté à la supervision.');
    } })]);
}
function rapport() {
  telecharger('netwatch-rapport.json', JSON.stringify({ genere: new Date().toISOString(), note: 'Mesures simulées (démo)', hotes: base.hotes.map((x) => {
    const m = etatDe(x), l = m.lat.filter((v) => v !== null);
    return { nom: x.nom, ip: x.ip, type: x.type, etat: m.etat, disponibilite: +dispo(m).toFixed(2), latenceMoyenne: l.length ? +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : null, perte: m.perte };
  }), incidents: journal }, null, 1));
}
majPause();
for (let i = 0; i < 30; i++) tick();
journal.length = 0;
relancer();
rendre();
})();
