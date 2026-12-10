/* IP Calculator — calcul d'adresses IPv4, découpage en sous-réseaux et VLSM */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, V, toast, telecharger, csv, icone } = window.MG;

// ---------- Calculs (entiers non signés sur 32 bits) ----------
const versEntier = (ip) => ip.split('.').reduce((a, o) => ((a << 8) | (+o)) >>> 0, 0) >>> 0;
const versIp = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const masqueDe = (cidr) => cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
const binaire = (n) => n.toString(2).padStart(32, '0');
function cidrDuMasque(m) {
  const b = binaire(m);
  return /^1*0*$/.test(b) ? b.indexOf('0') === -1 ? 32 : b.indexOf('0') : -1;
}
function classe(ip) {
  const o = ip >>> 24;
  return o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D (multicast)' : 'E (réservée)';
}
function nature(ip) {
  const dans = (base, c) => ((ip & masqueDe(c)) >>> 0) === versEntier(base);
  if (dans('10.0.0.0', 8) || dans('172.16.0.0', 12) || dans('192.168.0.0', 16)) return ['Privée (RFC 1918)', 'info'];
  if (dans('127.0.0.0', 8)) return ['Boucle locale (loopback)', 'violet'];
  if (dans('169.254.0.0', 16)) return ['Lien local (APIPA)', 'warn'];
  if (dans('100.64.0.0', 10)) return ['Partagée (CGNAT)', 'warn'];
  if (dans('224.0.0.0', 4)) return ['Multicast', 'violet'];
  if (dans('240.0.0.0', 4) || dans('0.0.0.0', 8)) return ['Réservée', 'ko'];
  return ['Publique', 'ok'];
}
function calculer(ipTxt, cidr) {
  const ip = versEntier(ipTxt), m = masqueDe(cidr), reseau = (ip & m) >>> 0, bc = (reseau | (~m >>> 0)) >>> 0;
  const total = 2 ** (32 - cidr);
  const hotes = cidr >= 31 ? (cidr === 31 ? 2 : 1) : total - 2;
  return {
    ip, cidr, masque: m, joker: (~m) >>> 0, reseau, broadcast: bc,
    premier: cidr >= 31 ? reseau : reseau + 1, dernier: cidr >= 31 ? bc : bc - 1, total, hotes
  };
}
// lit « 192.168.1.10/24 », « 192.168.1.10 255.255.255.0 » ou une IP seule (+ champ CIDR)
function lire(entree, cidrDefaut) {
  const t = V.ligne(entree, 40).replace(/\s*\/\s*/, '/');
  let [ip, reste] = t.split(/[\/\s]+/);
  if (!V.ipv4(ip || '')) return { err: 'Adresse IP invalide (exemple : 192.168.1.10/24).' };
  let cidr = cidrDefaut;
  if (reste) {
    if (/^\d{1,2}$/.test(reste)) cidr = +reste;
    else if (V.ipv4(reste)) { cidr = cidrDuMasque(versEntier(reste)); if (cidr < 0) return { err: 'Ce masque n’est pas valide (les 1 doivent être contigus).' }; }
    else return { err: 'Préfixe ou masque invalide.' };
  }
  if (!(cidr >= 0 && cidr <= 32)) return { err: 'Le préfixe doit être entre /0 et /32.' };
  return { ip: ip.trim(), cidr };
}
const fmt = (n) => n.toLocaleString('fr-FR');

// ---------- Interface ----------
const app = $('app');
const entree = h('input', { classe: 'entree mono', id: 'ip', valeur: '192.168.10.37/26', placeholder: '192.168.1.10/24', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Adresse IP et préfixe', maxlength: 40 });
const selCidr = h('select', { classe: 'entree', 'aria-label': 'Masque' },
  Array.from({ length: 33 }, (_, c) => h('option', { value: c, texte: '/' + c + ' — ' + versIp(masqueDe(c)) })));
selCidr.value = '24';
const res = h('div', { classe: 'grille g4', id: 'resultats' });
const bin = h('div', { classe: 'binaire', id: 'binaire' });
const erreur = h('p', { classe: 'erreur-ip', hidden: true });

app.append(
  h('section', { classe: 'panneau' },
    h('h2', null, 'Adresse à analyser'),
    h('div', { classe: 'saisie' }, entree, selCidr,
      h('button', { classe: 'btn', type: 'button', texte: 'Mon réseau type', surClic: () => { entree.value = '192.168.1.42/24'; maj(); } })),
    erreur,
    h('p', { classe: 'doux astuce', texte: 'Écris une IP suivie de /préfixe ou d’un masque (192.168.1.10 255.255.255.0). Le menu sert quand tu tapes une IP seule.' })),
  res,
  h('section', { classe: 'panneau' }, h('h2', null, 'Vue binaire ', h('span', { classe: 'legende' }, h('i', { classe: 'r' }), 'partie réseau ', h('i', { classe: 'o' }), 'partie hôte')), bin)
);

// --- découpage
const decIn = h('input', { classe: 'entree mono', valeur: '192.168.0.0/24', maxlength: 40, 'aria-label': 'Réseau à découper' });
const decMode = h('select', { classe: 'entree', 'aria-label': 'Mode de découpage' }, h('option', { value: 'n', texte: 'en N sous-réseaux égaux' }), h('option', { value: 'p', texte: 'vers un préfixe' }));
const decVal = h('input', { classe: 'entree mono', type: 'number', min: 1, max: 4096, valeur: 4, 'aria-label': 'Nombre de sous-réseaux ou préfixe' });
const decRes = h('div');
app.append(h('section', { classe: 'panneau' }, h('h2', null, 'Découper un réseau'),
  h('div', { classe: 'saisie' }, decIn, decMode, decVal, h('button', { classe: 'btn prim', type: 'button', texte: 'Découper', surClic: decouper })), decRes));

// --- VLSM
const vlsmBase = h('input', { classe: 'entree mono', valeur: '10.20.0.0/22', maxlength: 40, 'aria-label': 'Réseau de départ VLSM' });
const besoins = h('div', { classe: 'besoins' });
const vlsmRes = h('div');
function ligneBesoin(nom, n) {
  const l = h('div', { classe: 'besoin' },
    h('input', { classe: 'entree', valeur: nom, maxlength: 30, placeholder: 'Nom (ex. Compta)', 'aria-label': 'Nom du sous-réseau' }),
    h('input', { classe: 'entree mono', type: 'number', min: 1, max: 16777214, valeur: n, 'aria-label': 'Nombre d’hôtes' }),
    h('button', { classe: 'btn petit danger', type: 'button', 'aria-label': 'Retirer', surClic: () => l.remove() }, icone('fermer')));
  return l;
}
[['Utilisateurs', 300], ['Serveurs', 40], ['Wi-Fi invités', 100], ['Imprimantes', 12], ['Liaison routeurs', 2]].forEach(([a, b]) => besoins.append(ligneBesoin(a, b)));
app.append(h('section', { classe: 'panneau' }, h('h2', null, 'Plan d’adressage VLSM ', h('span', { classe: 'doux petit-txt', texte: '— le plus gros besoin est servi en premier' })),
  h('div', { classe: 'saisie' }, vlsmBase,
    h('button', { classe: 'btn', type: 'button', surClic: () => { if (besoins.children.length < 64) besoins.append(ligneBesoin('', 10)); } }, icone('plus'), 'Ajouter un besoin'),
    h('button', { classe: 'btn prim', type: 'button', texte: 'Calculer le plan', surClic: vlsm })),
  besoins, vlsmRes));

function carte(titre, valeur, sous, cls) {
  return h('div', { classe: 'kpi ' + (cls || '') }, h('span', { texte: titre }), h('b', { classe: 'mono', texte: valeur }), sous ? h('small', { texte: sous }) : null);
}
function maj() {
  const r = lire(entree.value, +selCidr.value);
  if (r.err) { erreur.textContent = r.err; erreur.hidden = false; return; }
  erreur.hidden = true;
  const c = calculer(r.ip, r.cidr), [nat, natCls] = nature(c.ip);
  vider(res).append(
    carte('Adresse réseau', versIp(c.reseau) + '/' + c.cidr, 'Classe ' + classe(c.ip)),
    carte('Masque', versIp(c.masque), 'Joker (wildcard) : ' + versIp(c.joker)),
    carte('Broadcast', c.cidr >= 31 ? '—' : versIp(c.broadcast), c.cidr === 31 ? 'Pas de broadcast en /31 (liaison point à point)' : c.cidr === 32 ? 'Une seule adresse (/32)' : 'Dernière adresse du réseau'),
    carte('Hôtes utilisables', fmt(c.hotes), fmt(c.total) + ' adresses au total', 'ok'),
    carte('Première adresse', versIp(c.premier), 'souvent la passerelle'),
    carte('Dernière adresse', versIp(c.dernier)),
    carte('Type d’adresse', nat, null, natCls === 'ok' ? 'ok' : natCls === 'ko' ? 'ko' : ''),
    carte('Position de l’IP', c.ip === c.reseau && c.cidr < 31 ? 'Adresse réseau' : c.ip === c.broadcast && c.cidr < 31 ? 'Broadcast' : 'Hôte n° ' + fmt(c.ip - c.reseau), 'Hexa : 0x' + c.ip.toString(16).toUpperCase().padStart(8, '0')));
  vider(bin);
  for (const [nom, val] of [['IP', c.ip], ['Masque', c.masque], ['Réseau', c.reseau], ['Broadcast', c.broadcast]]) {
    const b = binaire(val), l = h('div', { classe: 'bin-ligne' }, h('span', { classe: 'bin-nom', texte: nom }));
    const code = h('code');
    for (let i = 0; i < 32; i++) {
      if (i && i % 8 === 0) code.append(h('span', { classe: 'pt', texte: '.' }));
      code.append(h('span', { classe: i < c.cidr ? 'r' : 'o', texte: b[i] }));
    }
    l.append(code, h('span', { classe: 'bin-ip mono', texte: versIp(val) }));
    bin.append(l);
  }
}
function tableau(entetes, lignes) {
  return h('div', { classe: 'tableau-zone' }, h('table', { classe: 'tableau' },
    h('thead', null, h('tr', null, entetes.map((e) => h('th', { texte: e })))),
    h('tbody', null, lignes.map((l) => h('tr', null, l.map((c, i) => h('td', { classe: i ? 'num' : '', texte: c })))))));
}
function decouper() {
  const r = lire(decIn.value, 24);
  vider(decRes);
  if (r.err) { decRes.append(h('p', { classe: 'erreur-ip', texte: r.err })); return; }
  const v = V.int(Math.floor(+decVal.value), 1, 4096, 0);
  if (!v) { decRes.append(h('p', { classe: 'erreur-ip', texte: 'Donne un nombre entre 1 et 4096.' })); return; }
  const nouveau = decMode.value === 'n' ? r.cidr + Math.ceil(Math.log2(v)) : v;
  if (nouveau > 32 || nouveau < r.cidr) { decRes.append(h('p', { classe: 'erreur-ip', texte: 'Impossible : le nouveau préfixe /' + nouveau + ' doit être entre /' + r.cidr + ' et /32.' })); return; }
  const base = calculer(r.ip, r.cidr), n = 2 ** (nouveau - r.cidr), taille = 2 ** (32 - nouveau), montre = Math.min(n, 512);
  const lignes = [];
  for (let i = 0; i < montre; i++) {
    const c = calculer(versIp(base.reseau + i * taille), nouveau);
    lignes.push(['Sous-réseau ' + (i + 1), versIp(c.reseau) + '/' + nouveau, versIp(c.premier) + ' – ' + versIp(c.dernier), nouveau >= 31 ? '—' : versIp(c.broadcast), fmt(c.hotes)]);
  }
  decRes.append(h('p', { classe: 'doux', texte: fmt(n) + ' sous-réseaux en /' + nouveau + ' (' + versIp(masqueDe(nouveau)) + '), ' + fmt(calculer('0.0.0.0', nouveau).hotes) + ' hôtes chacun.' + (n > montre ? ' Seuls les ' + montre + ' premiers sont affichés.' : '') }),
    tableau(['Nom', 'Réseau', 'Plage utilisable', 'Broadcast', 'Hôtes'], lignes),
    h('div', { classe: 'ligne fin' }, h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger('decoupage.csv', csv([['Nom', 'Réseau', 'Plage', 'Broadcast', 'Hôtes'], ...lignes]), 'text/csv') }, icone('telecharger'), 'Exporter en CSV')));
}
function vlsm() {
  const r = lire(vlsmBase.value, 24);
  vider(vlsmRes);
  if (r.err) { vlsmRes.append(h('p', { classe: 'erreur-ip', texte: r.err })); return; }
  const demandes = [...besoins.children].map((l, i) => {
    const [nom, nb] = l.querySelectorAll('input');
    return { nom: V.ligne(nom.value, 30) || 'Réseau ' + (i + 1), hotes: V.int(Math.floor(+nb.value), 1, 16777214, 0) };
  }).filter((d) => d.hotes > 0).sort((a, b) => b.hotes - a.hotes);
  if (!demandes.length) { vlsmRes.append(h('p', { classe: 'erreur-ip', texte: 'Ajoute au moins un besoin.' })); return; }
  const base = calculer(r.ip, r.cidr), fin = base.broadcast;
  let pos = base.reseau;
  const lignes = [];
  for (const d of demandes) {
    let p = 32 - Math.ceil(Math.log2(d.hotes + 2));
    if (d.hotes === 2) p = 30;
    p = Math.min(p, 30);
    const taille = 2 ** (32 - p);
    pos = Math.ceil(pos / taille) * taille;
    if (pos + taille - 1 > fin || p < r.cidr) { vlsmRes.append(h('p', { classe: 'erreur-ip', texte: 'Plus de place pour « ' + d.nom + ' » (' + fmt(d.hotes) + ' hôtes) dans ' + versIp(base.reseau) + '/' + r.cidr + '. Prends un réseau de départ plus grand.' })); break; }
    const c = calculer(versIp(pos), p);
    lignes.push([d.nom, fmt(d.hotes), versIp(c.reseau) + '/' + p, versIp(c.masque), versIp(c.premier) + ' – ' + versIp(c.dernier), versIp(c.broadcast), fmt(c.hotes), Math.round(d.hotes / c.hotes * 100) + ' %']);
    pos += taille;
  }
  if (!lignes.length) return;
  const utilise = pos - base.reseau;
  vlsmRes.prepend(h('p', { classe: 'doux', texte: 'Espace utilisé : ' + fmt(utilise) + ' adresses sur ' + fmt(base.total) + ' (' + Math.round(utilise / base.total * 100) + ' %). Prochaine adresse libre : ' + (pos <= fin ? versIp(pos) : 'aucune') + '.' }));
  vlsmRes.append(tableau(['Besoin', 'Hôtes demandés', 'Réseau', 'Masque', 'Plage utilisable', 'Broadcast', 'Capacité', 'Remplissage'], lignes),
    h('div', { classe: 'ligne fin' }, h('button', { classe: 'btn petit', type: 'button', surClic: () => telecharger('plan-vlsm.csv', csv([['Besoin', 'Hôtes', 'Réseau', 'Masque', 'Plage', 'Broadcast', 'Capacité', 'Remplissage'], ...lignes]), 'text/csv') }, icone('telecharger'), 'Exporter en CSV')));
  toast('Plan VLSM calculé : ' + lignes.length + ' sous-réseaux.');
}
entree.addEventListener('input', maj);
selCidr.addEventListener('change', maj);
maj(); decouper(); vlsm();
window.__ipcalc = { calculer, lire, versIp, versEntier };
})();
