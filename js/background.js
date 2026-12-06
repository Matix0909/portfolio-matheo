(function () {
  'use strict';

  // ==========================================================
  // Fond "circuit imprimé" en 4 couches de profondeur + gestion
  // de la pause des animations décoratives (toutes les pages).
  //
  // Optimisations :
  //  - fond décoratif limité à 30 images/s ;
  //  - une seule boucle requestAnimationFrame (impossible d'en lancer deux) ;
  //  - rendu arrêté quand l'onglet est caché ou que le canvas n'est pas affiché ;
  //  - scroll traité au plus une fois par image ; la variable --sy est posée
  //    sur .bg-grid (seul élément qui l'utilise) et non plus sur <html>,
  //    ce qui évite de recalculer les styles de toute la page à chaque scroll ;
  //  - les animations CSS des illustrations hors écran sont mises en pause ;
  //  - prefers-reduced-motion respecté, y compris s'il change en direct.
  // ==========================================================

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  function onMQChange(mq, fn) {
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  // ----------------------------------------------------------
  // 1. Animations CSS : pause quand l'onglet est caché
  //    (classe html.is-hidden, voir css/style.css)
  // ----------------------------------------------------------
  function syncHidden() {
    root.classList.toggle('is-hidden', document.hidden);
  }
  document.addEventListener('visibilitychange', syncHidden);
  syncHidden();

  // ----------------------------------------------------------
  // 2. Animations CSS : pause des illustrations hors écran
  //    (classe .is-offscreen, voir css/style.css)
  //    Les cartes de la page Projets sont créées en JS : un
  //    MutationObserver surveille les nouveaux éléments.
  // ----------------------------------------------------------
  var ANIM_SEL = '.project-visual, .cover, .jeu-lancer';

  if ('IntersectionObserver' in window) {
    var animIO = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        entries[i].target.classList.toggle('is-offscreen', !entries[i].isIntersecting);
      }
    }, { rootMargin: '100px 0px' });

    var watched = new WeakSet();

    var watchAll = function () {
      var els = document.querySelectorAll(ANIM_SEL);
      for (var i = 0; i < els.length; i++) {
        if (!watched.has(els[i])) {
          watched.add(els[i]);
          animIO.observe(els[i]);
        }
      }
    };

    var unwatch = function (node) {
      if (node.nodeType !== 1) return;
      if (node.matches(ANIM_SEL)) { animIO.unobserve(node); watched.delete(node); }
      var els = node.querySelectorAll(ANIM_SEL);
      for (var i = 0; i < els.length; i++) { animIO.unobserve(els[i]); watched.delete(els[i]); }
    };

    watchAll();

    if ('MutationObserver' in window) {
      var scanQueued = false;
      new MutationObserver(function (records) {
        for (var r = 0; r < records.length; r++) {
          var removed = records[r].removedNodes;
          for (var n = 0; n < removed.length; n++) unwatch(removed[n]);
        }
        if (scanQueued) return;
        scanQueued = true;
        requestAnimationFrame(function () { scanQueued = false; watchAll(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  // ----------------------------------------------------------
  // 3. Fond animé (canvas) + grille en parallaxe
  // ----------------------------------------------------------
  // Chaque couche est un maillage de traces avec des impulsions lumineuses ;
  // plus la couche est proche, plus les nœuds sont gros, flous et rapides.
  // Les couches défilent à des vitesses différentes (parallaxe au scroll + souris)
  // et se répètent à l'infini : le fond couvre toute la page, de haut en bas.
  var canvas = document.getElementById('netbg');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var grid = document.querySelector('.bg-grid');
  var lightMQ = window.matchMedia('(prefers-color-scheme: light)');
  var TAU = Math.PI * 2;
  var w = 0, h = 0, dpr = 1;
  var sy = window.pageYOffset || 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  var last = 0, lastDraw = 0;
  var FRAME_MS = 1000 / 30; // fond décoratif : 30 images/s
  var layers = [];
  var built = false;

  var running = false;     // une boucle est-elle en cours ?
  var rafId = 0;
  var canvasVisible = true; // le canvas est-il affiché (IntersectionObserver) ?

  var COLORS = {
    signal: '95,211,163',
    amber: '224,166,73',
    violet: '139,127,232',
    inkD: '238,242,246',
    inkL: '21,32,43'
  };
  // couleurs opaques pré-calculées : l'opacité passe par globalAlpha
  // (évite de fabriquer une chaîne "rgba(...)" par nœud et par image)
  var SOLID = {};
  Object.keys(COLORS).forEach(function (k) { SOLID[k] = 'rgb(' + COLORS[k] + ')'; });

  // cell : taille de maille · par : parallaxe au scroll · drift : dérive (px/s)
  // line/lw : opacité/épaisseur des traces · nr/na : rayon/opacité des nœuds
  // halo/ha : rayon/opacité du halo des nœuds · hs : rayon du halo des impulsions
  // tail : longueur de traînée · sp : vitesse · keep : densité des traces
  // pf : quantité d'impulsions · on : proportion de nœuds actifs
  var LAYERS = [
    { cell: 84, par: 0.05, drift: 3, line: 0.05, lw: 0.6, nr: 0.9, na: 0.22, halo: 0, ha: 0, hs: 9, tail: 14, sp: 0.5, keep: 0.55, pf: 0.05, on: 0.5 },
    { cell: 130, par: 0.16, drift: 6, line: 0.09, lw: 1, nr: 1.8, na: 0.34, halo: 16, ha: 0.30, hs: 17, tail: 32, sp: 0.9, keep: 0.50, pf: 0.07, on: 0.5 },
    { cell: 230, par: 0.42, drift: 11, line: 0.13, lw: 1.8, nr: 3.4, na: 0.48, halo: 40, ha: 0.55, hs: 36, tail: 76, sp: 1.5, keep: 0.42, pf: 0.10, on: 0.6 },
    { cell: 380, par: 0.80, drift: 16, line: 0, lw: 0, nr: 0, na: 0, halo: 90, ha: 0.16, hs: 0, tail: 0, sp: 0, keep: 0, pf: 0, on: 0.45 }
  ];

  var sprites = {};
  Object.keys(COLORS).forEach(function (k) { sprites[k] = makeSprite(COLORS[k]); });

  function makeSprite(rgb) {
    var s = document.createElement('canvas');
    s.width = s.height = 64;
    var g = s.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(' + rgb + ',1)');
    grad.addColorStop(0.18, 'rgba(' + rgb + ',0.55)');
    grad.addColorStop(0.5, 'rgba(' + rgb + ',0.14)');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return s;
  }

  function pickHue() {
    var r = Math.random();
    return r < 0.5 ? 'signal' : (r < 0.78 ? 'violet' : 'amber');
  }
  function pulseHue() {
    var r = Math.random();
    return r < 0.72 ? 'signal' : (r < 0.86 ? 'amber' : 'violet');
  }

  // Taille du canvas = taille de la fenêtre, densité limitée à 2 (comme avant).
  // Retourne true si la taille a changé (sinon on ne réalloue rien).
  function resize() {
    var nd = Math.min(window.devicePixelRatio || 1, 2);
    var nw = window.innerWidth;
    var nh = window.innerHeight;
    if (nw === w && nh === h && nd === dpr && built) return false;
    w = nw; h = nh; dpr = nd;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function addEdge(L, a, b) {
    var A = L.nodes[a], B = L.nodes[b];
    var dx = B.x - A.x, dy = B.y - A.y;
    if (dy < -L.tileH / 2) dy += L.tileH;
    L.edges.push({ a: a, b: b, len: Math.sqrt(dx * dx + dy * dy) || 1, ax: 0, ay: 0, bx: 0, by: 0 });
  }

  function spawn(L, startRandom) {
    L.pulses.push({
      e: L.edges[(Math.random() * L.edges.length) | 0],
      t: startRandom ? Math.random() : 0,
      v: (0.4 + Math.random() * 0.5) * L.sp,
      hue: pulseHue()
    });
  }

  function build() {
    var k = w < 760 ? 0.72 : 1;
    layers = LAYERS.map(function (cfg) {
      var L = {}, key;
      for (key in cfg) L[key] = cfg[key];
      L.cell = cfg.cell * k;
      L.halo = cfg.halo * k;
      var cols = Math.ceil(w / L.cell) + 3;
      var rows = Math.ceil((h + 2 * L.cell) / L.cell) + 1;
      L.tileH = rows * L.cell;
      L.nodes = [];
      L.edges = [];
      L.pulses = [];

      var cells = [], jit = L.cell * 0.32, gx, gy;
      for (gy = 0; gy < rows; gy++) {
        cells[gy] = [];
        for (gx = 0; gx < cols; gx++) {
          cells[gy][gx] = L.nodes.length;
          L.nodes.push({
            x: (gx - 1) * L.cell + (Math.random() - 0.5) * jit,
            y: gy * L.cell + (Math.random() - 0.5) * jit,
            on: Math.random() < L.on,
            ph: Math.random() * TAU,
            tw: 0.5 + Math.random() * 1.3,
            hue: pickHue()
          });
        }
      }

      if (L.keep) {
        for (gy = 0; gy < rows; gy++) {
          for (gx = 0; gx < cols; gx++) {
            var a = cells[gy][gx];
            if (gx < cols - 1 && Math.random() < L.keep) addEdge(L, a, cells[gy][gx + 1]);
            // la dernière rangée se raccorde à la première : la couche boucle sans coupure
            if (Math.random() < L.keep) addEdge(L, a, cells[(gy + 1) % rows][gx]);
          }
        }
      }

      L.pos = new Float32Array(L.nodes.length * 2);
      if (L.pf && L.edges.length) {
        var count = Math.max(5, Math.round(L.edges.length * L.pf));
        for (var i = 0; i < count; i++) spawn(L, true);
      }
      return L;
    });
    built = true;
  }

  function draw(now, dt) {
    var theme = root.getAttribute('data-theme');
    var light = theme === 'light' || (theme !== 'dark' && lightMQ.matches);
    var inkKey = light ? 'inkL' : 'inkD';
    var ink = COLORS[inkKey];
    var inkSolid = SOLID[inkKey];

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';

    for (var li = 0; li < layers.length; li++) {
      var L = layers[li], nodes = L.nodes, edges = L.edges, P = L.pos;
      var i, e, n, ax, ay, bx, by;
      var off = sy * L.par + now * 0.001 * L.drift;
      var ox = mx * L.par * 60, oy = my * L.par * 40;
      var half = L.tileH / 2;

      // position écran de chaque nœud (répétition verticale infinie)
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        P[2 * i] = n.x + ox;
        P[2 * i + 1] = (((n.y - off) % L.tileH) + L.tileH) % L.tileH - L.cell + oy;
      }

      // traces : un seul tracé par couche
      if (L.line) {
        ctx.lineWidth = L.lw;
        ctx.strokeStyle = 'rgba(' + ink + ',' + L.line + ')';
        ctx.beginPath();
        for (i = 0; i < edges.length; i++) {
          e = edges[i];
          ax = P[2 * e.a]; ay = P[2 * e.a + 1];
          bx = P[2 * e.b]; by = P[2 * e.b + 1];
          if (by - ay > half) by -= L.tileH;
          else if (by - ay < -half) by += L.tileH;
          e.ax = ax; e.ay = ay; e.bx = bx; e.by = by;
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }

      // nœuds : petits points au loin, grosses "étoiles" à halo et scintillement au premier plan
      var pad = L.halo + 8;
      if (L.nr) ctx.fillStyle = inkSolid;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        if (!n.on) continue;
        var x = P[2 * i], y = P[2 * i + 1];
        if (x < -pad || x > w + pad || y < -pad || y > h + pad) continue;
        var tw = 0.65 + 0.35 * Math.sin(now * 0.001 * n.tw + n.ph);
        if (L.halo) {
          ctx.globalAlpha = L.ha * tw;
          ctx.drawImage(sprites[n.hue], x - L.halo, y - L.halo, L.halo * 2, L.halo * 2);
        }
        if (L.nr) {
          ctx.globalAlpha = L.na * tw;
          ctx.beginPath();
          ctx.arc(x, y, L.nr, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // impulsions lumineuses
      if (L.pulses.length) ctx.lineWidth = L.lw + 0.8;
      for (i = L.pulses.length - 1; i >= 0; i--) {
        var p = L.pulses[i];
        e = p.e;
        p.t += p.v * dt / e.len;
        if (p.t >= 1) { L.pulses.splice(i, 1); spawn(L, false); continue; }
        var fade = Math.sin(p.t * Math.PI);
        var px = e.ax + (e.bx - e.ax) * p.t;
        var py = e.ay + (e.by - e.ay) * p.t;
        var tt = Math.max(0, p.t - L.tail / e.len);
        var tx = e.ax + (e.bx - e.ax) * tt;
        var ty = e.ay + (e.by - e.ay) * tt;

        ctx.globalAlpha = 0.4 * fade;
        ctx.strokeStyle = SOLID[p.hue];
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.globalAlpha = 0.2 + 0.8 * fade;
        ctx.drawImage(sprites[p.hue], px - L.hs, py - L.hs, L.hs * 2, L.hs * 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // Boucle unique, plafonnée à 30 images/s (les images intermédiaires sont sautées).
  function frame(now) {
    rafId = 0;
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (lastDraw && now - lastDraw < FRAME_MS - 2) return;
    lastDraw = now;
    var dt = last ? Math.min(3, (now - last) / 16.667) : 1;
    last = now;
    mx += (tmx - mx) * 0.05 * dt;
    my += (tmy - my) * 0.05 * dt;
    draw(now, dt);
  }

  function canRun() {
    return !reduceMQ.matches && !document.hidden && canvasVisible;
  }

  function start() {
    if (running || !canRun()) return; // garde-fou : jamais deux boucles
    if (resize() || !built) build();
    running = true;
    last = 0;
    lastDraw = 0;
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function update() {
    if (canRun()) start();
    else stop();
  }

  // --- Grille (css/style.css) : --sy posé uniquement sur .bg-grid
  function applyGrid() {
    if (!grid) return;
    if (reduceMQ.matches) { grid.style.removeProperty('--sy'); return; }
    grid.style.setProperty('--sy', sy);
  }

  // --- Scroll : au plus une mise à jour par image
  var scrollQueued = false;
  function onScrollFrame() {
    scrollQueued = false;
    sy = window.pageYOffset || 0;
    applyGrid();
  }
  window.addEventListener('scroll', function () {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  }, { passive: true });

  // --- Souris : simple calcul, le lissage se fait dans la boucle
  window.addEventListener('pointermove', function (ev) {
    if (ev.pointerType === 'touch' || !w) return;
    tmx = (ev.clientX / w - 0.5) * 2;
    tmy = (ev.clientY / h - 0.5) * 2;
  }, { passive: true });

  // --- Redimensionnement : regroupé (debounce 200 ms)
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!running) { built = false; return; } // reconstruit au prochain start()
      if (resize()) build();
    }, 200);
  });

  // --- Onglet caché / visible
  document.addEventListener('visibilitychange', update);

  // --- Canvas masqué (impression, display:none…) : plus de rendu
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      canvasVisible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(canvas);
  }

  // --- Réduction des animations activée/désactivée en direct
  onMQChange(reduceMQ, function () {
    if (reduceMQ.matches) ctx.clearRect(0, 0, w, h);
    applyGrid();
    update();
  });

  applyGrid();
  update();
})();
