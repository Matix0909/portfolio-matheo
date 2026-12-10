/* BackupManager — planifier et lancer des sauvegardes, suivre l'historique, vérifier leur intégrité.
   Site statique : les sauvegardes sont SIMULÉES (durée, taille, erreurs possibles), mais l'empreinte
   SHA-256 de chaque sauvegarde est vraiment calculée (Web Crypto) et revérifiée au contrôle d'intégrité. */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, V, stock, toast, dateFr, depuis, fenetre, confirmer, telecharger, importerJSON, csv, icone, nouvelId } = window.MG;
const CLE = 'mg.backup.v1';
const TYPES = ['Complète', 'Incrémentale', 'Différentielle'];
const DESTS = ['NAS local', 'Disque externe', 'Cloud (hors site)', 'Bande LTO', 'Serveur distant (SFTP)'];
const PLANIFS = ['Manuelle', 'Toutes les heures', 'Quotidienne', 'Hebdomadaire'];
const STATUTS = ['Réussie', 'Avertissement', 'Échec'];
const CLS = { 'Réussie': 'ok', 'Avertissement': 'warn', 'Échec': 'ko' };
const ERREURS = ['Destination injoignable (délai dépassé)', 'Espace disque insuffisant sur la destination', 'Accès refusé au dossier source', 'Fichier verrouillé par une autre application, sauvegarde interrompue'];
const AVERTS = ['3 fichiers ouverts ignorés', 'Débit réduit : la sauvegarde a pris plus de temps que prévu', '12 fichiers temporaires exclus'];
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const CHEMIN = /^[^\u0000-\u001f<>|"?*]{1,200}$/;

function validerTache(t) {
  if (!t || typeof t !== 'object') return null;
  const nom = V.ligne(t.nom, 60), src = V.ligne(t.source, 200);
  if (!nom || !CHEMIN.test(src)) return null;
  return { id: V.id(t.id), nom, source: src, destination: V.parmi(t.destination, DESTS), type: V.parmi(t.type, TYPES), planif: V.parmi(t.planif, PLANIFS), heure: HEURE.test(t.heure) ? t.heure : '02:00',
    retention: V.int(t.retention, 1, 365, 14), chiffre: V.bool(t.chiffre), compresse: V.bool(t.compresse), actif: t.actif !== false, volume: V.nb(t.volume, 0.01, 50000, 20), prochaine: V.quand(t.prochaine) };
}
function validerExec(e) {
  if (!e || typeof e !== 'object') return null;
  return { id: V.id(e.id), tache: V.ligne(e.tache, 40), nom: V.ligne(e.nom, 60), debut: V.quand(e.debut) || Date.now(), fin: V.quand(e.fin), statut: V.parmi(e.statut, STATUTS), type: V.parmi(e.type, TYPES),
    taille: V.nb(e.taille, 0, 1e6, 0), fichiers: V.int(e.fichiers, 0, 1e9, 0), message: V.ligne(e.message, 200), empreinte: /^[0-9a-f]{64}$/.test(e.empreinte || '') ? e.empreinte : '',
    manifeste: V.ligne(e.manifeste, 400), verifie: V.parmi(e.verifie, ['non', 'ok', 'ko'], 'non'), destination: V.parmi(e.destination, DESTS) };
}
const validerBase = (b) => (b && Array.isArray(b.taches) ? { taches: V.liste(b.taches, validerTache, 100), historique: V.liste(b.historique, validerExec, 3000) } : null);

const alea = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
async function sha256(txt) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
function prochaine(t, apres) {
  const a = apres || Date.now();
  if (t.planif === 'Manuelle' || !t.actif) return 0;
  if (t.planif === 'Toutes les heures') return Math.ceil((a + 1) / 3600e3) * 3600e3;
  const [hh, mm] = t.heure.split(':').map(Number), d = new Date(a);
  d.setHours(hh, mm, 0, 0);
  if (t.planif === 'Quotidienne') { if (d.getTime() <= a) d.setDate(d.getDate() + 1); return d.getTime(); }
  d.setDate(d.getDate() + ((1 - d.getDay() + 7) % 7));   // le lundi
  if (d.getTime() <= a) d.setDate(d.getDate() + 7);
  return d.getTime();
}
async function demo() {
  const taches = [
    ['Serveur de fichiers', '\\\\SRV-FICHIERS\\Partages', 'NAS local', 'Incrémentale', 'Quotidienne', '01:30', 30, true, true, 180],
    ['Base de données MariaDB', '/var/lib/mysql (dump)', 'Serveur distant (SFTP)', 'Complète', 'Quotidienne', '02:00', 14, true, true, 12],
    ['Active Directory (état système)', 'SRV-AD01 : System State', 'NAS local', 'Complète', 'Hebdomadaire', '03:00', 8, true, false, 25],
    ['Copie hors site', '\\\\NAS\\Sauvegardes', 'Cloud (hors site)', 'Différentielle', 'Hebdomadaire', '04:00', 12, true, true, 220],
    ['Postes de la direction', 'C:\\Users (3 postes)', 'Disque externe', 'Incrémentale', 'Manuelle', '18:00', 10, false, true, 40]
  ].map(([nom, source, destination, type, planif, heure, retention, chiffre, compresse, volume]) => ({ id: nouvelId(), nom, source, destination, type, planif, heure, retention, chiffre, compresse, actif: true, volume }));
  const historique = [];
  for (let j = 13; j >= 1; j--) for (const t of taches) {
    if (t.planif === 'Hebdomadaire' && j % 7) continue;
    if (t.planif === 'Manuelle' && j % 4) continue;
    historique.push(await executer(t, Date.now() - j * 864e5 + (alea() - 0.5) * 36e5, true));
  }
  taches.forEach((t) => { t.prochaine = prochaine(t); });
  return { taches, historique };
}
// Une exécution simulée : durée, taille et issue tirées au hasard, empreinte SHA-256 réelle du manifeste
async function executer(t, quand, silencieux) {
  const debut = quand || Date.now(), r = alea();
  const statut = r < 0.08 ? 'Échec' : r < 0.17 ? 'Avertissement' : 'Réussie';
  const part = t.type === 'Complète' ? 1 : t.type === 'Différentielle' ? 0.12 + alea() * 0.2 : 0.02 + alea() * 0.08;
  let taille = t.volume * part * (t.compresse ? 0.62 : 1) * (0.9 + alea() * 0.2);
  if (statut === 'Échec') taille *= alea() * 0.4;
  const fichiers = Math.round(taille * (900 + alea() * 300));
  const duree = Math.max(20, taille * (t.destination.startsWith('Cloud') ? 60 : 18)) * 1000;
  const manifeste = [t.id, debut, t.type, fichiers, taille.toFixed(3), t.chiffre ? 'AES-256' : 'clair'].join('|');
  const e = { id: nouvelId(), tache: t.id, nom: t.nom, debut, fin: debut + duree, statut, type: t.type, taille: +taille.toFixed(2), fichiers, destination: t.destination,
    message: statut === 'Échec' ? ERREURS[Math.floor(alea() * ERREURS.length)] : statut === 'Avertissement' ? AVERTS[Math.floor(alea() * AVERTS.length)] : fichiers.toLocaleString('fr-FR') + ' fichiers copiés',
    empreinte: statut === 'Échec' ? '' : await sha256(manifeste), manifeste, verifie: 'non' };
  if (!silencieux && statut === 'Échec') toast('Échec de « ' + t.nom + ' » : ' + e.message, 'ko');
  return e;
}

let base = null;
const sauver = () => stock.ecrire(CLE, base);
const enCours = new Map();   // id de tâche → progression (0..1)

// ---------- Interface ----------
const app = $('app');
const kpis = h('div', { classe: 'grille g4' });
const listeTaches = h('div', { classe: 'taches' });
const regle = h('div', { classe: 'regle' });
const fTache = h('select', { classe: 'entree', 'aria-label': 'Filtrer par tâche' }), fStatut = h('select', { classe: 'entree', 'aria-label': 'Filtrer par résultat' }, h('option', { value: '', texte: 'Tous les résultats' }), STATUTS.map((x) => h('option', { value: x, texte: x })));
const corpsHisto = h('tbody');
app.append(kpis,
  h('div', { classe: 'cotes' },
    h('section', { classe: 'panneau' }, h('div', { classe: 'titre-bloc' }, 'Tâches de sauvegarde', h('div', { classe: 'droite' }, h('button', { classe: 'btn prim', type: 'button', surClic: () => editer(null) }, icone('plus'), 'Nouvelle tâche'))), listeTaches),
    h('section', { classe: 'panneau' }, h('h2', null, 'Règle du 3-2-1'), regle)),
  h('section', { classe: 'panneau' }, h('div', { classe: 'titre-bloc' }, 'Historique', h('div', { classe: 'droite' }, fTache, fStatut,
    h('button', { classe: 'btn petit', type: 'button', surClic: exporterCsv }, icone('telecharger'), 'CSV'),
    h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger('backupmanager.json', JSON.stringify(base, null, 1)) }, icone('telecharger'), 'Sauvegarde'),
    h('button', { classe: 'btn petit', type: 'button', surClic: () => importerJSON(validerBase, (b) => { base = b; sauver(); rendre(); toast('Configuration importée.'); }) }, icone('importer'), 'Importer'),
    h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Réinitialiser ?', 'Les tâches et l’historique seront remplacés par la démo.', 'Réinitialiser')) { base = await demo(); sauver(); rendre(); } } }, 'Démo'))),
    h('div', { classe: 'tableau-zone' }, h('table', { classe: 'tableau' }, h('thead', null, h('tr', null, ['Date', 'Tâche', 'Type', 'Résultat', 'Taille', 'Durée', 'Empreinte SHA-256', 'Intégrité'].map((x) => h('th', { texte: x })))), corpsHisto))));
[fTache, fStatut].forEach((x) => x.addEventListener('change', rendreHisto));

const go = (v) => v >= 1000 ? (v / 1000).toFixed(2).replace('.', ',') + ' To' : v >= 1 ? v.toFixed(1).replace('.', ',') + ' Go' : Math.round(v * 1024) + ' Mo';
const dureeTxt = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' s' : s < 3600 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') : Math.floor(s / 3600) + ' h ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'); };
function kpi(t, v, sTxt, c) { return h('div', { classe: 'kpi ' + (c || '') }, h('span', { texte: t }), h('b', { texte: v }), sTxt ? h('small', { texte: sTxt }) : null); }
function rendre() {
  const H = base.historique, mois = H.filter((e) => e.debut > Date.now() - 30 * 864e5), ok = mois.filter((e) => e.statut !== 'Échec');
  const der = H.filter((e) => e.statut !== 'Échec').sort((a, b) => b.debut - a.debut)[0];
  const enEchec = base.taches.filter((t) => { const d = H.filter((e) => e.tache === t.id).sort((a, b) => b.debut - a.debut)[0]; return d && d.statut === 'Échec'; });
  vider(kpis).append(
    kpi('Taux de réussite (30 j)', mois.length ? Math.round(ok.length / mois.length * 100) + ' %' : '—', ok.length + ' / ' + mois.length + ' sauvegardes', !mois.length || ok.length / mois.length > 0.95 ? 'ok' : ok.length / mois.length > 0.85 ? 'warn' : 'ko'),
    kpi('Dernière sauvegarde réussie', der ? depuis(der.debut) : '—', der ? der.nom : ''),
    kpi('Volume sauvegardé (30 j)', go(mois.reduce((a, e) => a + e.taille, 0)), H.filter((e) => e.verifie === 'ok').length + ' sauvegardes vérifiées'),
    kpi('Tâches en échec', enEchec.length, enEchec.length ? enEchec.map((t) => t.nom).join(', ') : 'dernière exécution OK partout', enEchec.length ? 'ko' : 'ok'));
  rendreTaches(); rendreRegle();
  const val = fTache.value;
  vider(fTache).append(h('option', { value: '', texte: 'Toutes les tâches' }), base.taches.map((t) => h('option', { value: t.id, texte: t.nom })));
  fTache.value = base.taches.some((t) => t.id === val) ? val : '';
  rendreHisto();
}
function rendreTaches() {
  vider(listeTaches);
  if (!base.taches.length) listeTaches.append(h('p', { classe: 'vide', texte: 'Aucune tâche. Crée ta première sauvegarde.' }));
  for (const t of base.taches) {
    const der = base.historique.filter((e) => e.tache === t.id).sort((a, b) => b.debut - a.debut)[0], p = enCours.get(t.id);
    const barre = h('div', { classe: 'progression', hidden: p === undefined }, h('span'));
    if (p !== undefined) barre.firstChild.style.width = Math.round(p * 100) + '%';
    listeTaches.append(h('article', { classe: 'tache' + (t.actif ? '' : ' inactive') },
      h('div', { classe: 'tache-tete' }, h('b', { texte: t.nom }), der ? h('span', { classe: 'badge ' + CLS[der.statut], texte: der.statut }) : h('span', { classe: 'badge', texte: 'Jamais lancée' })),
      h('div', { classe: 'doux petit mono chemin', texte: t.source + '  →  ' + t.destination }),
      h('div', { classe: 'etiquettes' }, h('span', { classe: 'badge nu info', texte: t.type }), h('span', { classe: 'badge nu', texte: t.planif + (t.planif === 'Quotidienne' || t.planif === 'Hebdomadaire' ? ' à ' + t.heure : '') }),
        h('span', { classe: 'badge nu', texte: 'Garde ' + t.retention + ' versions' }), t.chiffre ? h('span', { classe: 'badge nu ok', texte: '🔒 AES-256' }) : h('span', { classe: 'badge nu warn', texte: 'Non chiffrée' }), t.compresse ? h('span', { classe: 'badge nu', texte: 'Compressée' }) : null),
      h('div', { classe: 'doux petit', texte: (der ? 'Dernière : ' + dateFr(der.debut) + ' — ' + der.message : 'Pas encore d’exécution') + (t.prochaine ? ' · Prochaine : ' + dateFr(t.prochaine) : '') }),
      barre,
      h('div', { classe: 'ligne' },
        h('button', { classe: 'btn petit prim', type: 'button', disabled: p !== undefined, surClic: () => lancer(t) }, icone('lecture'), p !== undefined ? 'En cours… ' + Math.round(p * 100) + ' %' : 'Lancer maintenant'),
        h('button', { classe: 'btn petit', type: 'button', surClic: () => { t.actif = !t.actif; t.prochaine = prochaine(t); sauver(); rendre(); } }, t.actif ? 'Désactiver' : 'Activer'),
        h('button', { classe: 'btn petit', type: 'button', 'aria-label': 'Modifier', surClic: () => editer(t.id) }, icone('crayon')),
        h('button', { classe: 'btn petit danger', type: 'button', 'aria-label': 'Supprimer', surClic: async () => { if (await confirmer('Supprimer la tâche ?', '« ' + t.nom + ' » et son historique seront supprimés.', 'Supprimer')) { base.taches = base.taches.filter((x) => x.id !== t.id); base.historique = base.historique.filter((e) => e.tache !== t.id); sauver(); rendre(); } } }, icone('poubelle')))));
  }
}
function rendreRegle() {
  const actives = base.taches.filter((t) => t.actif), dests = new Set(actives.map((t) => t.destination));
  const supports = new Set([...dests].map((d) => d.startsWith('Cloud') || d.startsWith('Serveur') ? 'distant' : d === 'Bande LTO' ? 'bande' : d === 'Disque externe' ? 'externe' : 'nas'));
  const horsSite = [...dests].some((d) => d.startsWith('Cloud') || d.startsWith('Serveur distant'));
  const chiffre = actives.length && actives.every((t) => t.chiffre);
  const verif = base.historique.some((e) => e.verifie === 'ok' && e.debut > Date.now() - 30 * 864e5);
  const crit = [['3 copies des données (l’original + 2 sauvegardes)', actives.length >= 2], ['2 supports différents', supports.size >= 2], ['1 copie hors site', horsSite], ['Toutes les sauvegardes chiffrées', chiffre], ['Une restauration testée ce mois-ci', verif]];
  const score = crit.filter((c) => c[1]).length;
  vider(regle).append(h('div', { classe: 'score ' + (score === 5 ? 'ok' : score >= 3 ? 'warn' : 'ko') }, h('b', { texte: score + '/5' }), h('span', { texte: score === 5 ? 'Stratégie solide' : score >= 3 ? 'À améliorer' : 'Risque de perte de données' })),
    h('ul', { classe: 'criteres' }, crit.map(([t, ok]) => h('li', { classe: ok ? 'ok' : 'ko', texte: (ok ? '✓ ' : '✗ ') + t }))),
    h('p', { classe: 'doux petit', texte: 'Clique sur « Vérifier » dans l’historique pour simuler un test de restauration : l’empreinte SHA-256 est recalculée et comparée.' }));
}
function rendreHisto() {
  const l = base.historique.filter((e) => (!fTache.value || e.tache === fTache.value) && (!fStatut.value || e.statut === fStatut.value)).sort((a, b) => b.debut - a.debut).slice(0, 200);
  vider(corpsHisto);
  if (!l.length) corpsHisto.append(h('tr', null, h('td', { colspan: 8, classe: 'vide', texte: 'Aucune exécution.' })));
  for (const e of l) corpsHisto.append(h('tr', null,
    h('td', { classe: 'num', texte: dateFr(e.debut) }), h('td', null, h('b', { texte: e.nom }), h('div', { classe: 'doux petit', texte: e.message })),
    h('td', { texte: e.type }), h('td', null, h('span', { classe: 'badge ' + CLS[e.statut], texte: e.statut })),
    h('td', { classe: 'num', texte: go(e.taille) }), h('td', { classe: 'num', texte: e.fin ? dureeTxt(e.fin - e.debut) : '—' }),
    h('td', { classe: 'num empreinte', title: e.empreinte, texte: e.empreinte ? e.empreinte.slice(0, 12) + '…' : '—' }),
    h('td', null, !e.empreinte ? h('span', { classe: 'doux', texte: '—' }) : e.verifie === 'ok' ? h('span', { classe: 'badge ok', texte: 'Intègre' }) : e.verifie === 'ko' ? h('span', { classe: 'badge ko', texte: 'Corrompue' }) :
      h('button', { classe: 'btn petit', type: 'button', texte: 'Vérifier', surClic: () => verifier(e) }))));
}
async function verifier(e) {
  const calc = await sha256(e.manifeste);
  e.verifie = calc === e.empreinte ? 'ok' : 'ko';
  sauver(); rendre();
  toast(e.verifie === 'ok' ? 'Sauvegarde intègre : l’empreinte SHA-256 correspond.' : 'ATTENTION : l’empreinte ne correspond pas, la sauvegarde est corrompue !', e.verifie === 'ok' ? '' : 'ko');
}
async function lancer(t) {
  if (enCours.has(t.id)) return;
  enCours.set(t.id, 0); rendreTaches();
  const duree = 2500 + alea() * 3000, t0 = performance.now();
  await new Promise((fin) => {
    const pas = () => {
      const p = Math.min(1, (performance.now() - t0) / duree);
      enCours.set(t.id, p);
      const b = listeTaches.querySelectorAll('.progression span'), idx = base.taches.indexOf(t);
      if (b[idx]) b[idx].style.width = Math.round(p * 100) + '%';
      if (p < 1) requestAnimationFrame(pas); else fin();
    };
    requestAnimationFrame(pas);
  });
  const e = await executer(t);
  enCours.delete(t.id);
  base.historique.push(e);
  // rétention : on ne garde que les N dernières sauvegardes réussies de la tâche
  const ok = base.historique.filter((x) => x.tache === t.id && x.statut !== 'Échec').sort((a, b) => b.debut - a.debut);
  const trop = new Set(ok.slice(t.retention).map((x) => x.id));
  if (trop.size) base.historique = base.historique.filter((x) => !trop.has(x.id));
  if (base.historique.length > 3000) base.historique = base.historique.sort((a, b) => b.debut - a.debut).slice(0, 3000);
  t.prochaine = prochaine(t);
  sauver(); rendre();
  if (e.statut !== 'Échec') toast('« ' + t.nom + ' » : ' + e.statut.toLowerCase() + ' (' + go(e.taille) + ').' + (trop.size ? ' ' + trop.size + ' ancienne(s) version(s) purgée(s).' : ''), e.statut === 'Avertissement' ? 'warn' : '');
}
// planificateur : tant que la page est ouverte, les tâches arrivées à échéance se lancent seules
setInterval(() => { for (const t of base ? base.taches : []) if (t.actif && t.prochaine && t.prochaine <= Date.now() && !enCours.has(t.id)) lancer(t); }, 15e3);

const champ = (lib, el, aide) => h('label', { classe: 'champ' }, lib, el, aide ? h('span', { classe: 'aide', texte: aide }) : null);
const choix = (l, v) => { const s = h('select', null, l.map((x) => h('option', { value: x, texte: x }))); s.value = v; return s; };
function editer(id) {
  const t = id ? base.taches.find((x) => x.id === id) : null;
  const nom = h('input', { maxlength: 60, valeur: t ? t.nom : '', placeholder: 'Ex. Serveur de fichiers' }), src = h('input', { maxlength: 200, valeur: t ? t.source : '', placeholder: '\\\\SERVEUR\\Partage ou /home', classe: 'mono' });
  const dest = choix(DESTS, t ? t.destination : DESTS[0]), type = choix(TYPES, t ? t.type : 'Incrémentale'), plan = choix(PLANIFS, t ? t.planif : 'Quotidienne');
  const heure = h('input', { type: 'time', valeur: t ? t.heure : '02:00' }), ret = h('input', { type: 'number', min: 1, max: 365, valeur: t ? t.retention : 14 }), vol = h('input', { type: 'number', min: 0.01, max: 50000, step: 0.1, valeur: t ? t.volume : 20 });
  const chif = h('input', { type: 'checkbox', coche: t ? t.chiffre : true }), comp = h('input', { type: 'checkbox', coche: t ? t.compresse : true });
  const d = fenetre(t ? 'Modifier la tâche' : 'Nouvelle tâche de sauvegarde', h('div', { classe: 'form' },
    h('div', { classe: 'grille g2' }, champ('Nom', nom), champ('Données à sauvegarder', src)),
    h('div', { classe: 'grille g3' }, champ('Destination', dest), champ('Type', type, 'Complète : tout · Incrémentale : changements depuis la dernière · Différentielle : depuis la dernière complète'), champ('Volume des données (Go)', vol)),
    h('div', { classe: 'grille g3' }, champ('Planification', plan), champ('Heure', heure), champ('Versions à garder', ret)),
    h('div', { classe: 'ligne' }, h('label', { classe: 'coche' }, chif, 'Chiffrer (AES-256)'), h('label', { classe: 'coche' }, comp, 'Compresser'))), [
    h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
    h('button', { classe: 'btn prim', type: 'button', texte: 'Enregistrer', surClic: () => {
      const v = validerTache({ id: t ? t.id : nouvelId(), nom: nom.value, source: src.value, destination: dest.value, type: type.value, planif: plan.value, heure: heure.value, retention: Math.round(+ret.value), chiffre: chif.checked, compresse: comp.checked, actif: t ? t.actif : true, volume: +vol.value });
      if (!V.ligne(nom.value, 60)) { toast('Donne un nom à la tâche.', 'ko'); nom.focus(); return; }
      if (!v) { toast('Chemin source invalide (caractères interdits : < > | " ? *).', 'ko'); src.focus(); return; }
      v.prochaine = prochaine(v);
      if (t) Object.assign(t, v); else base.taches.push(v);
      sauver(); rendre(); d.close(); toast(t ? 'Tâche modifiée.' : 'Tâche créée.' + (v.prochaine ? ' Prochaine exécution : ' + dateFr(v.prochaine) + '.' : ''));
    } })]);
}
function exporterCsv() {
  telecharger('historique-sauvegardes.csv', csv([['Date', 'Tâche', 'Type', 'Destination', 'Résultat', 'Taille (Go)', 'Fichiers', 'Message', 'SHA-256', 'Intégrité'],
    ...base.historique.slice().sort((a, b) => b.debut - a.debut).map((e) => [dateFr(e.debut), e.nom, e.type, e.destination, e.statut, e.taille, e.fichiers, e.message, e.empreinte, e.verifie])]), 'text/csv');
}
(async () => {
  base = stock.lire(CLE, validerBase, () => null) || await demo();
  sauver();
  rendre();
})();
})();
