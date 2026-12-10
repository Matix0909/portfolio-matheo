/* HelpDesk — création, suivi et clôture de tickets d'assistance (données gardées dans le navigateur) */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, V, stock, toast, dateFr, depuis, fenetre, confirmer, telecharger, importerJSON, csv, icone } = window.MG;
const CLE = 'mg.helpdesk.v1';
const CATEGORIES = ['Matériel', 'Logiciel', 'Réseau', 'Compte / accès', 'Imprimante', 'Messagerie', 'Autre'];
const PRIORITES = ['Basse', 'Normale', 'Haute', 'Critique'];
const STATUTS = ['Nouveau', 'En cours', 'En attente', 'Résolu', 'Clôturé'];
const SLA_H = { Basse: 72, Normale: 24, Haute: 8, Critique: 4 };      // délai de résolution visé, en heures
const CLS_PRIO = { Basse: '', Normale: 'info', Haute: 'warn', Critique: 'ko' };
const CLS_STATUT = { Nouveau: 'violet', 'En cours': 'info', 'En attente': 'warn', 'Résolu': 'ok', 'Clôturé': '' };
const TECHS = ['Non assigné', 'Mathéo G.', 'Inès B.', 'Karim L.', 'Sarah M.'];
const ouvert = (t) => t.statut !== 'Résolu' && t.statut !== 'Clôturé';
const echeance = (t) => t.cree + SLA_H[t.priorite] * 3600e3;
const enRetard = (t) => ouvert(t) && Date.now() > echeance(t);

// ---------- Données validées ----------
function validerTicket(t) {
  if (!t || typeof t !== 'object') return null;
  const cree = V.quand(t.cree) || Date.now();
  return {
    id: V.id(t.id), num: V.int(t.num, 1, 999999, 1), titre: V.ligne(t.titre, 120) || 'Sans titre', description: V.txt(t.description, 4000),
    demandeur: V.ligne(t.demandeur, 60) || 'Inconnu', categorie: V.parmi(t.categorie, CATEGORIES, 'Autre'), priorite: V.parmi(t.priorite, PRIORITES, 'Normale'),
    statut: V.parmi(t.statut, STATUTS, 'Nouveau'), tech: V.parmi(t.tech, TECHS, TECHS[0]), cree, maj: V.quand(t.maj) || cree, resolu: V.quand(t.resolu),
    journal: V.liste(t.journal, (j) => j && typeof j === 'object' ? { quand: V.quand(j.quand) || cree, auteur: V.ligne(j.auteur, 60) || '?', texte: V.txt(j.texte, 2000), type: V.parmi(j.type, ['note', 'statut', 'creation']) } : null, 300)
  };
}
function validerBase(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.tickets)) return null;
  const tickets = V.liste(b.tickets, validerTicket, 5000);
  const vus = new Set();
  return { tickets: tickets.filter((t) => !vus.has(t.id) && vus.add(t.id)), prochain: Math.max(V.int(b.prochain, 1, 999999, 1), ...tickets.map((t) => t.num + 1), 1) };
}
function demo() {
  const H = 3600e3, n = Date.now();
  const L = [
    ['Imprimante du 2e étage bloquée', 'Bourrage papier à répétition sur la HP du couloir, impossible d’imprimer les factures.', 'Claire Dubois', 'Imprimante', 'Haute', 'En cours', 'Karim L.', 6],
    ['Mot de passe expiré', 'Je ne peux plus ouvrir ma session Windows ce matin.', 'Paul Martin', 'Compte / accès', 'Normale', 'Résolu', 'Mathéo G.', 30],
    ['Pas d’accès internet salle B12', 'Aucun poste de la salle n’a de réseau depuis 9 h. Les autres salles fonctionnent.', 'Mme Leroy', 'Réseau', 'Critique', 'Nouveau', 'Non assigné', 2],
    ['Installer Visual Studio Code', 'Pour le TP de développement de jeudi, sur les 12 postes de la salle B04.', 'M. Garnier', 'Logiciel', 'Basse', 'En attente', 'Inès B.', 50],
    ['Écran qui clignote', 'L’écran de droite clignote puis s’éteint quelques secondes.', 'Lucas Petit', 'Matériel', 'Normale', 'Nouveau', 'Non assigné', 20],
    ['Boîte mail pleine', 'Message « quota dépassé », je ne reçois plus rien.', 'Nadia Benali', 'Messagerie', 'Haute', 'Clôturé', 'Sarah M.', 80],
    ['VPN qui se déconnecte', 'En télétravail, le VPN coupe toutes les 10 minutes.', 'Hugo Bernard', 'Réseau', 'Normale', 'En cours', 'Mathéo G.', 12]
  ];
  return { prochain: L.length + 1, tickets: L.map((l, i) => {
    const cree = n - l[7] * H;
    const t = { id: window.MG.nouvelId(), num: i + 1, titre: l[0], description: l[1], demandeur: l[2], categorie: l[3], priorite: l[4], statut: l[5], tech: l[6], cree, maj: cree, resolu: 0,
      journal: [{ quand: cree, auteur: l[2], texte: 'Ticket créé.', type: 'creation' }] };
    if (l[5] !== 'Nouveau') t.journal.push({ quand: cree + 0.4 * H, auteur: l[6], texte: 'Prise en charge du ticket.', type: 'statut' });
    if (l[5] === 'Résolu' || l[5] === 'Clôturé') { t.resolu = cree + Math.min(l[7] - 1, SLA_H[l[4]] * 0.7) * H; t.journal.push({ quand: t.resolu, auteur: l[6], texte: 'Résolu : problème corrigé et vérifié avec l’utilisateur.', type: 'statut' }); t.maj = t.resolu; }
    return t;
  }) };
}
let base = stock.lire(CLE, validerBase, demo);
const sauver = () => stock.ecrire(CLE, base);

// ---------- Interface ----------
const app = $('app');
const kpis = h('div', { classe: 'grille g4' });
const recherche = h('input', { classe: 'entree', type: 'search', placeholder: 'Rechercher (titre, demandeur, n°…)', maxlength: 60, 'aria-label': 'Rechercher' });
const fStatut = h('select', { classe: 'entree', 'aria-label': 'Filtrer par statut' }, h('option', { value: 'ouverts', texte: 'Tickets ouverts' }), h('option', { value: '', texte: 'Tous les statuts' }), STATUTS.map((s) => h('option', { value: s, texte: s })));
const fPrio = h('select', { classe: 'entree', 'aria-label': 'Filtrer par priorité' }, h('option', { value: '', texte: 'Toutes priorités' }), PRIORITES.map((s) => h('option', { value: s, texte: s })));
const fCat = h('select', { classe: 'entree', 'aria-label': 'Filtrer par catégorie' }, h('option', { value: '', texte: 'Toutes catégories' }), CATEGORIES.map((s) => h('option', { value: s, texte: s })));
const corpsTable = h('tbody');
let tri = { cle: 'prio', sens: -1 };
const entete = (cle, txt) => h('th', null, h('button', { type: 'button', texte: txt, surClic: () => { tri = { cle, sens: tri.cle === cle ? -tri.sens : -1 }; rendre(); } }));
app.append(
  kpis,
  h('section', { classe: 'panneau' },
    h('div', { classe: 'barre-outils' }, recherche, fStatut, fPrio, fCat,
      h('button', { classe: 'btn prim', type: 'button', surClic: () => editer(null) }, icone('plus'), 'Nouveau ticket')),
    h('div', { classe: 'tableau-zone' }, h('table', { classe: 'tableau' },
      h('thead', null, h('tr', null, entete('num', 'N°'), entete('titre', 'Sujet'), entete('prio', 'Priorité'), entete('statut', 'Statut'), h('th', { texte: 'Technicien' }), entete('cree', 'Ouvert'), entete('ech', 'Échéance (SLA)'))),
      corpsTable)),
    h('div', { classe: 'ligne fin outils-bas' },
      h('button', { classe: 'btn petit', type: 'button', surClic: exporterCsv }, icone('telecharger'), 'Exporter CSV'),
      h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger('helpdesk-sauvegarde.json', JSON.stringify(base, null, 1)) }, icone('telecharger'), 'Sauvegarde JSON'),
      h('button', { classe: 'btn petit', type: 'button', surClic: () => importerJSON(validerBase, (b) => { base = b; sauver(); rendre(); toast(b.tickets.length + ' tickets importés.'); }) }, icone('importer'), 'Importer'),
      h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Réinitialiser ?', 'Tous les tickets seront remplacés par les exemples de démonstration.', 'Réinitialiser')) { base = demo(); sauver(); rendre(); } } }, 'Réinitialiser la démo'))));
[recherche, fStatut, fPrio, fCat].forEach((e) => e.addEventListener('input', rendre));

function kpi(t, v, s, c) { return h('div', { classe: 'kpi ' + (c || '') }, h('span', { texte: t }), h('b', { texte: v }), s ? h('small', { texte: s }) : null); }
function rendre() {
  const T = base.tickets, ouverts = T.filter(ouvert), retard = T.filter(enRetard);
  const resolus = T.filter((t) => t.resolu), moy = resolus.length ? resolus.reduce((a, t) => a + (t.resolu - t.cree), 0) / resolus.length / 3600e3 : 0;
  const dansSla = resolus.filter((t) => t.resolu <= echeance(t)).length;
  vider(kpis).append(
    kpi('Tickets ouverts', ouverts.length, ouverts.filter((t) => t.priorite === 'Critique').length + ' critique(s)', ouverts.length ? 'warn' : 'ok'),
    kpi('Hors délai', retard.length, 'échéance SLA dépassée', retard.length ? 'ko' : 'ok'),
    kpi('Temps moyen de résolution', resolus.length ? (moy < 1 ? Math.round(moy * 60) + ' min' : moy.toFixed(1).replace('.', ',') + ' h') : '—', resolus.length + ' ticket(s) résolu(s)'),
    kpi('Respect des SLA', resolus.length ? Math.round(dansSla / resolus.length * 100) + ' %' : '—', 'résolus dans les délais', dansSla === resolus.length ? 'ok' : 'warn'));
  const q = recherche.value.trim().toLowerCase().replace(/^#/, '');
  let liste = T.filter((t) =>
    (fStatut.value === 'ouverts' ? ouvert(t) : !fStatut.value || t.statut === fStatut.value) &&
    (!fPrio.value || t.priorite === fPrio.value) && (!fCat.value || t.categorie === fCat.value) &&
    (!q || String(t.num) === q || (t.titre + ' ' + t.demandeur + ' ' + t.description + ' ' + t.tech).toLowerCase().includes(q)));
  const val = { num: (t) => t.num, titre: (t) => t.titre.toLowerCase(), prio: (t) => PRIORITES.indexOf(t.priorite) * 1e13 - t.cree / 1e3, statut: (t) => STATUTS.indexOf(t.statut), cree: (t) => t.cree, ech: (t) => echeance(t) };
  liste.sort((a, b) => { const x = val[tri.cle](a), y = val[tri.cle](b); return (x > y ? 1 : x < y ? -1 : 0) * tri.sens; });
  vider(corpsTable);
  if (!liste.length) corpsTable.append(h('tr', null, h('td', { colspan: 7, classe: 'vide', texte: 'Aucun ticket ne correspond.' })));
  for (const t of liste) {
    const reste = echeance(t) - Date.now();
    corpsTable.append(h('tr', { classe: 'cliquable', tabindex: 0, surClic: () => ouvrir(t.id), surKeydown: (e) => { if (e.key === 'Enter') ouvrir(t.id); } },
      h('td', { classe: 'num', texte: '#' + String(t.num).padStart(4, '0') }),
      h('td', null, h('b', { texte: t.titre }), h('div', { classe: 'doux petit', texte: t.demandeur + ' · ' + t.categorie })),
      h('td', null, h('span', { classe: 'badge ' + CLS_PRIO[t.priorite], texte: t.priorite })),
      h('td', null, h('span', { classe: 'badge ' + CLS_STATUT[t.statut], texte: t.statut })),
      h('td', { texte: t.tech }),
      h('td', { classe: 'doux', texte: depuis(t.cree), title: dateFr(t.cree) }),
      h('td', null, ouvert(t) ? h('span', { classe: reste < 0 ? 'retard' : reste < 2 * 3600e3 ? 'bientot' : 'doux', texte: reste < 0 ? 'En retard de ' + duree(-reste) : 'dans ' + duree(reste) }) : h('span', { classe: 'doux', texte: t.resolu && t.resolu <= echeance(t) ? '✓ dans les délais' : '✗ hors délai' }))));
  }
}
const duree = (ms) => { const m = Math.round(ms / 60e3); return m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : Math.floor(m / 1440) + ' j ' + Math.floor(m % 1440 / 60) + ' h'; };

// ---------- Création / modification ----------
function champ(lib, el, aide) { return h('label', { classe: 'champ' }, lib, el, aide ? h('span', { classe: 'aide', texte: aide }) : null); }
function choix(liste, val) { const s = h('select', null, liste.map((x) => h('option', { value: x, texte: x }))); s.value = val; return s; }
function editer(id) {
  const t = id ? base.tickets.find((x) => x.id === id) : null;
  const titre = h('input', { maxlength: 120, required: true, valeur: t ? t.titre : '', placeholder: 'Ex. : Imprimante bloquée' });
  const dem = h('input', { maxlength: 60, required: true, valeur: t ? t.demandeur : '', placeholder: 'Nom du demandeur' });
  const desc = h('textarea', { maxlength: 4000, placeholder: 'Que se passe-t-il ? Depuis quand ? Message d’erreur ?' }); desc.value = t ? t.description : '';
  const cat = choix(CATEGORIES, t ? t.categorie : 'Matériel'), prio = choix(PRIORITES, t ? t.priorite : 'Normale'), tech = choix(TECHS, t ? t.tech : TECHS[0]);
  const d = fenetre(t ? 'Modifier le ticket #' + t.num : 'Nouveau ticket',
    h('div', { classe: 'form' }, champ('Sujet', titre), h('div', { classe: 'grille g2' }, champ('Demandeur', dem), champ('Catégorie', cat)),
      h('div', { classe: 'grille g2' }, champ('Priorité', prio, 'Délai visé : Critique 4 h, Haute 8 h, Normale 24 h, Basse 72 h'), champ('Technicien', tech)), champ('Description', desc)),
    [h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
     h('button', { classe: 'btn prim', type: 'button', texte: t ? 'Enregistrer' : 'Créer le ticket', surClic: () => {
       const v = { titre: V.ligne(titre.value, 120), demandeur: V.ligne(dem.value, 60), description: V.txt(desc.value, 4000) };
       if (v.titre.length < 3) { toast('Donne un sujet d’au moins 3 caractères.', 'ko'); titre.focus(); return; }
       if (!v.demandeur) { toast('Indique le demandeur.', 'ko'); dem.focus(); return; }
       const maintenant = Date.now();
       if (t) {
         Object.assign(t, v, { categorie: cat.value, priorite: prio.value, maj: maintenant });
         if (t.tech !== tech.value) { t.journal.push({ quand: maintenant, auteur: 'HelpDesk', texte: 'Assigné à ' + tech.value + '.', type: 'statut' }); t.tech = tech.value; }
       } else {
         const n = validerTicket({ ...v, id: window.MG.nouvelId(), num: base.prochain++, categorie: cat.value, priorite: prio.value, tech: tech.value, statut: 'Nouveau', cree: maintenant, journal: [{ quand: maintenant, auteur: v.demandeur, texte: 'Ticket créé.', type: 'creation' }] });
         base.tickets.push(n);
         toast('Ticket #' + n.num + ' créé.');
       }
       sauver(); rendre(); d.close(); if (t) ouvrir(t.id);
     } })]);
  setTimeout(() => titre.focus(), 50);
}
function ouvrir(id) {
  const t = base.tickets.find((x) => x.id === id);
  if (!t) return;
  const note = h('textarea', { maxlength: 2000, placeholder: 'Ajouter une note ou une réponse…' });
  const journal = h('ol', { classe: 'journal' }, t.journal.slice().reverse().map((j) => h('li', { classe: j.type }, h('div', { classe: 'doux petit', texte: j.auteur + ' · ' + dateFr(j.quand) }), h('p', { texte: j.texte }))));
  const changer = (s, texte) => {
    const maintenant = Date.now();
    t.statut = s; t.maj = maintenant;
    if (s === 'Résolu' || s === 'Clôturé') t.resolu = t.resolu || maintenant; else t.resolu = 0;
    if (s === 'En cours' && t.tech === TECHS[0]) t.tech = TECHS[1];
    t.journal.push({ quand: maintenant, auteur: t.tech, texte: texte || 'Statut : ' + s + '.', type: 'statut' });
    sauver(); rendre(); d.close(); ouvrir(t.id);
  };
  const actions = [];
  if (t.statut === 'Nouveau' || t.statut === 'En attente') actions.push(h('button', { classe: 'btn', type: 'button', texte: 'Prendre en charge', surClic: () => changer('En cours') }));
  if (t.statut === 'En cours') actions.push(h('button', { classe: 'btn', type: 'button', texte: 'Mettre en attente', surClic: () => changer('En attente', 'En attente d’une réponse du demandeur.') }));
  if (ouvert(t)) actions.push(h('button', { classe: 'btn', type: 'button', texte: 'Marquer résolu', surClic: () => {
    const sol = V.txt(note.value, 2000);
    if (sol.length < 5) { toast('Décris la solution dans la note avant de résoudre.', 'warn'); note.focus(); return; }
    changer('Résolu', 'Résolu : ' + sol);
  } }));
  if (t.statut === 'Résolu') actions.push(h('button', { classe: 'btn', type: 'button', texte: 'Clôturer', surClic: () => changer('Clôturé', 'Ticket clôturé après validation du demandeur.') }), h('button', { classe: 'btn', type: 'button', texte: 'Rouvrir', surClic: () => changer('En cours', 'Ticket rouvert.') }));
  if (t.statut === 'Clôturé') actions.push(h('button', { classe: 'btn', type: 'button', texte: 'Rouvrir', surClic: () => changer('En cours', 'Ticket rouvert.') }));
  const d = fenetre('#' + String(t.num).padStart(4, '0') + ' — ' + t.titre,
    h('div', { classe: 'detail' },
      h('div', { classe: 'ligne' }, h('span', { classe: 'badge ' + CLS_STATUT[t.statut], texte: t.statut }), h('span', { classe: 'badge ' + CLS_PRIO[t.priorite], texte: t.priorite }), h('span', { classe: 'badge nu', texte: t.categorie }), enRetard(t) ? h('span', { classe: 'badge ko', texte: 'Hors délai' }) : null),
      h('dl', { classe: 'infos' }, h('dt', { texte: 'Demandeur' }), h('dd', { texte: t.demandeur }), h('dt', { texte: 'Technicien' }), h('dd', { texte: t.tech }),
        h('dt', { texte: 'Ouvert le' }), h('dd', { texte: dateFr(t.cree) }), h('dt', { texte: 'Échéance' }), h('dd', { texte: dateFr(echeance(t)) })),
      t.description ? h('p', { classe: 'description', texte: t.description }) : null,
      h('div', { classe: 'ligne' }, actions),
      h('label', { classe: 'champ' }, 'Note', note),
      h('div', { classe: 'ligne' }, h('button', { classe: 'btn petit', type: 'button', texte: 'Ajouter la note', surClic: () => {
        const x = V.txt(note.value, 2000);
        if (!x) return;
        t.journal.push({ quand: Date.now(), auteur: t.tech === TECHS[0] ? 'Support' : t.tech, texte: x, type: 'note' }); t.maj = Date.now();
        sauver(); rendre(); d.close(); ouvrir(t.id);
      } })),
      h('h4', { texte: 'Historique' }), journal),
    [h('button', { classe: 'btn danger', type: 'button', surClic: async () => { d.close(); if (await confirmer('Supprimer le ticket ?', 'Le ticket #' + t.num + ' sera définitivement supprimé.', 'Supprimer')) { base.tickets = base.tickets.filter((x) => x.id !== t.id); sauver(); rendre(); toast('Ticket supprimé.'); } } }, icone('poubelle'), 'Supprimer'),
     h('button', { classe: 'btn', type: 'button', surClic: () => { d.close(); editer(t.id); } }, icone('crayon'), 'Modifier'),
     h('button', { classe: 'btn prim', type: 'button', texte: 'Fermer', surClic: () => d.close() })]);
}
function exporterCsv() {
  telecharger('tickets.csv', csv([['N°', 'Sujet', 'Demandeur', 'Catégorie', 'Priorité', 'Statut', 'Technicien', 'Ouvert le', 'Résolu le'],
    ...base.tickets.map((t) => [t.num, t.titre, t.demandeur, t.categorie, t.priorite, t.statut, t.tech, dateFr(t.cree), t.resolu ? dateFr(t.resolu) : ''])]), 'text/csv');
}
rendre();
setInterval(rendre, 60e3);
})();
