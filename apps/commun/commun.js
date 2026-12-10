/* Socle commun des applis du portfolio — sécurité d'abord.
   - Aucune chaîne n'est jamais injectée comme HTML : tout est construit avec createElement / textContent
     (et la page interdit innerHTML grâce aux « Trusted Types » de la CSP).
   - Tout ce qui est relu (stockage local, fichiers importés) est validé champ par champ.
   - Une page ne peut être affichée dans un cadre que par le portfolio lui-même. */
(function () {
'use strict';

// ---------- Anti-« clickjacking » ----------
function cadreAutorise() {
  if (window.top === window.self) return true;
  try { return window.top.location.origin === location.origin; } catch (e) { return false; }
}

// ---------- Construction du DOM sans HTML ----------
const ATTR_INTERDITS = /^(on|style$|srcdoc$|formaction$)/i;
function poser(el, props) {
  if (!props) return el;
  for (const k of Object.keys(props)) {
    const v = props[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') el.textContent = String(v);
    else if (k === 'classe') el.className = String(v);
    else if (k === 'surClic') el.addEventListener('click', v);
    else if (k.startsWith('sur') && typeof v === 'function') el.addEventListener(k.slice(3).toLowerCase(), v);
    else if (k === 'valeur') el.value = String(v);
    else if (k === 'coche') el.checked = !!v;
    else if (k === 'donnees') { for (const d in v) el.dataset[d] = String(v[d]); }
    else if (ATTR_INTERDITS.test(k)) throw new Error('Attribut refusé : ' + k);
    else if ((k === 'href' || k === 'src') && !/^(https?:|\.{0,2}\/|#|blob:|data:image\/)/i.test(String(v))) throw new Error('Adresse refusée');
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  return el;
}
function ajouter(el, enfants) {
  for (const c of enfants.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
const h = (tag, props, ...enfants) => ajouter(poser(document.createElement(tag), props), enfants);
const NS = 'http://www.w3.org/2000/svg';
function s(tag, props, ...enfants) {
  const el = document.createElementNS(NS, tag);
  if (props) for (const k of Object.keys(props)) {
    const v = props[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') el.textContent = String(v);
    else if (k === 'classe') el.setAttribute('class', v);
    else if (k.startsWith('sur') && typeof v === 'function') el.addEventListener(k.slice(3).toLowerCase(), v);
    else if (ATTR_INTERDITS.test(k) || /href/i.test(k)) throw new Error('Attribut refusé : ' + k);
    else el.setAttribute(k, String(v));
  }
  return ajouter(el, enfants);
}
const $ = (id) => document.getElementById(id);
const vider = (el) => { el.replaceChildren(); return el; };
// petites icônes (tracés fixes, jamais de données dedans)
const ICONES = {
  plus: 'M12 5v14M5 12h14', crayon: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4', poubelle: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  telecharger: 'M12 4v11M7 10l5 5 5-5M5 20h14', importer: 'M12 20V9M7 14l5-5 5 5M5 4h14', copier: 'M8 8h11v12H8zM5 16V4h11',
  rafraichir: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5', lecture: 'M7 5v14l12-7z', pause: 'M8 5v14M16 5v14', loupe: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  fermer: 'M6 6l12 12M18 6 6 18', oeil: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', cle: 'M15 7a4 4 0 1 1-3.5 6L4 20.5M7 17l2 2M9 15l2 2'
};
const icone = (n) => s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: ICONES[n] || '' }));

// ---------- Validation ----------
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g;
const V = {
  txt: (v, max, def) => typeof v === 'string' ? v.replace(CTRL, '').replace(/[ \t]+/g, ' ').trim().slice(0, max || 200) : (def || ''),
  ligne: (v, max, def) => typeof v === 'string' ? v.replace(CTRL, '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 120) : (def || ''),
  int: (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) && Math.round(n) === n && n >= min && n <= max ? n : (def === undefined ? min : def); },
  nb: (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : (def === undefined ? min : def); },
  parmi: (v, liste, def) => liste.includes(v) ? v : (def === undefined ? liste[0] : def),
  bool: (v) => v === true,
  date: (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) ? v : '',
  quand: (v) => { const n = Number(v); return Number.isFinite(n) && n > 946684800000 && n < 4102444800000 ? n : 0; },
  id: (v) => typeof v === 'string' && /^[a-z0-9-]{6,40}$/i.test(v) ? v : nouvelId(),
  ipv4: (v) => typeof v === 'string' && /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(v.trim()) ? v.trim() : '',
  liste: (v, f, max) => Array.isArray(v) ? v.slice(0, max || 1000).map(f).filter(Boolean) : []
};
function nouvelId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

// ---------- Stockage local validé ----------
const MAX_STOCK = 2e6;
const stock = {
  lire(cle, valider, defaut) {
    try {
      const brut = localStorage.getItem(cle);
      if (!brut || brut.length > MAX_STOCK) return defaut();
      const v = valider(JSON.parse(brut));
      return v === null || v === undefined ? defaut() : v;
    } catch (e) { return defaut(); }
  },
  ecrire(cle, valeur) {
    try {
      const brut = JSON.stringify(valeur);
      if (brut.length > MAX_STOCK) { toast('Trop de données pour être enregistrées.', 'ko'); return false; }
      localStorage.setItem(cle, brut);
      return true;
    } catch (e) { toast('Impossible d’enregistrer (stockage plein ou désactivé).', 'ko'); return false; }
  },
  effacer(cle) { try { localStorage.removeItem(cle); } catch (e) { /* rien */ } }
};

// ---------- Fichiers ----------
function telecharger(nom, contenu, type) {
  const url = URL.createObjectURL(new Blob([contenu], { type: type || 'application/json' }));
  const a = h('a', { href: url, download: nom.replace(/[^\w.-]+/g, '_') });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function importerJSON(valider, rappel) {
  const f = h('input', { type: 'file', accept: 'application/json,.json' });
  f.addEventListener('change', () => {
    const fic = f.files && f.files[0];
    if (!fic) return;
    if (fic.size > 2e6) { toast('Fichier trop gros (2 Mo maximum).', 'ko'); return; }
    fic.text().then((t) => {
      let v = null;
      try { v = valider(JSON.parse(t)); } catch (e) { v = null; }
      if (v === null || v === undefined) toast('Fichier invalide : rien n’a été importé.', 'ko');
      else rappel(v);
    });
  });
  f.click();
}
// CSV sûr : les cellules qui commencent par = + - @ sont neutralisées (pas de formule exécutée dans Excel)
function csv(lignes) {
  const cel = (v) => {
    let t = String(v === undefined || v === null ? '' : v);
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  };
  return '﻿' + lignes.map((l) => l.map(cel).join(';')).join('\r\n');
}

// ---------- Messages, dates ----------
function toast(msg, genre) {
  let z = $('toasts');
  if (!z) { z = h('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.append(z); }
  const t = h('div', { classe: 'toast' + (genre ? ' ' + genre : ''), texte: msg });
  z.append(t);
  setTimeout(() => t.remove(), 3800);
}
const dateFr = (ms) => ms ? new Date(ms).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const jourFr = (iso) => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const depuis = (ms) => {
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return 'à l’instant'; if (s < 3600) return 'il y a ' + Math.floor(s / 60) + ' min';
  if (s < 86400) return 'il y a ' + Math.floor(s / 3600) + ' h'; return 'il y a ' + Math.floor(s / 86400) + ' j';
};
const aujourdhui = () => new Date().toISOString().slice(0, 10);
const hasardEntier = (n) => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n; };

// ---------- Fenêtre modale ----------
function fenetre(titre, corps, boutons) {
  const d = h('dialog', { classe: 'fenetre' },
    h('div', { classe: 'tete' }, h('h3', { texte: titre }), h('button', { classe: 'btn petit', type: 'button', 'aria-label': 'Fermer', surClic: () => d.close() }, icone('fermer'))),
    h('div', { classe: 'corps' }, corps),
    h('div', { classe: 'pied' }, boutons || []));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}
function confirmer(titre, texte, libelle) {
  return new Promise((ok) => {
    let rep = false;
    const d = fenetre(titre, h('p', { texte }), [
      h('button', { classe: 'btn', type: 'button', texte: 'Annuler', surClic: () => d.close() }),
      h('button', { classe: 'btn prim', type: 'button', texte: libelle || 'Confirmer', surClic: () => { rep = true; d.close(); } })
    ]);
    d.addEventListener('close', () => ok(rep));
  });
}

window.MG = { h, s, $, vider, icone, V, nouvelId, stock, telecharger, importerJSON, csv, toast, dateFr, jourFr, depuis, aujourdhui, hasardEntier, fenetre, confirmer, cadreAutorise };

if (!cadreAutorise()) {
  document.documentElement.replaceChildren(h('body', null, h('p', { classe: 'bloque' }, 'Cette page ne peut pas être affichée ici. ', h('a', { href: location.href.split('#')[0], target: '_blank', rel: 'noopener' }, 'L’ouvrir dans un nouvel onglet'))));
  window.MG = null;
}
})();
