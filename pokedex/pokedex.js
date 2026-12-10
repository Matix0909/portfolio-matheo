/* Pokédex — Mathéo Guéant
   Les données viennent de PokeAPI (https://pokeapi.co) :
   1) une seule requête GraphQL récupère tous les Pokémon d'un coup (noms français, types, stats, descriptions, évolutions) ;
   2) si elle échoue, on se rabat sur l'API REST (types et régions en ~30 requêtes, le reste chargé à la demande).
   Le résultat est gardé dans le navigateur pour ne pas tout redemander à chaque visite. */
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const CLE = 'pokedex.mg.v1', DUREE_CACHE = 7 * 24 * 3600 * 1000;
const SPRITE = (id) => 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + id + '.png';
const ARTWORK = (id, chroma) => 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + (chroma ? 'shiny/' : '') + id + '.png';
const CRI = (id) => 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/' + id + '.ogg';

// ---------- Types : noms, couleurs et table des faiblesses ----------
const TYPES = {
  normal: ['Normal', '#9a9a7a'], fire: ['Feu', '#ee7d34'], water: ['Eau', '#5b8ef0'], electric: ['Électrik', '#e8c01e'],
  grass: ['Plante', '#5fb33f'], ice: ['Glace', '#5fc9c6'], fighting: ['Combat', '#c03028'], poison: ['Poison', '#a040a0'],
  ground: ['Sol', '#c9a64e'], flying: ['Vol', '#8f7ee6'], psychic: ['Psy', '#f0507e'], bug: ['Insecte', '#93a51d'],
  rock: ['Roche', '#ad9638'], ghost: ['Spectre', '#6a5596'], dragon: ['Dragon', '#6a3cf0'], dark: ['Ténèbres', '#6a5546'],
  steel: ['Acier', '#9a9ab8'], fairy: ['Fée', '#e48ad0']
};
// multiplicateur d'une attaque de type A sur un défenseur de type D (seulement les cas différents de ×1)
const TABLE = {
  normal: { rock: .5, ghost: 0, steel: .5 },
  fire: { fire: .5, water: .5, grass: 2, ice: 2, bug: 2, rock: .5, dragon: .5, steel: 2 },
  water: { fire: 2, water: .5, grass: .5, ground: 2, rock: 2, dragon: .5 },
  electric: { water: 2, electric: .5, grass: .5, ground: 0, flying: 2, dragon: .5 },
  grass: { fire: .5, water: 2, grass: .5, poison: .5, ground: 2, flying: .5, bug: .5, rock: 2, dragon: .5, steel: .5 },
  ice: { fire: .5, water: .5, grass: 2, ice: .5, ground: 2, flying: 2, dragon: 2, steel: .5 },
  fighting: { normal: 2, ice: 2, poison: .5, flying: .5, psychic: .5, bug: .5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: .5 },
  poison: { grass: 2, poison: .5, ground: .5, rock: .5, ghost: .5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: .5, poison: 2, flying: 0, bug: .5, rock: 2, steel: 2 },
  flying: { electric: .5, grass: 2, fighting: 2, bug: 2, rock: .5, steel: .5 },
  psychic: { fighting: 2, poison: 2, psychic: .5, dark: 0, steel: .5 },
  bug: { fire: .5, grass: 2, fighting: .5, poison: .5, flying: .5, psychic: 2, ghost: .5, dark: 2, steel: .5, fairy: .5 },
  rock: { fire: 2, ice: 2, fighting: .5, ground: .5, flying: 2, bug: 2, steel: .5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: .5 },
  dragon: { dragon: 2, steel: .5, fairy: 0 },
  dark: { fighting: .5, psychic: 2, ghost: 2, dark: .5, fairy: .5 },
  steel: { fire: .5, water: .5, electric: .5, ice: 2, rock: 2, steel: .5, fairy: 2 },
  fairy: { fire: .5, fighting: 2, poison: .5, dragon: 2, dark: 2, steel: .5 }
};
function defense(types) {
  const res = {};
  for (const att in TABLE) {
    let m = 1;
    for (const t of types) { const v = TABLE[att][t]; if (v !== undefined) m *= v; }
    res[att] = m;
  }
  return res;
}
const REGIONS = ['', 'Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unys', 'Kalos', 'Alola', 'Galar', 'Paldea'];
const STATS = [['hp', 'PV'], ['attack', 'Attaque'], ['defense', 'Défense'], ['special-attack', 'Atq. Spé.'], ['special-defense', 'Déf. Spé.'], ['speed', 'Vitesse']];

// ---------- Petits outils ----------
const sansAccent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const num = (id) => '#' + String(id).padStart(4, '0');
const majuscule = (s) => s.split('-').map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(' ');
const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nettoyer = (t) => (t || '').replace(/[\f\n\r­]+/g, ' ').replace(/\s+/g, ' ').trim();
const idUrl = (u) => +u.replace(/\/$/, '').split('/').pop();
function puceType(t, extra) {
  const T = TYPES[t] || [t, '#777'];
  return '<span class="type" style="background:' + T[1] + '">' + T[0] + (extra || '') + '</span>';
}
async function json(url, corps) {
  const r = await fetch(url, corps ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) } : undefined);
  if (!r.ok) throw new Error('HTTP ' + r.status + ' sur ' + url);
  return r.json();
}

// ---------- État ----------
let POKE = [];                 // tous les Pokémon, triés par numéro
const parId = new Map();
let complet = false;           // true quand on a les stats de tout le monde (chargement GraphQL)
let visibles = [];             // la liste filtrée et triée
let choisi = -1;               // id du Pokémon affiché
let chroma = false;
const filtres = { texte: '', types: [], gen: 0, legend: false, tri: 'num' };

// ---------- Chargement ----------
function progression(p, txt) {
  $('lcdBarre').style.width = Math.round(p * 100) + '%';
  if (txt) $('lcdMsg').firstChild.textContent = txt;
}

const REQUETE = `query pokedex {
  pokemonspecies(order_by: {id: asc}) {
    id name generation_id evolution_chain_id evolves_from_species_id is_legendary is_mythical
    pokemonspeciesnames(where: {language_id: {_eq: 5}}) { name genus }
    pokemonspeciesflavortexts(where: {language_id: {_eq: 5}}, order_by: {version_id: desc}, limit: 1) { flavor_text }
    pokemons(where: {is_default: {_eq: true}}) {
      height weight
      pokemontypes(order_by: {slot: asc}) { type { name } }
      pokemonstats { base_stat stat { name } }
    }
  }
}`;

async function chargerGraphQL() {
  progression(0.3, 'CONNEXION…');
  const r = await json('https://graphql.pokeapi.co/v1beta2', { query: REQUETE, variables: null, operationName: 'pokedex' });
  if (r.errors || !r.data || !r.data.pokemonspecies) throw new Error('GraphQL : ' + JSON.stringify(r.errors || 'réponse vide').slice(0, 200));
  progression(0.85, 'DÉCODAGE…');
  return r.data.pokemonspecies.map((s) => {
    const fr = s.pokemonspeciesnames[0] || {}, p = s.pokemons[0] || { pokemontypes: [], pokemonstats: [] };
    const st = {};
    for (const x of p.pokemonstats) st[x.stat.name] = x.base_stat;
    return {
      id: s.id, en: majuscule(s.name), nom: fr.name || majuscule(s.name), genre: fr.genus || '',
      gen: s.generation_id, types: p.pokemontypes.map((t) => t.type.name),
      stats: STATS.map(([k]) => st[k] || 0), taille: p.height, poids: p.weight,
      texte: nettoyer(s.pokemonspeciesflavortexts[0] && s.pokemonspeciesflavortexts[0].flavor_text),
      chaine: s.evolution_chain_id, de: s.evolves_from_species_id || 0, leg: s.is_legendary || s.is_mythical, myth: s.is_mythical
    };
  });
}

// Plan B : l'API REST. Les types (18 requêtes) et les régions (9 requêtes) suffisent pour la liste et les filtres.
async function chargerREST() {
  progression(0.1, 'MODE SECOURS…');
  const liste = await json('https://pokeapi.co/api/v2/pokemon-species?limit=2000');
  const res = liste.results.map((x) => { const id = idUrl(x.url); return { id, en: majuscule(x.name), nom: majuscule(x.name), types: [], gen: 0, leg: false, partiel: true }; });
  const m = new Map(res.map((p) => [p.id, p]));
  const taches = [];
  Object.keys(TYPES).forEach((t) => taches.push(async () => {
    const d = await json('https://pokeapi.co/api/v2/type/' + t);
    for (const e of d.pokemon) { const p = m.get(idUrl(e.pokemon.url)); if (p) p.types[e.slot - 1] = t; }
  }));
  for (let g = 1; g < REGIONS.length; g++) taches.push(async () => {
    const d = await json('https://pokeapi.co/api/v2/generation/' + g);
    for (const s of d.pokemon_species) { const p = m.get(idUrl(s.url)); if (p) p.gen = g; }
  });
  let faites = 0;
  // 6 requêtes à la fois, pour être gentil avec le serveur
  const file = taches.slice();
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (file.length) { await file.shift()(); progression(0.1 + 0.85 * (++faites / taches.length)); }
  }));
  for (const p of res) p.types = p.types.filter(Boolean);
  return res.sort((a, b) => a.id - b.id);
}

// Détails manquants (mode secours) : chargés quand on ouvre la fiche
const enCours = new Map();
function completer(p) {
  if (!p.partiel) return Promise.resolve(p);
  if (enCours.has(p.id)) return enCours.get(p.id);
  const pr = (async () => {
    const [s, f] = await Promise.all([json('https://pokeapi.co/api/v2/pokemon-species/' + p.id), json('https://pokeapi.co/api/v2/pokemon/' + p.id)]);
    const fr = s.names.find((n) => n.language.name === 'fr'), g = s.genera.find((n) => n.language.name === 'fr');
    const textes = s.flavor_text_entries.filter((t) => t.language.name === 'fr');
    p.nom = fr ? fr.name : p.nom; p.genre = g ? g.genus : '';
    p.texte = nettoyer(textes.length ? textes[textes.length - 1].flavor_text : '');
    p.leg = s.is_legendary || s.is_mythical; p.myth = s.is_mythical;
    p.de = s.evolves_from_species ? idUrl(s.evolves_from_species.url) : 0;
    p.chaineUrl = s.evolution_chain && s.evolution_chain.url;
    const st = {};
    for (const x of f.stats) st[x.stat.name] = x.base_stat;
    p.stats = STATS.map(([k]) => st[k] || 0); p.taille = f.height; p.poids = f.weight;
    p.types = f.types.sort((a, b) => a.slot - b.slot).map((t) => t.type.name);
    p.partiel = false;
    p.recherche = sansAccent(p.nom + ' ' + p.en);
    const carte = cartes.get(p.id);
    if (carte) carte.querySelector('b').textContent = p.nom;
    enregistrer();
    return p;
  })();
  enCours.set(p.id, pr);
  pr.catch(() => enCours.delete(p.id));
  return pr;
}
async function chaineREST(p) {
  if (!p.chaineUrl) return [p];
  const d = await json(p.chaineUrl), l = [];
  l.parents = new Map();
  (function parcourir(n, de) {
    const id = idUrl(n.species.url), q = parId.get(id);
    if (q) { l.parents.set(id, de); l.push(q); }
    for (const e of n.evolves_to) parcourir(e, id);
  })(d.chain, 0);
  return l;
}

function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify({ t: Date.now(), complet, poke: POKE.map(({ recherche, ...p }) => p) })); } catch (e) { /* stockage plein ou interdit : tant pis */ }
}
function lireCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (c && Date.now() - c.t < DUREE_CACHE && c.poke && c.poke.length > 100) return c;
  } catch (e) { /* cache abîmé */ }
  return null;
}

async function charger() {
  const c = lireCache();
  let poke, ok = true;
  if (c) { poke = c.poke; complet = c.complet; }
  else {
    try { poke = await chargerGraphQL(); complet = true; }
    catch (e1) {
      console.warn('[Pokédex] GraphQL indisponible, passage à l’API REST.', e1);
      try { poke = await chargerREST(); complet = false; }
      catch (e2) { console.error('[Pokédex]', e2); ok = false; }
    }
  }
  if (!ok) { erreurChargement(); return; }
  POKE = poke;
  for (const p of POKE) { p.recherche = sansAccent(p.nom + ' ' + p.en); parId.set(p.id, p); }
  if (!c) enregistrer();
  progression(1, 'PRÊT !');
  $('led').classList.remove('charge');
  document.querySelectorAll('#tri option[data-stats]').forEach((o) => { o.disabled = !complet; });
  construireListe();
  lireAdresse();
  appliquer();
  if (choisi < 0 && visibles.length) choisir(visibles[0].id, false);
}
function erreurChargement() {
  $('lcdMsg').innerHTML = 'PAS DE SIGNAL<br>…';
  $('compte').textContent = '';
  $('liste').innerHTML = '<li class="rien"><div class="erreur">Impossible de joindre PokeAPI (pas d’internet, ou le serveur fait une pause).<br><button type="button" id="reessayer">Réessayer</button></div></li>';
  $('reessayer').onclick = () => { $('liste').innerHTML = ''; $('lcdMsg').innerHTML = 'ALLUMAGE…<div class="barre"><span id="lcdBarre"></span></div>'; charger(); };
}

// ---------- La liste ----------
const cartes = new Map();
function construireListe() {
  const frag = document.createDocumentFragment();
  for (const p of POKE) {
    const li = document.createElement('li');
    li.className = 'carte'; li.tabIndex = -1; li.dataset.id = p.id;
    li.setAttribute('role', 'button');
    li.innerHTML = '<span class="n">' + num(p.id) + '</span>' + (p.leg ? '<span class="etoile" title="' + (p.myth ? 'Fabuleux' : 'Légendaire') + '">★</span>' : '') +
      '<img loading="lazy" decoding="async" alt="" width="84" height="84" src="' + SPRITE(p.id) + '">' +
      '<b>' + echapper(p.nom) + '</b><span class="mini">' + p.types.map((t) => '<i style="background:' + (TYPES[t] || ['', '#777'])[1] + '" title="' + (TYPES[t] || [t])[0] + '"></i>').join('') + '</span>';
    li.querySelector('img').onerror = function () { this.onerror = null; this.style.visibility = 'hidden'; };
    cartes.set(p.id, li);
    frag.append(li);
  }
  $('liste').replaceChildren(frag);
}
$('liste').addEventListener('click', (e) => { const c = e.target.closest('.carte'); if (c) choisir(+c.dataset.id, true); });
$('liste').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const c = e.target.closest('.carte'); if (c) { e.preventDefault(); choisir(+c.dataset.id, true); } } });

const CLE_TRI = { hp: 0, attack: 1, defense: 2, speed: 5 };
function appliquer() {
  const q = sansAccent(filtres.texte.trim()).replace(/^#/, '');
  const n = /^\d+$/.test(q) ? +q : -1;
  visibles = POKE.filter((p) =>
    (!q || (n >= 0 ? p.id === n || String(p.id).startsWith(q) : p.recherche.includes(q))) &&
    (!filtres.gen || p.gen === filtres.gen) &&
    (!filtres.legend || p.leg) &&
    filtres.types.every((t) => p.types.includes(t)));
  const total = (p) => p.stats ? p.stats.reduce((a, b) => a + b, 0) : 0;
  const tri = filtres.tri;
  const cmp = {
    'num': (a, b) => a.id - b.id, 'num-': (a, b) => b.id - a.id, 'nom': (a, b) => a.nom.localeCompare(b.nom, 'fr'),
    'total': (a, b) => total(b) - total(a), 'poids': (a, b) => (b.poids || 0) - (a.poids || 0), 'taille': (a, b) => (b.taille || 0) - (a.taille || 0)
  }[tri] || ((a, b) => ((b.stats || [])[CLE_TRI[tri]] || 0) - ((a.stats || [])[CLE_TRI[tri]] || 0));
  visibles.sort(cmp);
  const liste = $('liste');
  const frag = document.createDocumentFragment();
  for (const p of visibles) frag.append(cartes.get(p.id));
  liste.querySelectorAll('.rien').forEach((x) => x.remove());
  liste.replaceChildren(frag);
  if (!visibles.length) liste.innerHTML = '<li class="rien">Aucun Pokémon ne correspond…</li>';
  $('compte').textContent = visibles.length + (visibles.length > 1 ? ' Pokémon' : ' Pokémon') + (visibles.length !== POKE.length ? ' sur ' + POKE.length : '');
  if (choisi >= 0 && cartes.get(choisi)) cartes.get(choisi).classList.toggle('choisie', true);
}

// ---------- Filtres ----------
function construireFiltres() {
  for (let g = 1; g < REGIONS.length; g++) $('gen').append(new Option(g + 'G · ' + REGIONS[g], g));
  $('puces').innerHTML = Object.keys(TYPES).map((t) => '<button type="button" class="type" data-t="' + t + '" aria-pressed="false" style="background:' + TYPES[t][1] + '">' + TYPES[t][0] + '</button>').join('');
  $('puces').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset.t, i = filtres.types.indexOf(t);
    if (i >= 0) filtres.types.splice(i, 1);
    else { filtres.types.push(t); if (filtres.types.length > 2) filtres.types.shift(); }
    majPuces(); appliquer();
  });
  let attente = 0;
  $('recherche').addEventListener('input', (e) => { clearTimeout(attente); attente = setTimeout(() => { filtres.texte = e.target.value; appliquer(); }, 90); });
  $('recherche').addEventListener('keydown', (e) => { if (e.key === 'Enter' && visibles.length) { choisir(visibles[0].id, true); } });
  $('gen').onchange = (e) => { filtres.gen = +e.target.value; appliquer(); };
  $('tri').onchange = (e) => { filtres.tri = e.target.value; appliquer(); };
  $('legend').onchange = (e) => { filtres.legend = e.target.checked; appliquer(); };
  $('raz').onclick = () => {
    Object.assign(filtres, { texte: '', types: [], gen: 0, legend: false, tri: 'num' });
    $('recherche').value = ''; $('gen').value = '0'; $('tri').value = 'num'; $('legend').checked = false;
    majPuces(); appliquer();
  };
  $('hasard').onclick = auHasard;
}
function majPuces() { document.querySelectorAll('#puces button').forEach((b) => b.setAttribute('aria-pressed', String(filtres.types.includes(b.dataset.t)))); }
function auHasard() { if (visibles.length) choisir(visibles[Math.floor(Math.random() * visibles.length)].id, true); }

// ---------- La fiche ----------
let jeton = 0;
async function choisir(id, defiler) {
  const p = parId.get(id);
  if (!p) return;
  if (choisi >= 0 && cartes.get(choisi)) cartes.get(choisi).classList.remove('choisie');
  choisi = id;
  const c = cartes.get(id);
  if (c) { c.classList.add('choisie'); if (defiler) { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); c.focus({ preventScroll: true }); } }
  try { history.replaceState(null, '', '#' + id); } catch (e) { /* page dans un cadre */ }
  if (defiler && window.matchMedia('(max-width: 860px)').matches) $('gauche').classList.add('ouverte');
  afficherEcran(p);
  const mon = ++jeton;
  if (p.partiel) {
    $('fiche').innerHTML = '<p class="vide">Chargement de la fiche…</p>';
    try { await completer(p); } catch (e) { if (mon === jeton) $('fiche').innerHTML = '<div class="erreur">Fiche indisponible pour le moment.</div>'; return; }
    if (mon !== jeton) return;
    afficherEcran(p);
  }
  afficherFiche(p, mon);
}
function afficherEcran(p) {
  $('lcdMsg').hidden = true;
  $('lcdNum').hidden = false; $('lcdNum').textContent = 'N°' + String(p.id).padStart(4, '0');
  $('lcdTypes').innerHTML = p.types.map((t) => '<span>' + (TYPES[t] || [t])[0].toUpperCase() + '</span>').join('');
  const img = $('lcdImg');
  img.hidden = false;
  img.classList.remove('pixel');
  img.onerror = () => { img.onerror = null; img.classList.add('pixel'); img.src = SPRITE(p.id); };
  img.src = ARTWORK(p.id, chroma);
  img.alt = p.nom;
  $('lcdChroma').hidden = !chroma;
  $('lcdNom').textContent = p.nom.toUpperCase();
  $('miniLcd').innerHTML = '<b>' + echapper(p.nom) + '</b><br>' + (p.genre ? echapper(p.genre) : REGIONS[p.gen] || '') + (p.taille ? '<br>' + (p.taille / 10).toLocaleString('fr-FR') + ' m · ' + (p.poids / 10).toLocaleString('fr-FR') + ' kg' : '');
}
async function afficherFiche(p, mon) {
  const st = p.stats || [0, 0, 0, 0, 0, 0], total = st.reduce((a, b) => a + b, 0);
  const couleurStat = (v) => v < 50 ? '#ff5a5f' : v < 80 ? '#ffb347' : v < 110 ? '#e8d33a' : v < 140 ? '#7dd87a' : '#35d6c0';
  const def = defense(p.types);
  const groupe = (f) => Object.keys(def).filter((t) => f(def[t])).sort((a, b) => def[b] - def[a]);
  const fai = groupe((v) => v > 1), res = groupe((v) => v < 1 && v > 0), imm = groupe((v) => v === 0);
  const x = (v) => v === 0.25 ? '¼' : v === 0.5 ? '½' : '×' + v;
  $('fiche').innerHTML =
    '<h2>' + echapper(p.nom) + ' <small>' + num(p.id) + (p.en !== p.nom ? ' · ' + echapper(p.en) : '') + '</small></h2>' +
    (p.genre ? '<p class="genre">' + echapper(p.genre) + (p.leg ? ' · <span style="color:#ffcf4a">★ ' + (p.myth ? 'Fabuleux' : 'Légendaire') + '</span>' : '') + '</p>' : '') +
    '<div class="types-def">' + p.types.map((t) => puceType(t)).join('') + '</div>' +
    (p.texte ? '<p class="texte">' + echapper(p.texte) + '</p>' : '') +
    '<div class="infos"><div><b>' + (p.taille / 10).toLocaleString('fr-FR') + ' m</b><span>Taille</span></div><div><b>' + (p.poids / 10).toLocaleString('fr-FR') + ' kg</b><span>Poids</span></div><div><b>' + (REGIONS[p.gen] || '?') + '</b><span>Région (' + p.gen + 'G)</span></div></div>' +
    '<h3>STATISTIQUES DE BASE</h3><div>' +
    STATS.map(([, nom], i) => '<div class="stat"><span>' + nom + '</span><b>' + st[i] + '</b><div class="jauge"><i style="width:0;background:' + couleurStat(st[i]) + '" data-w="' + Math.min(100, st[i] / 200 * 100) + '"></i></div></div>').join('') +
    '<div class="stat total"><span>Total</span><b>' + total + '</b><div class="jauge"><i style="width:0;background:linear-gradient(90deg,#d7263d,#ffcf4a)" data-w="' + Math.min(100, total / 720 * 100) + '"></i></div></div></div>' +
    '<h3>FAIBLESSES</h3><div class="types-def">' + (fai.length ? fai.map((t) => puceType(t, '<small>' + x(def[t]) + '</small>')).join('') : '<span class="vide">Aucune</span>') + '</div>' +
    '<h3>RÉSISTANCES</h3><div class="types-def">' + (res.length ? res.map((t) => puceType(t, '<small>' + x(def[t]) + '</small>')).join('') : '<span class="vide">Aucune</span>') + '</div>' +
    (imm.length ? '<h3>IMMUNITÉS</h3><div class="types-def">' + imm.map((t) => puceType(t, '<small>×0</small>')).join('') + '</div>' : '') +
    '<h3>ÉVOLUTIONS</h3><div class="evos" id="evos"><span class="vide">…</span></div>';
  requestAnimationFrame(() => document.querySelectorAll('#fiche .jauge i').forEach((i) => { i.style.width = i.dataset.w + '%'; }));
  // évolutions
  let membres;
  try { membres = p.chaine ? POKE.filter((q) => q.chaine === p.chaine) : await chaineREST(p); }
  catch (e) { membres = [p]; }
  if (mon !== jeton) return;
  afficherEvos(p, membres);
}
function afficherEvos(p, membres) {
  const zone = $('evos');
  if (!zone) return;
  if (membres.length <= 1) { zone.innerHTML = '<span class="vide">Ce Pokémon n’évolue pas.</span>'; return; }
  // on range les membres par étape : la base, puis ce qui évolue d'elle, etc.
  const ids = new Set(membres.map((q) => q.id));
  const parent = (q) => membres.parents && membres.parents.has(q.id) ? membres.parents.get(q.id) : q.de;
  const etapes = [];
  let niveau = membres.filter((q) => !parent(q) || !ids.has(parent(q)));
  const vus = new Set();
  while (niveau.length && etapes.length < 5) {
    etapes.push(niveau);
    niveau.forEach((q) => vus.add(q.id));
    niveau = membres.filter((q) => !vus.has(q.id) && niveau.some((r) => r.id === parent(q)));
  }
  zone.innerHTML = etapes.map((e) => '<div class="etape">' + e.map((q) => '<button type="button" class="evo' + (q.id === p.id ? ' actuel' : '') + '" data-id="' + q.id + '"><img alt="" src="' + SPRITE(q.id) + '">' + echapper(q.nom) + '</button>').join('') + '</div>').join('<span class="fleche">→</span>');
  zone.querySelectorAll('.evo').forEach((b) => { b.onclick = () => choisir(+b.dataset.id, true); });
}

// ---------- Commandes ----------
function colonnes() {
  const l = $('liste'), cs = getComputedStyle(l).gridTemplateColumns;
  return Math.max(1, cs.split(' ').length);
}
function deplacer(dir) {
  if (!visibles.length) return;
  let i = visibles.findIndex((p) => p.id === choisi);
  const pas = dir === 'gauche' ? -1 : dir === 'droite' ? 1 : (dir === 'haut' ? -1 : 1) * colonnes();
  i = i < 0 ? 0 : Math.max(0, Math.min(visibles.length - 1, i + pas));
  choisir(visibles[i].id, true);
}
document.querySelectorAll('.croix button').forEach((b) => { b.onclick = () => deplacer(b.dataset.dir); });
let son = null;
function crier() {
  if (choisi < 0) return;
  try { if (son) son.pause(); son = new Audio(CRI(choisi)); son.volume = 0.5; son.play().catch(() => {}); } catch (e) { /* pas de son */ }
  const lcd = $('lcd'); lcd.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 220 });
}
function basculerChroma() { chroma = !chroma; const p = parId.get(choisi); if (p) afficherEcran(p); }
$('btnA').onclick = crier;
$('btnB').onclick = basculerChroma;
$('fermerFiche').onclick = () => $('gauche').classList.remove('ouverte');

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const dansChamp = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT');
  if (e.key === '/' && !dansChamp) { e.preventDefault(); $('recherche').focus(); $('recherche').select(); return; }
  if (e.key === 'Escape') { if (dansChamp) e.target.blur(); $('gauche').classList.remove('ouverte'); return; }
  if (dansChamp) { if (e.key === 'ArrowDown' && e.target.id === 'recherche' && visibles.length) { e.preventDefault(); choisir(visibles[0].id, true); } return; }
  const dir = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite' }[e.key];
  if (dir) { e.preventDefault(); deplacer(dir); return; }
  const k = e.key.toLowerCase();
  if (k === 'r') auHasard();
  else if (k === 's' || k === 'b') basculerChroma();
  else if (k === 'c' || k === 'a') crier();
});

// Un lien du type pokedex/#25 ouvre directement la fiche
function lireAdresse() {
  const id = +location.hash.slice(1);
  if (id && parId.has(id)) choisir(id, true);
}
window.addEventListener('hashchange', () => { const id = +location.hash.slice(1); if (id && id !== choisi && parId.has(id)) choisir(id, true); });

construireFiltres();
charger();
})();
