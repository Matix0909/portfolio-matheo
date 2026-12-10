(function () {
  var $ = function (id) { return document.getElementById(id); };
  var has = function (v) { return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim()); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
  var fmt = function (n) { return Number(n).toLocaleString('fr-FR'); };
  var uid = 0, jeuActuel = null, codeActuel = null;

  var ICONS = {
    reseau: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/></svg>',
    systeme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/></svg>',
    virtualisation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>',
    bdd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>',
    securite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    autre: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
    jeu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.98 3.59l-.7 6.2A3 3 0 0 0 7.12 17.2L9 15h6l1.88 2.2a3 3 0 0 0 5.12-2.41l-.7-6.2A4 4 0 0 0 17.32 5Z"/></svg>'
  };
  var DOM = {
    reseau: { nom: 'Réseau', c: '95,211,163' },
    systeme: { nom: 'Système', c: '139,127,232' },
    virtualisation: { nom: 'Virtualisation', c: '96,165,250' },
    securite: { nom: 'Sécurité', c: '224,166,73' },
    bdd: { nom: 'Base de données', c: '244,114,182' },
    jeu: { nom: 'Jeu vidéo', c: '56,214,232' },
    web: { nom: 'Appli web', c: '239,83,80' },
    autre: { nom: 'Autre', c: '148,163,184' }
  };
  var DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
  var CODE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>';
  var PLEIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  var LOUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  function dom(p) { return DOM[p.domaine] || DOM.autre; }

  /* Visuel réseau généré à partir de l'id (toujours le même pour un projet) */
  function seed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  function art(p) {
    var r = seed(p.id || p.titre), W = 400, H = 200, pts = [], s = '';
    var cols = 8, rows = 4;
    for (var y = 0; y <= rows; y++) for (var x = 0; x <= cols; x++)
      pts.push({ x: x * W / cols + (r() - 0.5) * 30, y: y * H / rows + (r() - 0.5) * 26, on: r() < 0.3 });
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i];
      if ((i + 1) % (cols + 1) && r() < 0.6) { var b = pts[i + 1]; s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" style="stroke:rgba(var(--c),' + (a.on ? 0.55 : 0.16) + ')" stroke-width="' + (a.on ? 1.4 : 1) + '"/>'; }
      if (i + cols + 1 < pts.length && r() < 0.5) { var d = pts[i + cols + 1]; s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + d.x + '" y2="' + d.y + '" style="stroke:rgba(var(--c),' + (a.on ? 0.5 : 0.14) + ')" stroke-width="1"/>'; }
    }
    pts.forEach(function (n) {
      s += n.on
        ? '<circle cx="' + n.x + '" cy="' + n.y + '" r="9" style="fill:rgba(var(--c),0.14)"/><circle cx="' + n.x + '" cy="' + n.y + '" r="3.2" style="fill:rgb(var(--c))"/>'
        : '<circle cx="' + n.x + '" cy="' + n.y + '" r="1.6" style="fill:rgba(var(--c),0.35)"/>';
    });
    var gx = 60 + r() * 280, gy = 30 + r() * 100;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><radialGradient id="g-' + p.id + '"><stop offset="0" style="stop-color:rgba(var(--c),0.35)"/><stop offset="1" style="stop-color:rgba(var(--c),0)"/></radialGradient></defs>' +
      '<circle cx="' + gx + '" cy="' + gy + '" r="170" fill="url(#g-' + p.id + ')"/>' + s + '</svg>';
  }

  /* ---- Visuels dessinés pour les jeux (cartes et bouton « Lancer ») ---- */
  function ciel(r, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var t = r();
      s += '<circle cx="' + (r() * 400).toFixed(1) + '" cy="' + (r() * 200).toFixed(1) + '" r="' + (t < 0.15 ? 1.3 : 0.7) + '" fill="#fff" opacity="' + (0.25 + t * 0.6).toFixed(2) + '"' +
        (t > 0.85 ? ' class="v-scint" style="animation-delay:' + (r() * 3).toFixed(2) + 's"' : '') + '/>';
    }
    return s;
  }
  function lueurDefs(k) {
    return '<filter id="' + k + 'f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  function nebuleuse(k, n, c, o) {
    return '<radialGradient id="' + k + n + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + o + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
  }
  var VISUELS = {
    rempart: function (p) {
      // Tower defense médiéval : chemin de terre, tours, monstres et château sur l'herbe
      var k = 'v' + (++uid);
      var arbre = function (x, y, s) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="2" cy="12" rx="13" ry="4" fill="rgba(0,0,0,.25)"/><rect x="-2.5" y="0" width="5" height="12" fill="#6b4423"/>' +
          '<circle cx="0" cy="-8" r="11" fill="#2f6e2a"/><circle cx="-7" cy="-2" r="7" fill="#3f8a33"/><circle cx="7" cy="-2" r="7" fill="#3f8a33"/><circle cx="-3" cy="-12" r="5" fill="#5aa843"/></g>';
      };
      var gobelin = function (x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')"><ellipse cy="11" rx="9" ry="3" fill="rgba(0,0,0,.25)"/><ellipse cy="4" rx="8" ry="7" fill="#7a5230"/>' +
          '<polygon points="-6,-6 -15,-10 -6,-2" fill="#3f7d2a"/><polygon points="6,-6 15,-10 6,-2" fill="#3f7d2a"/><circle cy="-5" r="8" fill="#7cc94e"/>' +
          '<circle cx="-3" cy="-6" r="2.4" fill="#fff6a0"/><circle cx="3" cy="-6" r="2.4" fill="#fff6a0"/><circle cx="-2.4" cy="-6" r="1.1" fill="#1a1010"/><circle cx="3.6" cy="-6" r="1.1" fill="#1a1010"/></g>';
      };
      var tourArchers = function (x, y) {
        return '<g transform="translate(' + x + ' ' + y + ')"><ellipse cy="14" rx="20" ry="6" fill="rgba(0,0,0,.3)"/><ellipse cy="8" rx="18" ry="9" fill="#5d5a55"/><ellipse cy="5" rx="18" ry="9" fill="#9a958a" stroke="#e8b93a" stroke-width="2"/>' +
          '<rect x="-10" y="-16" width="20" height="21" fill="#9a958a"/><rect x="-13" y="-21" width="26" height="6" fill="#7a756b"/>' +
          '<rect x="-13" y="-26" width="5" height="5" fill="#7a756b"/><rect x="-2.5" y="-26" width="5" height="5" fill="#7a756b"/><rect x="8" y="-26" width="5" height="5" fill="#7a756b"/>' +
          '<rect x="-3" y="-6" width="6" height="11" fill="#3a2414"/><path d="M0 -26 V-44" stroke="#4a2a18" stroke-width="1.6"/><path d="M0 -44 L13 -41 L0 -37 Z" fill="#c0392b"/></g>';
      };
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<linearGradient id="' + k + 's" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a9a3a"/><stop offset="1" stop-color="#3c6e27"/></linearGradient>' +
        '<linearGradient id="' + k + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c3b2"/><stop offset="1" stop-color="#a8a293"/></linearGradient>' +
        '</defs><rect width="400" height="200" fill="url(#' + k + 's)"/>' +
        '<path d="M-10 62 H120 V148 H262 V78 H330" fill="none" stroke="#5c4526" stroke-width="34" stroke-linejoin="round"/>' +
        '<path d="M-10 62 H120 V148 H262 V78 H330" fill="none" stroke="#a5814f" stroke-width="26" stroke-linejoin="round"/>' +
        '<path d="M-10 62 H120 V148 H262 V78 H330" fill="none" stroke="#8a6a3d" stroke-width="3" stroke-dasharray="3 9" stroke-linejoin="round"/>' +
        arbre(40, 120, 1) + arbre(70, 168, 0.8) + arbre(200, 40, 1.1) + arbre(232, 22, 0.8) + arbre(380, 170, 1) + arbre(300, 180, 0.7) + arbre(170, 100, 0.7) +
        '<g transform="translate(14 56)"><path d="M-22 18 L-19 -6 L-8 -20 L8 -22 L20 -10 L24 18 Z" fill="#7a756b"/><path d="M-11 18 V2 Q-11 -10 0 -10 Q11 -10 11 2 V18 Z" fill="#140c12"/><circle cx="-3" cy="4" r="1.8" fill="#ff4040"/><circle cx="4" cy="4" r="1.8" fill="#ff4040"/></g>' +
        tourArchers(88, 104) + tourArchers(214, 112) +
        '<g transform="translate(300 128)"><ellipse cy="10" rx="18" ry="6" fill="rgba(0,0,0,.3)"/><rect x="-14" y="-8" width="28" height="16" fill="#9a6a35" stroke="#5a3a20" stroke-width="2"/>' +
        '<circle cx="-11" cy="-9" r="4" fill="#3a2414"/><circle cx="11" cy="-9" r="4" fill="#3a2414"/><circle cx="-11" cy="9" r="4" fill="#3a2414"/><circle cx="11" cy="9" r="4" fill="#3a2414"/>' +
        '<path d="M0 0 L-16 -14" stroke="#5a3a20" stroke-width="4" stroke-linecap="round"/><circle cx="-17" cy="-15" r="4" fill="#8a857a"/></g>' +
        gobelin(30, 58) + gobelin(58, 60) + gobelin(118, 96) + gobelin(160, 146) +
        '<g transform="translate(205 148)"><ellipse cy="9" rx="14" ry="3" fill="rgba(0,0,0,.25)"/><ellipse rx="13" ry="7" fill="#a7adb8"/><circle cx="11" cy="-5" r="6" fill="#a7adb8"/><polygon points="14,-7 22,-3 14,-1" fill="#a7adb8"/><polygon points="8,-9 9,-15 12,-9" fill="#5b6270"/><circle cx="12" cy="-6" r="1.3" fill="#ffcc33"/></g>' +
        '<g transform="translate(355 74)"><ellipse cx="2" cy="30" rx="36" ry="8" fill="rgba(0,0,0,.3)"/>' +
        '<rect x="-32" y="-6" width="16" height="36" fill="#a8a293"/><rect x="16" y="-6" width="16" height="36" fill="#a8a293"/><rect x="-18" y="2" width="36" height="28" fill="url(#' + k + 'c)"/><rect x="-10" y="-20" width="20" height="24" fill="#c9c3b2"/>' +
        '<polygon points="-35,-6 -24,-26 -13,-6" fill="#3a5a9a"/><polygon points="13,-6 24,-26 35,-6" fill="#3a5a9a"/>' +
        '<rect x="-14" y="-2" width="5" height="5" fill="#a8a293"/><rect x="-4" y="-2" width="5" height="5" fill="#a8a293"/><rect x="6" y="-2" width="5" height="5" fill="#a8a293"/>' +
        '<path d="M-6 30 V18 Q0 10 6 18 V30 Z" fill="#4a2a18"/><path d="M0 -20 V-40" stroke="#4a2a18" stroke-width="2"/><path d="M0 -40 L16 -36 L0 -31 Z" fill="#2f5fbf"/><circle cx="7" cy="-36" r="1.8" fill="#ffcc4d"/></g>' +
        '<g transform="translate(150 34) scale(.9)"><path d="M-4 -2 L-30 -22 L-24 -6 L-14 -6 Z" fill="#7a1d12"/><ellipse rx="18" ry="9" fill="#d6402e"/><ellipse cx="2" cy="4" rx="11" ry="5" fill="#f2b84b"/>' +
        '<path d="M12 -2 Q18 -10 20 -16" stroke="#d6402e" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="-17" rx="7" ry="5" fill="#d6402e"/><path d="M6 -4 L24 -28 L22 -10 Z" fill="#a8281a"/><path d="M-18 2 Q-30 6 -34 0" stroke="#d6402e" stroke-width="4" fill="none"/></g>' +
        '</svg>';
    },
saut: function (p) {
      var k = 'v' + (++uid), sol = '', pieces = '';
      for (var x = 0; x < 400; x += 20) {
        if (x >= 200 && x < 240) continue;
        sol += '<rect x="' + x + '" y="168" width="20" height="32" fill="#c07a3e"/><rect x="' + x + '" y="168" width="20" height="5" fill="#5bd13f"/>' +
          '<rect x="' + (x + 19) + '" y="173" width="1" height="27" fill="#000" opacity=".12"/>';
      }
      for (var i = 0; i < 5; i++) {
        var t = i / 4;
        pieces += '<ellipse cx="' + (196 + t * 48).toFixed(1) + '" cy="' + (128 - Math.sin(t * Math.PI) * 26).toFixed(1) + '" rx="4.5" ry="6.5" fill="#ffd166" stroke="#e0912a" stroke-width="1.2"/>';
      }
      var nuage = function (x, y, s) {
        return '<g fill="#fff" opacity=".92" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="-14" cy="4" r="10"/><circle cx="0" cy="-4" r="14"/><circle cx="15" cy="3" r="10"/><rect x="-24" y="2" width="50" height="10" rx="5"/></g>';
      };
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<linearGradient id="' + k + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9cff"/><stop offset="1" stop-color="#c4ecff"/></linearGradient>' +
        '<radialGradient id="' + k + 's"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>' +
        lueurDefs(k) + '</defs>' +
        '<rect width="400" height="200" fill="url(#' + k + 'c)"/>' +
        '<circle cx="335" cy="40" r="70" fill="url(#' + k + 's)"/><circle cx="335" cy="40" r="15" fill="#fff6c8"/>' +
        nuage(70, 42, 1) + nuage(215, 28, .7) + nuage(290, 70, .55) +
        '<path d="M0 140 C60 104 120 104 180 132 S300 96 400 124 V200 H0Z" fill="#6cc46a"/>' +
        '<path d="M0 156 C80 136 160 146 240 154 S340 140 400 150 V200 H0Z" fill="#3f9a4a"/>' +
        '<g fill="#6b4226"><rect x="40" y="124" width="5" height="34"/><rect x="352" y="118" width="5" height="34"/></g>' +
        '<g fill="#2f8a3a"><circle cx="42" cy="118" r="15"/><circle cx="32" cy="128" r="10"/><circle cx="53" cy="128" r="10"/><circle cx="354" cy="112" r="14"/><circle cx="344" cy="122" r="9"/><circle cx="365" cy="122" r="9"/></g>' +
        sol +
        '<rect x="120" y="96" width="20" height="20" fill="#c8643a"/><rect x="160" y="96" width="20" height="20" fill="#c8643a"/>' +
        '<g stroke="#000" stroke-opacity=".3" stroke-width="1.5"><path d="M120 106 H140 M130 96 V106 M160 106 H180 M170 96 V106"/></g>' +
        '<rect x="140.5" y="96.5" width="19" height="19" rx="3" fill="#ffc24a" stroke="#a8560f"/><path d="M150 99 L152 104 L157 106 L152 108 L150 113 L148 108 L143 106 L148 104Z" fill="#fff8dd"/>' +
        pieces +
        '<g transform="translate(108 140)">' +
          '<rect x="-7" y="10" width="5" height="10" rx="2" fill="#4a3a6a" transform="rotate(25 -5 10)"/><rect x="2" y="10" width="5" height="10" rx="2" fill="#4a3a6a" transform="rotate(-15 4 10)"/>' +
          '<rect x="-8" y="-4" width="16" height="16" rx="4" fill="#2f9e5a"/><rect x="-8" y="8" width="16" height="3" fill="#6b4226"/>' +
          '<rect x="2" y="-14" width="5" height="12" rx="2" fill="#2f9e5a" transform="rotate(-150 4 -3)"/>' +
          '<circle cx="2" cy="-12" r="9" fill="#ffd2a8"/><path d="M-9 -12 A10 10 0 0 1 10 -15 L-2 -14Z" fill="#23804a"/>' +
          '<circle cx="6" cy="-12" r="1.6" fill="#2a1a10"/><rect x="-9" y="-6" width="18" height="4" rx="2" fill="#ffd166"/>' +
        '</g>' +
        '<g transform="translate(290 168)"><path d="M-14 0 C-15 -24 15 -24 14 0Z" fill="#e0335e"/><circle cx="-4" cy="-11" r="3.6" fill="#fff"/><circle cx="5" cy="-11" r="3.6" fill="#fff"/><circle cx="-5" cy="-10" r="1.8" fill="#120a24"/><circle cx="4" cy="-10" r="1.8" fill="#120a24"/></g>' +
        '<g transform="translate(370 136)" filter="url(#' + k + 'f)"><ellipse rx="16" ry="28" fill="none" stroke="#46f2ff" stroke-width="3"/><ellipse rx="10" ry="19" fill="none" stroke="#ff4fb8" stroke-width="2.5"/><ellipse rx="6" ry="11" fill="#fff" opacity=".7"/></g>' +
        '</svg>';
    },
    front: function (p) {
      // une vraie capture du jeu (Europe en pleine guerre), mise à jour en décembre 2026
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<image href="../front-mondial/apercu.jpg?v=1" x="0" y="0" width="400" height="200" preserveAspectRatio="xMidYMid slice"/></svg>';
    },
    pokedex: function (p) {
      // une console de poche rouge avec son écran LCD, et la liste en cartes à droite
      var k = 'v' + (++uid), cartes = '', coul = ['#5fb33f', '#ee7d34', '#5b8ef0', '#e8c01e', '#f0507e', '#6a3cf0', '#5fc9c6', '#a040a0', '#c9a64e'];
      for (var i = 0; i < 9; i++) {
        var x = 228 + (i % 3) * 52, y = 34 + Math.floor(i / 3) * 52;
        cartes += '<rect x="' + x + '" y="' + y + '" width="46" height="46" rx="6" fill="#18212d"' + (i === 4 ? ' stroke="#7dff9b" stroke-width="2"' : '') + '/>' +
          '<circle cx="' + (x + 23) + '" cy="' + (y + 19) + '" r="10" fill="' + coul[i] + '" opacity=".85"/><rect x="' + (x + 9) + '" y="' + (y + 34) + '" width="28" height="4" rx="2" fill="#93a2b4" opacity=".7"/>';
      }
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<radialGradient id="' + k + 'f" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#3a1722"/><stop offset="1" stop-color="#0b0d12"/></radialGradient>' +
        '<linearGradient id="' + k + 'c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d5e"/><stop offset=".3" stop-color="#d7263d"/><stop offset="1" stop-color="#a5172b"/></linearGradient>' +
        '</defs><rect width="400" height="200" fill="url(#' + k + 'f)"/>' +
        '<rect x="22" y="14" width="370" height="180" rx="18" fill="url(#' + k + 'c)" stroke="#5c0b16" stroke-width="3"/>' +
        '<line x1="207" y1="16" x2="207" y2="192" stroke="#5c0b16" stroke-width="5"/>' +
        '<circle cx="42" cy="32" r="6" fill="#36e07a" stroke="#5c0b16" stroke-width="2"/>' +
        '<rect x="36" y="46" width="158" height="96" rx="8" fill="#c9ced6" stroke="#5c0b16" stroke-width="2.5"/>' +
        '<rect x="48" y="56" width="134" height="76" rx="4" fill="#9bbc0f" stroke="#4a5a12" stroke-width="2"/>' +
        '<path d="M48 70h134M48 84h134M48 98h134M48 112h134" stroke="#0f380f" stroke-opacity=".07"/>' +
        '<text x="54" y="68" font-family="monospace" font-size="8" font-weight="700" fill="#0f380f">N°0???</text>' +
        '<rect x="148" y="61" width="28" height="9" rx="2" fill="#0f380f"/>' +
        '<circle cx="115" cy="96" r="20" fill="#306230"/><text x="115" y="103" text-anchor="middle" font-family="monospace" font-size="20" font-weight="700" fill="#9bbc0f">?</text>' +
        '<g transform="translate(52 154)"><rect x="12" y="0" width="12" height="36" rx="2" fill="#22262d"/><rect x="0" y="12" width="36" height="12" rx="2" fill="#22262d"/></g>' +
        '<rect x="100" y="152" width="52" height="30" rx="4" fill="#1e3b26" stroke="#5c0b16" stroke-width="2"/><path d="M107 162h30M107 171h22" stroke="#7dff9b" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
        '<circle cx="168" cy="172" r="9" fill="#48d27a" stroke="#5c0b16" stroke-width="2"/><circle cx="186" cy="162" r="9" fill="#4b5fd8" stroke="#5c0b16" stroke-width="2"/>' +
        '<rect x="220" y="24" width="160" height="162" rx="10" fill="#10161f" stroke="#5c0b16" stroke-width="2.5"/>' +
        cartes + '<rect x="228" y="190" width="0" height="0"/></svg>';
    },
    esquive: function (p) {
      var r = seed(p.id), k = 'v' + (++uid);
      function roche(cx, cy, rr, d) {
        var pts = [];
        for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, m = 0.75 + r() * 0.3; pts.push((cx + Math.cos(a) * rr * m).toFixed(1) + ',' + (cy + Math.sin(a) * rr * m).toFixed(1)); }
        return '<polygon class="v-roche" style="animation-delay:' + d + 's" points="' + pts.join(' ') + '" fill="#3a3358" stroke="#8b7fe8" stroke-opacity=".7" stroke-width="1.2"/>';
      }
      function etoile(cx, cy, rr) {
        var pts = [];
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, m = i % 2 ? rr * 0.45 : rr; pts.push((cx + Math.cos(a) * m).toFixed(1) + ',' + (cy + Math.sin(a) * m).toFixed(1)); }
        return '<polygon points="' + pts.join(' ') + '" fill="#ffd166" filter="url(#' + k + 'f)"/>';
      }
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        nebuleuse(k, 'a', '#7a3cff', 0.55) + nebuleuse(k, 'b', '#28a0ff', 0.45) + lueurDefs(k) +
        '<linearGradient id="' + k + 'c" x1="0" x2="1"><stop offset="0" stop-color="#ff7840" stop-opacity="0"/><stop offset=".7" stop-color="#ffaa50"/><stop offset="1" stop-color="#fff3c4"/></linearGradient>' +
        '</defs><rect width="400" height="200" fill="#07061a"/>' +
        '<circle cx="300" cy="50" r="150" fill="url(#' + k + 'a)"/><circle cx="70" cy="170" r="140" fill="url(#' + k + 'b)"/>' +
        ciel(r, 70) +
        roche(305, 68, 22, 0) + roche(352, 150, 14, -2) + roche(238, 158, 10, -4) +
        etoile(196, 96, 7) + etoile(222, 86, 7) + etoile(248, 80, 7) + etoile(274, 82, 7) +
        '<g class="v-vaisseau"><path d="M118 97 L78 102 L118 107 Z" fill="url(#' + k + 'c)"/>' +
        '<path d="M156 102 L117 86 L123.5 102 L117 118 Z" fill="#46f2ff" stroke="#fff" stroke-opacity=".7" filter="url(#' + k + 'f)"/>' +
        '<ellipse cx="140" cy="102" rx="5" ry="3" fill="#0b0820"/></g></svg>';
    },
    pong: function (p) {
      var r = seed(p.id), k = 'v' + (++uid), traine = '';
      for (var i = 1; i <= 6; i++) {
        var t = i / 7;
        traine += '<circle cx="' + (60 + 240 * t).toFixed(1) + '" cy="' + (140 - 70 * t).toFixed(1) + '" r="' + (2 + i * 0.7).toFixed(1) + '" fill="#fff" opacity="' + (i * 0.09).toFixed(2) + '"/>';
      }
      return '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        nebuleuse(k, 'a', '#ff4fb8', 0.42) + nebuleuse(k, 'b', '#46f2ff', 0.4) + lueurDefs(k) +
        '</defs><rect width="400" height="200" fill="#080616"/>' +
        '<circle cx="330" cy="40" r="150" fill="url(#' + k + 'a)"/><circle cx="60" cy="170" r="140" fill="url(#' + k + 'b)"/>' +
        ciel(r, 55) +
        '<line x1="200" y1="8" x2="200" y2="192" stroke="#fff" stroke-opacity=".2" stroke-width="2" stroke-dasharray="6 8"/>' +
        '<text x="172" y="42" text-anchor="middle" font-family="monospace" font-size="26" font-weight="700" fill="#46f2ff" opacity=".45">3</text>' +
        '<text x="228" y="42" text-anchor="middle" font-family="monospace" font-size="26" font-weight="700" fill="#ff4fb8" opacity=".45">2</text>' +
        '<rect x="34" y="114" width="8" height="46" rx="4" fill="#46f2ff" filter="url(#' + k + 'f)"/>' +
        '<rect x="358" y="48" width="8" height="46" rx="4" fill="#ff4fb8" filter="url(#' + k + 'f)"/>' +
        traine + '<circle class="v-balle" cx="300" cy="70" r="7" fill="#fff" filter="url(#' + k + 'f)"/></svg>';
    }
  };

  function cover(p) {
    var visuel = p.visuel && VISUELS[p.visuel];
    return '<div class="cover' + (visuel ? ' cover-jeu' : '') + '">' + (has(p.image) ? '<img src="' + p.image + '" alt="" loading="lazy">' : visuel ? visuel(p) : art(p)) +
      '<span class="status' + (p.statut === 'En cours' ? ' wip' : '') + '">' + (p.statut || 'Terminé') + '</span>' +
      (p.jeu ? '<span class="jouable">' + PLAY + (p.jeu.badge || 'Jouable') + '</span>' : '') +
      '<span class="icon">' + (ICONS[p.domaine] || ICONS.autre) + '</span></div>';
  }
  function stack(p) { return has(p.stack) ? '<ul class="stack">' + p.stack.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : ''; }

  var filtre = 'tous';

  /* Stats */
  var techs = {}; PROJETS.forEach(function (p) { (p.stack || []).forEach(function (t) { techs[t] = 1; }); });
  var doms = {}; PROJETS.forEach(function (p) { doms[p.domaine || 'autre'] = 1; });
  $('stats').innerHTML =
    '<div><span class="num">' + PROJETS.length + '</span><span class="lbl">projets</span></div>' +
    '<div><span class="num">' + Object.keys(techs).length + '</span><span class="lbl">technologies</span></div>' +
    '<div><span class="num">' + Object.keys(doms).length + '</span><span class="lbl">domaines</span></div>' +
    '<div><span class="num">' + PROJETS.filter(function (p) { return p.statut === 'En cours'; }).length + '</span><span class="lbl">en cours</span></div>';

  function renderFilters() {
    var counts = { tous: PROJETS.length };
    PROJETS.forEach(function (p) { var k = DOM[p.domaine] ? p.domaine : 'autre'; counts[k] = (counts[k] || 0) + 1; });
    $('filters').innerHTML = Object.keys(counts).map(function (k) {
      return '<button class="chip' + (k === filtre ? ' active' : '') + '" data-k="' + k + '">' + (k === 'tous' ? 'Tous' : DOM[k].nom) + '<span class="n">' + counts[k] + '</span></button>';
    }).join('');
    $('filters').querySelectorAll('.chip').forEach(function (b) { b.onclick = function () { filtre = b.dataset.k; renderFilters(); renderGrid(); }; });
  }

  function renderGrid() {
    var list = PROJETS.filter(function (p) { return filtre === 'tous' || (DOM[p.domaine] ? p.domaine : 'autre') === filtre; });
    if (!list.length) { $('grid').innerHTML = '<div class="empty">Aucun projet dans cette catégorie pour le moment.</div>'; return; }
    /* Nombre de cartes "vedette" en grand pour remplir la grille sans trou */
    var bigLeft = filtre === 'tous' ? (3 - list.length % 3) % 3 : 0;
    $('grid').innerHTML = list.map(function (p, i) {
      var d = dom(p);
      var big = p.vedette && bigLeft > 0 && !!(bigLeft--);
      return '<a class="card' + (big ? ' big' : '') + (p.jeu ? ' jeu' : '') + '" href="#' + p.id + '" style="--c:' + d.c + ';animation-delay:' + (i * 70) + 'ms">' +
        cover(p) + '<div class="card-body"><span class="kicker">' + d.nom + (has(p.annee) ? ' · ' + p.annee : '') + '</span>' +
        '<h2>' + p.titre + '</h2><p>' + (p.resume || '') + '</p>' + stack(p) +
        '<span class="more">' + (p.jeu ? (p.jeu.lien || 'Jouer et voir le code') : 'Voir le projet') + ' <span>→</span></span></div></a>';
    }).join('');
  }

  /* ================= COLORATION DU CODE ================= */
  var MOTS = {
    python: 'and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self',
    web: 'break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null return super switch this throw true try typeof undefined var void while yield async await of'
  };
  var RE_PY = /("""[\s\S]*?"""|'''[\s\S]*?'''|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*')|(#.*)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_\u00C0-\u024F][\w\u00C0-\u024F]*)/g;
  var RE_WEB = /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/.*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\[\s\S]|[^\x60\\])*\x60)|(\b\d+(?:\.\d+)?\b)|(<\/?[a-zA-Z][\w-]*)|([A-Za-z_$\u00C0-\u024F][\w$\u00C0-\u024F]*)/g;
  var motsCles = {};
  Object.keys(MOTS).forEach(function (l) { motsCles[l] = {}; MOTS[l].split(' ').forEach(function (m) { motsCles[l][m] = 1; }); });

  /* Renvoie le code découpé en lignes HTML colorées */
  function colorer(code, langage) {
    var py = langage === 'python', re = py ? RE_PY : RE_WEB, kw = motsCles[py ? 'python' : 'web'];
    var toks = [], last = 0, m, avant = '';
    re.lastIndex = 0;
    while ((m = re.exec(code))) {
      if (m.index > last) toks.push(['', code.slice(last, m.index)]);
      var cls = '', mot = null;
      if (py) {
        if (m[1] !== undefined) cls = 's'; else if (m[2] !== undefined) cls = 'm'; else if (m[3] !== undefined) cls = 'n'; else mot = m[4];
      } else {
        if (m[1] !== undefined) cls = 'm'; else if (m[2] !== undefined) cls = 's'; else if (m[3] !== undefined) cls = 'n';
        else if (m[4] !== undefined) cls = langage === 'html' ? 't' : ''; else mot = m[5];
      }
      if (mot !== null) {
        if (kw[mot]) cls = 'k';
        else if (avant === 'def' || avant === 'class' || avant === 'function') cls = 'f';
        else if (code.charAt(re.lastIndex) === '(') cls = 'f';
        else if (/^[A-Z][A-Z0-9_]+$/.test(mot)) cls = 'c';
        avant = mot;
      } else avant = '';
      toks.push([cls, m[0]]);
      last = re.lastIndex;
      if (!m[0].length) re.lastIndex++;
    }
    if (last < code.length) toks.push(['', code.slice(last)]);
    var lignes = [], cur = '';
    toks.forEach(function (t) {
      t[1].split('\n').forEach(function (morceau, j) {
        if (j > 0) { lignes.push(cur); cur = ''; }
        if (morceau) cur += t[0] ? '<span class="t-' + t[0] + '">' + esc(morceau) + '</span>' : esc(morceau);
      });
    });
    lignes.push(cur);
    return lignes;
  }

  function joli(t) {
    t = t.trim();
    if (t.replace(/\(.*?\)/g, '') === t.replace(/\(.*?\)/g, '').toUpperCase()) t = t.toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  /* Repère les grandes parties du fichier grâce aux commentaires de titre */
  function trouverSections(lignes, langage) {
    var out = [], structure = false;
    lignes.forEach(function (l, i) {
      var m, t = null, sous = false;
      if (langage === 'python') {
        m = l.match(/^(\s*)#\s*[-=]{3,}\s*(.+?)\s*[-=]{3,}\s*$/);
        if (m) { t = m[2]; sous = m[1].length > 0 && l.indexOf('=') < 0; }
      } else {
        m = l.match(/^(\s*)(?:\/\/|\/\*)\s*[=-]{3,}\s*(.+?)\s*[=-]{3,}\s*(?:\*\/)?\s*$/);
        if (m) { t = m[2]; sous = m[1].length > 4; }
        else if (langage === 'html') {
          if (/^\s*<style[\s>]/i.test(l)) t = 'Styles (CSS)';
          else if (/^\s*<script[\s>]/i.test(l)) t = 'Script (JavaScript)';
          else if (!structure && (/^\s*<body[\s>]/i.test(l) || /^<div\b/.test(l))) { t = 'Structure (HTML)'; structure = true; }
        }
      }
      if (t) out.push({ titre: joli(t), ligne: i + 1, sous: sous });
    });
    return out;
  }
  /* Trouve la fin d'une fonction à partir de sa première ligne */
  function finBloc(L, d, langage) {
    if (langage === 'python') {
      var ind = L[d].match(/^\s*/)[0].length, f = d;
      for (var k = d + 1; k < L.length; k++) {
        if (!L[k].trim()) continue;
        if (L[k].match(/^\s*/)[0].length <= ind) break;
        f = k;
      }
      return f;
    }
    var prof = 0, vu = false;
    for (var j = d; j < L.length; j++) {
      var s = L[j].replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\/\/.*$/g, '');
      for (var c = 0; c < s.length; c++) {
        if (s[c] === '{') { prof++; vu = true; } else if (s[c] === '}') prof--;
      }
      if (vu && prof <= 0) return j;
    }
    return Math.min(L.length - 1, d + 30);
  }

  /* ================= BLOC « JOUER » ================= */
  function blocJeu(p, d) {
    var j = p.jeu, visuel = p.visuel && VISUELS[p.visuel];
    return '<section class="panel jeu-panel" id="jeu" style="--c:' + d.c + '">' +
      '<div class="bloc-tete"><h2>' + (j.titre || 'Jouer') + '</h2><div class="outils">' +
      '<button class="outil" id="jeuPlein" type="button">' + PLEIN + 'Plein écran</button>' +
      '<a class="outil" href="' + j.src + '" target="_blank" rel="noopener">' + EXT + 'Nouvel onglet</a></div></div>' +
      '<div class="jeu-cadre" id="jeuCadre"><button class="jeu-lancer" id="jeuLancer" type="button">' + (visuel ? visuel(p) : has(p.image) ? '<img src="' + p.image + '" alt="" loading="lazy">' : '') +
      '<span class="voile"></span><span class="rond">' + PLAY + '</span><span class="t">' + (j.bouton || 'Lancer le jeu') + '</span>' +
      '<span class="s">' + (j.sous || 'Il se joue ici, directement dans la page') + '</span></button></div>' +
      (has(j.commandes) ? '<div class="commandes">' + j.commandes.map(function (c) {
        return '<span class="cmd">' + c.t.map(function (k) { return '<kbd>' + esc(k) + '</kbd>'; }).join('') + '<em>' + c.a + '</em></span>';
      }).join('') + '</div>' : '') +
      (j.mobile ? '<p class="jeu-note">' + j.mobile + '</p>' : '') +
      (j.note ? '<p class="jeu-note">' + j.note + '</p>' : '') +
      '<p class="jeu-note">Si les touches ne répondent pas, clique une fois dans le jeu.</p></section>';
  }

  function initJeu(p) {
    var cadre = $('jeuCadre'), btn = $('jeuLancer'), f = null, ratio = p.jeu.ratio || 1.4;
    function enPleinEcran() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    /* Hauteur réelle du contenu du jeu, pour que l'iframe l'affiche en entier sans barre de défilement */
    function mesurer() {
      var doc = f.contentDocument, haut = 1e9, bas = 0;
      (function visiter(el) {
        for (var i = 0; i < el.children.length; i++) {
          var e = el.children[i], cs = doc.defaultView.getComputedStyle(e);
          if (cs.display === 'none' || cs.position === 'fixed' || cs.position === 'absolute') continue;
          var r = e.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) { if (r.top < haut) haut = r.top; if (r.bottom > bas) bas = r.bottom; }
          if (cs.overflow === 'visible' && cs.overflowY === 'visible') visiter(e);
        }
      })(doc.body);
      return bas > haut ? bas - haut + 28 : 0;
    }
    function ajuster() {
      if (!f || enPleinEcran()) return;
      var h = 0;
      try { h = mesurer(); } catch (e) { h = 0; }
      if (!h) h = cadre.clientWidth / ratio;
      f.style.height = Math.max(360, Math.ceil(h)) + 'px';
    }
    function focusJeu() { try { f.focus(); f.contentWindow.focus(); } catch (e) { /* sans conséquence */ } }
    function lancer() {
      if (f) { focusJeu(); return; }
      f = document.createElement('iframe');
      f.title = p.titre;
      f.setAttribute('allow', 'fullscreen; autoplay');
      f.setAttribute('allowfullscreen', '');
      f.style.height = Math.round(cadre.clientWidth / ratio) + 'px';
      f.onload = function () { ajuster(); setTimeout(ajuster, 500); setTimeout(ajuster, 1500); focusJeu(); };
      f.src = p.jeu.src;
      cadre.appendChild(f);
      cadre.classList.add('actif');
      btn.hidden = true;
    }
    btn.onclick = lancer;
    $('jeuPlein').onclick = function () {
      lancer();
      var req = cadre.requestFullscreen || cadre.webkitRequestFullscreen;
      if (!req) { window.open(p.jeu.src, '_blank', 'noopener'); return; }
      var res = req.call(cadre);
      if (res && res.catch) res.catch(function () { window.open(p.jeu.src, '_blank', 'noopener'); });
      setTimeout(focusJeu, 300);
    };
    jeuActuel = { ajuster: ajuster, lancer: lancer, focus: focusJeu };
  }

  /* ================= BLOC « LE CODE COMPLET » ================= */
  function blocCode(p, d) {
    return '<section class="panel code-panel ferme" id="code" style="--c:' + d.c + '">' +
      '<div class="bloc-tete"><h2>Le code complet</h2><div class="outils">' +
      '<button class="outil ouvrir" id="codeOuvrir" type="button" aria-expanded="false">' + CODE + 'Afficher le code</button>' +
      '<label class="recherche">' + LOUPE + '<input id="codeRech" type="search" placeholder="Rechercher…" autocomplete="off" spellcheck="false" aria-label="Rechercher dans le code"><span id="codeRes"></span></label>' +
      '<button class="outil" id="codeCopier" type="button">Copier</button>' +
      '<a class="outil" id="codeDl" href="' + p.code[0].src + '" download="' + esc(p.code[0].nom) + '">Télécharger</a></div></div>' +
      '<p class="bloc-intro">Tout le code du jeu, lisible directement ici, avec un sommaire pour aller à chaque partie.</p>' +
      '<div class="code-corps"><div class="code-onglets" id="codeOnglets" role="tablist">' + p.code.map(function (f, i) {
        return '<button class="code-onglet" type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + CODE +
          '<span><b>' + esc(f.nom) + '</b><small>' + esc(f.note || '') + ' · <span class="nl">…</span> lignes</small></span></button>';
      }).join('') + '</div>' +
      '<div class="code-vue" id="codeVue"><nav class="sommaire" id="codeSommaire" aria-label="Sommaire du code"></nav>' +
      '<div class="code-scroll" id="codeScroll"><div class="code-int"><pre class="gouttiere" id="codeNums"></pre>' +
      '<pre class="code-texte" id="codeTexte">Chargement du code…</pre></div><div class="surlignage" id="codeSurl"></div></div></div>' +
      '<button class="code-agrandir" id="codeAgrandir" type="button">Agrandir la zone de code</button></div></section>';
  }

  function initCode(p) {
    var LH = 20, PAD = 14;
    var fichiers = p.code, textes = [], actif = 0, brutes = [], sections = [], trouve = [], iTrouve = -1;
    var scr = $('codeScroll'), surl = $('codeSurl'), som = $('codeSommaire'), rech = $('codeRech'), res = $('codeRes');
    var panneau = $('code'), btnOuvrir = $('codeOuvrir');
    function ouvrir(o) {
      panneau.classList.toggle('ferme', !o);
      btnOuvrir.setAttribute('aria-expanded', String(o));
      btnOuvrir.innerHTML = CODE + (o ? 'Réduire le code' : 'Afficher le code');
    }
    btnOuvrir.onclick = function () { ouvrir(panneau.classList.contains('ferme')); };

    function aller(ligne, nb) {
      var top = PAD + (ligne - 1) * LH;
      scr.scrollTo({ top: Math.max(0, top - 70), behavior: 'smooth' });
      surl.style.top = top + 'px';
      surl.style.height = (LH * (nb || 1)) + 'px';
      surl.className = 'surlignage'; void surl.offsetWidth; surl.className = 'surlignage flash';
    }
    function majSection() {
      var l = Math.floor((scr.scrollTop + 80 - PAD) / LH) + 1, idx = -1;
      sections.forEach(function (s, i) { if (s.ligne <= l) idx = i; });
      som.querySelectorAll('.som-item').forEach(function (b, i) { b.classList.toggle('actif', i === idx); });
    }
    function afficher(i) {
      actif = i;
      $('codeOnglets').querySelectorAll('.code-onglet').forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
      var f = fichiers[i], t = textes[i], dl = $('codeDl');
      dl.href = f.src; dl.setAttribute('download', f.nom);
      rech.value = ''; res.textContent = ''; trouve = []; iTrouve = -1;
      surl.className = 'surlignage';
      if (t == null) { $('codeTexte').textContent = 'Impossible de charger ce fichier.'; $('codeNums').textContent = ''; som.innerHTML = ''; return; }
      brutes = t.split('\n');
      var lignes = colorer(t, f.langage), n = '';
      for (var k = 1; k <= lignes.length; k++) n += k + '\n';
      $('codeTexte').innerHTML = lignes.join('\n') + '\n';
      $('codeNums').textContent = n;
      sections = trouverSections(brutes, f.langage);
      som.innerHTML = sections.length ? sections.map(function (s) {
        return '<button class="som-item' + (s.sous ? ' sous' : '') + '" type="button" data-l="' + s.ligne + '"><span>' + esc(s.titre) + '</span><small>' + s.ligne + '</small></button>';
      }).join('') : '<p class="som-vide">Pas de sommaire pour ce fichier.</p>';
      som.querySelectorAll('.som-item').forEach(function (b) { b.onclick = function () { aller(+b.dataset.l, 1); }; });
      scr.scrollTop = 0; scr.scrollLeft = 0;
      majSection();
    }
    function suivant(sens) {
      if (!trouve.length) return;
      iTrouve = (iTrouve + (sens || 1) + trouve.length) % trouve.length;
      res.textContent = (iTrouve + 1) + ' / ' + trouve.length;
      aller(trouve[iTrouve], 1);
    }

    $('codeOnglets').querySelectorAll('.code-onglet').forEach(function (b) { b.onclick = function () { afficher(+b.dataset.i); }; });
    var attente = false;
    scr.addEventListener('scroll', function () { if (attente) return; attente = true; requestAnimationFrame(function () { attente = false; majSection(); }); });
    rech.oninput = function () {
      var q = rech.value.trim().toLowerCase();
      trouve = []; iTrouve = -1;
      if (q.length < 2) { res.textContent = ''; return; }
      brutes.forEach(function (l, k) { if (l.toLowerCase().indexOf(q) >= 0) trouve.push(k + 1); });
      if (trouve.length) suivant(1); else res.textContent = 'aucun résultat';
    };
    rech.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); suivant(e.shiftKey ? -1 : 1); } };
    $('codeCopier').onclick = function () {
      var b = this, t = textes[actif];
      if (t == null) return;
      var ok = function () { b.textContent = 'Copié ✓'; b.classList.add('fait'); setTimeout(function () { b.textContent = 'Copier'; b.classList.remove('fait'); }, 1800); };
      var secours = function () { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* tant pis */ } ta.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, secours); else secours();
    };
    $('codeAgrandir').onclick = function () {
      var g = $('codeVue').classList.toggle('grand');
      this.textContent = g ? 'Réduire la zone de code' : 'Agrandir la zone de code';
    };

    codeActuel = {
      ouvrir: ouvrir,
      voir: function (i, ligne, nb) {
        ouvrir(true);
        if (actif !== i) afficher(i);
        $('code').scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(function () { aller(ligne, nb); }, 500);
      }
    };

    Promise.all(fichiers.map(function (f) {
      return fetch(f.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { return t.replace(/\r/g, ''); }).catch(function () { return null; });
    })).then(function (t) {
      if (!$('codeVue')) return;
      textes = t;
      var total = 0;
      $('codeOnglets').querySelectorAll('.nl').forEach(function (el, i) {
        var n = t[i] == null ? 0 : t[i].split('\n').length;
        total += n; el.textContent = n ? fmt(n) : '?';
      });
      document.querySelectorAll('[data-auto="lignes"]').forEach(function (el) { el.textContent = total ? fmt(total) : '—'; });
      afficher(0);
      remplirExtraits(p, t);
    });
  }

  /* ================= EXTRAITS DE CODE EXPLIQUÉS ================= */
  function remplirExtraits(p, textes) {
    (p.extraits || []).forEach(function (x, i) {
      var el = $('ex-' + i);
      if (!el) return;
      var fi = -1;
      p.code.forEach(function (f, k) { if (f.nom === x.fichier) fi = k; });
      var t = fi >= 0 ? textes[fi] : null;
      if (t == null) { el.innerHTML = '<p class="som-vide">Code indisponible.</p>'; return; }
      var L = t.split('\n'), d = -1;
      for (var k = 0; k < L.length; k++) if (L[k].indexOf(x.cherche) >= 0) { d = k; break; }
      if (d < 0) { el.innerHTML = '<p class="som-vide">Extrait introuvable dans ' + esc(x.fichier) + '.</p>'; return; }
      var lang = p.code[fi].langage, fin = finBloc(L, d, lang), f = fin, max = x.max || 28, coupe = false;
      if (f - d + 1 > max) { f = d + max - 1; coupe = true; }
      var morceau = L.slice(d, f + 1);
      var ind = Math.min.apply(null, morceau.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^\s*/)[0].length; }));
      morceau = morceau.map(function (l) { return l.slice(ind); });
      var lignes = colorer(morceau.join('\n'), lang), nums = '';
      for (var n = d + 1; n <= f + 1; n++) nums += n + '\n';
      el.innerHTML = '<div class="mini-tete"><span>' + esc(x.fichier) + '</span><span>lignes ' + (d + 1) + '–' + (f + 1) + (coupe ? ' · début de la fonction' : '') + '</span></div>' +
        '<div class="code-scroll mini"><div class="code-int"><pre class="gouttiere">' + nums + '</pre><pre class="code-texte">' + lignes.join('\n') + '\n</pre></div></div>';
      var bv = el.parentNode.querySelector('.voir-extrait');
      bv.dataset.n = f - d + 1;
      if (el.parentNode.classList.contains('ferme')) bv.querySelector('span').textContent = 'Afficher le code (' + (f - d + 1) + ' lignes)';
      var b = el.parentNode.querySelector('.lien-code');
      b.hidden = false;
      b.onclick = function () { if (codeActuel) codeActuel.voir(fi, d + 1, Math.min(fin - d + 1, 60)); };
    });
  }

  function renderDetail(p) {
    var d = dom(p), i = PROJETS.indexOf(p), prev = PROJETS[i - 1], next = PROJETS[i + 1];
    var meta = [['Contexte', p.contexte], ['Année', p.annee], ['Durée', p.duree], ['Rôle', p.role]].filter(function (m) { return has(m[1]); });
    var main = '', side = '';
    if (has(p.objectif)) main += '<div class="panel"><h2>Objectif</h2><p>' + p.objectif + '</p></div>';
    if (has(p.etapes)) main += '<div class="panel"><h2>' + (p.jeu ? 'Comment je l’ai construit' : 'Réalisation') + '</h2><ol class="steps">' + p.etapes.map(function (e) {
      return '<li>' + (e.titre ? '<strong>' + e.titre + '</strong>' : '') + (e.texte || '') + '</li>'; }).join('') + '</ol></div>';
    if (has(p.extraits) && has(p.code)) main += '<div class="panel"><h2>Le code expliqué</h2><p class="bloc-intro">Les morceaux les plus importants, avec ce qu’ils font. Chaque extrait vient directement des fichiers du jeu.</p><div class="extraits">' +
      p.extraits.map(function (x, k) {
        return '<article class="extrait ferme"><h3><span class="no">' + String(k + 1).padStart(2, '0') + '</span>' + x.titre + '</h3><p>' + x.texte + '</p>' +
          '<div class="extrait-actions"><button class="voir-extrait" type="button" aria-expanded="false">' + CODE + '<span>Afficher le code</span></button>' +
          '<button class="lien-code" type="button" hidden>Voir dans le code complet ↓</button></div>' +
          '<div class="mini-code" id="ex-' + k + '"><p class="som-vide">Chargement du code…</p></div></article>';
      }).join('') + '</div></div>';
    if (has(p.images)) main += '<div class="panel"><h2>Captures</h2><div class="gallery">' + p.images.map(function (im) {
      return '<figure><img src="' + im.src + '" alt="' + (im.legende || '') + '" loading="lazy">' + (im.legende ? '<figcaption>' + im.legende + '</figcaption>' : '') + '</figure>'; }).join('') + '</div></div>';
    if (has(p.resultats)) side += '<div class="panel"><h2>' + (p.jeu ? 'Ce que j’ai appris' : 'Résultats') + '</h2><ul class="checks">' + p.resultats.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    if (has(p.competences)) side += '<div class="panel"><h2>Compétences BTS</h2><ul class="skills-list">' + p.competences.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    if (has(p.documents)) side += '<div class="panel"><h2>Documents</h2><ul class="docs">' + p.documents.map(function (x) { var dl = /^Télécharger /.test(x.nom) ? ' download="' + x.lien.split('/').pop() + '"' : ' target="_blank" rel="noopener"'; return '<li><a href="' + x.lien + '"' + dl + '>' + DOC + x.nom + '</a></li>'; }).join('') + '</ul></div>';

    var actions = (p.jeu || has(p.code)) ? '<div class="d-actions">' +
      (p.jeu ? '<button class="d-btn principal" type="button" data-cible="jeu">' + PLAY + (p.jeu.action || 'Jouer maintenant') + '</button>' : '') +
      (has(p.code) ? '<button class="d-btn" type="button" data-cible="code">' + CODE + 'Voir le code</button>' : '') + '</div>' : '';
    var chiffres = has(p.chiffres) ? '<div class="chiffres" style="--c:' + d.c + '">' + p.chiffres.map(function (c) {
      return '<div><span class="num"' + (c.auto ? ' data-auto="' + c.auto + '"' : '') + '>' + (c.auto ? '…' : esc(c.val)) + '</span><span class="lbl">' + c.lbl + '</span></div>';
    }).join('') + '</div>' : '';

    $('view-detail').innerHTML =
      '<a class="back" href="#">← Tous les projets</a>' +
      '<div class="d-hero" style="--c:' + d.c + '">' + cover(p) +
      '<div class="d-head"><span class="kicker" style="color:rgb(' + d.c + ')">' + d.nom + '</span><h1>' + p.titre + '</h1>' +
      (has(p.resume) ? '<p class="lead">' + p.resume + '</p>' : '') + stack(p) + actions + '</div></div>' +
      chiffres +
      (meta.length ? '<div class="meta">' + meta.map(function (m) { return '<div><span class="lbl">' + m[0] + '</span><span class="val">' + m[1] + '</span></div>'; }).join('') + '</div>' : '<div style="height:22px"></div>') +
      (p.jeu ? blocJeu(p, d) : '') +
      (main || side ? '<div class="d-grid" style="--c:' + d.c + ';' + (side ? '' : 'grid-template-columns:1fr') + '"><div>' + main + '</div>' + (side ? '<aside>' + side + '</aside>' : '') + '</div>' : '') +
      (has(p.code) ? blocCode(p, d) : '') +
      '<div class="pn">' +
      (prev ? '<a href="#' + prev.id + '"><span class="lbl">← Projet précédent</span><span class="t">' + prev.titre + '</span></a>' : '') +
      (next ? '<a class="next" href="#' + next.id + '"><span class="lbl">Projet suivant →</span><span class="t">' + next.titre + '</span></a>' : '') +
      '</div>';
    $('view-detail').querySelectorAll('.gallery img').forEach(function (img) {
      img.onclick = function () { var lb = $('lightbox'); lb.querySelector('img').src = img.src; lb.classList.add('open'); };
    });
    $('view-detail').querySelectorAll('.voir-extrait').forEach(function (b) {
      b.onclick = function () {
        var art = b.closest('.extrait'), o = art.classList.toggle('ferme') === false, n = b.dataset.n;
        b.setAttribute('aria-expanded', String(o));
        b.querySelector('span').textContent = o ? 'Masquer le code' : 'Afficher le code' + (n ? ' (' + n + ' lignes)' : '');
      };
    });
    $('view-detail').querySelectorAll('[data-cible]').forEach(function (b) {
      b.onclick = function () {
        var c = b.dataset.cible;
        $(c).scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (c === 'jeu' && jeuActuel) jeuActuel.lancer();
        if (c === 'code' && codeActuel) codeActuel.ouvrir(true);
      };
    });
    if (p.jeu) initJeu(p);
    if (has(p.code)) initCode(p);
    document.title = p.titre + ' — Projets — Mathéo Guéant';
  }

  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    var p = PROJETS.filter(function (x) { return x.id === id; })[0];
    jeuActuel = null; codeActuel = null;
    $('view-list').hidden = !!p;
    $('view-detail').hidden = !p;
    if (p) { renderDetail(p); window.scrollTo(0, 0); }
    else { $('view-detail').innerHTML = ''; document.title = 'Projets — Mathéo Guéant'; }
  }

  var minuterie = null;
  window.addEventListener('resize', function () {
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { if (jeuActuel) jeuActuel.ajuster(); }, 150);
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (jeuActuel) setTimeout(function () { jeuActuel.ajuster(); jeuActuel.focus(); }, 200); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('lightbox').classList.remove('open'); });
  $('lightbox').addEventListener('click', function () { this.classList.remove('open'); });
  window.addEventListener('hashchange', route);
  renderFilters();
  renderGrid();
  route();
})();
