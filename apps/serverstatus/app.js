/* ServerStatus — page publique de statut des services.
   Les informations viennent du fichier statut.json, à côté de cette page : pour annoncer une panne,
   il suffit de modifier ce fichier. Il est relu toutes les minutes et validé champ par champ. */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, V, toast } = window.MG;
const STATUTS = { operationnel: ['Opérationnel', 'ok'], degrade: ['Performances dégradées', 'warn'], partiel: ['Panne partielle', 'warn'], panne: ['Panne majeure', 'ko'], maintenance: ['En maintenance', 'info'] };
const ETAPES = { enquete: 'Enquête en cours', identifie: 'Cause identifiée', surveillance: 'Sous surveillance', resolu: 'Résolu' };
const JOURS = { o: ['Aucun incident', 'ok'], d: ['Perturbations', 'warn'], p: ['Panne', 'ko'], m: ['Maintenance', 'info'] };
const ISO = (v) => typeof v === 'string' && v.length < 40 && !isNaN(Date.parse(v)) ? v : '';

function valider(j) {
  if (!j || typeof j !== 'object' || !Array.isArray(j.services)) return null;
  const services = V.liste(j.services, (s) => s && typeof s === 'object' && V.ligne(s.nom, 60) ? {
    id: V.ligne(s.id, 30).replace(/[^a-z0-9-]/gi, ''), nom: V.ligne(s.nom, 60), groupe: V.ligne(s.groupe, 40) || 'Services', description: V.ligne(s.description, 140),
    statut: V.parmi(s.statut, Object.keys(STATUTS), 'operationnel'), historique: typeof s.historique === 'string' ? s.historique.replace(/[^odpm]/g, '').slice(-90).padStart(90, 'o') : 'o'.repeat(90)
  } : null, 100);
  const incident = (i) => i && typeof i === 'object' && V.ligne(i.titre, 120) ? {
    titre: V.ligne(i.titre, 120), impact: V.parmi(i.impact, ['mineur', 'majeur', 'critique']), statut: V.parmi(i.statut, Object.keys(ETAPES)), debut: ISO(i.debut), fin: ISO(i.fin),
    services: V.liste(i.services, (x) => V.ligne(x, 30) || null, 50),
    mises: V.liste(i.mises, (m) => m && typeof m === 'object' ? { quand: ISO(m.quand), etat: V.parmi(m.etat, Object.keys(ETAPES)), texte: V.txt(m.texte, 1000) } : null, 50)
  } : null;
  const maint = (m) => m && typeof m === 'object' && V.ligne(m.titre, 120) ? { titre: V.ligne(m.titre, 120), debut: ISO(m.debut), fin: ISO(m.fin), texte: V.txt(m.texte, 600), services: V.liste(m.services, (x) => V.ligne(x, 30) || null, 50) } : null;
  return { titre: V.ligne(j.titre, 80) || 'État des services', organisation: V.ligne(j.organisation, 80), miseAJour: ISO(j.miseAJour), services,
    incidents: V.liste(j.incidents, incident, 100), maintenances: V.liste(j.maintenances, maint, 50) };
}
async function charger() {
  const r = await fetch('statut.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store', credentials: 'same-origin', redirect: 'error' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const txt = await r.text();
  if (txt.length > 1e6) throw new Error('fichier trop gros');
  const d = valider(JSON.parse(txt));
  if (!d) throw new Error('format invalide');
  return d;
}

const app = $('app');
const fmt = (iso, heure) => iso ? new Date(iso).toLocaleString('fr-FR', heure === false ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
function rendre(d) {
  vider(app);
  document.title = d.titre + (d.organisation ? ' — ' + d.organisation : '');
  const pire = d.services.some((s) => s.statut === 'panne') ? 'panne' : d.services.some((s) => s.statut === 'partiel' || s.statut === 'degrade') ? 'degrade' : d.services.some((s) => s.statut === 'maintenance') ? 'maintenance' : 'operationnel';
  const msg = { operationnel: 'Tous les services sont opérationnels', degrade: 'Certains services sont perturbés', panne: 'Panne majeure en cours', maintenance: 'Maintenance en cours' }[pire];
  const ouverts = d.incidents.filter((i) => i.statut !== 'resolu');
  app.append(h('section', { classe: 'banniere ' + STATUTS[pire === 'degrade' ? 'degrade' : pire][1] },
    h('div', null, h('h1', { texte: msg }), h('p', { texte: (d.organisation ? d.organisation + ' · ' : '') + 'Mis à jour ' + (d.miseAJour ? 'le ' + fmt(d.miseAJour) : 'récemment') + ' · actualisation automatique chaque minute' }))));
  for (const i of ouverts) app.append(carteIncident(i, d, true));
  const avenir = d.maintenances.filter((m) => !m.fin || Date.parse(m.fin) > Date.now());
  for (const m of avenir) app.append(h('section', { classe: 'panneau maint' }, h('div', { classe: 'titre-bloc' }, h('span', { classe: 'badge info', texte: 'Maintenance planifiée' }), h('b', { texte: m.titre })),
    h('p', { classe: 'doux', texte: 'Du ' + fmt(m.debut) + ' au ' + fmt(m.fin) + (m.services.length ? ' · ' + noms(m.services, d).join(', ') : '') }), m.texte ? h('p', { texte: m.texte }) : null));
  const groupes = new Map();
  for (const s of d.services) { if (!groupes.has(s.groupe)) groupes.set(s.groupe, []); groupes.get(s.groupe).push(s); }
  for (const [g, l] of groupes) {
    app.append(h('section', { classe: 'panneau' }, h('h2', null, g), l.map((s) => {
      const [lib, cls] = STATUTS[s.statut], dispo = [...s.historique].filter((c) => c === 'o' || c === 'm').length / 90 * 100 + [...s.historique].filter((c) => c === 'd').length / 90 * 50;
      return h('div', { classe: 'service' },
        h('div', { classe: 'service-tete' }, h('div', null, h('b', { texte: s.nom }), s.description ? h('span', { classe: 'doux petit', texte: ' — ' + s.description }) : null), h('span', { classe: 'badge ' + cls, texte: lib })),
        h('div', { classe: 'barres', role: 'img', 'aria-label': 'Historique des 90 derniers jours de ' + s.nom }, [...s.historique].map((c, i) => {
          const jour = new Date(Date.now() - (89 - i) * 864e5);
          return h('span', { classe: 'j ' + JOURS[c][1], title: jour.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' : ' + JOURS[c][0] });
        })),
        h('div', { classe: 'echelle doux petit' }, h('span', { texte: 'il y a 90 jours' }), h('span', { texte: Math.min(100, dispo).toFixed(2).replace('.', ',') + ' % de disponibilité' }), h('span', { texte: 'aujourd’hui' })));
    })));
  }
  const passes = d.incidents.filter((i) => i.statut === 'resolu').sort((a, b) => Date.parse(b.debut) - Date.parse(a.debut));
  app.append(h('section', { classe: 'panneau' }, h('h2', null, 'Incidents passés'), passes.length ? passes.map((i) => carteIncident(i, d, false)) : h('p', { classe: 'doux', texte: 'Aucun incident récent.' })));
  app.append(h('p', { classe: 'legende doux petit' }, Object.values(JOURS).map(([t, c]) => h('span', null, h('i', { classe: 'j ' + c }), t))));
}
const noms = (ids, d) => ids.map((x) => (d.services.find((s) => s.id === x) || { nom: x }).nom);
function carteIncident(i, d, ouvert) {
  return h('article', { classe: 'incident ' + (ouvert ? 'ouvert ' : '') + i.impact },
    h('div', { classe: 'titre-bloc' }, h('span', { classe: 'badge ' + (i.statut === 'resolu' ? 'ok' : i.impact === 'mineur' ? 'warn' : 'ko'), texte: ETAPES[i.statut] }), h('b', { texte: i.titre })),
    h('p', { classe: 'doux petit', texte: 'Impact ' + i.impact + (i.services.length ? ' · ' + noms(i.services, d).join(', ') : '') + ' · ' + fmt(i.debut) + (i.fin ? ' → ' + fmt(i.fin) : '') }),
    h('ol', { classe: 'mises' }, i.mises.slice().reverse().map((m) => h('li', null, h('b', { texte: ETAPES[m.etat] }), h('span', { classe: 'doux petit', texte: ' · ' + fmt(m.quand) }), h('p', { texte: m.texte })))));
}
let dernier = '';
async function actualiser(premier) {
  try {
    const d = await charger(), cle = JSON.stringify(d);
    if (cle !== dernier) { dernier = cle; rendre(d); if (!premier) toast('Statut mis à jour.'); }
  } catch (e) {
    if (premier) { vider(app).append(h('section', { classe: 'panneau bloque' }, h('h1', { texte: 'Statut momentanément indisponible' }), h('p', { classe: 'doux', texte: 'Le fichier de statut n’a pas pu être lu. Réessaie dans un instant.' }))); }
    console.warn('[ServerStatus]', e.message);
  }
}
actualiser(true);
setInterval(() => { if (!document.hidden) actualiser(false); }, 60e3);
})();
