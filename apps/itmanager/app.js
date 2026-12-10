/* ITManager — inventaire du parc : matériels, utilisateurs, numéros de série, garanties et maintenances */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, V, stock, toast, jourFr, fenetre, confirmer, telecharger, importerJSON, csv, icone, aujourdhui, nouvelId } = window.MG;
const CLE = 'mg.itmanager.v1';
const TYPES = { 'PC fixe': ['PC', 12], 'Portable': ['PT', 12], 'Écran': ['EC', 24], 'Imprimante': ['IM', 6], 'Serveur': ['SV', 6], 'Switch': ['SW', 12], 'Routeur': ['RT', 12], 'Téléphone': ['TL', 24], 'Vidéoprojecteur': ['VP', 12] };
const ETATS = ['En service', 'En stock', 'En panne', 'Réformé'];
const CLS_ETAT = { 'En service': 'ok', 'En stock': 'info', 'En panne': 'ko', 'Réformé': '' };
const SERVICES = ['Direction', 'Comptabilité', 'Commercial', 'Informatique', 'Pédagogie', 'Accueil', 'Production'];
const SERIE = /^[A-Za-z0-9][A-Za-z0-9-/.]{2,39}$/;
const EMAIL = /^[^\s@<>()]{1,64}@[A-Za-z0-9.-]{1,180}\.[A-Za-z]{2,24}$/;

const ajoutMois = (iso, m) => { const d = new Date((iso || aujourdhui()) + 'T12:00:00'); d.setMonth(d.getMonth() + m); return d.toISOString().slice(0, 10); };
const joursAvant = (iso) => iso ? Math.round((new Date(iso + 'T12:00:00') - new Date(aujourdhui() + 'T12:00:00')) / 864e5) : Infinity;

function validerEq(e) {
  if (!e || typeof e !== 'object') return null;
  const type = V.parmi(e.type, Object.keys(TYPES), 'PC fixe');
  return { id: V.id(e.id), type, inventaire: V.ligne(e.inventaire, 20).replace(/[^A-Za-z0-9-]/g, ''), marque: V.ligne(e.marque, 40), modele: V.ligne(e.modele, 60),
    serie: SERIE.test(V.ligne(e.serie, 40)) ? V.ligne(e.serie, 40) : '', utilisateur: typeof e.utilisateur === 'string' ? e.utilisateur.slice(0, 40) : '', lieu: V.ligne(e.lieu, 60),
    etat: V.parmi(e.etat, ETATS, 'En service'), achat: V.date(e.achat), garantie: V.date(e.garantie), derniereMaint: V.date(e.derniereMaint), prochaineMaint: V.date(e.prochaineMaint),
    ip: V.ipv4(e.ip || ''), notes: V.txt(e.notes, 1000) };
}
function validerUt(u) {
  if (!u || typeof u !== 'object') return null;
  const nom = V.ligne(u.nom, 40);
  if (!nom) return null;
  return { id: V.id(u.id), nom, prenom: V.ligne(u.prenom, 40), service: V.parmi(u.service, SERVICES, 'Direction'), email: EMAIL.test(V.ligne(u.email, 254)) ? V.ligne(u.email, 254) : '' };
}
function validerBase(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.equipements)) return null;
  const utilisateurs = V.liste(b.utilisateurs, validerUt, 2000), ids = new Set(utilisateurs.map((u) => u.id));
  const equipements = V.liste(b.equipements, validerEq, 10000).map((e) => (ids.has(e.utilisateur) ? e : { ...e, utilisateur: '' }));
  return { equipements, utilisateurs };
}
function demo() {
  const U = [['Dubois', 'Claire', 'Comptabilité'], ['Martin', 'Paul', 'Commercial'], ['Benali', 'Nadia', 'Direction'], ['Petit', 'Lucas', 'Informatique'], ['Leroy', 'Anne', 'Pédagogie'], ['Garnier', 'Marc', 'Accueil']]
    .map(([nom, prenom, service]) => ({ id: nouvelId(), nom, prenom, service, email: prenom.toLowerCase() + '.' + nom.toLowerCase() + '@entreprise.fr' }));
  const t = aujourdhui();
  const E = [
    ['Portable', 'Dell', 'Latitude 5440', 'DL5440-8KX21', 0, 'Bureau 12', 'En service', -14, 20, -5, '192.168.10.21'],
    ['PC fixe', 'HP', 'ProDesk 400 G9', 'HP400G9-CZC3', 1, 'Open space', 'En service', -26, -2, -13, '192.168.10.22'],
    ['Écran', 'Iiyama', 'ProLite XUB2493', 'IY2493-11720', 1, 'Open space', 'En service', -26, 10, -20, ''],
    ['Imprimante', 'HP', 'LaserJet M428', 'HPM428-VNB3K', '', 'Couloir 2e', 'En panne', -40, -16, -8, '192.168.10.50'],
    ['Serveur', 'Dell', 'PowerEdge R650', 'DLR650-7GH2', '', 'Salle serveur', 'En service', -20, 16, -7, '192.168.10.5'],
    ['Switch', 'Cisco', 'Catalyst 2960-X', 'FOC2048X1AB', '', 'Baie réseau', 'En service', -48, -12, -13, '192.168.10.2'],
    ['Portable', 'Lenovo', 'ThinkPad E14', 'LNE14-PF4Q2', 2, 'Direction', 'En service', -8, 28, -3, '192.168.10.23'],
    ['PC fixe', 'Lenovo', 'ThinkCentre M70q', 'LNM70-S1K8', '', 'Réserve', 'En stock', -3, 33, 0, ''],
    ['Vidéoprojecteur', 'Epson', 'EB-W51', 'EPW51-X9K3', 4, 'Salle B12', 'En service', -30, -6, -14, ''],
    ['Téléphone', 'Yealink', 'T54W', 'YLT54-0098', 5, 'Accueil', 'En service', -18, 6, -10, '192.168.10.80'],
    ['Routeur', 'MikroTik', 'RB5009', 'MKR5009-HE1', '', 'Baie réseau', 'En service', -15, 9, -11, '192.168.10.1']
  ];
  const equipements = E.map((e, i) => {
    const [pre, mois] = TYPES[e[0]];
    const derniere = ajoutMois(t, e[9]);
    return { id: nouvelId(), type: e[0], inventaire: 'MG-' + pre + '-' + String(i + 1).padStart(4, '0'), marque: e[1], modele: e[2], serie: e[3], utilisateur: e[4] === '' ? '' : U[e[4]].id,
      lieu: e[5], etat: e[6], achat: ajoutMois(t, e[7]), garantie: ajoutMois(t, e[8]), derniereMaint: derniere, prochaineMaint: ajoutMois(derniere, mois), ip: e[10], notes: '' };
  });
  return { equipements, utilisateurs: U };
}
let base = stock.lire(CLE, validerBase, demo);
const sauver = () => stock.ecrire(CLE, base);
const nomUt = (id) => { const u = base.utilisateurs.find((x) => x.id === id); return u ? u.prenom + ' ' + u.nom : ''; };

// ---------- Interface ----------
const app = $('app');
const kpis = h('div', { classe: 'grille g4' });
let onglet = 'eq';
const zone = h('section', { classe: 'panneau' });
const tabs = h('div', { classe: 'onglets', role: 'tablist' }, [['eq', 'Matériel'], ['ut', 'Utilisateurs'], ['mt', 'Maintenances et garanties']].map(([k, t]) =>
  h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === onglet), donnees: { k }, texte: t, surClic: () => { onglet = k; tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k))); rendre(); } })));
app.append(kpis, h('div', { classe: 'ligne entre' }, tabs, h('div', { classe: 'ligne' },
  h('button', { classe: 'btn petit', type: 'button', surClic: exporterCsv }, icone('telecharger'), 'Inventaire CSV'),
  h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger('itmanager-sauvegarde.json', JSON.stringify(base, null, 1)) }, icone('telecharger'), 'Sauvegarde'),
  h('button', { classe: 'btn petit', type: 'button', surClic: () => importerJSON(validerBase, (b) => { base = b; sauver(); rendre(); toast('Inventaire importé : ' + b.equipements.length + ' matériels.'); }) }, icone('importer'), 'Importer'),
  h('button', { classe: 'btn petit danger', type: 'button', surClic: async () => { if (await confirmer('Réinitialiser ?', 'Tout l’inventaire sera remplacé par les exemples.', 'Réinitialiser')) { base = demo(); sauver(); rendre(); } } }, 'Démo'))), zone);

const filtres = { q: '', type: '', etat: '' };
function kpi(t, v, s, c) { return h('div', { classe: 'kpi ' + (c || '') }, h('span', { texte: t }), h('b', { texte: v }), s ? h('small', { texte: s }) : null); }
function rendre() {
  const E = base.equipements, actifs = E.filter((e) => e.etat !== 'Réformé');
  const retard = actifs.filter((e) => joursAvant(e.prochaineMaint) < 0), bientot = actifs.filter((e) => { const j = joursAvant(e.prochaineMaint); return j >= 0 && j <= 30; });
  const garanties = actifs.filter((e) => joursAvant(e.garantie) < 0);
  vider(kpis).append(
    kpi('Matériels', actifs.length, E.filter((e) => e.etat === 'En service').length + ' en service · ' + E.filter((e) => e.etat === 'En stock').length + ' en stock'),
    kpi('En panne', E.filter((e) => e.etat === 'En panne').length, 'à réparer ou remplacer', E.some((e) => e.etat === 'En panne') ? 'ko' : 'ok'),
    kpi('Maintenances', retard.length + ' en retard', bientot.length + ' dans les 30 jours', retard.length ? 'ko' : bientot.length ? 'warn' : 'ok'),
    kpi('Garanties expirées', garanties.length, 'sur ' + actifs.length + ' matériels actifs', garanties.length ? 'warn' : 'ok'));
  vider(zone);
  if (onglet === 'eq') rendreEq(); else if (onglet === 'ut') rendreUt(); else rendreMt();
}
function table(entetes, lignes, vide) {
  return h('div', { classe: 'tableau-zone' }, h('table', { classe: 'tableau' }, h('thead', null, h('tr', null, entetes.map((e) => h('th', { texte: e })))),
    h('tbody', null, lignes.length ? lignes : h('tr', null, h('td', { colspan: entetes.length, classe: 'vide', texte: vide })))));
}
const boutonsLigne = (modif, suppr) => h('td', { classe: 'actions' },
  h('button', { classe: 'btn petit', type: 'button', 'aria-label': 'Modifier', surClic: modif }, icone('crayon')),
  h('button', { classe: 'btn petit danger', type: 'button', 'aria-label': 'Supprimer', surClic: suppr }, icone('poubelle')));
function rendreEq() {
  const q = h('input', { classe: 'entree', type: 'search', placeholder: 'Rechercher (n° de série, modèle, utilisateur, IP…)', maxlength: 60, valeur: filtres.q, 'aria-label': 'Rechercher' });
  const ty = h('select', { classe: 'entree', 'aria-label': 'Type' }, h('option', { value: '', texte: 'Tous les types' }), Object.keys(TYPES).map((t) => h('option', { value: t, texte: t }))); ty.value = filtres.type;
  const et = h('select', { classe: 'entree', 'aria-label': 'État' }, h('option', { value: '', texte: 'Tous les états' }), ETATS.map((t) => h('option', { value: t, texte: t }))); et.value = filtres.etat;
  const corps = h('div');
  const maj = () => {
    filtres.q = q.value; filtres.type = ty.value; filtres.etat = et.value;
    const s = filtres.q.trim().toLowerCase();
    const l = base.equipements.filter((e) => (!filtres.type || e.type === filtres.type) && (!filtres.etat || e.etat === filtres.etat) &&
      (!s || [e.inventaire, e.marque, e.modele, e.serie, e.lieu, e.ip, nomUt(e.utilisateur)].join(' ').toLowerCase().includes(s)))
      .sort((a, b) => a.inventaire.localeCompare(b.inventaire));
    vider(corps).append(table(['N° inventaire', 'Matériel', 'N° de série', 'Utilisateur', 'Lieu', 'IP', 'État', ''], l.map((e) => h('tr', null,
      h('td', { classe: 'num', texte: e.inventaire }), h('td', null, h('b', { texte: e.marque + ' ' + e.modele }), h('div', { classe: 'doux petit', texte: e.type })),
      h('td', { classe: 'num', texte: e.serie || '—' }), h('td', { texte: nomUt(e.utilisateur) || '—' }), h('td', { texte: e.lieu || '—' }), h('td', { classe: 'num', texte: e.ip || '—' }),
      h('td', null, h('span', { classe: 'badge ' + CLS_ETAT[e.etat], texte: e.etat })),
      boutonsLigne(() => editerEq(e.id), async () => { if (await confirmer('Supprimer ce matériel ?', e.inventaire + ' — ' + e.marque + ' ' + e.modele + ' sera retiré de l’inventaire.', 'Supprimer')) { base.equipements = base.equipements.filter((x) => x.id !== e.id); sauver(); rendre(); } }))),
      'Aucun matériel ne correspond.'), h('p', { classe: 'doux petit', texte: l.length + ' matériel(s) affiché(s).' }));
  };
  [q, ty, et].forEach((x) => x.addEventListener('input', maj));
  zone.append(h('div', { classe: 'barre-outils' }, q, ty, et, h('button', { classe: 'btn prim', type: 'button', surClic: () => editerEq(null) }, icone('plus'), 'Ajouter un matériel')), corps);
  maj();
}
function rendreUt() {
  const l = base.utilisateurs.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  zone.append(h('div', { classe: 'ligne fin barre' }, h('button', { classe: 'btn prim', type: 'button', surClic: () => editerUt(null) }, icone('plus'), 'Ajouter un utilisateur')),
    table(['Nom', 'Service', 'E-mail', 'Matériel attribué', ''], l.map((u) => {
      const eqs = base.equipements.filter((e) => e.utilisateur === u.id);
      return h('tr', null, h('td', null, h('b', { texte: u.prenom + ' ' + u.nom })), h('td', { texte: u.service }), h('td', { classe: 'num', texte: u.email || '—' }),
        h('td', null, eqs.length ? eqs.map((e) => h('span', { classe: 'badge nu puce-eq', texte: e.type + ' · ' + e.inventaire })) : h('span', { classe: 'doux', texte: 'aucun' })),
        boutonsLigne(() => editerUt(u.id), async () => {
          if (await confirmer('Supprimer cet utilisateur ?', u.prenom + ' ' + u.nom + ' sera supprimé' + (eqs.length ? ' et ses ' + eqs.length + ' matériel(s) repasseront sans utilisateur.' : '.'), 'Supprimer')) {
            base.utilisateurs = base.utilisateurs.filter((x) => x.id !== u.id); base.equipements.forEach((e) => { if (e.utilisateur === u.id) e.utilisateur = ''; }); sauver(); rendre();
          } }));
    }), 'Aucun utilisateur.'));
}
function rendreMt() {
  const l = base.equipements.filter((e) => e.etat !== 'Réformé').sort((a, b) => joursAvant(a.prochaineMaint) - joursAvant(b.prochaineMaint));
  zone.append(h('p', { classe: 'doux', texte: 'Fréquence de maintenance par type : imprimantes et serveurs tous les 6 mois, PC, portables et réseau tous les 12 mois, écrans et téléphones tous les 24 mois.' }),
    table(['Matériel', 'Dernière maintenance', 'Prochaine', 'Garantie', ''], l.map((e) => {
      const j = joursAvant(e.prochaineMaint), g = joursAvant(e.garantie);
      return h('tr', null, h('td', null, h('b', { texte: e.inventaire }), ' ', h('span', { classe: 'doux', texte: e.marque + ' ' + e.modele })),
        h('td', { texte: jourFr(e.derniereMaint) }),
        h('td', null, h('span', { classe: 'badge ' + (j < 0 ? 'ko' : j <= 30 ? 'warn' : 'ok'), texte: !e.prochaineMaint ? 'non planifiée' : j < 0 ? 'en retard de ' + -j + ' j' : j === 0 ? 'aujourd’hui' : 'dans ' + j + ' j' }), ' ', h('span', { classe: 'doux petit', texte: jourFr(e.prochaineMaint) })),
        h('td', null, h('span', { classe: 'badge ' + (g < 0 ? '' : g <= 60 ? 'warn' : 'ok'), texte: !e.garantie ? '—' : g < 0 ? 'expirée' : 'jusqu’au ' + jourFr(e.garantie) })),
        h('td', { classe: 'actions' }, h('button', { classe: 'btn petit', type: 'button', texte: '✓ Maintenance faite', surClic: () => {
          e.derniereMaint = aujourdhui(); e.prochaineMaint = ajoutMois(e.derniereMaint, TYPES[e.type][1]); sauver(); rendre(); toast('Maintenance enregistrée. Prochaine le ' + jourFr(e.prochaineMaint) + '.');
        } })));
    }), 'Aucun matériel.'));
}

// ---------- Formulaires ----------
const champ = (lib, el, aide) => h('label', { classe: 'champ' }, lib, el, aide ? h('span', { classe: 'aide', texte: aide }) : null);
function prochainInventaire(type) {
  const pre = 'MG-' + TYPES[type][0] + '-';
  const n = base.equipements.filter((e) => e.inventaire.startsWith(pre)).map((e) => +e.inventaire.slice(pre.length) || 0);
  return pre + String(Math.max(0, ...n) + 1).padStart(4, '0');
}
function editerEq(id) {
  const e = id ? base.equipements.find((x) => x.id === id) : null;
  const type = h('select', null, Object.keys(TYPES).map((t) => h('option', { value: t, texte: t }))); type.value = e ? e.type : 'PC fixe';
  const marque = h('input', { maxlength: 40, valeur: e ? e.marque : '', placeholder: 'Dell, HP, Lenovo…' }), modele = h('input', { maxlength: 60, valeur: e ? e.modele : '' });
  const serie = h('input', { maxlength: 40, valeur: e ? e.serie : '', placeholder: 'Ex. CZC1234XYZ', classe: 'mono' });
  const ut = h('select', null, h('option', { value: '', texte: '— Aucun —' }), base.utilisateurs.map((u) => h('option', { value: u.id, texte: u.prenom + ' ' + u.nom + ' (' + u.service + ')' }))); ut.value = e ? e.utilisateur : '';
  const lieu = h('input', { maxlength: 60, valeur: e ? e.lieu : '' }), ip = h('input', { maxlength: 15, valeur: e ? e.ip : '', placeholder: '192.168.1.20', classe: 'mono' });
  const etat = h('select', null, ETATS.map((t) => h('option', { value: t, texte: t }))); etat.value = e ? e.etat : 'En service';
  const achat = h('input', { type: 'date', valeur: e ? e.achat : aujourdhui() }), garantie = h('input', { type: 'date', valeur: e ? e.garantie : ajoutMois(aujourdhui(), 36) });
  const derniere = h('input', { type: 'date', valeur: e ? e.derniereMaint : '' }), prochaine = h('input', { type: 'date', valeur: e ? e.prochaineMaint : ajoutMois(aujourdhui(), 12) });
  const notes = h('textarea', { maxlength: 1000 }); notes.value = e ? e.notes : '';
  const d = fenetre(e ? 'Modifier ' + e.inventaire : 'Ajouter un matériel', h('div', { classe: 'form' },
    h('div', { classe: 'grille g3' }, champ('Type', type), champ('Marque', marque), champ('Modèle', modele)),
    h('div', { classe: 'grille g3' }, champ('N° de série', serie, 'Unique, lettres, chiffres, - / .'), champ('Adresse IP', ip, 'Optionnelle'), champ('État', etat)),
    h('div', { classe: 'grille g2' }, champ('Utilisateur', ut), champ('Localisation', lieu)),
    h('div', { classe: 'grille g2' }, champ('Date d’achat', achat), champ('Fin de garantie', garantie)),
    h('div', { classe: 'grille g2' }, champ('Dernière maintenance', derniere), champ('Prochaine maintenance', prochaine)),
    champ('Notes', notes)), [
    h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
    h('button', { classe: 'btn prim', type: 'button', texte: 'Enregistrer', surClic: () => {
      const s = V.ligne(serie.value, 40);
      if (!V.ligne(marque.value, 40) || !V.ligne(modele.value, 60)) { toast('Indique la marque et le modèle.', 'ko'); return; }
      if (!SERIE.test(s)) { toast('Numéro de série invalide (3 à 40 lettres, chiffres, - / .).', 'ko'); serie.focus(); return; }
      if (base.equipements.some((x) => x.serie.toLowerCase() === s.toLowerCase() && (!e || x.id !== e.id))) { toast('Ce numéro de série existe déjà dans l’inventaire.', 'ko'); serie.focus(); return; }
      if (ip.value.trim() && !V.ipv4(ip.value)) { toast('Adresse IP invalide.', 'ko'); ip.focus(); return; }
      if (ip.value.trim() && base.equipements.some((x) => x.ip === ip.value.trim() && (!e || x.id !== e.id))) { toast('Attention : cette IP est déjà utilisée par un autre matériel.', 'warn'); }
      const v = validerEq({ id: e ? e.id : nouvelId(), type: type.value, inventaire: e && e.type === type.value ? e.inventaire : prochainInventaire(type.value), marque: marque.value, modele: modele.value, serie: s,
        utilisateur: ut.value, lieu: lieu.value, etat: etat.value, achat: achat.value, garantie: garantie.value, derniereMaint: derniere.value, prochaineMaint: prochaine.value, ip: ip.value, notes: notes.value });
      if (e) Object.assign(e, v); else base.equipements.push(v);
      sauver(); rendre(); d.close(); toast(e ? 'Matériel modifié.' : 'Matériel ajouté : ' + v.inventaire + '.');
    } })]);
}
function editerUt(id) {
  const u = id ? base.utilisateurs.find((x) => x.id === id) : null;
  const nom = h('input', { maxlength: 40, valeur: u ? u.nom : '' }), prenom = h('input', { maxlength: 40, valeur: u ? u.prenom : '' });
  const service = h('select', null, SERVICES.map((s) => h('option', { value: s, texte: s }))); service.value = u ? u.service : SERVICES[0];
  const email = h('input', { type: 'email', maxlength: 254, valeur: u ? u.email : '', classe: 'mono' });
  const d = fenetre(u ? 'Modifier l’utilisateur' : 'Ajouter un utilisateur', h('div', { classe: 'form' }, h('div', { classe: 'grille g2' }, champ('Prénom', prenom), champ('Nom', nom)), h('div', { classe: 'grille g2' }, champ('Service', service), champ('E-mail', email))), [
    h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
    h('button', { classe: 'btn prim', type: 'button', texte: 'Enregistrer', surClic: () => {
      if (!V.ligne(nom.value, 40) || !V.ligne(prenom.value, 40)) { toast('Prénom et nom obligatoires.', 'ko'); return; }
      if (email.value.trim() && !EMAIL.test(email.value.trim())) { toast('E-mail invalide.', 'ko'); email.focus(); return; }
      const v = validerUt({ id: u ? u.id : nouvelId(), nom: nom.value, prenom: prenom.value, service: service.value, email: email.value.trim() });
      if (u) Object.assign(u, v); else base.utilisateurs.push(v);
      sauver(); rendre(); d.close();
    } })]);
}
function exporterCsv() {
  telecharger('inventaire.csv', csv([['N° inventaire', 'Type', 'Marque', 'Modèle', 'N° de série', 'Utilisateur', 'Lieu', 'IP', 'État', 'Achat', 'Garantie', 'Dernière maintenance', 'Prochaine maintenance'],
    ...base.equipements.map((e) => [e.inventaire, e.type, e.marque, e.modele, e.serie, nomUt(e.utilisateur), e.lieu, e.ip, e.etat, e.achat, e.garantie, e.derniereMaint, e.prochaineMaint])]), 'text/csv');
}
rendre();
})();
