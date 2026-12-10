/* SecurePass — générateur et testeur de mots de passe.
   Le hasard vient de crypto.getRandomValues (le générateur cryptographique du navigateur), avec un tirage
   sans biais. Aucun mot de passe n'est enregistré ni envoyé : tout reste dans la page. */
(function () {
'use strict';
if (!window.MG) return;
const { h, $, vider, toast, icone } = window.MG;

// ---------- Hasard cryptographique sans biais ----------
function hasard(n) {
  if (n <= 0 || n > 2 ** 32) throw new Error('borne');
  const limite = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= limite);   // on rejette la fin de plage qui créerait un biais
  return b[0] % n;
}
function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = hasard(i + 1); [t[i], t[j]] = [t[j], t[i]]; } return t; }

const JEUX = {
  min: 'abcdefghijklmnopqrstuvwxyz', maj: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', chiffres: '0123456789', symboles: '!#$%&*+-=?@^_~.,:;/()[]{}<>|'
};
const AMBIGUS = 'Il1O0o|`\'"';
// liste de mots pour les phrases de passe (mots courants, sans accents)
const MOTS = ('abeille abricot acier adresse affiche agenda aigle album alerte algue allumette amande ampoule ancre ange anneau antenne appel arbre arc argent armoire arrosoir artiste asperge atelier atome aube auberge autruche avion avocat badge bagage baguette baleine balle bambou banane banc bandeau barbe barque bassin bateau bougie bouquet boussole bouteille bouton branche bretelle brique brosse brouillard bureau buisson cabane cactus cadeau cadre café cahier caillou camion canard canon caramel carotte carte casque castor cerise chaise chameau champ chanson chapeau charbon chariot chat chemin cheval chocolat ciseau citron clavier clef cloche clown cocotte colline comete compas concert corbeau corde couleur coussin crayon crocodile cube cuillere cygne dauphin dentelle desert diamant domino dragon drapeau dune eclair ecran ecureuil elephant enigme epee eponge escalier etoile facteur falaise fanfare farine fauteuil fenetre ferme feuille ficelle figue flamme fleur flocon foret fourmi fraise frigo fromage fusee galet gant gateau gazelle geant girafe glace gomme gorille goutte grenier griffe grotte guitare hamac hamster harpe herisson hibou horloge iceberg igloo image indice insecte jardin jasmin jonquille journal jungle kayak kiwi koala lac lampe lanterne lapin lavande legume lezard licorne lion livre loup lune lutin machine magie maison mangue manteau marche marteau masque melon meteo miel miroir moineau montagne moto mouton musique nuage oasis ocean olive ombre orage orange orchidee ordinateur oreiller otarie ourson paille panda papillon parapluie parc passoire pastel patin pelle perle phare piano pigeon pinceau pirate piscine planete plume poire pomme pont poule prairie prune puzzle pyramide quai radeau raisin rameau raquette renard requin rivage riviere robot rocher roseau ruban sable sapin satellite savon sirene soleil sorcier source sourire stylo sucre tambour tapis taupe tempete tigre toboggan tomate tortue toupie train trefle trompette tulipe tunnel valise vapeur velo vent verger violon volcan wagon yaourt zebre zeppelin').split(' ');
const COURANTS = new Set(('123456 123456789 12345678 password azerty azertyuiop qwerty motdepasse 111111 000000 1234567 123123 abc123 password1 iloveyou admin welcome soleil bonjour marseille loulou doudou chouchou coucou nicolas camille julien thomas 1234 12345 654321 666666 777777 121212 football dragon monkey letmein sunshine princess master shadow superman batman trustno1 hello freedom whatever qazwsx passw0rd p@ssw0rd azerty123 motdepasse1 jetaime toto tototo root changeme test test123 secret').split(' '));

function generer(o) {
  let jeux = [];
  if (o.min) jeux.push(JEUX.min); if (o.maj) jeux.push(JEUX.maj); if (o.chiffres) jeux.push(JEUX.chiffres); if (o.symboles) jeux.push(JEUX.symboles);
  const exclus = new Set((o.sansAmbigus ? AMBIGUS : '') + o.exclus);
  jeux = jeux.map((j) => [...j].filter((c) => !exclus.has(c)).join('')).filter(Boolean);
  if (!jeux.length) return null;
  const tout = jeux.join('');
  const res = [];
  if (o.chaqueType) for (const j of jeux) res.push(j[hasard(j.length)]);      // au moins un de chaque famille choisie
  while (res.length < o.longueur) res.push(tout[hasard(tout.length)]);
  return { mdp: melanger(res).slice(0, o.longueur).join(''), entropie: o.longueur * Math.log2(tout.length) };
}
function phrase(o) {
  const mots = Array.from({ length: o.nbMots }, () => { const m = MOTS[hasard(MOTS.length)]; return o.majuscule ? m[0].toUpperCase() + m.slice(1) : m; });
  let ent = o.nbMots * Math.log2(MOTS.length);
  if (o.chiffre) { const i = hasard(mots.length); mots[i] += hasard(10); ent += Math.log2(10 * o.nbMots); }
  return { mdp: mots.join(o.sep), entropie: ent };
}

// ---------- Évaluation d'un mot de passe tapé ----------
const SUITES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function evaluer(m) {
  const r = { score: 0, entropie: 0, remarques: [], criteres: [] };
  if (!m) return r;
  let pool = 0;
  const a = { min: /[a-z]/.test(m), maj: /[A-Z]/.test(m), chiffre: /\d/.test(m), sym: /[^a-zA-Z0-9]/.test(m) };
  if (a.min) pool += 26; if (a.maj) pool += 26; if (a.chiffre) pool += 10; if (a.sym) pool += 33;
  if (/[^\x00-\x7f]/.test(m)) pool += 40;
  let ent = [...m].length * Math.log2(Math.max(pool, 2));
  const bas = m.toLowerCase(), sansLeet = bas.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/7/g, 't');
  if (COURANTS.has(bas) || COURANTS.has(sansLeet) || COURANTS.has(sansLeet.replace(/\d+$/, ''))) { ent = Math.min(ent, 8); r.remarques.push('Fait partie des mots de passe les plus utilisés : il serait trouvé en une seconde.'); }
  // suites (abcd, 1234, azerty) et répétitions (aaaa)
  let suite = 0;
  for (const s of SUITES) for (let i = 0; i + 4 <= s.length; i++) { const f = s.slice(i, i + 4); if (bas.includes(f) || bas.includes([...f].reverse().join(''))) suite++; }
  if (suite) { ent -= suite * 8; r.remarques.push('Contient une suite facile à deviner (abcd, 1234, azerty…).'); }
  if (/(.)\1{2,}/.test(m)) { ent -= 10; r.remarques.push('Un même caractère est répété plusieurs fois.'); }
  if (/(19|20)\d{2}/.test(m) || /\b\d{2}[\/.-]?\d{2}[\/.-]?\d{2,4}\b/.test(m)) { ent -= 8; r.remarques.push('Contient ce qui ressemble à une année ou une date (anniversaire ?).'); }
  if (/^[A-Z][a-z]+\d+[!?.]?$/.test(m)) { ent -= 10; r.remarques.push('Schéma très classique : Majuscule + mot + chiffres.'); }
  const uniques = new Set(m).size;
  if (uniques < m.length / 2) { ent -= 6; r.remarques.push('Peu de caractères différents.'); }
  r.entropie = Math.max(0, Math.round(ent));
  r.score = r.entropie < 28 ? 0 : r.entropie < 45 ? 1 : r.entropie < 65 ? 2 : r.entropie < 90 ? 3 : 4;
  r.criteres = [
    ['Au moins 12 caractères', m.length >= 12], ['Des minuscules', a.min], ['Des majuscules', a.maj],
    ['Des chiffres', a.chiffre], ['Des caractères spéciaux', a.sym], ['Pas un mot de passe courant', !COURANTS.has(bas) && !COURANTS.has(sansLeet)]
  ];
  return r;
}
const NIVEAUX = [['Très faible', 'ko'], ['Faible', 'ko'], ['Moyen', 'warn'], ['Fort', 'ok'], ['Très fort', 'ok']];
function tempsCasse(bits, essaisParSeconde) {
  const s = Math.pow(2, bits) / 2 / essaisParSeconde;
  if (s < 1) return 'instantané';
  const u = [[31557600e9, 'milliards d’années'], [31557600e6, 'millions d’années'], [31557600, 'ans'], [86400, 'jours'], [3600, 'heures'], [60, 'minutes'], [1, 'secondes']];
  for (const [d, n] of u) if (s >= d) { const v = s / d; return (v > 1e6 ? 'plus de ' + Math.round(v / 1e6).toLocaleString('fr-FR') + ' millions de ' : Math.round(v).toLocaleString('fr-FR') + ' ') + n; }
  return 'instantané';
}

// ---------- Interface ----------
const app = $('app');
const etat = { mode: 'car', longueur: 20, min: true, maj: true, chiffres: true, symboles: true, sansAmbigus: true, chaqueType: true, exclus: '', nbMots: 5, sep: '-', majuscule: true, chiffre: true };
const sortie = h('output', { classe: 'mdp mono', id: 'sortie', 'aria-live': 'polite' });
const jauge = h('div', { classe: 'jauge' }, h('span'));
const infoGen = h('p', { classe: 'doux info-gen' });
const lot = h('ol', { classe: 'lot mono' });

function interrupteur(cle, libelle) {
  return h('label', { classe: 'coche' }, h('input', { type: 'checkbox', coche: etat[cle], surChange: (e) => { etat[cle] = e.target.checked; produire(); } }), libelle);
}
const lng = h('input', { type: 'range', min: 8, max: 128, valeur: etat.longueur, 'aria-label': 'Longueur' });
const lngTxt = h('b', { classe: 'mono', texte: etat.longueur });
lng.addEventListener('input', () => { etat.longueur = +lng.value; lngTxt.textContent = lng.value; produire(); });
const nbm = h('input', { type: 'range', min: 3, max: 12, valeur: etat.nbMots, 'aria-label': 'Nombre de mots' });
const nbmTxt = h('b', { classe: 'mono', texte: etat.nbMots });
nbm.addEventListener('input', () => { etat.nbMots = +nbm.value; nbmTxt.textContent = nbm.value; produire(); });
const exclus = h('input', { classe: 'entree mono', maxlength: 40, placeholder: 'ex. %&', 'aria-label': 'Caractères à exclure', autocomplete: 'off' });
exclus.addEventListener('input', () => { etat.exclus = exclus.value.slice(0, 40); produire(); });
const sep = h('select', { classe: 'entree', 'aria-label': 'Séparateur' }, [['-', 'tiret -'], ['.', 'point .'], ['_', 'souligné _'], [' ', 'espace'], ['', 'aucun']].map(([v, t]) => h('option', { value: v, texte: t })));
sep.addEventListener('change', () => { etat.sep = sep.value; produire(); });

const optCar = h('div', { classe: 'form' },
  h('div', { classe: 'ligne' }, h('span', { texte: 'Longueur' }), lngTxt), lng,
  h('div', { classe: 'grille g2 coches' }, interrupteur('min', 'Minuscules (a-z)'), interrupteur('maj', 'Majuscules (A-Z)'), interrupteur('chiffres', 'Chiffres (0-9)'), interrupteur('symboles', 'Symboles (!#$…)'),
    interrupteur('sansAmbigus', 'Sans caractères ambigus (l, 1, O, 0…)'), interrupteur('chaqueType', 'Au moins un de chaque famille')),
  h('label', { classe: 'champ' }, 'Caractères à ne jamais utiliser', exclus));
const optPhrase = h('div', { classe: 'form', hidden: true },
  h('div', { classe: 'ligne' }, h('span', { texte: 'Nombre de mots' }), nbmTxt), nbm,
  h('div', { classe: 'grille g2 coches' }, interrupteur('majuscule', 'Majuscule à chaque mot'), interrupteur('chiffre', 'Ajouter un chiffre')),
  h('label', { classe: 'champ' }, 'Séparateur', sep),
  h('p', { classe: 'doux', texte: 'Une phrase de passe est plus facile à retenir, et tout aussi solide si elle compte assez de mots tirés au hasard (' + MOTS.length + ' mots possibles).' }));
const onglets = h('div', { classe: 'onglets', role: 'tablist' },
  h('button', { type: 'button', role: 'tab', 'aria-selected': 'true', texte: 'Caractères aléatoires', surClic: (e) => choisirMode('car', e.target) }),
  h('button', { type: 'button', role: 'tab', 'aria-selected': 'false', texte: 'Phrase de passe', surClic: (e) => choisirMode('phrase', e.target) }));
function choisirMode(m, b) {
  etat.mode = m;
  onglets.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  optCar.hidden = m !== 'car'; optPhrase.hidden = m === 'car';
  produire();
}
let actuel = '';
function produire() {
  const r = etat.mode === 'car' ? generer(etat) : phrase(etat);
  if (!r) { sortie.textContent = 'Choisis au moins une famille de caractères'; actuel = ''; return; }
  actuel = r.mdp;
  sortie.textContent = r.mdp;
  const niv = r.entropie < 45 ? 1 : r.entropie < 65 ? 2 : r.entropie < 90 ? 3 : 4;
  jauge.className = 'jauge n' + niv;
  jauge.firstChild.style.width = Math.min(100, r.entropie / 128 * 100) + '%';
  infoGen.textContent = NIVEAUX[niv][0] + ' — ' + Math.round(r.entropie) + ' bits d’entropie. Temps pour le casser hors ligne (10 milliards d’essais/s) : ' + tempsCasse(r.entropie, 1e10) + '.';
  vider(lot);
  for (let i = 0; i < 5; i++) { const x = etat.mode === 'car' ? generer(etat) : phrase(etat); lot.append(h('li', null, h('span', { texte: x.mdp }), h('button', { classe: 'btn petit', type: 'button', 'aria-label': 'Copier', surClic: () => copier(x.mdp) }, icone('copier')))); }
}
async function copier(t) {
  if (!t) return;
  try { await navigator.clipboard.writeText(t); toast('Copié. Pense à le coller dans ton gestionnaire de mots de passe.'); }
  catch (e) { toast('Copie impossible : sélectionne le texte à la main.', 'warn'); }
}

app.append(
  h('section', { classe: 'panneau gen' },
    h('h2', null, 'Générer un mot de passe'),
    h('div', { classe: 'sortie-zone' }, sortie,
      h('button', { classe: 'btn', type: 'button', 'aria-label': 'Nouveau', title: 'Nouveau (Entrée)', surClic: produire }, icone('rafraichir')),
      h('button', { classe: 'btn prim', type: 'button', surClic: () => copier(actuel) }, icone('copier'), 'Copier')),
    jauge, infoGen, onglets, optCar, optPhrase,
    h('h3', { classe: 'sous', texte: 'Autres propositions' }), lot));

// ---- testeur
const essai = h('input', { classe: 'entree mono', type: 'password', id: 'essai', autocomplete: 'off', spellcheck: 'false', maxlength: 256, placeholder: 'Tape un mot de passe à tester', 'aria-label': 'Mot de passe à tester' });
const voir = h('button', { classe: 'btn', type: 'button', 'aria-label': 'Afficher ou masquer', surClic: () => { essai.type = essai.type === 'password' ? 'text' : 'password'; } }, icone('oeil'));
const resTest = h('div', { classe: 'res-test' });
function tester() {
  const r = evaluer(essai.value);
  vider(resTest);
  if (!essai.value) { resTest.append(h('p', { classe: 'doux', texte: 'Rien n’est enregistré ni envoyé : l’analyse se fait dans ton navigateur.' })); return; }
  const [nom, cls] = NIVEAUX[r.score];
  const j = h('div', { classe: 'jauge n' + r.score }, h('span'));
  j.firstChild.style.width = ((r.score + 1) * 20) + '%';
  resTest.append(
    h('div', { classe: 'ligne' }, h('span', { classe: 'badge ' + cls, texte: nom }), h('span', { classe: 'doux', texte: '≈ ' + r.entropie + ' bits' })), j,
    h('div', { classe: 'grille g2 temps' },
      h('div', { classe: 'kpi' }, h('span', { texte: 'Attaque en ligne (100 essais/s)' }), h('b', { texte: tempsCasse(r.entropie, 100) })),
      h('div', { classe: 'kpi' }, h('span', { texte: 'Attaque hors ligne (10 milliards/s)' }), h('b', { texte: tempsCasse(r.entropie, 1e10) }))),
    h('ul', { classe: 'criteres' }, r.criteres.map(([t, ok]) => h('li', { classe: ok ? 'ok' : 'ko', texte: (ok ? '✓ ' : '✗ ') + t }))),
    r.remarques.length ? h('ul', { classe: 'remarques' }, r.remarques.map((t) => h('li', { texte: t }))) : null);
}
essai.addEventListener('input', tester);
app.append(h('div', { classe: 'grille g2' },
  h('section', { classe: 'panneau' }, h('h2', null, 'Tester la robustesse'), h('div', { classe: 'ligne essai-l' }, essai, voir), resTest),
  h('section', { classe: 'panneau conseils' }, h('h2', null, 'Les bons réflexes'),
    h('ul', null, [
      'Un mot de passe différent pour chaque compte : une fuite sur un site ne doit pas ouvrir les autres.',
      'Au moins 12 caractères variés, ou une phrase de passe de 5 mots ou plus (recommandations de l’ANSSI et de la CNIL).',
      'Un gestionnaire de mots de passe (Bitwarden, KeePass…) retient tout à ta place.',
      'Active la double authentification (2FA) partout où c’est possible.',
      'Ne mets jamais d’informations personnelles : prénom, date de naissance, nom de ton animal…'
    ].map((t) => h('li', { texte: t }))))));
tester(); produire();
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === document.body) produire(); });
window.__securepass = { generer, phrase, evaluer, hasard };
})();
