(() => {
  const W = 900, H = 600;
  const RAQ_L = 14, RAQ_H = 100, RAQ_V = 8;
  const B = 14, ACCEL = 1.06, GAGNANT = 11;
  const CYAN = '#3ff0ff', PINK = '#ff4fd8', GOLD = '#ffd36e', FG = '#eef0ff', MUTED = '#9aa0c8';
  const CALME = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  const MODES = {
    // erreur : imprécision de base · errAngle / errVitesse : imprécision en plus sur les balles en angle ou rapides
    // reaction : temps (en images) avant que l'IA commence à bouger après ta frappe
    facile:     { nom: 'FACILE',     iaV: 3.8, erreur: 65, errAngle: 60, errVitesse: 25, reaction: 26, predit: false, angle: 0,   vInit: 5.5, vMax: 12 },
    normal:     { nom: 'NORMAL',     iaV: 5.3, erreur: 34, errAngle: 66, errVitesse: 38, reaction: 18, predit: true,  angle: 0,   vInit: 6.5, vMax: 15 },
    difficile:  { nom: 'DIFFICILE',  iaV: 7.5, erreur: 18, errAngle: 48, errVitesse: 30, reaction: 10, predit: true,  angle: .35, vInit: 7.5, vMax: 18 },
    impossible: { nom: 'IMPOSSIBLE', iaV: 10,  erreur: 8,  errAngle: 32, errVitesse: 20, reaction: 5,  predit: true,  angle: .5,  vInit: 8.5, vMax: 22 },
    // Cauchemar : réglé par simulation pour qu'un très bon joueur gagne environ 1 partie sur 15, un bon joueur 1 sur 100
    cauchemar:  { nom: 'CAUCHEMAR',  iaV: 10,  erreur: 6,  errAngle: 26, errVitesse: 16, reaction: 4,  predit: true,  angle: .6,  vInit: 9,   vMax: 24 },
    enligne:    { nom: 'EN LIGNE',   iaV: 0,   erreur: 0,  errAngle: 0,  errVitesse: 0,  reaction: 0,  predit: false, angle: 0,   vInit: 6.5, vMax: 16 },
    duo:        { nom: '2 JOUEURS',  iaV: 0,   erreur: 0,  errAngle: 0,  errVitesse: 0,  reaction: 0,  predit: false, angle: 0,   vInit: 6.5, vMax: 16 },
  };

  const $ = id => document.getElementById(id);
  const cv = $('jeu'), ctx = cv.getContext('2d');
  const esp = $('espace'), ectx = esp.getContext('2d');
  const menu = $('menu'), ecran = $('ecran'), wrap = $('wrap'), btnPause = $('btnPause');
  const elScore = [$('score0'), $('score1')], elNom = [$('nom0'), $('nom1')];
  const elChrono = $('chrono'), elSerie = $('serie'), elRecord = $('record');

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * DPR; cv.height = H * DPR; ctx.scale(DPR, DPR);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const choisir = arr => arr[(Math.random() * arr.length) | 0];

  // =============== ESPACE AUTOUR DU TERRAIN ===============
  const EDPR = Math.min(window.devicePixelRatio || 1, 1.5);
  let EW = 0, EH = 0;
  function redim() {
    EW = innerWidth; EH = innerHeight;
    esp.width = EW * EDPR; esp.height = EH * EDPR;
    ectx.setTransform(EDPR, 0, 0, EDPR, 0, 0);
  }
  redim(); addEventListener('resize', redim);

  const warp = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.2, 1) }));
  let debris = [], ondesPage = [], vitesseWarp = 0.3, couleurWarp = '255,255,255';

  // coordonnées du terrain -> coordonnées de la page
  function versPage(x, y) {
    const r = cv.getBoundingClientRect();
    return { x: r.left + x / W * r.width, y: r.top + y / H * r.height, r };
  }
  // étincelles qui jaillissent hors du cadre
  function jaillir(x, y, dirX, dirY, couleur, n, force = 1) {
    const p = versPage(x, y);
    const sx = dirX < 0 ? p.r.left : dirX > 0 ? p.r.right : p.x;
    const sy = dirY < 0 ? p.r.top : dirY > 0 ? p.r.bottom : p.y;
    for (let i = 0; i < n; i++) {
      const v = rnd(3, 13) * force;
      const ax = dirX || rnd(-.6, .6), ay = dirY || rnd(-.9, .9);
      debris.push({ x: sx, y: sy, vx: ax * v + rnd(-1.5, 1.5), vy: ay * v + rnd(-1.5, 1.5),
                    vie: 1, dec: rnd(.008, .02), c: couleur, t: rnd(1, 3.2) });
    }
  }
  function ondePage(x, y, couleur) {
    const p = versPage(x, y);
    ondesPage.push({ x: p.x, y: p.y, r: 10, vie: 1, c: couleur });
  }

  function dessinerEspace() {
    ectx.clearRect(0, 0, EW, EH);
    // étoiles en vitesse lumière, plus rapides quand la balle accélère
    const cx = EW / 2, cy = EH / 2;
    ectx.lineCap = 'round';
    for (const s of warp) {
      s.z -= .0025 * vitesseWarp;
      if (s.z <= .05) { s.x = Math.random(); s.y = Math.random(); s.z = 1; }
      const px = cx + (s.x - .5) * EW / s.z, py = cy + (s.y - .5) * EH / s.z;
      const lg = 1 + vitesseWarp * 5 * (1 - s.z);
      const qx = cx + (px - cx) * (1 - .02 * lg), qy = cy + (py - cy) * (1 - .02 * lg);
      const a = Math.min(1, (1 - s.z) * 1.4);
      ectx.strokeStyle = `rgba(${couleurWarp},${a})`;
      ectx.lineWidth = (1 - s.z) * 2.2 + .3;
      ectx.beginPath(); ectx.moveTo(qx, qy); ectx.lineTo(px, py); ectx.stroke();
    }
    vitesseWarp += (0.3 - vitesseWarp) * .01;

    // ondes de choc qui dépassent du terrain
    for (const o of ondesPage) {
      o.r += 14; o.vie -= .018;
      ectx.strokeStyle = o.c; ectx.globalAlpha = Math.max(o.vie, 0) * .7; ectx.lineWidth = 3 * o.vie + .5;
      ectx.beginPath(); ectx.arc(o.x, o.y, o.r, 0, 6.29); ectx.stroke();
    }
    ondesPage = ondesPage.filter(o => o.vie > 0);

    // étincelles hors du cadre
    ectx.globalCompositeOperation = 'lighter';
    for (const d of debris) {
      d.x += d.vx; d.y += d.vy; d.vx *= .975; d.vy = d.vy * .975 + .06; d.vie -= d.dec;
      ectx.globalAlpha = Math.max(d.vie, 0); ectx.fillStyle = d.c;
      ectx.beginPath(); ectx.arc(d.x, d.y, d.t * (.4 + d.vie * .6), 0, 6.29); ectx.fill();
    }
    debris = debris.filter(d => d.vie > 0 && d.y < EH + 20);
    if (debris.length > 900) debris.splice(0, debris.length - 900);
    ectx.globalAlpha = 1; ectx.globalCompositeOperation = 'source-over';
  }

  // =============== FOND GALAXIE DU TERRAIN ===============
  const nebuleuse = document.createElement('canvas');
  nebuleuse.width = W; nebuleuse.height = H;
  (() => {
    const n = nebuleuse.getContext('2d');
    n.fillStyle = '#05030f'; n.fillRect(0, 0, W, H);
    const nuages = [
      [180, 140, 260, 'rgba(120,40,200,.35)'], [720, 470, 300, 'rgba(255,60,180,.22)'],
      [650, 120, 220, 'rgba(40,120,255,.28)'], [250, 500, 240, 'rgba(30,200,220,.18)'],
      [450, 300, 380, 'rgba(90,50,180,.20)'],
    ];
    n.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c] of nuages) {
      for (let i = 0; i < 5; i++) {
        const gx = x + rnd(-60, 60), gy = y + rnd(-50, 50), gr = r * rnd(.5, 1);
        const gr2 = n.createRadialGradient(gx, gy, 0, gx, gy, gr);
        gr2.addColorStop(0, c); gr2.addColorStop(1, 'rgba(0,0,0,0)');
        n.fillStyle = gr2; n.fillRect(0, 0, W, H);
      }
    }
    for (let i = 0; i < 900; i++) {
      n.fillStyle = `rgba(255,255,255,${rnd(.05, .35)})`;
      n.fillRect(rnd(0, W), rnd(0, H), 1, 1);
    }
  })();

  const etoiles = Array.from({ length: 220 }, () => {
    const plan = Math.random() < .6 ? 0 : Math.random() < .7 ? 1 : 2;
    return { x: rnd(0, W), y: rnd(0, H), plan, r: [0.6, 1.1, 1.8][plan], v: [0.05, 0.12, 0.25][plan],
             phase: rnd(0, 6.28), vit: rnd(.01, .04), c: choisir(['#ffffff', '#cfe3ff', '#ffe6c7', '#d9c9ff']) };
  });

  const GX = 700, GY = 150;
  const galaxie = Array.from({ length: 2200 }, () => {
    const bras = (Math.random() * 2) | 0;
    const t = Math.pow(Math.random(), .7);
    const dist = t * 150;
    const ang = bras * Math.PI + t * 5.2 + rnd(-.35, .35) * (1 - t * .5);
    const chaud = t < .25;
    return { dist, ang, taille: chaud ? rnd(.8, 1.8) : rnd(.5, 1.3),
             c: chaud ? `rgba(255,${(rnd(200, 240)) | 0},${(rnd(170, 220)) | 0},${rnd(.5, .9)})`
                      : `rgba(${(rnd(140, 200)) | 0},${(rnd(150, 200)) | 0},255,${rnd(.25, .7)})` };
  });

  let filantes = [], temps = 0;
  // Thèmes : un fond fixe préparé une fois, plus une petite animation par thème
  const fondsThemes = {};
  function fondFixe(theme) {
    if (fondsThemes[theme]) return fondsThemes[theme];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const n = c.getContext('2d');
    if (theme === 'neon') {
      const gr = n.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#12002a'); gr.addColorStop(.55, '#3a0a4a'); gr.addColorStop(1, '#0a0016');
      n.fillStyle = gr; n.fillRect(0, 0, W, H);
      const sol = n.createLinearGradient(0, H * .22, 0, H * .52); sol.addColorStop(0, '#ffd36e'); sol.addColorStop(1, '#ff4fd8');
      n.save(); n.beginPath(); n.arc(W / 2, H * .5, 150, Math.PI, 0); n.closePath(); n.clip();
      n.fillStyle = sol; n.fillRect(W / 2 - 150, H * .5 - 150, 300, 150);
      n.fillStyle = '#2a0838'; for (let i = 0; i < 6; i++) n.fillRect(W / 2 - 150, H * .5 - 60 + i * 11, 300, 3 + i * .8);
      n.restore();
    } else if (theme === 'ocean') {
      const gr = n.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a4a7a'); gr.addColorStop(.6, '#05243f'); gr.addColorStop(1, '#020f1d');
      n.fillStyle = gr; n.fillRect(0, 0, W, H);
      n.fillStyle = 'rgba(10,40,30,.8)';
      for (let x = 0; x < W; x += 6) { const h2 = 20 + Math.abs(Math.sin(x * .02)) * 30 + Math.sin(x * .13) * 8; n.fillRect(x, H - h2, 6, h2); }
    } else if (theme === 'foret') {
      const gr = n.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b2a1a'); gr.addColorStop(1, '#03110a');
      n.fillStyle = gr; n.fillRect(0, 0, W, H);
      const lune = n.createRadialGradient(W * .78, H * .2, 0, W * .78, H * .2, 90); lune.addColorStop(0, 'rgba(230,255,220,.5)'); lune.addColorStop(1, 'rgba(230,255,220,0)');
      n.fillStyle = lune; n.fillRect(0, 0, W, H);
      for (let r = 0; r < 2; r++) {
        n.fillStyle = r ? '#020b06' : '#06190f';
        for (let x = -20; x < W + 40; x += 38 + r * 20) {
          const ht = 120 + ((x * 7919) % 90) + r * 60, base = H + 5;
          n.beginPath(); n.moveTo(x, base); n.lineTo(x + 30 + r * 10, base - ht); n.lineTo(x + 60 + r * 20, base); n.fill();
        }
      }
    } else if (theme === 'cauchemar') {
      const gr = n.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#05000f'); gr.addColorStop(.5, '#14022a'); gr.addColorStop(1, '#030008');
      n.fillStyle = gr; n.fillRect(0, 0, W, H);
      for (const [x, y, r, c] of [[160, 140, 260, '120,30,200'], [760, 120, 220, '255,60,180'], [470, 470, 300, '60,20,160'], [820, 500, 200, '40,180,255'], [90, 520, 180, '200,40,255']]) {
        const nb = n.createRadialGradient(x, y, 0, x, y, r); nb.addColorStop(0, `rgba(${c},.45)`); nb.addColorStop(.5, `rgba(${c},.14)`); nb.addColorStop(1, `rgba(${c},0)`);
        n.fillStyle = nb; n.fillRect(0, 0, W, H);
      }
      for (let i = 0; i < 260; i++) { const x = rnd(0, W), y = rnd(0, H), t = rnd(.4, 1.6); n.fillStyle = `rgba(${rnd(200, 255) | 0},${rnd(180, 230) | 0},255,${rnd(.3, .9)})`; n.fillRect(x, y, t, t); }
    } else if (theme === 'lave') {
      const gr = n.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a0504'); gr.addColorStop(.7, '#3a0d06'); gr.addColorStop(1, '#5a1405');
      n.fillStyle = gr; n.fillRect(0, 0, W, H);
      n.strokeStyle = 'rgba(255,120,30,.55)'; n.lineWidth = 2; n.shadowColor = '#ff6a2a'; n.shadowBlur = 12;
      for (let k = 0; k < 14; k++) {
        let x = rnd(0, W), y = rnd(0, H); n.beginPath(); n.moveTo(x, y);
        for (let i = 0; i < 6; i++) { x += rnd(-40, 40); y += rnd(-30, 30); n.lineTo(x, y); }
        n.stroke();
      }
    }
    return (fondsThemes[theme] = c);
  }
  let bulles = [], eclairCauchemar = null;
  function dessinerTheme(theme) {
    ctx.drawImage(fondFixe(theme), 0, 0);
    if (theme === 'neon') {
      // grille qui défile vers le joueur
      ctx.save(); ctx.strokeStyle = 'rgba(255,79,216,.55)'; ctx.lineWidth = 1.5; ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 8;
      const horizon = H * .5;
      for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 12, horizon); ctx.lineTo(W / 2 + i * 120, H); ctx.stroke(); }
      for (let i = 0; i < 10; i++) {
        const t = ((i + (temps * .02) % 1) / 10), y = horizon + Math.pow(t, 2) * (H - horizon);
        ctx.globalAlpha = t; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.restore();
    } else if (theme === 'ocean') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {                         // rayons de lumière
        const x = 120 + i * 170 + Math.sin(temps * .01 + i) * 40;
        const gr = ctx.createLinearGradient(x, 0, x + 60, H); gr.addColorStop(0, 'rgba(120,200,255,.16)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 160, H); ctx.lineTo(x + 60, H); ctx.fill();
      }
      ctx.restore();
      if (bulles.length < 40 && Math.random() < .3) bulles.push({ x: rnd(0, W), y: H + 10, r: rnd(2, 6), v: rnd(.5, 1.4) });
      ctx.strokeStyle = 'rgba(200,235,255,.5)'; ctx.lineWidth = 1;
      for (const b of bulles) { b.y -= b.v; b.x += Math.sin((b.y + b.r * 40) * .03) * .4; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
      bulles = bulles.filter(b => b.y > -10);
    } else if (theme === 'foret') {
      for (let i = 0; i < 26; i++) {                        // lucioles
        const x = (i * 137 + Math.sin(temps * .01 + i) * 60) % W, y = 80 + (i * 89) % (H - 160) + Math.cos(temps * .013 + i * 2) * 30;
        const a = .3 + .7 * Math.max(0, Math.sin(temps * .05 + i * 1.7));
        ctx.fillStyle = `rgba(210,255,120,${a})`; ctx.shadowColor = '#d2ff78'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.29); ctx.fill();
      }
      ctx.shadowBlur = 0;
    } else if (theme === 'cauchemar') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { // aurores qui ondulent
        const base = 120 + i * 70;
        const gr = ctx.createLinearGradient(0, base - 60, 0, base + 60); const col = ['176,74,255', '255,79,216', '63,240,255'][i];
        gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.5, `rgba(${col},.16)`); gr.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, base + 60);
        for (let x = 0; x <= W; x += 20) ctx.lineTo(x, base + Math.sin(x * .008 + temps * .012 + i * 2) * 40 + Math.sin(x * .02 - temps * .02) * 12);
        ctx.lineTo(W, base + 60); ctx.closePath(); ctx.fill();
      }
      const cx = W / 2, cy = H / 2; // vortex qui tourne au centre du terrain
      for (let i = 0; i < 140; i++) {
        const a = i * 2.399 + temps * .006 * (1 + (i % 5) * .2), rr = 30 + (i * 37 % 220), sp = Math.sin(temps * .03 + i) * .5 + .5;
        ctx.fillStyle = i % 3 ? `rgba(200,120,255,${.15 + sp * .35})` : `rgba(255,120,220,${.15 + sp * .35})`;
        ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .45, 1.8, 1.8);
      }
      const coeur = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70); coeur.addColorStop(0, `rgba(255,220,255,${.25 + Math.sin(temps * .05) * .08})`); coeur.addColorStop(1, 'rgba(176,74,255,0)');
      ctx.fillStyle = coeur; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 6.29); ctx.fill();
      ctx.restore();
      if (!CALME && temps % 260 === 0) eclairCauchemar = { vie: 1, pts: (() => { let x = rnd(80, W - 80), y = 0; const p = [[x, y]]; while (y < H * .7) { x += rnd(-40, 40); y += rnd(30, 60); p.push([x, y]); } return p; })() };
      if (eclairCauchemar && eclairCauchemar.vie > 0) { // éclair lointain
        ctx.save(); ctx.strokeStyle = `rgba(230,200,255,${eclairCauchemar.vie})`; ctx.lineWidth = 2; ctx.shadowColor = '#b04aff'; ctx.shadowBlur = 20;
        ctx.beginPath(); eclairCauchemar.pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
        ctx.fillStyle = `rgba(176,74,255,${eclairCauchemar.vie * .12})`; ctx.fillRect(0, 0, W, H); eclairCauchemar.vie -= .04;
      }
    } else if (theme === 'lave') {
      if (bulles.length < 50 && Math.random() < .5) bulles.push({ x: rnd(0, W), y: H + 5, r: rnd(1, 2.6), v: rnd(.6, 1.8) });
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const b of bulles) { b.y -= b.v; b.x += Math.sin(b.y * .05) * .5; ctx.fillStyle = `rgba(255,${120 + (b.y / H) * 80 | 0},40,${b.y / H})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.fill(); }
      ctx.restore();
      bulles = bulles.filter(b => b.y > -10);
      const lueurSol = ctx.createLinearGradient(0, H - 120, 0, H); lueurSol.addColorStop(0, 'rgba(255,90,20,0)'); lueurSol.addColorStop(1, `rgba(255,90,20,${.25 + Math.sin(temps * .04) * .08})`);
      ctx.fillStyle = lueurSol; ctx.fillRect(0, H - 120, W, 120);
    }
    ctx.fillStyle = 'rgba(4,3,14,.12)'; ctx.fillRect(0, 0, W, H);
  }
  function dessinerFond() {
    if (profil.theme && profil.theme !== 'espace') { dessinerTheme(profil.theme); return; }
    ctx.drawImage(nebuleuse, 0, 0);
    ctx.save();
    ctx.translate(GX, GY); ctx.scale(1, .42); ctx.rotate(-0.4);
    const rot = temps * 0.0012;
    const coeur = ctx.createRadialGradient(0, 0, 0, 0, 0, 60);
    coeur.addColorStop(0, 'rgba(255,240,210,.9)'); coeur.addColorStop(.3, 'rgba(255,190,140,.35)'); coeur.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = coeur; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 6.29); ctx.fill();
    for (const p of galaxie) {
      const a = p.ang + rot * (1.6 - p.dist / 150);
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.cos(a) * p.dist, Math.sin(a) * p.dist, p.taille, p.taille);
    }
    ctx.restore();
    for (const e of etoiles) {
      e.x -= e.v; if (e.x < -2) { e.x = W + 2; e.y = rnd(0, H); }
      const a = .45 + .55 * Math.abs(Math.sin(e.phase + temps * e.vit));
      ctx.globalAlpha = a; ctx.fillStyle = e.c;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.29); ctx.fill();
      if (e.plan === 2) {
        ctx.globalAlpha = a * .35;
        ctx.fillRect(e.x - 4, e.y - .4, 8, .8); ctx.fillRect(e.x - .4, e.y - 4, .8, 8);
      }
    }
    ctx.globalAlpha = 1;
    if (Math.random() < .004) filantes.push({ x: rnd(100, W), y: rnd(-20, H / 3), vx: rnd(-9, -6), vy: rnd(3, 5), vie: 1 });
    filantes = filantes.filter(f => f.vie > 0);
    for (const f of filantes) {
      f.x += f.vx; f.y += f.vy; f.vie -= .02;
      const gr = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * 10, f.y - f.vy * 10);
      gr.addColorStop(0, `rgba(255,255,255,${f.vie})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 10, f.y - f.vy * 10); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(4,3,14,.15)'; ctx.fillRect(0, 0, W, H);
  }

  // =============== JEU ===============
  let mode = MODES.normal, nomMode = 'normal', enJeu = false;
  let g, d, balle, scores = [0, 0], pause = false, gagnant = null, attente = 0;
  let traine = [], particules = [], anneaux = [], popups = [];
  let secousse = 0, cibleErr = 0, flash = 0, flashCouleur = '255,255,255';
  let pasJeu = 0, echanges = 0, record = 0;

  const borne = (y, h = RAQ_H) => Math.max(0, Math.min(H - h, y));

  // ----- personnalisation -----
  const COULEURS = [
    { id: 'cyan', nom: 'Cyan', c: '#3ff0ff', seuil: 0 },
    { id: 'vert', nom: 'Vert', c: '#5dff9b', seuil: 0 },
    { id: 'or', nom: 'Or', c: '#ffd36e', seuil: 5 },
    { id: 'orange', nom: 'Orange', c: '#ff8a3d', seuil: 10 },
    { id: 'violet', nom: 'Violet', c: '#b28cff', seuil: 20 },
    { id: 'blanc', nom: 'Blanc', c: '#f4f6ff', seuil: 40 },
    { id: 'cauchemar', nom: 'Cauchemar (exclusif)', c: '#c77dff', cauchemar: true },
  ];
  const BALLES = [
    { id: 'soleil', nom: 'Soleil', base: [255, 211, 110], chaud: [255, 61, 30], seuil: 0 },
    { id: 'plasma', nom: 'Plasma', base: [110, 190, 255], chaud: [225, 245, 255], seuil: 0 },
    { id: 'toxique', nom: 'Toxique', base: [120, 255, 110], chaud: [235, 255, 80], seuil: 15 },
    { id: 'arcenciel', nom: 'Arc-en-ciel', arcenciel: true, seuil: 30 },
    { id: 'cauchemar', nom: 'Âme du cauchemar', base: [176, 74, 255], chaud: [255, 240, 255], cauchemar: true },
  ];
  // Thèmes du terrain et cadres : débloqués en montant de niveau (index dans NIVEAUX)
  const THEMES = [
    { id: 'espace', nom: 'Espace', c: '#8a6bff', niveau: 0 },
    { id: 'neon', nom: 'Néon rétro', c: '#ff4fd8', niveau: 1 },
    { id: 'ocean', nom: 'Océan', c: '#2fa8ff', niveau: 2 },
    { id: 'foret', nom: 'Forêt', c: '#5dff9b', niveau: 3 },
    { id: 'lave', nom: 'Lave', c: '#ff6a2a', niveau: 4 },
    { id: 'cauchemar', nom: 'Cauchemar', c: '#b04aff', cauchemar: true },   // exclusif : battre l'IA Cauchemar
  ];
  const CADRES = [
    { id: 'aucun', nom: 'Aucun', c: '#5a5f80', niveau: 0 },
    { id: 'bronze', nom: 'Bronze', c: '#cd8a4e', niveau: 2 },
    { id: 'argent', nom: 'Argent', c: '#d4dbef', niveau: 3 },
    { id: 'or', nom: 'Or', c: '#ffd36e', niveau: 4 },
    { id: 'diamant', nom: 'Diamant', c: '#9ff3ff', niveau: 6 },
    { id: 'cauchemar', nom: 'Cauchemar', c: '#c77dff', cauchemar: true },
  ];
  // Traînées et effets de but : débloqués avec les points
  const TRAINEES = [
    { id: 'classique', nom: 'Classique', c: '#ffd36e', seuil: 0 },
    { id: 'etincelles', nom: 'Étincelles', c: '#fff3a0', seuil: 8 },
    { id: 'fumee', nom: 'Fumée', c: '#a9a3b8', seuil: 12 },
    { id: 'arcenciel', nom: 'Arc-en-ciel', c: 'conic-gradient(#ff4f6e,#ffd36e,#5dff9b,#3ff0ff,#b28cff,#ff4f6e)', seuil: 25 },
  ];
  const EFFETS_BUT = [
    { id: 'explosion', nom: 'Explosion', c: '#ff8a3d', seuil: 0 },
    { id: 'feuartifice', nom: 'Feu d’artifice', c: '#ff4fd8', seuil: 10 },
    { id: 'eclair', nom: 'Éclair', c: '#9fd8ff', seuil: 20 },
    { id: 'trouver', nom: 'Trou de ver', c: '#b28cff', seuil: 35 },
  ];
  const STYLES = [['couleur', () => COULEURS, 'cyan'], ['balle', () => BALLES, 'soleil'], ['theme', () => THEMES, 'espace'],
                  ['trainee', () => TRAINEES, 'classique'], ['butFx', () => EFFETS_BUT, 'explosion'], ['cadre', () => CADRES, 'aucun']];
  let CJ1 = CYAN;
  const hexRgb = hx => [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16));
  const rgbaHex = (hx, a) => `rgba(${hexRgb(hx).join(',')},${a})`;

  // ----- bonus -----
  const BONUS = {
    grande:   { nom: 'RAQUETTE GÉANTE', c: '#5dff9b' },
    mini:     { nom: 'ADVERSAIRE RÉTRÉCI', c: '#ff5a6e' },
    lente:    { nom: 'BALLE RALENTIE', c: '#6fa8ff' },
    bouclier: { nom: 'BOUCLIER', c: '#ffd36e' },
    multi:    { nom: 'MULTIBALLE', c: '#ff9d3d' },
    fantome:  { nom: 'BALLE FANTÔME', c: '#c9c3ff' },
    inverse:  { nom: 'COMMANDES INVERSÉES', c: '#e66bff' },
    aimant:   { nom: 'AIMANT', c: '#f2f25a' },
    mur:      { nom: 'MUR D’ÉNERGIE', c: '#d9a066' },
  };
  let extras = [], fantome = 0, colle = null;   // balles en plus, balle fantôme, balle collée par l'aimant
  const effetsVierges = () => [0, 1].map(() => ({ grande: 0, mini: 0, bouclier: false, inverse: 0, aimant: false, mur: 0, murY: 0 }));
  let optBonus = true, orbe = null, prochainBonus = 400, lenteur = 0;

  // ----- types de partie, niveaux et succès -----
  const DUREE_CHRONO = 120 * 60;   // 2 minutes (en pas de jeu)
  let variante = 'classique', varianteJeu = 'classique', vies = 3, viesIA = 3;
  let salon = null, enLigne = null, recherche = false;   // jeu en ligne (déclaré tôt : utilisé par le profil)
  const ORDRE_TOURNOI = ['facile', 'normal', 'difficile', 'impossible'];
  let tournoiEtape = 0, dernierRes = null;
  const butsPourGagner = () => varianteJeu === 'tournoi' ? 7 : GAGNANT;

  // ----- météorites et trou noir -----
  let optObstacles = true, asteroides = [], trouNoir = null, prochainAst = 240, prochainTrou = 900;
  let partieInfo = { bonus: new Set(), bouclier: false, pireEcart: 0, nouveaux: [], niveauSup: '', pts: 0, xp: 0 };
  const NIVEAUX = [['RECRUE', 0], ['CADET', 100], ['PILOTE', 250], ['CAPITAINE', 500], ['COMMANDANT', 900], ['AMIRAL', 1500], ['LÉGENDE', 2500]];
  function niveau(xp) {
    let i = 0;
    while (i + 1 < NIVEAUX.length && xp >= NIVEAUX[i + 1][1]) i++;
    return { i, nom: NIVEAUX[i][0], min: NIVEAUX[i][1], max: i + 1 < NIVEAUX.length ? NIVEAUX[i + 1][1] : null };
  }
  const SUCCES = [
    { id: 'premiere', nom: 'Premier pas', desc: 'Jouer ta première partie', test: r => true },
    { id: 'victoire', nom: 'Première victoire', desc: 'Battre l’IA pour la première fois', test: r => r.gagne && r.type !== 'survie' },
    { id: 'difficile', nom: 'Coriace', desc: 'Battre l’IA en Difficile', test: r => r.gagne && r.type !== 'survie' && r.mode === 'difficile' },
    { id: 'impossible', nom: 'L’impossible', desc: 'Battre l’IA en Impossible', test: r => r.gagne && r.type !== 'survie' && r.mode === 'impossible' },
    { id: 'blanchissage', nom: 'Blanchissage', desc: 'Gagner sans encaisser un seul but', test: r => r.gagne && r.type !== 'survie' && r.encaisses === 0 },
    { id: 'remontada', nom: 'Remontada', desc: 'Gagner après avoir été mené de 5 buts', test: r => r.gagne && r.type !== 'survie' && r.pireEcart >= 5 },
    { id: 'serie20', nom: 'Infatigable', desc: 'Faire une série de 20 échanges', test: r => r.record >= 20 },
    { id: 'serie40', nom: 'Mur cosmique', desc: 'Faire une série de 40 échanges', test: r => r.record >= 40 },
    { id: 'collection', nom: 'Collectionneur', desc: 'Prendre les 4 bonus différents en une partie', test: r => r.bonus >= 4 },
    { id: 'sansbonus', nom: 'Pur talent', desc: 'Gagner, bonus activés, sans en prendre un seul', test: r => r.gagne && r.type !== 'survie' && r.optBonus && r.bonus === 0 },
    { id: 'bouclier', nom: 'Sauvé de justesse', desc: 'Être sauvé par ton bouclier', test: r => r.bouclier },
    { id: 'chrono', nom: 'Éclair', desc: 'Marquer 10 buts en Contre la montre', test: r => r.type === 'chrono' && r.marques >= 10 },
    { id: 'survie60', nom: 'Survivant', desc: 'Tenir 1 minute en Survie', test: r => r.type === 'survie' && r.secs >= 60 },
    { id: 'survie180', nom: 'Increvable', desc: 'Tenir 3 minutes en Survie', test: r => r.type === 'survie' && r.secs >= 180 },
    { id: 'champion', nom: 'Champion', desc: 'Remporter un tournoi', test: r => r.type === 'tournoi' && r.champion },
    { id: 'meteore', nom: 'Billard spatial', desc: 'Marquer après un rebond sur une météorite', test: r => r.butMeteore },
    { id: 'marathon', nom: 'Marathon', desc: 'Jouer 50 parties', test: r => r.partiesTotal >= 50 },
    { id: 'cauchemar', nom: 'Briseur de cauchemar', desc: 'Battre l’IA Cauchemar', test: r => r.gagne && r.mode === 'cauchemar' },
    { id: 'sansfaute', nom: 'Sans faute', desc: 'Battre l’IA Impossible 11 à 0', test: r => r.gagne && r.type === 'classique' && r.mode === 'impossible' && r.encaisses === 0 },
    { id: 'accro', nom: 'Accro', desc: 'Jouer 7 jours d’affilée', test: r => r.joursSuite >= 7 },
    { id: 'styles', nom: 'Collectionneur de styles', desc: 'Débloquer toutes les couleurs de raquette', test: r => r.pointsTotal >= 40 },
    { id: 'legende', nom: 'Légende', desc: 'Atteindre le niveau Légende', test: (r, xp) => xp >= 2500 },
  ];
  let effets = [{ grande: 0, mini: 0, bouclier: false, inverse: 0, aimant: false, mur: 0, murY: 0 }, { grande: 0, mini: 0, bouclier: false, inverse: 0, aimant: false, mur: 0, murY: 0 }];

  function majHud() {
    elScore[0].textContent = scores[0]; elScore[1].textContent = scores[1];
    const s = Math.floor(pasJeu / 60);
    let aff = s;
    if (varianteJeu === 'chrono' && enJeu) {
      aff = Math.max(0, Math.ceil((DUREE_CHRONO - pasJeu) / 60));
      elChrono.style.color = aff <= 10 ? '#ff5a6e' : '';
    }
    elChrono.textContent = String(Math.floor(aff / 60)).padStart(2, '0') + ':' + String(aff % 60).padStart(2, '0');
    elSerie.textContent = echanges; elRecord.textContent = record;
  }
  function sauterScore(i) {
    const el = elScore[i]; el.classList.add('saut');
    setTimeout(() => el.classList.remove('saut'), 160);
  }
  function lueurCadre(c) { ecran.style.setProperty('--glow', c); }

  function nouvelleBalle(dir) {
    balle = { x: W / 2 - B / 2, y: H / 2 - B / 2, vx: mode.vInit * dir, vy: rnd(-4, 4) };
    attente = 60; traine = []; nouvelleErreur(); reaction = 0; echanges = 0; lenteur = 0; colle = null;
  }
  function demarrer(nm) {
    if (partieEnCours) abandonnerPartie();   // une partie relancée en cours compte comme abandonnée
    setTimeout(commencerSuivi, 0);
    nomMode = nm; mode = MODES[nm];
    g = { x: 34, y: H / 2 - RAQ_H / 2, h: RAQ_H, glow: 0, choc: 0 };
    d = { x: W - 34 - RAQ_L, y: H / 2 - RAQ_H / 2, h: RAQ_H, glow: 0, choc: 0 };
    effets = effetsVierges(); extras = []; fantome = 0; colle = null;
    orbe = null; prochainBonus = 360; lenteur = 0;
    varianteJeu = (variante === 'survie' && nm === 'duo') ? 'classique' : variante;
    if (['tournoi', 'entrainement', 'quatre'].includes(varianteJeu) && nm === 'duo') varianteJeu = 'classique';
    if (nm === 'cauchemar') varianteJeu = 'classique';   // le Cauchemar se joue toujours en partie classique
    vies = 3; viesIA = 3;
    partieInfo = { bonus: new Set(), bouclier: false, pireEcart: 0, nouveaux: [], niveauSup: '', pts: 0, xp: 0, butMeteore: false, rebondMeteore: false };
    asteroides = []; trouNoir = null; prochainAst = 240; prochainTrou = 900;
    elChrono.style.color = '';
    CJ1 = (COULEURS.find(c => c.id === profil.couleur) || COULEURS[0]).c;
    elScore[0].style.color = CJ1; elScore[0].style.textShadow = `0 0 18px ${CJ1}`;
    Son.demarrer();
    if (nm === 'cauchemar') Son.musique(true, 'cauchemar', () => (enJeu && !gagnant && Math.max(scores[0], scores[1]) >= GAGNANT - 1) ? 1 : 0); // musique spéciale
    else Son.musique(true);
    scores = [0, 0]; pause = false; gagnant = null; particules = []; anneaux = []; popups = [];
    secousse = 0; flash = 0; pasJeu = 0;
    elNom[0].textContent = mode === MODES.duo ? 'J1' : (profil.pseudo || 'TOI');
    elNom[1].textContent = mode === MODES.duo ? 'J2' : 'IA';
    if (enLigne) {
      elNom[0].textContent = enLigne.role === 'hote' ? (profil.pseudo || 'TOI') : enLigne.nomAdv;
      elNom[1].textContent = enLigne.role === 'hote' ? enLigne.nomAdv : (profil.pseudo || 'TOI');
    }
    record = 0;
    nouvelleBalle(Math.random() < .5 ? -1 : 1);
    if (varianteJeu === 'entrainement') { elNom[0].textContent = 'RÉUSSIES'; elNom[1].textContent = 'RATÉES'; nouvelleBalle(-1); }
    if (varianteJeu === 'quatre') { initQuatre(); scores = [5, 3]; elNom[0].textContent = 'TES VIES'; elNom[1].textContent = 'IA EN JEU'; }
    enJeu = true; menu.hidden = true; btnPause.textContent = 'Pause';
    majTactile(); majCadreHud();
    lueurCadre('rgba(140,110,255,.55)');
    majHud();
  }
  function ouvrirMenu() { if ($('confirmeQuitter')) $('confirmeQuitter').hidden = true; abandonnerPartie(); if (typeof quitterDuel === 'function') quitterDuel(); enJeu = false; elNom[0].textContent = profil.pseudo || 'TOI'; elNom[1].textContent = 'IA'; scores = [0, 0]; majCadreHud(); menu.hidden = false; elChrono.style.color = ''; Son.musique(false); majTactile(); aller('vAccueil'); }

  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => b.dataset.mode === 'cauchemar' ? ouvrirCauchemar() : demarrer(b.dataset.mode)));
  // ----- mode Cauchemar : avertissement et liste des joueurs qui l'ont battu -----
  const vainqueursCauchemar = () => classement.filter(r => r && typeof r.pseudo === 'string' && r.details && r.details.ia && r.details.ia.cauchemar && Number(r.details.ia.cauchemar.v) > 0)
    .map(r => ({ pseudo: r.pseudo.slice(0, 16), v: Math.floor(Number(r.details.ia.cauchemar.v)) || 1 })).sort((a, b) => b.v - a.v);
  function majInfoCauchemar() {
    const n = vainqueursCauchemar().length, el = $('infoCauchemar');
    if (el) el.textContent = partage ? (n ? `Battu par ${n} joueur${n > 1 ? 's' : ''} · 10 pts` : 'Jamais battu · 10 pts') : 'Presque imbattable · 10 pts';
  }
  function ouvrirCauchemar() {
    const liste = vainqueursCauchemar(), el = $('cauchemarListe');
    $('cauchemarCompte').textContent = !partage ? 'Le classement en ligne n’est pas disponible : impossible de savoir qui l’a déjà battu.'
      : liste.length ? `${liste.length} joueur${liste.length > 1 ? 's l’ont' : ' l’a'} battu :` : 'Personne ne l’a encore battu. Seras-tu le premier ?';
    el.textContent = '';
    for (const r of liste) { const sp = document.createElement('span'); sp.textContent = r.v > 1 ? `${r.pseudo} ×${r.v}` : r.pseudo; el.appendChild(sp); }
    $('confirmeCauchemar').hidden = false;
    setTimeout(() => $('btnCauchemarOui').focus(), 30);
  }
  const fermerCauchemar = () => { $('confirmeCauchemar').hidden = true; };
  $('btnCauchemarNon').onclick = fermerCauchemar;
  $('btnCauchemarOui').onclick = () => { fermerCauchemar(); demarrer('cauchemar'); };

  // =============== MENU, PROFIL ET CLASSEMENT ===============
  const POINTS = { facile: 1, normal: 2, difficile: 3, impossible: 5, cauchemar: 10, duo: 0 };
  const VUES = ['vAccueil', 'vModes', 'vClassement', 'vProfil', 'vSucces', 'vStats', 'vOptions', 'vAide'];
  const elPseudo = $('pseudo'), elMsg = $('msgProfil'), elQui = $('qui');
  const elLignes = $('lignes'), elNote = $('noteClassement');
  const profil = { pseudo: '', couleur: 'cyan', balle: 'soleil', theme: 'espace', trainee: 'classique', butFx: 'explosion', cadre: 'aucun' };
  const styleProfil = () => ({ couleur: profil.couleur, balle: profil.balle, theme: profil.theme, trainee: profil.trainee, butFx: profil.butFx, cadre: profil.cadre });
  let partage = false, dbRef = null, uid = null, classement = [], ecriture = Promise.resolve(), lectureSeule = false;

  // stockage sur l'appareil (utilisé quand le classement partagé n'est pas disponible)
  function lire(cle, defaut) { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, val) { try { localStorage.setItem(cle, JSON.stringify(val)); } catch (e) { /* stockage indisponible */ } }
  profil.pseudo = '';
  Object.assign(profil, lire('pong.style', {}));
  optBonus = lire('pong.bonus', true);
  let joueursLocaux = lire('pong.joueurs', {});

  const cleLocale = p => 'local:' + p.toLowerCase();
  const monId = () => partage ? uid : (profil.pseudo ? cleLocale(profil.pseudo) : null);
  const vierge = p => ({ pseudo: p, points: 0, victoires: 0, defaites: 0, parties: 0, serie: 0, xp: 0, survie: 0, succes: [] });

  function aller(id) {
    elMsg.textContent = '';
    if (id === 'vModes' && !profil.pseudo) {
      id = 'vProfil';
      elMsg.textContent = 'Connecte-toi ou crée un compte pour jouer.';
    }
    for (const v of VUES) $(v).hidden = v !== id;
    if (id === 'vProfil') { elPseudo.value = profil.pseudo; afficherProfil(); setTimeout(() => elPseudo.focus(), 30); }
    else { const b = $(id).querySelector('button'); if (b) b.focus(); }
    if (id === 'vClassement') afficherClassement();
    if (id === 'vSucces') afficherSucces();
    if (id === 'vStats') afficherStats();
    if (id === 'vOptions' && typeof afficherOptions === 'function') afficherOptions();
    if (id === 'vAide' && typeof afficherAide === 'function') afficherAide();
    if (id !== 'vEnLigne' && typeof arreterRecherche === 'function') arreterRecherche();
    if (id === 'vEnLigne' && typeof majListeEnLigne === 'function') majListeEnLigne();
  }
  document.querySelectorAll('[data-aller]').forEach(b => b.addEventListener('click', () => aller(b.dataset.aller)));

  function lignesClassement() {
    const liste = partage ? classement.slice() : Object.keys(joueursLocaux).map(k => ({ id: k, ...joueursLocaux[k] }));
    return liste.filter(r => r.pseudo)
      .sort((a, b) => (b.points || 0) - (a.points || 0) || (b.victoires || 0) - (a.victoires || 0) || (b.serie || 0) - (a.serie || 0));
  }
  function mesStats() {
    const id = monId();
    if (!id) return vierge(profil.pseudo);
    const r = partage ? classement.find(x => x.id === id) : joueursLocaux[id];
    return r ? { ...vierge(profil.pseudo), ...r } : vierge(profil.pseudo);
  }

  // Les onglets du classement : chacun trie et affiche ses propres colonnes
  const fmtTemps = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const ONGLETS = {
    general: { cols: ['Points', 'Vict.', 'Déf.', 'Série'], tri: r => [r.points || 0, r.victoires || 0, r.serie || 0],
               val: r => [r.points || 0, r.victoires || 0, r.defaites || 0, r.serie || 0], filtre: () => true,
               note: 'Une victoire rapporte : Facile 1 pt · Normal 2 pts · Difficile 3 pts · Impossible 5 pts · Cauchemar 10 pts' },
    chrono:  { cols: ['Record de buts', 'Victoires'], tri: r => [r.chronoMax || 0, r.chronoV || 0],
               val: r => [r.chronoMax || 0, r.chronoV || 0], filtre: r => (r.chronoMax || 0) > 0,
               note: 'Le plus de buts marqués en une partie de 2 minutes' },
    survie:  { cols: ['Meilleur temps'], tri: r => [r.survie || 0], val: r => [fmtTemps(r.survie || 0)], filtre: r => (r.survie || 0) > 0,
               note: 'Le plus long temps tenu en Survie' },
    tournoi: { cols: ['Meilleure étape', 'Tournois gagnés'], tri: r => [r.tournoisGagnes || 0, r.tournoi || 0],
               val: r => [`${r.tournoi || 0} / 4`, r.tournoisGagnes || 0], filtre: r => (r.tournoi || 0) > 0,
               note: 'Étape atteinte dans le tournoi (4 / 4 = champion)' },
  };
  let onglet = 'general';
  document.querySelectorAll('.onglet').forEach(b => b.addEventListener('click', () => {
    onglet = b.dataset.onglet;
    document.querySelectorAll('.onglet').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    afficherClassement();
  }));

  function afficherClassement() {
    const O = ONGLETS[onglet], id = monId();
    const cmp = (a, b) => { const ta = O.tri(a), tb = O.tri(b); for (let i = 0; i < ta.length; i++) if (tb[i] !== ta[i]) return tb[i] - ta[i]; return 0; };
    const liste = lignesClassement().filter(O.filtre).sort(cmp).slice(0, 30); // top 30 seulement
    const entete = $('enteteClassement');
    entete.textContent = '';
    for (const t of ['#', 'Pseudo', ...O.cols]) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = t; entete.appendChild(th); }
    $('noteOnglet').textContent = O.note;
    elLignes.textContent = '';
    if (!liste.length) {
      const tr = document.createElement('tr'), td = document.createElement('td');
      td.colSpan = 2 + O.cols.length; td.className = 'vide';
      td.textContent = onglet === 'general' ? 'Personne n’est encore classé. Gagne une partie pour ouvrir le classement !'
                                            : 'Personne n’a encore joué à ce mode.';
      tr.appendChild(td); elLignes.appendChild(tr);
    }
    liste.forEach((r, i) => {
      const tr = document.createElement('tr');
      if (r.id === id) tr.className = 'moi';
      const cellules = [i + 1, r.id === id ? r.pseudo + ' (toi)' : r.pseudo, ...O.val(r)];
      cellules.forEach((v, j) => {
        const td = document.createElement('td');
        if (j === 1) {
          const pt = document.createElement('span'); pt.className = 'point-couleur';
          const cc = (COULEURS.find(c => c.id === r.couleur) || COULEURS[0]).c;
          pt.style.background = cc; pt.style.boxShadow = `0 0 8px ${cc}`;
          td.appendChild(pt);
          const nomEl = document.createElement('span'); nomEl.textContent = v;
          if (r.cadre && r.cadre !== 'aucun' && CADRES.some(c => c.id === r.cadre)) nomEl.className = 'cadre-' + r.cadre;
          td.appendChild(nomEl);
          const nv = document.createElement('span'); nv.className = 'niv-tableau'; nv.textContent = niveau(r.xp || 0).nom;
          td.appendChild(nv);
          if (aBattuCauchemar(r)) { const t = document.createElement('span'); t.className = 'titre-cauchemar'; t.textContent = '☠ Briseur'; t.title = 'Briseur de cauchemar : a battu l’IA Cauchemar'; td.appendChild(t); }
        } else td.textContent = v;
        if (j === 0) td.className = 'rang' + (i < 3 ? ' r' + (i + 1) : '');
        tr.appendChild(td);
      });
      elLignes.appendChild(tr);
    });
    if (partage) elNote.textContent = 'Top 30 des joueurs.';
    else elNote.textContent = 'Classement en ligne indisponible pour le moment (vérifie ta connexion internet).';
  }

  function afficherSucces() {
    const faits = new Set(mesStats().succes || []), grille = $('grilleSucces');
    grille.textContent = '';
    for (const x of SUCCES) {
      const d = document.createElement('div');
      d.className = 'succes' + (faits.has(x.id) ? ' ok' : '');
      const b = document.createElement('b'); b.textContent = (faits.has(x.id) ? '★ ' : '☆ ') + x.nom;
      const sp = document.createElement('span'); sp.textContent = x.desc;
      d.append(b, sp); grille.appendChild(d);
    }
    $('noteSucces').textContent = `${faits.size} succès débloqué${faits.size > 1 ? 's' : ''} sur ${SUCCES.length}`;
  }

  function choisirStyle(cle, id) {
    profil[cle] = id;
    ecrire('pong.style', styleProfil());
    Son.bonus();
    if (partage && !lectureSeule && profil.pseudo) {
      enFile(async () => {
        const ligne = await lireMaLigne();
        await dbRef.doc(COLL + '/' + uid).set({ ...ligne, pseudo: profil.pseudo, ...styleProfil(), maj: Date.now() });
      });
    }
    afficherProfil();
  }
  // Cadre autour du pseudo dans le haut de l'écran
  function majCadreHud() {
    const el = elNom[0];
    el.classList.remove('cadre-bronze', 'cadre-argent', 'cadre-or', 'cadre-diamant', 'cadre-cauchemar');
    const sansCadre = enJeu && (mode === MODES.duo || ['entrainement', 'quatre'].includes(varianteJeu) || (enLigne && enLigne.role === 'invite'));
    if (profil.cadre && profil.cadre !== 'aucun' && !sansCadre) el.classList.add('cadre-' + profil.cadre);
  }
  const aBattuCauchemar = s => !!s && ((s.succes || []).includes('cauchemar') || Number((((s.details || {}).ia || {}).cauchemar || {}).v) > 0);
  const verrouille = (item, s, nvIdx) => item.cauchemar ? !aBattuCauchemar(s) : item.niveau !== undefined ? nvIdx < item.niveau : (s.points || 0) < item.seuil;
  function pastilles(conteneur, liste, cle, points, estBalle, nivIdx = 0) {
    conteneur.textContent = '';
    const moi = mesStats();
    for (const item of liste) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pastille' + (estBalle ? ' balle' : '');
      const coul = item.c || (item.arcenciel ? 'conic-gradient(#ff4f6e,#ffd36e,#5dff9b,#3ff0ff,#b28cff,#ff4f6e)' : `rgb(${item.base.join(',')})`);
      b.style.setProperty('--c', coul);
      const parNiveau = item.niveau !== undefined;
      const bloque = item.cauchemar ? !aBattuCauchemar(moi) : parNiveau ? nivIdx < item.niveau : points < item.seuil;
      const condition = item.cauchemar ? 'battre l’IA Cauchemar' : parNiveau ? `niveau ${NIVEAUX[item.niveau][0].charAt(0) + NIVEAUX[item.niveau][0].slice(1).toLowerCase()}` : `${item.seuil} points`;
      if (item.cauchemar) b.classList.add('exclusif');
      b.disabled = bloque;
      b.setAttribute('aria-pressed', String(profil[cle] === item.id));
      b.setAttribute('aria-label', item.nom + (bloque ? ` (se débloque : ${condition})` : ''));
      b.title = bloque ? `Se débloque : ${condition}` : item.nom;
      if (estBalle) b.append(item.nom);
      if (bloque) {
        const c = document.createElement('span'); c.className = 'cadenas';
        c.textContent = item.cauchemar ? '☠ Cauchemar' : parNiveau ? NIVEAUX[item.niveau][0].charAt(0) + NIVEAUX[item.niveau][0].slice(1).toLowerCase() : (estBalle ? `dès ${item.seuil} pts` : `${item.seuil} pts`);
        b.append(c);
      }
      b.addEventListener('click', () => choisirStyle(cle, item.id));
      conteneur.appendChild(b);
    }
  }
  function afficherProfil() {
majCompte();
    const s = mesStats();
    // si un style n'est plus débloqué (par ex. autre pseudo), on revient au style de base
    const nvIdx = niveau(s.xp || 0).i;
    for (const [cle, liste, defaut] of STYLES) {
      const item = liste().find(c => c.id === profil[cle]);
      if (!item || verrouille(item, s, nvIdx)) profil[cle] = defaut;
    }
    $('titreJoueur').hidden = !aBattuCauchemar(s);
    pastilles($('choixCouleur'), COULEURS, 'couleur', s.points || 0, false);
    pastilles($('choixBalle'), BALLES, 'balle', s.points || 0, true);
    pastilles($('choixTheme'), THEMES, 'theme', s.points || 0, true, nvIdx);
    pastilles($('choixTrainee'), TRAINEES, 'trainee', s.points || 0, true);
    pastilles($('choixBut'), EFFETS_BUT, 'butFx', s.points || 0, true);
    pastilles($('choixCadre'), CADRES, 'cadre', s.points || 0, true, nvIdx);
    majCadreHud();
    if (!enJeu) elNom[0].textContent = profil.pseudo || 'TOI';
    if (salon) salon.presence({ pseudo: (profil.pseudo || 'Joueur').slice(0, 16) }).catch(() => {});
    $('stPoints').textContent = s.points || 0;
    $('stVict').textContent = s.victoires || 0;
    $('stDef').textContent = s.defaites || 0;
    $('stSerie').textContent = s.serie || 0;
    const nv = niveau(s.xp || 0);
    $('nivNom').textContent = nv.nom;
    $('nivTexte').textContent = nv.max ? `Niveau ${nv.i + 1} · ${s.xp || 0} / ${nv.max} XP` : `Niveau ${nv.i + 1} · ${s.xp || 0} XP · niveau maximum`;
    $('nivBarre').style.width = (nv.max ? Math.min(100, ((s.xp || 0) - nv.min) / (nv.max - nv.min) * 100) : 100) + '%';
    $('btnSucces').textContent = `Mes succès (${(s.succes || []).length} / ${SUCCES.length})`;
    elQui.textContent = '';
    if (profil.pseudo) {
      elQui.append('Connecté en tant que ');
      const b = document.createElement('b'); b.textContent = profil.pseudo; elQui.append(b);
      elQui.append(` · ${s.points || 0} pt${(s.points || 0) > 1 ? 's' : ''}`);
      if (aBattuCauchemar(s)) { const t = document.createElement('span'); t.className = 'titre-cauchemar'; t.textContent = '☠ Briseur de cauchemar'; elQui.append(t); }
    } else elQui.textContent = 'Connecte-toi pour jouer et apparaître au classement';
  }

  // Écritures partagées : une à la fois
  function enFile(fn) {
    ecriture = ecriture.then(fn).catch(err => {
      console.error(err);
      if (err && err.code === 'invalid_argument') {
        lectureSeule = true;
        elMsg.textContent = 'Tu peux voir le classement, mais ce lien ne te permet pas d’y enregistrer tes scores.';
      } else if (err && err.code === 'quota_exceeded') {
        elMsg.textContent = 'Le classement est plein : impossible d’ajouter un nouveau joueur.';
      } else {
        elMsg.textContent = 'Enregistrement impossible pour le moment, réessaie plus tard.';
      }
    });
    return ecriture;
  }
  async function lireMaLigne() {
    const snap = await dbRef.doc(COLL + '/' + uid).get();
    return snap.exists ? { ...vierge(profil.pseudo), ...snap.data() } : vierge(profil.pseudo);
  }

  const FIREBASE_CONFIG = { apiKey: 'AIzaSyBr4kWih_MQX67NtFTJ2hNZSeQ-cherHog', authDomain: 'jeux-matixxs.firebaseapp.com', projectId: 'jeux-matixxs', storageBucket: 'jeux-matixxs.firebasestorage.app', messagingSenderId: '996073941478', appId: '1:996073941478:web:cc76beddcd6949ae3ace27' };
const COLL = 'pong_joueurs';
let auth = null, pseudoEnAttente = null;
// Le pseudo sert d'identifiant : il est transformé en adresse technique, jamais affichée (même compte que pour Esquive cosmique)
const courriel = p => 'j-' + p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '_') + '@joueurs.jeux-matixxs.fr';
const ERREURS = {
  'auth/invalid-credential': 'Pseudo ou mot de passe incorrect.', 'auth/wrong-password': 'Pseudo ou mot de passe incorrect.', 'auth/user-not-found': 'Ce compte n’existe pas. Clique sur « Créer un compte ».',
  'auth/email-already-in-use': 'Ce pseudo est déjà pris, choisis-en un autre.', 'auth/weak-password': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/password-does-not-meet-requirements': 'Le mot de passe doit faire au moins 8 caractères.', 'auth/admin-restricted-operation': 'Les inscriptions sont fermées pour le moment.',
  'auth/too-many-requests': 'Trop d’essais. Attends un peu avant de réessayer.', 'auth/network-request-failed': 'Pas de connexion internet.',
};
function majCompte() {
  const co = !!uid;
  $('zoneConnexion').hidden = co; $('compteConnecte').hidden = !co;
  $('nomConnecte').textContent = co ? profil.pseudo : '';
  if (!co) { $('zoneNouveauPseudo').hidden = true; $('btnModifPseudo').hidden = false; }
}
async function compte(inscription) {
  const p = elPseudo.value.replace(/\s+/g, ' ').trim(), m = $('mdp').value;
  if (p.length < 2) { elMsg.textContent = 'Ton pseudo doit faire au moins 2 caractères.'; return; }
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) { elMsg.textContent = 'Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».'; return; }
  if (m.length < 8) { elMsg.textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
  if (!auth) { elMsg.textContent = 'Connexion impossible pour le moment. Vérifie ta connexion internet et recharge la page.'; return; }
  elMsg.textContent = inscription ? 'Création du compte…' : 'Connexion…';
  try {
    if (inscription) {
      // 1 compte par personne : un seul compte peut être créé sur cet appareil (commun aux deux jeux)
      if (lire('jeux.compteCree', false)) { elMsg.textContent = 'Un compte existe déjà sur cet appareil (1 compte par personne). Connecte-toi avec ton pseudo.'; return; }
      pseudoEnAttente = p; await auth.createUserWithEmailAndPassword(courriel(p), m); ecrire('jeux.compteCree', true);
    }
    else await auth.signInWithEmailAndPassword(courriel(p), m);
    $('mdp').value = '';
  } catch (e) { pseudoEnAttente = null; elMsg.textContent = ERREURS[e.code] || 'Erreur : ' + (e.code || e.message); }
}
$('formProfil').addEventListener('submit', e => { e.preventDefault(); compte(false); });
$('btnInscription').onclick = () => compte(true);
$('btnDeconnexion').onclick = () => { if (auth) auth.signOut(); elMsg.textContent = 'Tu es déconnecté.'; };

// ----- changer de pseudo -----
// Le pseudo de connexion ne change pas (il sert d'identifiant) : seul le pseudo affiché change, dans tous les jeux du compte.
const AUTRES_COLL = ['esquive_joueurs', 'saut_joueurs']; // collections des autres jeux qui partagent le même compte
function ouvrirChangePseudo(ouvrir) {
  $('zoneNouveauPseudo').hidden = !ouvrir; $('btnModifPseudo').hidden = ouvrir;
  if (ouvrir) { elMsg.textContent = ''; $('nouveauPseudo').value = profil.pseudo; setTimeout(() => $('nouveauPseudo').select(), 30); }
}
async function changerPseudo() {
  const p = $('nouveauPseudo').value.replace(/\s+/g, ' ').trim();
  if (!uid || !auth || !auth.currentUser) { elMsg.textContent = 'Connecte-toi pour changer de pseudo.'; return; }
  if (p === profil.pseudo) { ouvrirChangePseudo(false); return; }
  if (p.length < 2) { elMsg.textContent = 'Ton pseudo doit faire au moins 2 caractères.'; return; }
  if (!/^[\p{L}\p{N} _.\-]+$/u.test(p)) { elMsg.textContent = 'Utilise seulement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».'; return; }
  const meme = r => r.id !== uid && String(r.pseudo || '').toLowerCase() === p.toLowerCase();
  if (classement.some(meme)) { elMsg.textContent = 'Ce pseudo est déjà pris, choisis-en un autre.'; return; }
  elMsg.textContent = 'Changement du pseudo…';
  for (const c of AUTRES_COLL) {
    try {
      const s = await dbRef.collection(c).where('pseudo', '==', p).limit(3).get();
      if (s.docs.some(x => x.id !== uid)) { elMsg.textContent = 'Ce pseudo est déjà pris, choisis-en un autre.'; return; }
    } catch (e) { /* vérification impossible : on continue */ }
  }
  const ancien = profil.pseudo;
  try {
    const tache = ecriture.then(async () => {
      const ligne = await lireMaLigne();
      await dbRef.doc(COLL + '/' + uid).set({ ...ligne, pseudo: p, ...styleProfil(), maj: Date.now() });
    });
    ecriture = tache.catch(() => {});
    await tache;
  } catch (e) {
    console.error(e); elMsg.textContent = 'Impossible de changer de pseudo pour le moment, réessaie plus tard.'; return;
  }
  profil.pseudo = p;
  // même pseudo dans les autres jeux, si le compte y a déjà joué
  for (const c of AUTRES_COLL) {
    try { const ref = dbRef.doc(c + '/' + uid), s = await ref.get(); if (s.exists) await ref.update({ pseudo: p, maj: Date.now() }); }
    catch (e) { console.error(e); }
  }
  auth.currentUser.updateProfile({ displayName: p }).catch(() => {});
  ouvrirChangePseudo(false); afficherProfil(); afficherClassement();
  elMsg.textContent = 'Pseudo changé : « ' + ancien + ' » devient « ' + p + ' ». Pour te connecter, garde ton pseudo de départ.';
}
$('btnModifPseudo').onclick = () => ouvrirChangePseudo(true);
$('btnAnnulerPseudo').onclick = () => { ouvrirChangePseudo(false); elMsg.textContent = ''; };
$('btnValiderPseudo').onclick = () => changerPseudo();
$('nouveauPseudo').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); changerPseudo(); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ouvrirChangePseudo(false); }
});

  // ----- statistiques détaillées (par IA, par mode, dernières parties) -----
  const IA_STATS = [['facile', 'Facile', '#5dff9b'], ['normal', 'Normal', '#3ff0ff'], ['difficile', 'Difficile', '#ffd36e'], ['impossible', 'Impossible', '#ff4f6e'], ['cauchemar', 'Cauchemar', '#b04aff']];
  const MODES_STATS = [['classique', 'Classique'], ['chrono', 'Contre la montre'], ['survie', 'Survie'], ['tournoi', 'Tournoi'],
    ['fondante', 'Fondante'], ['gravite', 'Gravité'], ['entrainement', 'Entraînement'], ['quatre', '4 joueurs']];
  const nomIA = k => (IA_STATS.find(x => x[0] === k) || [k, 'Autre'])[1];
  const nomModeStats = k => (MODES_STATS.find(x => x[0] === k) || [k, 'Autre'])[1];
  function issue(res) { return res.abandon ? 'a' : res.gagne ? 'v' : res.egalite ? 'e' : 'd'; }
  function majDetails(det, res) {
    const d = { ia: { ...((det && det.ia) || {}) }, modes: { ...((det && det.modes) || {}) } };
    const ajout = (o, cle) => {
      const x = { p: 0, v: 0, d: 0, e: 0, a: 0, m: 0, c: 0, r: 0, t: 0, ...(o[cle] || {}) };
      const is = issue(res);
      x.p++;
      if (is === 'a') { x.d++; x.a++; } else x[is]++;   // un abandon compte aussi comme partie perdue
      x.m += res.marques || 0; x.c += res.encaisses || 0;
      x.r = Math.max(x.r, res.record || 0); x.t += res.secs || 0;
      o[cle] = x;
    };
    ajout(d.ia, IA_STATS.some(x => x[0] === res.mode) ? res.mode : 'autre');
    ajout(d.modes, MODES_STATS.some(x => x[0] === res.type) ? res.type : 'autre');
    return d;
  }
  function majHistorique(h, res) {
    const ligne = [Date.now(), res.mode, res.type, res.marques || 0, res.encaisses || 0, issue(res), res.secs || 0,
      res.type === 'tournoi' ? (res.etape || 0) + 1 : 0].join('|');
    return [ligne, ...(Array.isArray(h) ? h : [])].slice(0, 15);
  }
  const duree = s => {
    s = Math.round(s || 0);
    if (s >= 3600) return Math.floor(s / 3600) + ' h ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0');
    if (s >= 60) return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0');
    return s + ' s';
  };
  const pct = (v, d) => (v + d) ? Math.round(v * 100 / (v + d)) + ' %' : '—';
  function el(tag, classe, texte) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  function tableStats(titres, lignes) {
    const enveloppe = el('div', 'stats-defile'), tb = el('table', 'stats-table');
    const tr0 = el('tr'); titres.forEach(x => tr0.appendChild(el('th', '', x)));
    const th = el('thead'); th.appendChild(tr0); tb.appendChild(th);
    const corps = el('tbody');
    for (const l of lignes) {
      const tr = el('tr');
      l.forEach((c, i) => {
        const td = el('td', c && c.classe ? c.classe : '', c && typeof c === 'object' ? c.texte : String(c));
        if (i === 0 && c && c.couleur) { const pt = el('i', 'pastille'); pt.style.background = c.couleur; td.prepend(pt); }
        tr.appendChild(td);
      });
      corps.appendChild(tr);
    }
    tb.appendChild(corps); enveloppe.appendChild(tb);
    return enveloppe;
  }
  function afficherStats() {
    const zone = $('contenuStats'), note = $('noteStats');
    zone.textContent = '';
    if (!profil.pseudo) { note.textContent = 'Connecte-toi pour voir tes statistiques.'; return; }
    const s = mesStats();
    const det = s.details || {}, ia = det.ia || {}, modes = det.modes || {};
    const somme = (o, k) => Object.values(o).reduce((a, x) => a + ((x && x[k]) || 0), 0);
    note.textContent = 'Toutes tes parties contre l’IA (hors 2 joueurs). Une partie quittée en cours compte comme perdue (abandon). Le détail par IA et par mode compte depuis l’ajout des statistiques.';
    const v = s.victoires || 0, dft = s.defaites || 0;
    const tuiles = el('div', 'stats-tuiles');
    [['Parties', s.parties || 0], ['Victoires', v], ['Défaites', dft], ['Abandons', somme(ia, 'a')], ['Victoires %', pct(v, dft)],
     ['Points marqués', somme(ia, 'm')], ['Points encaissés', somme(ia, 'c')], ['Temps de jeu', duree(somme(ia, 't'))],
     ['Plus long échange', s.serie || 0], ['Tournois gagnés', s.tournoisGagnes || 0], ['Meilleure survie', duree(s.survie || 0)],
     ['Record chrono', (s.chronoMax || 0) + ' buts'], ['Points classement', s.points || 0]]
      .forEach(([lbl, val]) => { const t0 = el('div', 'stats-tuile'); t0.append(el('b', '', String(val)), el('span', '', lbl)); tuiles.appendChild(t0); });
    zone.append(el('div', 'stats-titre', 'RÉSUMÉ'), tuiles);
    const pire = IA_STATS.map(x => [x, ia[x[0]] || {}]).filter(([, o]) => o.d).sort((a, b) => b[1].d - a[1].d)[0];
    if (pire) zone.appendChild(el('div', 'stats-alerte', 'L’IA qui t’a le plus battu : ' + pire[0][1].toUpperCase() + ' (' + pire[1].d + ' défaite' + (pire[1].d > 1 ? 's' : '') + ', ' + (pire[1].c || 0) + ' points encaissés).'));
    const lignesIA = IA_STATS.concat(ia.autre ? [['autre', 'Autre', '#8a8fb5']] : []).map(([k, nom, coul]) => {
      const o = ia[k] || {};
      return [{ texte: nom, couleur: coul }, o.p || 0, { texte: String(o.v || 0), classe: 'v' }, { texte: String(o.d || 0), classe: 'd' }, o.e || 0, o.a || 0,
        pct(o.v || 0, o.d || 0), o.m || 0, o.c || 0, o.r || 0, duree(o.t || 0)];
    });
    zone.append(el('div', 'stats-titre', 'CONTRE CHAQUE IA'),
      tableStats(['IA', 'Parties', 'Gagnées', 'Perdues', 'Nulles', 'Abandons', 'Victoires', 'Pts marqués', 'Pts encaissés', 'Plus long échange', 'Temps'], lignesIA));
    const lignesModes = MODES_STATS.concat(modes.autre ? [['autre', 'Autre']] : []).filter(([k]) => modes[k]).map(([k, nom]) => {
      const o = modes[k];
      return [nom, o.p || 0, { texte: String(o.v || 0), classe: 'v' }, { texte: String(o.d || 0), classe: 'd' }, o.a || 0, pct(o.v || 0, o.d || 0), o.m || 0, o.c || 0, duree(o.t || 0)];
    });
    zone.appendChild(el('div', 'stats-titre', 'PAR MODE DE JEU'));
    zone.appendChild(lignesModes.length ? tableStats(['Mode', 'Parties', 'Gagnées', 'Perdues', 'Abandons', 'Victoires', 'Pts marqués', 'Pts encaissés', 'Temps'], lignesModes)
      : el('p', 'note', 'Joue une partie pour remplir ce tableau.'));
    zone.appendChild(el('div', 'stats-titre', 'DERNIÈRES PARTIES'));
    const histo = el('div', 'histo');
    for (const ligne of (Array.isArray(s.historique) ? s.historique : [])) {
      const [ts, md, ty, m, c, r, sec, etape] = String(ligne).split('|');
      const d0 = new Date(Number(ts));
      const h = el('div', 'histo-ligne');
      const quand = isNaN(d0) ? '' : d0.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' + d0.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const info = el('span', '', nomIA(md) + ' · ' + nomModeStats(ty) + (Number(etape) ? ' (tour ' + etape + ')' : ''));
      info.appendChild(el('small', '', ' · ' + duree(Number(sec))));
      h.append(el('small', '', quand), info, el('b', '', m + ' – ' + c),
        el('span', 'res ' + (['v', 'e', 'a'].includes(r) ? r : 'd'), { v: 'GAGNÉ', e: 'NUL', a: 'ABANDON' }[r] || 'PERDU'));
      histo.appendChild(h);
    }
    zone.appendChild(histo.children.length ? histo : el('p', 'note', 'Tes prochaines parties apparaîtront ici.'));
  }

  // ----- parties abandonnées : une partie quittée en cours compte comme perdue -----
  // L'état de la partie est gardé en direct dans le navigateur (toutes les 2 s) :
  // si on revient au menu, elle est comptée tout de suite ; si on ferme la page, elle l'est à la prochaine visite.
  var partieEnCours = false, minuteurEnCours = null;   // var : utilisables même si une partie démarre avant cette ligne
  function resultatAbandon() {
    return {
      type: varianteJeu, mode: nomMode, secs: Math.floor(pasJeu / 60), record,
      gagne: false, egalite: false, abandon: true,
      marques: scores[0], encaisses: scores[1], pireEcart: (partieInfo && partieInfo.pireEcart) || 0,
      bonus: 0, optBonus, bouclier: false, butMeteore: false,
      etape: tournoiEtape, champion: false, fini: true, palier: varianteJeu === 'tournoi' ? tournoiEtape : 0,
    };
  }
  function suiviActif() { return partieEnCours && mode !== MODES.duo && !!profil.pseudo && !gagnant; }
  function sauverEnCours() {
    if (!suiviActif()) return;
    try { localStorage.setItem('pong.enCours', JSON.stringify({ pseudo: profil.pseudo, res: resultatAbandon() })); } catch (e) { /* stockage plein ou bloqué */ }
  }
  function effacerEnCours() {
    partieEnCours = false; clearInterval(minuteurEnCours);
    try { localStorage.removeItem('pong.enCours'); } catch (e) { /* rien */ }
  }
  function commencerSuivi() {
    effacerEnCours();
    partieEnCours = mode !== MODES.duo && !!profil.pseudo;
    if (partieEnCours) { sauverEnCours(); minuteurEnCours = setInterval(sauverEnCours, 2000); }
  }
  function abandonnerPartie() {
    if (!suiviActif()) { effacerEnCours(); return; }
    const res = resultatAbandon();
    effacerEnCours();
    if (res.secs < 3 && !res.marques && !res.encaisses) return;   // lancée par erreur : on ne compte pas
    dernierRes = res;
    enregistrerResultat(res);
  }
  // Partie interrompue par la fermeture de la page : comptée dès que le compte est chargé
  (function rattraperAbandon() {
    let essais = 0;
    const tenter = () => {
      let enCours = null;
      try { enCours = JSON.parse(localStorage.getItem('pong.enCours') || 'null'); } catch (e) { enCours = null; }
      if (!enCours || !enCours.res || partieEnCours) return;
      const pret = profil.pseudo && profil.pseudo === enCours.pseudo && (!partage || (uid && !lectureSeule));
      if (pret) {
        try { localStorage.removeItem('pong.enCours'); } catch (e) { /* rien */ }
        const r = enCours.res;
        if (r.secs >= 3 || r.marques || r.encaisses) enregistrerResultat({ ...r, abandon: true, gagne: false, egalite: false, champion: false });
        return;
      }
      if (++essais < 90) setTimeout(tenter, 1000);
    };
    setTimeout(tenter, 1500);
  })();

function enregistrerResultat(res) {
    if (res.abandon) { /* pas de son pour un abandon */ } else if (res.gagne || res.egalite) Son.victoire(); else Son.defaite();
    if (mode === MODES.duo || mode === MODES.enligne || !profil.pseudo) return;
    const gagne = res.gagne && res.type !== 'survie';
    let pts = res.abandon ? 0 : res.type === 'survie' ? Math.floor(res.secs / 30) : (gagne ? POINTS[nomMode] : 0);
    if (res.champion) pts += 10;                        // gros bonus pour un tournoi gagné
    const xpGagne = res.abandon ? 0 : 10 + pts * 10 + (gagne ? 20 : 0) + Math.floor(res.record / 5) * 5 + (res.type === 'survie' ? Math.floor(res.secs / 10) * 2 : 0) + (res.champion ? 100 : 0);
    partieInfo.pts = pts; partieInfo.xp = xpGagne;
    partieInfo.cauchemar = gagne && !res.abandon && nomMode === 'cauchemar';
    partieInfo.premierCauchemar = partieInfo.cauchemar && !aBattuCauchemar(mesStats());
    const appliquer = s => {
      const xp = (s.xp || 0) + xpGagne;
      const deja = new Set(s.succes || []);
      // jours d'affilée : on compare avec le dernier jour où l'on a joué
      const jour = d0 => `${d0.getFullYear()}-${d0.getMonth() + 1}-${d0.getDate()}`;
      const auj = jour(new Date()), hier = jour(new Date(Date.now() - 864e5));
      const joursSuite = s.dernierJour === auj ? (s.joursSuite || 1) : s.dernierJour === hier ? (s.joursSuite || 0) + 1 : 1;
      const r2 = { ...res, partiesTotal: (s.parties || 0) + 1, joursSuite, pointsTotal: (s.points || 0) + pts };
      const nouveaux = SUCCES.filter(x => !deja.has(x.id) && x.test(r2, xp));
      partieInfo.nouveaux = nouveaux.map(x => x.nom);
      const avant = niveau(s.xp || 0), apres = niveau(xp);
      partieInfo.niveauSup = apres.i > avant.i ? apres.nom : '';
      if (nouveaux.length || partieInfo.niveauSup) setTimeout(() => Son.bonus(), 900);
      return {
        ...s, pseudo: profil.pseudo, ...styleProfil(),
        points: (s.points || 0) + pts,
        victoires: (s.victoires || 0) + (gagne ? 1 : 0),
        defaites: (s.defaites || 0) + (res.type !== 'survie' && !gagne && !res.egalite ? 1 : 0),
        parties: (s.parties || 0) + 1,
        serie: Math.max(s.serie || 0, res.record),
        survie: Math.max(s.survie || 0, res.type === 'survie' ? res.secs : 0),
        chronoMax: Math.max(s.chronoMax || 0, res.type === 'chrono' ? res.marques : 0),
        chronoV: (s.chronoV || 0) + (res.type === 'chrono' && gagne ? 1 : 0),
        tournoi: Math.max(s.tournoi || 0, res.palier || 0),
        tournoisGagnes: (s.tournoisGagnes || 0) + (res.champion ? 1 : 0),
        details: majDetails(s.details, res), historique: majHistorique(s.historique, res),
        xp, succes: [...deja, ...nouveaux.map(x => x.id)], dernierJour: auj, joursSuite,
      };
    };
    if (partage) {
      if (lectureSeule) return;
      enFile(async () => {
        const ligne = await lireMaLigne();
        await dbRef.doc(COLL + '/' + uid).set({ ...appliquer(ligne), maj: Date.now() });
      });
    } else {
      const k = cleLocale(profil.pseudo);
      joueursLocaux[k] = appliquer(joueursLocaux[k] || vierge(profil.pseudo));
      ecrire('pong.joueurs', joueursLocaux);
      afficherProfil();
    }
    if (pts) popup(`+${pts} PT${pts > 1 ? 'S' : ''}`, W / 2, 120, GOLD, 34);
  }

  // Classement partagé entre tous les joueurs du lien, quand la page en ligne le permet
  (() => {
  if (!window.firebase) { elNote.textContent = 'Classement en ligne indisponible pour le moment.'; return; }
  try {
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth(); dbRef = firebase.firestore();
  } catch (e) { return; }
  partage = true; lectureSeule = true;
  const minuteur = setTimeout(() => { elNote.textContent = 'Le classement ne répond pas encore, il s’affichera dès qu’il sera joignable.'; }, 10000);
  dbRef.collection(COLL).onSnapshot(snap => {
    if (!snap.metadata.fromCache) clearTimeout(minuteur);
    classement = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    majInfoCauchemar();
    const moi = uid && classement.find(r => r.id === uid);
    if (moi) for (const [cle] of STYLES) if (moi[cle]) profil[cle] = moi[cle];
    afficherClassement(); afficherProfil();
  }, () => {
    clearTimeout(minuteur);
    elNote.textContent = 'Le classement partagé n’est pas disponible pour le moment.';
  });
  auth.onAuthStateChanged(async user => {
    if (!user) { uid = null; lectureSeule = true; profil.pseudo = ''; afficherProfil(); afficherClassement(); return; }
    let enLigne = null;
    try { const s = await dbRef.doc(COLL + '/' + user.uid).get(); if (s.exists) enLigne = s.data(); } catch (e) { /* hors ligne */ }
    ecrire('jeux.compteCree', true);
    uid = user.uid; lectureSeule = false;
    profil.pseudo = (enLigne && enLigne.pseudo) || pseudoEnAttente || user.displayName || elPseudo.value.replace(/\s+/g, ' ').trim();
    if (enLigne) for (const [cle] of STYLES) if (enLigne[cle]) profil[cle] = enLigne[cle];
    if (!user.displayName && profil.pseudo) user.updateProfile({ displayName: profil.pseudo }).catch(() => {});
    pseudoEnAttente = null;
    enFile(async () => {
      const ligne = await lireMaLigne();
      await dbRef.doc(COLL + '/' + uid).set({ ...ligne, pseudo: profil.pseudo, ...styleProfil(), maj: Date.now() });
    });
    elMsg.textContent = 'Connecté ! Tu peux jouer.';
    afficherProfil(); afficherClassement();
  });
})();

  afficherProfil();
  // =============== SON (synthétisé, aucun fichier) ===============
  const Son = (() => {
    let ac = null, maitre = null, busMus = null, busEff = null, actif = lire('pong.son', true), minuterie = null, pasMus = 0;
    let volMus = lire('pong.volMusique', 70), volEff = lire('pong.volEffets', 80);
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      maitre = ac.createGain(); maitre.gain.value = actif ? .5 : 0; maitre.connect(ac.destination);
      busMus = ac.createGain(); busMus.gain.value = volMus / 70; busMus.connect(maitre);
      busEff = ac.createGain(); busEff.gain.value = volEff / 80; busEff.connect(maitre);
    }
    function bip(freq, duree = .08, type = 'square', vol = .2, glisse = 0, delai = 0, bus = 'eff') {
      if (!ac || !actif) return;
      const t = ac.currentTime + delai, o = ac.createOscillator(), gn = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * glisse), t + duree);
      gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + duree);
      o.connect(gn); gn.connect(bus === 'mus' ? busMus : busEff); o.start(t); o.stop(t + duree + .03);
    }
    function bruit(duree = .5, vol = .3) {
      if (!ac || !actif) return;
      const n = Math.floor(ac.sampleRate * duree), buf = ac.createBuffer(1, n, ac.sampleRate), dta = buf.getChannelData(0);
      for (let i = 0; i < n; i++) dta[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(3000, ac.currentTime); f.frequency.exponentialRampToValueAtTime(120, ac.currentTime + duree);
      gn.gain.value = vol; src.buffer = buf; src.connect(f); f.connect(gn); gn.connect(busEff); src.start();
    }
    // petite musique d'ambiance : arpège doux sur 4 accords
    const ACCORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
    function temps() {
      if (!ac || !actif) return;
      const acc = ACCORDS[Math.floor(pasMus / 16) % 4], i = pasMus % 16;
      bip(acc[i % 3] * (i % 6 < 3 ? 2 : 4), .35, 'sine', .035, 0, 0, 'mus');
      if (i % 8 === 0) bip(acc[0] / 2, 1.2, 'triangle', .06, 0, 0, 'mus');
      pasMus++;
    }
    // Musique « tryhard » du mode Cauchemar : 160 BPM, grosse caisse, basse qui pompe, arpège nerveux.
    // Elle monte en intensité au fil de la partie, et encore plus à la balle de match.
    function souffle(duree, vol, f0, f1, type = 'highpass') {
      if (!ac || !actif) return;
      const n = Math.floor(ac.sampleRate * duree), buf = ac.createBuffer(1, n, ac.sampleRate), dta = buf.getChannelData(0);
      for (let i = 0; i < n; i++) dta[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
      f.type = type; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + duree);
      gn.gain.value = vol; src.buffer = buf; src.connect(f); f.connect(gn); gn.connect(busMus); src.start();
    }
    const GRILLE_C = [[110, 130.8, 164.8], [87.3, 110, 130.8], [98, 123.5, 146.8], [82.4, 103.8, 123.5]]; // La m · Fa · Sol · Mi
    const ARPEGE = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 3, 2, 1, 0, 2];
    let tensionMus = () => 0;
    function tempsCauchemar() {
      if (!ac || !actif) return;
      const i = pasMus % 16, mesure = Math.floor(pasMus / 16), acc = GRILLE_C[mesure % 4], racine = acc[0];
      const montee = Math.min(1, pasMus / 256), tension = tensionMus();   // 0 → 1 au fil de la partie
      if (i % 4 === 0 || (tension > .5 && i === 14) || (mesure % 4 === 3 && i >= 12 && i % 2 === 0)) bip(150, .2, 'sine', .3, .22, 0, 'mus');   // grosse caisse
      if (i === 4 || i === 12) { souffle(.16, .16, 2400, 900, 'bandpass'); bip(190, .08, 'triangle', .08, .6, 0, 'mus'); }   // caisse claire
      souffle(.035, i % 2 ? .05 : .025, 8000, 6000);                                                                     // charleston
      bip(racine * (i % 2 ? 1 : .5), .09, 'sawtooth', .075, 0, 0, 'mus');                                                // basse qui pompe
      if (i === 0) for (const f of acc) bip(f * 2, .32, 'sawtooth', .03, 0, 0, 'mus');                                    // accord au début de la mesure
      if (montee > .25 || mesure % 2) {                                                                                  // arpège nerveux
        const n = ARPEGE[i], f = n === 3 ? acc[0] * 2 : acc[n];
        bip(f * 4, .07, 'square', .02 + montee * .015, 0, 0, 'mus');
      }
      if (tension > .5 && i % 2 === 0) bip(acc[2] * 8, .05, 'square', .012, 0, 0, 'mus');                              // sirène de balle de match
      if (mesure % 8 === 7 && i === 15) souffle(.5, .12, 300, 6000, 'bandpass');                                       // montée avant la reprise
      pasMus++;
    }
    return {
      demarrer: init,
      musique(on, style, tension) {
        clearInterval(minuterie); minuterie = null;
        if (on) {
          init(); pasMus = 0;
          if (style === 'cauchemar') { tensionMus = tension || (() => 0); minuterie = setInterval(tempsCauchemar, 94); }
          else minuterie = setInterval(temps, 190);
        }
      },
      basculer() {
        init(); actif = !actif; ecrire('pong.son', actif);
        if (maitre) maitre.gain.setTargetAtTime(actif ? .5 : 0, ac.currentTime, .05);
        return actif;
      },
      get actif() { return actif; },
      get volumes() { return [volMus, volEff]; },
      reglerVolume(quoi, v) {
        if (quoi === 'mus') { volMus = v; ecrire('pong.volMusique', v); if (busMus) busMus.gain.setTargetAtTime(v / 70, ac.currentTime, .05); }
        else { volEff = v; ecrire('pong.volEffets', v); if (busEff) busEff.gain.setTargetAtTime(v / 80, ac.currentTime, .05); }
      },
      frappe: h => bip(420 + h * 500, .09, 'square', .14, 1.6),
      mur: () => bip(240, .06, 'triangle', .18),
      but: () => { bruit(.6, .35); bip(320, .55, 'sawtooth', .12, .25); },
      bonus: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, .12, 'triangle', .14, 0, i * .06)),
      bouclier: () => { bip(880, .25, 'sine', .2, .5); bip(1320, .2, 'sine', .1, .5, .05); },
      decompte: fin => bip(fin ? 1046 : 660, fin ? .25 : .1, 'sine', .18),
      victoire: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => bip(f, .22, 'square', .1, 0, i * .13)),
      defaite: () => [392, 330, 262, 196].forEach((f, i) => bip(f, .3, 'triangle', .14, 0, i * .18)),
    };
  })();
  const btnSon = $('btnSon');
  function majBtnSon() { btnSon.textContent = Son.actif ? 'Son : activé' : 'Son : coupé'; btnSon.setAttribute('aria-pressed', String(Son.actif)); }
  btnSon.onclick = () => { Son.basculer(); majBtnSon(); };
  majBtnSon();
  const btnBonus = $('btnBonus');
  const AIDES = {
    classique: 'Premier à 11 points · une victoire rapporte des points au classement',
    chrono: '2 minutes : celui qui a marqué le plus de buts gagne · une victoire rapporte des points',
    survie: 'Contre l’IA seulement · 3 vies chacun · enlève ses 3 vies pour gagner · 1 point au classement toutes les 30 secondes tenues',
    tournoi: 'Facile, Normal, Difficile puis Impossible, en 7 points chacun · une défaite et c’est fini · +10 pts si tu gagnes tout',
    fondante: 'Premier à 11 · chaque frappe fait rétrécir la raquette, elle reprend sa taille après chaque but',
    gravite: 'Premier à 11 · la balle tombe comme un vrai objet et rebondit au sol',
    entrainement: 'Pas de score : un canon t’envoie des balles en angle, de plus en plus vite · Échap pour arrêter',
    quatre: 'Une raquette sur chaque côté, 5 vies chacun · le dernier en vie gagne · contre 3 IA',
  };
  function majVariantes() {
    document.querySelectorAll('.var').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.var === variante)));
    $('aideVariante').textContent = AIDES[variante];
    const duo = document.querySelector('[data-mode="duo"]');
    const sansDuo = ['survie', 'entrainement', 'quatre'].includes(variante);
    duo.disabled = sansDuo; duo.style.opacity = sansDuo ? .4 : '';
    $('gridModes').hidden = variante === 'tournoi';
    $('choisisAdv').hidden = variante === 'tournoi';
    $('btnTournoi').hidden = variante !== 'tournoi';
  }
  $('btnTournoi').onclick = () => { tournoiEtape = 0; demarrer(ORDRE_TOURNOI[0]); };
  const btnObstacles = $('btnObstacles');
  function majBtnObstacles() { btnObstacles.textContent = optObstacles ? 'Météorites : activées' : 'Météorites : désactivées'; btnObstacles.setAttribute('aria-pressed', String(optObstacles)); }
  btnObstacles.onclick = () => { optObstacles = !optObstacles; ecrire('pong.obstacles', optObstacles); majBtnObstacles(); };
  optObstacles = lire('pong.obstacles', true);
  majBtnObstacles();
  document.querySelectorAll('.var').forEach(b => b.addEventListener('click', () => { variante = b.dataset.var; ecrire('pong.variante', variante); majVariantes(); }));
  variante = lire('pong.variante', 'classique');
  majVariantes();
  function majBtnBonus() { btnBonus.textContent = optBonus ? 'Bonus : activés' : 'Bonus : désactivés'; btnBonus.setAttribute('aria-pressed', String(optBonus)); }
  btnBonus.onclick = () => { optBonus = !optBonus; ecrire('pong.bonus', optBonus); majBtnBonus(); };
  majBtnBonus();

  $('btnMenu').onclick = () => demanderQuitter();
  function basculerPause() { if (!enJeu || gagnant || enLigne) return; pause = !pause; btnPause.textContent = pause ? 'Reprendre' : 'Pause'; }
  btnPause.onclick = basculerPause;

  // ----- confirmation avant de quitter une partie en cours (Échap ou bouton Menu) -----
  const elConfirme = $('confirmeQuitter');
  let pauseAvantConfirme = false;
  function confirmeOuverte() { return !!elConfirme && !elConfirme.hidden; }
  function demanderQuitter() {
    if (!enJeu || gagnant) { ouvrirMenu(); return; }          // pas de partie en cours : on revient au menu directement
    if (confirmeOuverte()) { fermerConfirme(); return; }      // Échap une 2e fois = on continue
    pauseAvantConfirme = pause;
    if (!pause) basculerPause();
    $('confirmeTexte').textContent = (mode !== MODES.duo && profil.pseudo)
      ? 'Si tu quittes maintenant, la partie sera comptée comme perdue (abandon) dans tes statistiques.'
      : 'Si tu quittes maintenant, la partie en cours sera perdue.';
    for (const k in touches) touches[k] = false;
    elConfirme.hidden = false;
    setTimeout(() => $('btnQuitterNon').focus(), 30);
  }
  function fermerConfirme() {
    elConfirme.hidden = true;
    if (pause && !pauseAvantConfirme) basculerPause();
  }
  $('btnQuitterNon').onclick = fermerConfirme;
  $('btnQuitterOui').onclick = () => { elConfirme.hidden = true; ouvrirMenu(); };

  document.addEventListener('visibilitychange', () => { if (document.hidden && enJeu && !pause && !gagnant) basculerPause(); });

  const touches = {};
  // Commandes : quelle touche fait monter / descendre chaque raquette (modifiables dans Options)
  const COMMANDES_DEF = { j1haut: 'z', j1bas: 's', j2haut: 'arrowup', j2bas: 'arrowdown' };
  let commandes = { ...COMMANDES_DEF };
  const tactile = {};
  function appui(action) {
    const k = commandes[action];
    if (touches[k] || tactile[action]) return true;
    return action === 'j1haut' && k === 'z' && !!touches['w'];    // clavier QWERTY
  }
  // cote 0 = raquette gauche, 1 = droite ; le bonus « commandes inversées » échange haut et bas
  function veutMonter(cote) { const inv = effets[cote] && effets[cote].inverse > 0, j = cote ? 'j2' : 'j1'; return appui(j + (inv ? 'bas' : 'haut')); }
  function veutDescendre(cote) { const inv = effets[cote] && effets[cote].inverse > 0, j = cote ? 'j2' : 'j1'; return appui(j + (inv ? 'haut' : 'bas')); }

  // Boutons tactiles : visibles seulement sur téléphone / tablette, et ils ne réagissent qu'au doigt (pas à la souris).
  const elTactile = $('tactile');
  let ecranTactile = false;
  try { ecranTactile = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches; } catch (e) { /* ignoré */ }
  function majTactile() {
    elTactile.hidden = !(ecranTactile && enJeu);
    $('tactileJ2').hidden = !(mode === MODES.duo);
    elTactile.style.setProperty('--c1', CJ1);
  }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !ecranTactile) { ecranTactile = true; majTactile(); } }, true);
  elTactile.querySelectorAll('button').forEach(b => {
    const k = b.dataset.action;
    const lacher = () => { tactile[k] = false; b.classList.remove('appui'); };
    b.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;          // la souris ne pilote jamais les raquettes
      e.preventDefault();
      tactile[k] = true; b.classList.add('appui');
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* capture indisponible : sans conséquence */ }
    });
    b.addEventListener('pointerup', lacher);
    b.addEventListener('pointercancel', lacher);
    b.addEventListener('lostpointercapture', lacher);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  let attenteTouche = null;   // action en cours de réglage dans Options
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    // fenêtre « Quitter la partie ? » ouverte : seuls Échap, Entrée et Tab agissent
    if (!$('confirmeCauchemar').hidden) {
      if (k === 'escape') { e.preventDefault(); fermerCauchemar(); }
      else if (!['enter', 'tab', ' '].includes(k)) e.preventDefault();
      return;
    }
    if (typeof confirmeOuverte === 'function' && confirmeOuverte()) {
      if (k === 'escape') { e.preventDefault(); fermerConfirme(); }
      else if (!['enter', 'tab', ' '].includes(k)) e.preventDefault();
      return;
    }
    if (attenteTouche) {
      e.preventDefault();
      const action = attenteTouche; attenteTouche = null;
      if (k === 'escape') { afficherOptions(); return; }
      if ([' ', 'm', 'p', 'tab', 'enter'].includes(k)) { afficherOptions('Cette touche sert déjà à autre chose (pause, son, menu…). Choisis-en une autre.'); return; }
      const autre = Object.keys(commandes).find(a => a !== action && commandes[a] === k);
      if (autre) commandes[autre] = commandes[action];          // on échange les deux touches
      commandes[action] = k;
      ecrire('pong.touches', commandes);
      afficherOptions(autre ? 'Touches échangées.' : 'Touche enregistrée.');
      return;
    }
    if (['arrowup', 'arrowdown', ' '].includes(k) && enJeu) e.preventDefault();
    if (k === 'escape') { demanderQuitter(); return; }
    if (k === ' ' && enJeu) { gagnant ? relancer() : basculerPause(); return; }
    if (k === 'm' && !(document.activeElement && document.activeElement.tagName === 'INPUT')) { Son.basculer(); majBtnSon(); return; }
    touches[k] = true;
  });
  addEventListener('keyup', e => { touches[e.key.toLowerCase()] = false; });

  // Les raquettes se jouent uniquement au clavier : la souris ne sert qu'à revenir au menu en fin de partie.
  cv.addEventListener('pointerdown', () => { if (gagnant) { if (tournoiContinue() || enLigne) relancer(); else ouvrirMenu(); } });

  function exploser(x, y, couleur, n, force = 1) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), v = rnd(1, 6) * force;
      particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, dec: .025, c: couleur, t: rnd(1.5, 3.5) });
    }
  }
  function popup(t, x, y, c, taille) { popups.push({ t, x, y, c, taille, vie: 1 }); }

  // chaleur de la balle : 0 = lente, 1 = vitesse max
  const vMaxJeu = () => varianteJeu === 'survie' ? 30 : mode.vMax;
  const chaleur = () => Math.max(0, Math.min(1, (Math.abs(balle.vx) - mode.vInit) / (vMaxJeu() - mode.vInit)));
  function couleurBalle(h) {
    const st = BALLES.find(b => b.id === profil.balle) || BALLES[0];
    if (st.arcenciel) {
      // teinte qui tourne en continu
      const t = (temps * 4) % 360 / 60, x = 1 - Math.abs(t % 2 - 1);
      const [r, gg, bb] = [[1, x, 0], [x, 1, 0], [0, 1, x], [0, x, 1], [x, 0, 1], [1, 0, x]][Math.floor(t) % 6];
      return [r, gg, bb].map(v => Math.round(90 + v * 165));
    }
    return st.base.map((v, i) => Math.round(v + (st.chaud[i] - v) * h));
  }

  function predireY(xCible) {
    const t = (xCible - balle.x) / balle.vx;
    if (t < 0) return H / 2;
    const max = H - B, p = 2 * max;
    let y = (balle.y + balle.vy * t) % p; if (y < 0) y += p;
    if (y > max) y = p - y;
    return y + B / 2;
  }

  function rebond(raq, dir, estIA) {
    let dec = ((balle.y + B / 2) - (raq.y + raq.h / 2)) / (raq.h / 2);
    dec = Math.max(-1, Math.min(1, dec));
    const v = Math.min(Math.abs(balle.vx) * ACCEL, vMaxJeu());
    balle.vx = v * dir; balle.vy = dec * 7.5;
    raq.glow = 1; raq.choc = 1;
    if (varianteJeu === 'fondante') raq.fonte = Math.max(.4, (raq.fonte || 1) * .9);
    if (varianteJeu === 'entrainement') {
      if (dir > 0) scores[0]++;                       // balle renvoyée par toi
      else balle.vy = rnd(-8, 8);                     // le canon renvoie dans un angle au hasard
    }
    partieInfo.rebondMeteore = false;
    const couleur = dir > 0 ? CJ1 : PINK;
    Son.frappe(chaleur());
    const ix = dir > 0 ? raq.x + RAQ_L : raq.x, iy = balle.y + B / 2;
    exploser(ix, iy, couleur, 22);
    anneaux.push({ x: ix, y: iy, r: 6, vie: 1, c: couleur });
    // effets hors du cadre
    jaillir(dir > 0 ? 0 : W, iy, -dir, 0, couleur, 16 + Math.round(chaleur() * 20), .8 + chaleur() * .6);
    lueurCadre(dir > 0 ? rgbaHex(CJ1, .55) : 'rgba(255,79,216,.55)');
    couleurWarp = dir > 0 ? '170,250,255' : '255,180,240';
    vitesseWarp = 1 + chaleur() * 4;
    echanges++;
    if (echanges > record) record = echanges;
    if (echanges % 5 === 0) {
      popup(`SÉRIE x${echanges}`, W / 2, 110, GOLD, 34);
      exploser(W / 2, 110, GOLD, 30, 1.3);
    }
    if (!estIA) nouvelleErreur();
  }
  const touche = r => balle.x < r.x + RAQ_L && balle.x + B > r.x && balle.y < r.y + r.h && balle.y + B > r.y;

  // L'IA se trompe plus quand la balle part en angle ou va vite, et met un moment à réagir.
  let reaction = 0;
  function nouvelleErreur() {
    const amplitude = mode.erreur + mode.errAngle * Math.min(1, Math.abs(balle.vy) / 7.5) + mode.errVitesse * chaleur();
    cibleErr = rnd(-amplitude, amplitude);
    reaction = mode.reaction;
  }
  function ia() {
    if (balle.vx > 0 && reaction > 0) { reaction--; return; }
    let cible;
    if (balle.vx > 0 && (mode.predit || balle.x > W * .45)) {
      cible = (mode.predit && varianteJeu !== 'gravite' ? predireY(d.x - B) : balle.y + B / 2) + cibleErr;
      if (mode.angle) cible += (balle.y < H / 2 ? 1 : -1) * mode.angle * d.h * .4;
    } else cible = H / 2;
    if (effets[1].inverse > 0) cible += Math.sin(temps * .12) * 110;      // l'IA est déboussolée
    const ecart = cible - (d.y + d.h / 2);
    if (Math.abs(ecart) > 4) d.y = borne(d.y + Math.sign(ecart) * Math.min(Math.abs(ecart), mode.iaV), d.h);
  }

  function marquer(cote, yBut, remise = true) {
    // cote : 0 = joueur gauche marque, 1 = joueur droit marque ; remise = false pour une balle en plus
    scores[cote]++; sauterScore(cote);
    const xBut = cote === 1 ? 0 : W, couleur = cote === 1 ? PINK : CJ1;
    Son.but();
    const by = yBut !== undefined ? yBut : balle.y + B / 2;
    exploser(xBut, by, couleur, 70, 1.6);
    anneaux.push({ x: xBut, y: by, r: 10, vie: 1, c: couleur, gros: true });
    jaillir(xBut, by, cote === 1 ? -1 : 1, 0, couleur, 90, 1.6);
    jaillir(W / 2, 0, 0, -1, couleur, 30, 1); jaillir(W / 2, H, 0, 1, couleur, 30, 1);
    ondePage(xBut, by, couleur);
    if (cote === 0 && !enLigne) effetBut(profil.butFx, xBut, by);
    popup('BUT !', W / 2, H / 2 - 95, couleur, 84);
    secousse = CALME ? 0 : 16; flash = 1;
    flashCouleur = cote === 1 ? '255,79,216' : hexRgb(CJ1).join(',');
    lueurCadre(cote === 1 ? 'rgba(255,79,216,.8)' : rgbaHex(CJ1, .8));
    vitesseWarp = 7;
    ecran.classList.remove('but'); void ecran.offsetWidth; ecran.classList.add('but');
    if (!CALME) {
      wrap.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(7px,-5px)' },
                    { transform: 'translate(-4px,3px)' }, { transform: 'translate(0,0)' }], { duration: 380 });
    }
    if (remise) { nouvelleBalle(cote === 1 ? -1 : 1); extras = []; g.fonte = 1; d.fonte = 1; }
    partieInfo.pireEcart = Math.max(partieInfo.pireEcart, scores[1] - scores[0]);
    if (varianteJeu === 'survie') {
      if (cote === 1) { vies--; popup(vies > 0 ? `${vies} VIE${vies > 1 ? 'S' : ''} RESTANTE${vies > 1 ? 'S' : ''}` : 'PLUS DE VIE !', W / 2, H / 2 + 120, PINK, 28); }
      else { viesIA--; popup(viesIA > 0 ? `IA : ${viesIA} VIE${viesIA > 1 ? 'S' : ''}` : 'L’IA N’A PLUS DE VIE !', W / 2, H / 2 + 120, GOLD, 28); }
      if (vies <= 0) gagnant = 'FIN DE LA SURVIE';
      else if (viesIA <= 0) gagnant = 'TU AS GAGNÉ !';
    } else if (['classique', 'tournoi', 'fondante', 'gravite'].includes(varianteJeu)) {
      const but = butsPourGagner();
      if (scores[0] >= but) gagnant = mode === MODES.duo ? 'JOUEUR 1 GAGNE' : 'TU AS GAGNÉ !';
      else if (scores[1] >= but) gagnant = mode === MODES.duo ? 'JOUEUR 2 GAGNE' : (mode === MODES.enligne ? 'TU AS PERDU' : "L’IA GAGNE");
      if (gagnant && varianteJeu === 'tournoi') {
        if (scores[0] >= but) gagnant = tournoiEtape === 3 ? 'CHAMPION DU TOURNOI !' : 'MANCHE GAGNÉE !';
        else gagnant = 'TOURNOI TERMINÉ';
      }
    }
    if (cote === 0 && partieInfo.rebondMeteore) partieInfo.butMeteore = true;
    if (gagnant) finPartie();
  }


  // Espace / appui après une fin de partie : manche suivante du tournoi, ou nouvelle partie
  function relancer() {
    if (enLigne) { quitterDuel(); menu.hidden = false; enJeu = false; aller('vEnLigne'); return; }
    if (varianteJeu === 'tournoi' && dernierRes && dernierRes.gagne && tournoiEtape < 3) { tournoiEtape++; demarrer(ORDRE_TOURNOI[tournoiEtape]); }
    else if (varianteJeu === 'tournoi') { tournoiEtape = 0; demarrer(ORDRE_TOURNOI[0]); }
    else demarrer(nomMode);
  }
  const tournoiContinue = () => varianteJeu === 'tournoi' && dernierRes && dernierRes.gagne && tournoiEtape < 3;

  function finChrono() {
    if (scores[0] > scores[1]) gagnant = mode === MODES.duo ? 'JOUEUR 1 GAGNE' : 'TU AS GAGNÉ !';
    else if (scores[1] > scores[0]) gagnant = mode === MODES.duo ? 'JOUEUR 2 GAGNE' : "L’IA GAGNE";
    else gagnant = 'ÉGALITÉ';
    finPartie();
  }

  function finPartie() {
    effacerEnCours();
    const secs = Math.floor(pasJeu / 60);
    const res = {
      type: varianteJeu, mode: nomMode, secs, record,
      gagne: varianteJeu === 'survie' ? (secs >= 60 || viesIA <= 0) : varianteJeu === 'quatre' ? gagnant === 'TU AS GAGNÉ !' : scores[0] > scores[1],
      egalite: !['survie', 'quatre'].includes(varianteJeu) && scores[0] === scores[1],
      marques: scores[0], encaisses: scores[1], pireEcart: partieInfo.pireEcart,
      bonus: partieInfo.bonus.size, optBonus, bouclier: partieInfo.bouclier, butMeteore: partieInfo.butMeteore,
      etape: tournoiEtape,
      champion: varianteJeu === 'tournoi' && scores[0] > scores[1] && tournoiEtape === 3,
      fini: varianteJeu !== 'tournoi' || scores[0] < scores[1] || tournoiEtape === 3,
      palier: varianteJeu === 'tournoi' ? (scores[0] > scores[1] ? tournoiEtape + 1 : tournoiEtape) : 0,
    };
    dernierRes = res;
    enregistrerResultat(res);
    for (let i = 0; i < 4; i++) setTimeout(() => {
      const c = choisir([CJ1, PINK, GOLD]);
      jaillir(rnd(0, W), 0, 0, -1, c, 40, 1.4); jaillir(rnd(0, W), H, 0, 1, c, 40, 1.4);
    }, i * 250);
  }

  // =============== MÉTÉORITES ET TROU NOIR ===============
  function nouvelAsteroide() {
    const r = rnd(16, 28), vy = rnd(.6, 1.3) * choisir([-1, 1]);
    const forme = Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * 6.283, k: rnd(.78, 1.08) }));
    const crateres = Array.from({ length: 3 }, () => ({ a: rnd(0, 6.28), d: rnd(.1, .5), t: rnd(.12, .22) }));
    asteroides.push({ x: rnd(300, W - 300), y: vy > 0 ? -r - 5 : H + r + 5, r, vy, rot: rnd(0, 6.28), vr: rnd(-.02, .02), forme, crateres, flash: 0 });
  }
  function majObstacles() {
    for (const a of asteroides) { a.y += a.vy; a.rot += a.vr; a.flash *= .9; }
    asteroides = asteroides.filter(a => a.y > -60 && a.y < H + 60);
    if (asteroides.length < 2 && --prochainAst <= 0) { nouvelAsteroide(); prochainAst = Math.round(rnd(300, 620)); }
    if (trouNoir) { if (++trouNoir.age > trouNoir.vie) { trouNoir = null; prochainTrou = Math.round(rnd(1200, 1800)); } }
    else if (--prochainTrou <= 0) trouNoir = { x: rnd(330, W - 330), y: rnd(150, H - 150), age: 0, vie: 540 };
  }
  function collisionAsteroides() {
    const cx = balle.x + B / 2, cy = balle.y + B / 2;
    for (const a of asteroides) {
      const dx = cx - a.x, dy = cy - a.y, dist = Math.hypot(dx, dy);
      if (dist >= a.r + B / 2 || dist === 0) continue;
      const nx = dx / dist, ny = dy / dist, dot = balle.vx * nx + balle.vy * ny;
      if (dot < 0) {
        balle.vx -= 2 * dot * nx; balle.vy -= 2 * dot * ny;
        if (Math.abs(balle.vx) < 3.5) balle.vx = (balle.vx >= 0 ? 1 : -1) * 3.5;   // la balle ne reste jamais coincée à la verticale
        balle.vy = Math.max(-12, Math.min(12, balle.vy));
        a.flash = 1; partieInfo.rebondMeteore = true;
        exploser(a.x + nx * a.r, a.y + ny * a.r, '#b9b2c9', 16); Son.mur();
        reaction = 0; nouvelleErreur();                 // l'IA doit recalculer
      }
      balle.x = a.x + nx * (a.r + B / 2 + .5) - B / 2; balle.y = a.y + ny * (a.r + B / 2 + .5) - B / 2;
    }
  }
  function graviteTrouNoir() {
    if (!trouNoir || trouNoir.age < 30 || trouNoir.age > trouNoir.vie - 30) return;
    const dx = trouNoir.x - (balle.x + B / 2), dy = trouNoir.y - (balle.y + B / 2);
    const d2 = Math.max(dx * dx + dy * dy, 900), f = 1800 / d2, d = Math.sqrt(d2);
    balle.vy = Math.max(-12, Math.min(12, balle.vy + f * dy / d));
    const nvx = balle.vx + f * .3 * dx / d;
    balle.vx = Math.sign(balle.vx) * Math.max(3.5, Math.abs(nvx));
  }
  function dessinerObstacles() {
    if (trouNoir) {
      const t = trouNoir, k = Math.min(1, t.age / 30, (t.vie - t.age) / 30), x = t.x, y = t.y;
      ctx.save(); ctx.globalAlpha = k;
      const lent = ctx.createRadialGradient(x, y, 0, x, y, 110 * k);
      lent.addColorStop(0, 'rgba(0,0,0,.9)'); lent.addColorStop(.25, 'rgba(60,20,90,.55)'); lent.addColorStop(1, 'rgba(60,20,90,0)');
      ctx.fillStyle = lent; ctx.beginPath(); ctx.arc(x, y, 110 * k, 0, 6.29); ctx.fill();
      ctx.translate(x, y); ctx.rotate(temps * .03); ctx.scale(1, .45);
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = ['rgba(255,170,80,.85)', 'rgba(255,90,170,.6)', 'rgba(170,120,255,.45)'][i];
        ctx.lineWidth = 3 - i * .6; ctx.setLineDash([18 + i * 6, 10]); ctx.lineDashOffset = -temps * (1 + i * .4);
        ctx.beginPath(); ctx.arc(0, 0, (34 + i * 9) * k, 0, 6.29); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.restore();
      ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.shadowColor = '#ff9a50'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(x, y, 20 * k, 0, 6.29); ctx.fill(); ctx.restore();
    }
    for (const a of asteroides) {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rot);
      const gr = ctx.createRadialGradient(-a.r * .35, -a.r * .35, 2, 0, 0, a.r * 1.1);
      gr.addColorStop(0, a.flash > .1 ? '#e9e4f5' : '#8b84a0'); gr.addColorStop(1, '#2a2536');
      ctx.fillStyle = gr; ctx.strokeStyle = `rgba(200,190,230,${.35 + a.flash * .6})`; ctx.lineWidth = 1.5;
      ctx.beginPath();
      a.forme.forEach((p, i) => { const px = Math.cos(p.a) * a.r * p.k, py = Math.sin(p.a) * a.r * p.k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(20,16,30,.45)';
      for (const c of a.crateres) { ctx.beginPath(); ctx.arc(Math.cos(c.a) * a.r * c.d, Math.sin(c.a) * a.r * c.d, a.r * c.t, 0, 6.29); ctx.fill(); }
      ctx.restore();
    }
  }

  // =============== EFFETS DE BUT ===============
  let eclairs = [], spirales = [];
  function effetBut(type, x, y) {
    if (type === 'feuartifice') {
      for (let i = 0; i < 5; i++) setTimeout(() => {
        const fx = rnd(150, W - 150), fy = rnd(80, H / 2), c = choisir(['#ff4fd8', '#ffd36e', '#5dff9b', '#3ff0ff', '#ff8a3d']);
        exploser(fx, fy, c, 45, 1.5); anneaux.push({ x: fx, y: fy, r: 4, vie: 1, c });
        if (i % 2 === 0) Son.mur();
      }, i * 170);
    } else if (type === 'eclair') {
      // éclairs qui tombent du haut jusqu'à l'endroit du but
      for (let k = 0; k < 3; k++) {
        const pts = [[x + rnd(-120, 120), 0]];
        while (pts[pts.length - 1][1] < y) { const [px, py] = pts[pts.length - 1]; pts.push([px + rnd(-34, 34) + (x - px) * .15, py + rnd(28, 52)]); }
        pts[pts.length - 1] = [x, y];
        eclairs.push({ pts, vie: 1 });
      }
      flash = 1; flashCouleur = '160,215,255';
    } else if (type === 'trouver') {
      spirales.push({ x: x === 0 ? 60 : W - 60, y, vie: 1, rot: 0 });
    }
  }
  function majEffetsBut() {
    for (const e of eclairs) e.vie -= .045;
    eclairs = eclairs.filter(e => e.vie > 0);
    for (const s2 of spirales) { s2.vie -= .012; s2.rot += .25; }
    spirales = spirales.filter(s2 => s2.vie > 0);
  }
  function dessinerEffetsBut() {
    for (const e of eclairs) {
      ctx.save(); ctx.globalAlpha = Math.max(0, e.vie); ctx.strokeStyle = '#e8f6ff'; ctx.shadowColor = '#7fc8ff'; ctx.shadowBlur = 20; ctx.lineWidth = 3;
      ctx.beginPath(); e.pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); ctx.restore();
    }
    for (const sp of spirales) {
      ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(sp.rot); ctx.globalAlpha = sp.vie;
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = ['#b28cff', '#ff4fd8', '#3ff0ff', '#b28cff', '#ffffff'][i]; ctx.lineWidth = 3 - i * .4;
        ctx.beginPath(); ctx.arc(0, 0, (90 - i * 16) * (0.3 + sp.vie * .7), i, i + 4.2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // =============== OPTIONS ET AIDE ===============
  const nomTouche = k => ({ arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', ' ': 'Espace' })[k] || (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1));
  function majAideTouches() {
    $('aideG').textContent = `${nomTouche(commandes.j1haut)} / ${nomTouche(commandes.j1bas)}`;
    $('aideD').textContent = `${nomTouche(commandes.j2haut)} / ${nomTouche(commandes.j2bas)}`;
  }
  function afficherOptions(message) {
    document.querySelectorAll('.touche').forEach(b => {
      b.classList.toggle('ecoute', attenteTouche === b.dataset.cmd);
      b.textContent = attenteTouche === b.dataset.cmd ? 'Appuie sur une touche…' : nomTouche(commandes[b.dataset.cmd]);
    });
    const [vm, ve] = Son.volumes; $('volMusique').value = vm; $('volEffets').value = ve;
    $('msgOptions').textContent = message || '';
    majAideTouches();
  }
  document.querySelectorAll('.touche').forEach(b => b.addEventListener('click', () => { attenteTouche = b.dataset.cmd; afficherOptions('Appuie sur la nouvelle touche (Échap pour annuler).'); }));
  $('btnToucheDefaut').onclick = () => { commandes = { ...COMMANDES_DEF }; ecrire('pong.touches', commandes); afficherOptions('Touches remises par défaut.'); };
  $('volMusique').addEventListener('input', e => Son.reglerVolume('mus', Number(e.target.value)));
  $('volEffets').addEventListener('input', e => { Son.reglerVolume('eff', Number(e.target.value)); });
  $('volEffets').addEventListener('change', () => { Son.demarrer(); Son.frappe(.5); });
  commandes = { ...COMMANDES_DEF, ...lire('pong.touches', {}) };
  majAideTouches();

  function afficherAide() {
    const grille = $('grilleAide'); grille.textContent = '';
    const section = t => { const h = document.createElement('h3'); h.textContent = t; grille.appendChild(h); };
    const carte = (titre, texte, couleur) => {
      const d0 = document.createElement('div'); d0.className = 'aide-carte';
      const b = document.createElement('b');
      if (couleur) { const i = document.createElement('i'); i.style.setProperty('--c', couleur); b.appendChild(i); }
      b.append(titre); d0.append(b, texte); grille.appendChild(d0);
    };
    section('COMMANDES');
    carte('Joueur 1', `${nomTouche(commandes.j1haut)} pour monter, ${nomTouche(commandes.j1bas)} pour descendre (modifiable dans Options).`);
    carte('Joueur 2', `${nomTouche(commandes.j2haut)} / ${nomTouche(commandes.j2bas)} en mode 2 joueurs.`);
    carte('Pendant la partie', 'Espace : pause · M : couper le son · Échap : revenir au menu. Sur téléphone, les boutons ▲ ▼.');
    section('TYPES DE PARTIE');
    const NOMS = { classique: 'Classique', chrono: 'Contre la montre', survie: 'Survie', tournoi: 'Tournoi', fondante: 'Fondante', gravite: 'Gravité', entrainement: 'Entraînement', quatre: '4 joueurs' };
    for (const [k, t] of Object.entries(AIDES)) carte(NOMS[k], t);
    section('BONUS (ils vont à celui qui a frappé la balle en dernier)');
    const DESC = {
      grande: 'Ta raquette grandit pendant 8 secondes.', mini: 'La raquette adverse rétrécit pendant 8 secondes.',
      lente: 'La balle ralentit pendant 6 secondes.', bouclier: 'Un mur derrière ta raquette bloque le prochain but.',
      multi: 'Deux balles en plus ! Chaque balle qui sort compte un but.', fantome: 'La balle devient presque invisible au milieu du terrain.',
      inverse: 'Les commandes de l’adversaire sont inversées pendant 5 secondes.', aimant: 'La prochaine balle reste collée à ta raquette, puis repart.',
      mur: 'Un mur d’énergie apparaît devant ton but pendant 8 secondes.',
    };
    for (const [k, b] of Object.entries(BONUS)) carte(b.nom.charAt(0) + b.nom.slice(1).toLowerCase(), DESC[k], b.c);
    section('DANS L’ESPACE');
    carte('Météorites', 'Elles traversent le terrain : la balle rebondit dessus. Désactivables dans Jouer.', '#b9b2c9');
    carte('Trou noir', 'Il apparaît parfois et courbe la trajectoire de la balle.', '#ff9a50');
    section('PROGRESSION');
    carte('Points', 'Une victoire rapporte 1 à 5 points selon la difficulté (10 contre le Cauchemar). Les points débloquent couleurs, balles, traînées et effets de but.');
    carte('Niveaux', 'Chaque partie donne de l’expérience. Les niveaux débloquent les thèmes du terrain et les cadres de profil.');
    carte('Succès', `${SUCCES.length} succès à débloquer : retrouve-les dans Profil → Mes succès.`);
  }

  // =============== MODE 4 JOUEURS ===============
  // Toi à gauche, une IA à droite, en haut et en bas. Les coins sont des blocs qui font rebondir.
  // Chaque côté a 5 vies ; un côté éliminé devient un mur. Le dernier en vie gagne.
  const COIN = 70, RAQ_LARGE = 130;
  let q4 = null;
  function initQuatre() {
    q4 = {
      cotes: {
        g: { vies: 5, pos: H / 2 - RAQ_H / 2, c: null, err: 0, nom: 'TOI' },
        d: { vies: 5, pos: H / 2 - RAQ_H / 2, c: PINK, err: 0, nom: 'IA DROITE' },
        h: { vies: 5, pos: W / 2 - RAQ_LARGE / 2, c: GOLD, err: 0, nom: 'IA DU HAUT' },
        b: { vies: 5, pos: W / 2 - RAQ_LARGE / 2, c: '#5dff9b', err: 0, nom: 'IA DU BAS' },
      },
      b: null, att: 60, dernier: '',
    };
    q4Service();
  }
  function q4Service() {
    const a = (Math.floor(rnd(0, 4)) * 90 + 45 + rnd(-18, 18)) * Math.PI / 180, v = mode.vInit;
    q4.b = { x: W / 2 - B / 2, y: H / 2 - B / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v };
    q4.att = 60; traine = [];
    for (const k of 'dhb') q4.cotes[k].err = rnd(-mode.erreur, mode.erreur) * .6;
  }
  const q4Vivant = k => q4.cotes[k].vies > 0;
  function q4Rect(k) {
    const c = q4.cotes[k];
    if (k === 'g') return { x: 34, y: c.pos, w: RAQ_L, h: RAQ_H };
    if (k === 'd') return { x: W - 34 - RAQ_L, y: c.pos, w: RAQ_L, h: RAQ_H };
    if (k === 'h') return { x: c.pos, y: 24, w: RAQ_LARGE, h: RAQ_L };
    return { x: c.pos, y: H - 24 - RAQ_L, w: RAQ_LARGE, h: RAQ_L };
  }
  function q4BougeIA(k) {
    const c = q4.cotes[k], b = q4.b, vert = k === 'd';
    const vient = k === 'd' ? b.vx > 0 : k === 'h' ? b.vy < 0 : b.vy > 0;
    const centre = vert ? (H - RAQ_H) / 2 : (W - RAQ_LARGE) / 2;
    let cible = vient ? (vert ? b.y + B / 2 - RAQ_H / 2 : b.x + B / 2 - RAQ_LARGE / 2) + c.err : centre;
    const v = mode.iaV * .9, ecart = cible - c.pos;
    c.pos += Math.sign(ecart) * Math.min(Math.abs(ecart), v);
    c.pos = vert ? Math.max(COIN, Math.min(H - COIN - RAQ_H, c.pos)) : Math.max(COIN, Math.min(W - COIN - RAQ_LARGE, c.pos));
  }
  function q4Perdu(k) {
    const c = q4.cotes[k]; c.vies--;
    const couleur = k === 'g' ? CJ1 : c.c, b = q4.b;
    exploser(b.x + B / 2, b.y + B / 2, couleur, 60, 1.5); Son.but();
    secousse = CALME ? 0 : 12; flash = 1;
    if (c.vies <= 0) popup(k === 'g' ? 'TU ES ÉLIMINÉ !' : c.nom + ' ÉLIMINÉE', W / 2, H / 2 - 40, couleur, 34);
    else popup(k === 'g' ? 'TU PERDS UNE VIE' : c.nom + ' PERD UNE VIE', W / 2, H / 2 - 40, couleur, 26);
    if (k === 'g') { scores[0] = c.vies; sauterScore(0); }
    scores[1] = 'dhb'.split('').filter(q4Vivant).length;
    const iaEnVie = scores[1];
    if (q4.cotes.g.vies <= 0) { gagnant = 'ÉLIMINÉ !'; finPartie(); return; }
    if (iaEnVie === 0) { gagnant = 'TU AS GAGNÉ !'; finPartie(); return; }
    q4Service();
  }
  function majQuatre() {
    const cg = q4.cotes.g;
    if (veutMonter(0)) cg.pos -= RAQ_V;
    if (veutDescendre(0)) cg.pos += RAQ_V;
    cg.pos = Math.max(COIN, Math.min(H - COIN - RAQ_H, cg.pos));
    for (const k of 'dhb') if (q4Vivant(k)) q4BougeIA(k);
    scores[0] = cg.vies; scores[1] = 'dhb'.split('').filter(q4Vivant).length;
    if (q4.att > 0) { if (q4.att % 20 === 0) Son.decompte(false); if (--q4.att === 0) Son.decompte(true); return; }
    const b = q4.b, pas = Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) / 6);
    for (let i = 0; i < pas; i++) {
      b.x += b.vx / pas; b.y += b.vy / pas;
      // blocs des coins
      for (const [cx, cy] of [[0, 0], [W - COIN, 0], [0, H - COIN], [W - COIN, H - COIN]]) {
        if (b.x < cx + COIN && b.x + B > cx && b.y < cy + COIN && b.y + B > cy) {
          const px = Math.min(b.x + B - cx, cx + COIN - b.x), py = Math.min(b.y + B - cy, cy + COIN - b.y);
          if (px < py) { b.vx = -b.vx; b.x += b.vx > 0 ? px : -px; } else { b.vy = -b.vy; b.y += b.vy > 0 ? py : -py; }
          Son.mur();
        }
      }
      // raquettes et murs des éliminés
      for (const k of 'gdhb') {
        const r = q4Rect(k), vivant = q4Vivant(k);
        const vers = k === 'g' ? b.vx < 0 : k === 'd' ? b.vx > 0 : k === 'h' ? b.vy < 0 : b.vy > 0;
        if (!vers) continue;
        if (!vivant) {
          if (k === 'g' && b.x <= 0) { b.x = 0; b.vx = -b.vx; }
          if (k === 'd' && b.x + B >= W) { b.x = W - B; b.vx = -b.vx; }
          if (k === 'h' && b.y <= 0) { b.y = 0; b.vy = -b.vy; }
          if (k === 'b' && b.y + B >= H) { b.y = H - B; b.vy = -b.vy; }
          continue;
        }
        if (b.x < r.x + r.w && b.x + B > r.x && b.y < r.y + r.h && b.y + B > r.y) {
          const v = Math.min(Math.hypot(b.vx, b.vy) * 1.04, 13);
          if (k === 'g' || k === 'd') {
            const dec = Math.max(-1, Math.min(1, (b.y + B / 2 - (r.y + r.h / 2)) / (r.h / 2)));
            const a = dec * .9, s2 = k === 'g' ? 1 : -1;
            b.vx = s2 * v * Math.cos(a); b.vy = v * Math.sin(a);
            b.x = k === 'g' ? r.x + r.w : r.x - B;
          } else {
            const dec = Math.max(-1, Math.min(1, (b.x + B / 2 - (r.x + r.w / 2)) / (r.w / 2)));
            const a = dec * .9, s2 = k === 'h' ? 1 : -1;
            b.vy = s2 * v * Math.cos(a); b.vx = v * Math.sin(a);
            b.y = k === 'h' ? r.y + r.h : r.y - B;
          }
          if (Math.abs(b.vx) < 1.5) b.vx = (b.vx >= 0 ? 1 : -1) * 1.5;
          if (Math.abs(b.vy) < 1.5) b.vy = (b.vy >= 0 ? 1 : -1) * 1.5;
          q4.dernier = k; Son.frappe(.4);
          exploser(b.x + B / 2, b.y + B / 2, k === 'g' ? CJ1 : q4.cotes[k].c, 14);
          for (const k2 of 'dhb') q4.cotes[k2].err = rnd(-mode.erreur, mode.erreur) * .6 + rnd(-30, 30);
          if (k === 'g') { echanges++; if (echanges > record) record = echanges; }
        }
      }
      if (b.x + B < 0) return q4Perdu('g');
      if (b.x > W) return q4Perdu('d');
      if (b.y + B < 0) return q4Perdu('h');
      if (b.y > H) return q4Perdu('b');
    }
    traine.push({ x: b.x + B / 2, y: b.y + B / 2 }); if (traine.length > 18) traine.shift();
  }
  function dessinerQuatre() {
    ctx.fillStyle = 'rgba(14,10,36,.85)'; ctx.strokeStyle = 'rgba(170,150,255,.45)'; ctx.lineWidth = 2;
    for (const [cx, cy] of [[0, 0], [W - COIN, 0], [0, H - COIN], [W - COIN, H - COIN]]) { ctx.fillRect(cx, cy, COIN, COIN); ctx.strokeRect(cx + 1, cy + 1, COIN - 2, COIN - 2); }
    for (const k of 'gdhb') {
      const c = q4.cotes[k], r = q4Rect(k), couleur = k === 'g' ? CJ1 : c.c;
      if (!q4Vivant(k)) {
        ctx.strokeStyle = 'rgba(160,160,190,.5)'; ctx.lineWidth = 5; ctx.beginPath();
        if (k === 'g') { ctx.moveTo(3, COIN); ctx.lineTo(3, H - COIN); }
        if (k === 'd') { ctx.moveTo(W - 3, COIN); ctx.lineTo(W - 3, H - COIN); }
        if (k === 'h') { ctx.moveTo(COIN, 3); ctx.lineTo(W - COIN, 3); }
        if (k === 'b') { ctx.moveTo(COIN, H - 3); ctx.lineTo(W - COIN, H - 3); }
        ctx.stroke(); continue;
      }
      ctx.save(); ctx.shadowColor = couleur; ctx.shadowBlur = 18; ctx.fillStyle = couleur;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(r.x, r.y, r.w, r.h, 7) : ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.restore();
      // vies de chaque côté
      for (let i = 0; i < c.vies; i++) {
        let x, y;
        if (k === 'g') { x = 14; y = H / 2 - 40 + i * 20; } else if (k === 'd') { x = W - 14; y = H / 2 - 40 + i * 20; }
        else if (k === 'h') { x = W / 2 - 40 + i * 20; y = 10; } else { x = W / 2 - 40 + i * 20; y = H - 10; }
        ctx.fillStyle = couleur; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.29); ctx.fill();
      }
    }
    texte('4 JOUEURS · LE DERNIER EN VIE GAGNE', W / 2, H / 2 + 120, 12, 'rgba(200,200,255,.45)', 500);
    const b = q4.b, [cr, cg, cb] = couleurBalle(0);
    ctx.globalCompositeOperation = 'lighter';
    traine.forEach((t, i) => { const a = i / traine.length; ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * .4})`; ctx.beginPath(); ctx.arc(t.x, t.y, B / 2 * a, 0, 6.29); ctx.fill(); });
    ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.shadowColor = `rgb(${cr},${cg},${cb})`; ctx.shadowBlur = 22; ctx.fillStyle = '#fff6dd';
    ctx.beginPath(); ctx.arc(b.x + B / 2, b.y + B / 2, B / 2, 0, 6.29); ctx.fill(); ctx.restore();
    if (q4.att > 0 && !gagnant) texte(Math.ceil(q4.att / 20), W / 2, H / 2, 54, '#ffffff', 900, 20);
  }
  // le canon du mode entraînement
  function dessinerCanon() {
    const y = d.y + d.h / 2, x = W - 30;
    ctx.save(); ctx.shadowColor = PINK; ctx.shadowBlur = 16;
    ctx.fillStyle = '#2a2340'; ctx.strokeStyle = PINK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 8, y, 22, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 26, y - 8, 30, 16); ctx.strokeRect(x - 26, y - 8, 30, 16);
    ctx.restore();
  }

  // =============== BONUS : aimant, mur, balles en plus ===============
  function aimanter(cote) {
    if (!effets[cote].aimant) return false;
    effets[cote].aimant = false;
    const r = cote === 0 ? g : d;
    colle = { cote, dy: Math.max(6, Math.min(r.h - 6, balle.y + B / 2 - r.y)), t: 45, v: Math.abs(balle.vx) };
    exploser(balle.x + B / 2, balle.y + B / 2, BONUS.aimant.c, 14); popup('AIMANT !', W / 2, H / 2 + 120, BONUS.aimant.c, 26);
    return true;
  }
  const murRect = cote => ({ x: cote === 0 ? 180 : W - 188, y: effets[cote].murY, w: 8, h: 150 });
  function murEnergie(b) {
    for (const cote of [0, 1]) {
      if (effets[cote].mur <= 0) continue;
      const m = murRect(cote), vers = cote === 0 ? b.vx < 0 : b.vx > 0;
      if (!vers) continue;
      if (b.x < m.x + m.w && b.x + B > m.x && b.y < m.y + m.h && b.y + B > m.y) {
        b.vx = -b.vx; b.x = cote === 0 ? m.x + m.w : m.x - B;
        exploser(m.x + m.w / 2, b.y + B / 2, BONUS.mur.c, 12); Son.mur();
        if (b === balle && b.vx > 0) nouvelleErreur();
      }
    }
  }
  function majExtras() {
    for (const e of extras) {
      e.vie--;
      const pas = Math.ceil(Math.max(Math.abs(e.vx), Math.abs(e.vy)) / 8);
      for (let i = 0; i < pas; i++) {
        e.x += e.vx / pas; e.y += e.vy / pas;
        if (e.y <= 0) { e.y = 0; e.vy = Math.abs(e.vy); }
        if (e.y + B >= H) { e.y = H - B; e.vy = -Math.abs(e.vy); }
        for (const [r, dir] of [[g, 1], [d, -1]]) {
          const sens = dir > 0 ? e.vx < 0 : e.vx > 0;
          if (sens && e.x < r.x + RAQ_L && e.x + B > r.x && e.y < r.y + r.h && e.y + B > r.y) {
            const dec = Math.max(-1, Math.min(1, ((e.y + B / 2) - (r.y + r.h / 2)) / (r.h / 2)));
            e.vx = dir * Math.min(Math.abs(e.vx) * 1.04, vMaxJeu()); e.vy = dec * 7.5;
            e.x = dir > 0 ? r.x + RAQ_L : r.x - B; r.glow = 1;
            exploser(e.x + B / 2, e.y + B / 2, BONUS.multi.c, 10); Son.frappe(.3);
          }
        }
        murEnergie(e);
      }
      if (e.x + B < 0 || e.x > W) {
        e.vie = -1;
        if (!gagnant) marquer(e.x > W ? 0 : 1, e.y + B / 2, false);
      }
    }
    extras = extras.filter(e => e.vie > 0);
  }

  // =============== BONUS ===============
  function apparaitreBonus() {
    const types = Object.keys(BONUS);
    orbe = { type: choisir(types), x: rnd(260, W - 260), y: rnd(90, H - 90), r: 22, age: 0 };
  }
  function prendreBonus() {
    // le bonus va au joueur qui a frappé la balle en dernier
    const cote = balle.vx > 0 ? 0 : 1, autre = 1 - cote, b = BONUS[orbe.type];
    if (orbe.type === 'grande') effets[cote].grande = 480;
    if (orbe.type === 'mini') effets[autre].mini = 480;
    if (orbe.type === 'lente') lenteur = 360;
    if (orbe.type === 'bouclier') effets[cote].bouclier = true;
    if (orbe.type === 'multi') {
      // deux balles en plus partent de la balle actuelle
      for (const a of [-.5, .5]) {
        const v = Math.max(mode.vInit, Math.abs(balle.vx));
        extras.push({ x: balle.x, y: balle.y, vx: Math.sign(balle.vx || 1) * v * Math.cos(a), vy: v * Math.sin(a) * 1.4, vie: 600 });
      }
    }
    if (orbe.type === 'fantome') fantome = 300;
    if (orbe.type === 'inverse') effets[autre].inverse = 300;
    if (orbe.type === 'aimant') effets[cote].aimant = true;
    if (orbe.type === 'mur') { effets[cote].mur = 480; effets[cote].murY = rnd(80, H - 230); }
    if (cote === 0) partieInfo.bonus.add(orbe.type);
    const pour = mode === MODES.duo ? (cote === 0 ? 'J1' : 'J2') : (cote === 0 ? (profil.pseudo || 'TOI') : 'IA');
    popup(b.nom, W / 2, H / 2 + 120, b.c, 30);
    popup('pour ' + pour, W / 2, H / 2 + 156, cote === 0 ? CJ1 : PINK, 18);
    exploser(orbe.x, orbe.y, b.c, 40, 1.4);
    anneaux.push({ x: orbe.x, y: orbe.y, r: orbe.r, vie: 1, c: b.c, gros: true });
    jaillir(orbe.x, 0, 0, -1, b.c, 18, .9); jaillir(orbe.x, H, 0, 1, b.c, 18, .9);
    Son.bonus();
    orbe = null; prochainBonus = Math.round(rnd(420, 720));
  }
  function majRaquette(r, ef) {
    if (ef.grande > 0) ef.grande--;
    if (ef.mini > 0) ef.mini--;
    if (ef.inverse > 0) ef.inverse--;
    if (ef.mur > 0) ef.mur--;
    const cible = RAQ_H * (ef.grande > 0 ? 1.6 : 1) * (ef.mini > 0 ? .6 : 1) * (r.fonte || 1);
    const avant = r.h;
    r.h += (cible - r.h) * .15;
    r.y = borne(r.y - (r.h - avant) / 2, r.h);
  }
  function bouclierTouche(cote) {
    effets[cote].bouclier = false;
    if (cote === 0) partieInfo.bouclier = true;
    const x = cote === 0 ? 4 : W - 4, c = BONUS.bouclier.c;
    exploser(x, balle.y + B / 2, c, 40, 1.4);
    anneaux.push({ x, y: balle.y + B / 2, r: 8, vie: 1, c, gros: true });
    jaillir(cote === 0 ? 0 : W, balle.y + B / 2, cote === 0 ? -1 : 1, 0, c, 30, 1.2);
    popup('BOUCLIER !', W / 2, H / 2 + 120, c, 30);
    Son.bouclier();
  }

  function maj() {
    temps++;
    for (const p of particules) { p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy *= .96; p.vie -= p.dec; }
    particules = particules.filter(p => p.vie > 0);
    for (const a of anneaux) { a.r += a.gros ? 9 : 4; a.vie -= a.gros ? .025 : .05; }
    anneaux = anneaux.filter(a => a.vie > 0);
    for (const p of popups) { p.vie -= .018; p.y -= .4; }
    popups = popups.filter(p => p.vie > 0);
    if (secousse > 0) secousse *= .88;
    if (flash > 0) flash -= .035;
    majEffetsBut();
    if (enJeu && enLigne && enLigne.role === 'invite' && !gagnant) { majInvite(); return; }
    if (!enJeu || pause || gagnant) return;
    pasJeu++;
    if (varianteJeu === 'chrono' && pasJeu >= DUREE_CHRONO) { finChrono(); return; }
    if (varianteJeu === 'quatre') { majQuatre(); return; }
    g.glow *= .92; d.glow *= .92; g.choc *= .85; d.choc *= .85;

    majRaquette(g, effets[0]); majRaquette(d, effets[1]);
    if (enLigne) {
      // l'hôte pilote la raquette gauche ; celle de droite suit l'adversaire
      const monte = appui('j1haut') || appui('j2haut'), descend = appui('j1bas') || appui('j2bas');
      if (monte) g.y = borne(g.y - RAQ_V, g.h);
      if (descend) g.y = borne(g.y + RAQ_V, g.h);
      if (enLigne.yAdv !== null) d.y = borne(d.y + Math.max(-RAQ_V * 1.5, Math.min(RAQ_V * 1.5, enLigne.yAdv - d.y)), d.h);
    } else {
    if (veutMonter(0)) g.y = borne(g.y - RAQ_V, g.h);
    if (veutDescendre(0)) g.y = borne(g.y + RAQ_V, g.h);
    }
    if (enLigne) { /* pas d'IA */ } else if (varianteJeu === 'entrainement') {
      d.y = borne(balle.y + B / 2 - d.h / 2, d.h);   // le canon suit toujours la balle
    } else if (mode === MODES.duo) {
      if (veutMonter(1)) d.y = borne(d.y - RAQ_V, d.h);
      if (veutDescendre(1)) d.y = borne(d.y + RAQ_V, d.h);
    } else ia();

    if (enLigne && !enLigne.pret) { attente = 60; return; }   // on attend l'adversaire avant de servir
    if (optBonus && !enLigne && varianteJeu !== 'entrainement') {
      if (orbe) { orbe.age++; if (orbe.age > 720) { orbe = null; prochainBonus = Math.round(rnd(300, 600)); } }
      else if (--prochainBonus <= 0) apparaitreBonus();
    }
    if (optObstacles && !enLigne && varianteJeu !== 'entrainement') majObstacles();

    if (attente > 0) {
      if (attente % 20 === 0) Son.decompte(false);
      attente--;
      if (attente === 0) Son.decompte(true);
      return;
    }
    if (lenteur > 0) lenteur--;
    if (fantome > 0) fantome--;
    majExtras();
    if (colle) {
      // la balle reste collée à la raquette puis repart toute seule
      const r = colle.cote === 0 ? g : d;
      balle.y = borne(r.y + colle.dy - B / 2, B); balle.x = colle.cote === 0 ? r.x + RAQ_L + 1 : r.x - B - 1;
      if (--colle.t <= 0) {
        const v = Math.max(mode.vInit + 1, colle.v);
        const dec = Math.max(-1, Math.min(1, (colle.dy - r.h / 2) / (r.h / 2)));
        balle.vx = (colle.cote === 0 ? 1 : -1) * v; balle.vy = dec * 8;
        colle = null; Son.frappe(.5);
        if (balle.vx > 0) nouvelleErreur();
      }
      return;
    }
    const vitesse = lenteur > 0 ? .55 : 1;
    if (varianteJeu === 'survie') balle.vx = Math.sign(balle.vx) * Math.min(30, Math.abs(balle.vx) * 1.0008);
    graviteTrouNoir();
    if (varianteJeu === 'gravite') balle.vy = Math.min(14, balle.vy + .2);   // la balle tombe

    const pas = Math.ceil(Math.max(Math.abs(balle.vx), Math.abs(balle.vy)) / 8);
    for (let i = 0; i < pas; i++) {
      balle.x += balle.vx * vitesse / pas; balle.y += balle.vy * vitesse / pas;
      if (balle.y <= 0) {
        balle.y = 0; balle.vy = Math.abs(balle.vy); Son.mur();
        exploser(balle.x + B / 2, 0, GOLD, 8); jaillir(balle.x + B / 2, 0, 0, -1, GOLD, 10, .7);
      }
      if (balle.y + B >= H) {
        balle.y = H - B; balle.vy = -Math.abs(balle.vy); Son.mur();
        exploser(balle.x + B / 2, H, GOLD, 8); jaillir(balle.x + B / 2, H, 0, 1, GOLD, 10, .7);
      }
      if (balle.vx < 0 && touche(g)) { rebond(g, 1, false); balle.x = g.x + RAQ_L; if (aimanter(0)) break; }
      else if (balle.vx > 0 && touche(d)) { rebond(d, -1, mode !== MODES.duo); balle.x = d.x - B; if (aimanter(1)) break; }
      murEnergie(balle);
      if (balle.vx < 0 && balle.x <= 4 && effets[0].bouclier) { balle.x = 4; balle.vx = Math.abs(balle.vx); bouclierTouche(0); }
      if (balle.vx > 0 && balle.x + B >= W - 4 && effets[1].bouclier) { balle.x = W - 4 - B; balle.vx = -Math.abs(balle.vx); bouclierTouche(1); }
      if (orbe && Math.hypot(balle.x + B / 2 - orbe.x, balle.y + B / 2 - orbe.y) < orbe.r + B / 2) prendreBonus();
      if (asteroides.length) collisionAsteroides();
    }
    traine.push({ x: balle.x + B / 2, y: balle.y + B / 2 });
    if (traine.length > 22) traine.shift();
    if (profil.trainee === 'etincelles' && Math.random() < .7) {
      particules.push({ x: balle.x + B / 2, y: balle.y + B / 2, vx: -balle.vx * .15 + rnd(-1.5, 1.5), vy: rnd(-1.5, 1.5), vie: 1, dec: .04,
                        c: choisir(['#fff3a0', '#ffd36e', '#ffffff']), t: rnd(1, 2.2) });
    }

    // flammes quand la balle est très rapide
    const h = chaleur();
    if (h > .45 && Math.random() < h) {
      const [r, gg, bb] = couleurBalle(h);
      particules.push({ x: balle.x + B / 2 + rnd(-3, 3), y: balle.y + B / 2 + rnd(-3, 3), vx: -balle.vx * .08 + rnd(-.6, .6),
                        vy: rnd(-.8, .8), vie: 1, dec: .05, c: `rgb(${r},${gg},${bb})`, t: rnd(2, 4) });
    }

    if (varianteJeu === 'entrainement') {
      if (balle.x + B < 0) {
        scores[1]++; sauterScore(1); Son.mur();
        popup('RATÉ', W / 2, H / 2 - 60, PINK, 40);
        exploser(0, balle.y + B / 2, PINK, 30);
        nouvelleBalle(-1); attente = 30;
      }
      return;
    }
    if (balle.x + B < 0) marquer(1);
    else if (balle.x > W) marquer(0);
  }

  function texte(t, x, y, taille, couleur, poids = 700, lueur = 0) {
    ctx.font = `${poids} ${taille}px Orbitron, "Arial Black", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = couleur; ctx.shadowBlur = lueur;
    ctx.fillStyle = couleur; ctx.fillText(t, x, y);
    ctx.shadowBlur = 0;
  }

  function raquette(r, couleur, dir) {
    ctx.shadowColor = couleur; ctx.shadowBlur = 18 + r.glow * 35;
    const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(.5, couleur); grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    // la raquette recule et s'écrase un peu au choc
    const ecrase = r.choc * 5;
    const x = r.x - dir * r.choc * 6, y = r.y - ecrase, w = RAQ_L, hh = r.h + ecrase * 2, k = 7;
    ctx.beginPath();
    ctx.moveTo(x + k, y); ctx.arcTo(x + w, y, x + w, y + hh, k); ctx.arcTo(x + w, y + hh, x, y + hh, k);
    ctx.arcTo(x, y + hh, x, y, k); ctx.arcTo(x, y, x + w, y, k); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
  }

  function icone(type, x, y, c) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    if (type === 'grande') {
      ctx.fillRect(-3, -9, 6, 18);
      ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(0, -15); ctx.lineTo(6, -9); ctx.moveTo(-6, 9); ctx.lineTo(0, 15); ctx.lineTo(6, 9); ctx.stroke();
    } else if (type === 'mini') {
      ctx.fillRect(-3, -5, 6, 10);
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(0, -9); ctx.lineTo(6, -15); ctx.moveTo(-6, 15); ctx.lineTo(0, 9); ctx.lineTo(6, 15); ctx.stroke();
    } else if (type === 'lente') {
      ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(-8, 12); ctx.lineTo(8, 12); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, 9); ctx.lineTo(4, 9); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    } else if (type === 'multi') {
      for (const [x2, y2] of [[0, -8], [-8, 6], [8, 6]]) { ctx.beginPath(); ctx.arc(x2, y2, 4.5, 0, 6.29); ctx.fill(); }
    } else if (type === 'fantome') {
      ctx.beginPath(); ctx.arc(0, -3, 9, Math.PI, 0); ctx.lineTo(9, 11); ctx.lineTo(4.5, 7); ctx.lineTo(0, 11); ctx.lineTo(-4.5, 7); ctx.lineTo(-9, 11); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-3.5, -3, 1.8, 0, 6.29); ctx.arc(3.5, -3, 1.8, 0, 6.29); ctx.fill();
    } else if (type === 'inverse') {
      ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(-5, -10); ctx.moveTo(-10, -5); ctx.lineTo(-5, -11); ctx.lineTo(0, -5);
      ctx.moveTo(5, -12); ctx.lineTo(5, 10); ctx.moveTo(0, 5); ctx.lineTo(5, 11); ctx.lineTo(10, 5); ctx.stroke();
    } else if (type === 'aimant') {
      ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -1, 8, Math.PI, 0, false); ctx.lineTo(8, 10); ctx.moveTo(-8, -1); ctx.lineTo(-8, 10); ctx.stroke();
    } else if (type === 'mur') {
      ctx.lineWidth = 2;
      for (const yy of [-10, -3, 4]) ctx.strokeRect(-9, yy, 18, 7);
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -3); ctx.moveTo(-4, -3); ctx.lineTo(-4, 4); ctx.moveTo(4, -3); ctx.lineTo(4, 4); ctx.moveTo(0, 4); ctx.lineTo(0, 11); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(10, -8); ctx.lineTo(9, 3); ctx.quadraticCurveTo(6, 10, 0, 14);
      ctx.quadraticCurveTo(-6, 10, -9, 3); ctx.lineTo(-10, -8); ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  }
  function dessinerBonus() {
    // murs d'énergie
    for (const cote of [0, 1]) {
      if (effets[cote].mur <= 0) continue;
      const m = murRect(cote), c = BONUS.mur.c, k = Math.min(1, effets[cote].mur / 40);
      ctx.save(); ctx.globalAlpha = .4 + .5 * k; ctx.shadowColor = c; ctx.shadowBlur = 16;
      ctx.fillStyle = rgbaHex(c, .35); ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(m.x, m.y, m.w, m.h); ctx.restore();
    }
    // boucliers actifs
    for (const cote of [0, 1]) {
      if (!effets[cote].bouclier) continue;
      const x = cote === 0 ? 4 : W - 4, c = BONUS.bouclier.c;
      ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 18; ctx.strokeStyle = c;
      ctx.globalAlpha = .55 + Math.sin(temps * .12) * .25; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, H - 6); ctx.stroke(); ctx.restore();
    }
    // bonus sur le terrain
    if (orbe) {
      const b = BONUS[orbe.type], f = orbe.age > 600 ? (Math.floor(orbe.age / 6) % 2 ? .35 : 1) : 1;
      const apparition = Math.min(1, orbe.age / 20), r = orbe.r * apparition * (1 + Math.sin(temps * .1) * .06);
      ctx.save(); ctx.globalAlpha = f;
      const halo = ctx.createRadialGradient(orbe.x, orbe.y, 0, orbe.x, orbe.y, r * 2.2);
      halo.addColorStop(0, rgbaHex(b.c, .45)); halo.addColorStop(1, rgbaHex(b.c, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(orbe.x, orbe.y, r * 2.2, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(8,6,24,.85)'; ctx.beginPath(); ctx.arc(orbe.x, orbe.y, r, 0, 6.29); ctx.fill();
      ctx.strokeStyle = b.c; ctx.lineWidth = 2.5; ctx.shadowColor = b.c; ctx.shadowBlur = 14;
      ctx.setLineDash([10, 6]); ctx.lineDashOffset = -temps * .8;
      ctx.beginPath(); ctx.arc(orbe.x, orbe.y, r, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      if (apparition >= 1) icone(orbe.type, orbe.x, orbe.y, b.c);
      ctx.restore();
    }
    // effets actifs, affichés en bas de chaque côté
    for (const cote of [0, 1]) {
      const ef = effets[cote], liste = [];
      if (ef.grande > 0) liste.push(['grande', ef.grande]);
      if (ef.mini > 0) liste.push(['mini', ef.mini]);
      if (ef.bouclier) liste.push(['bouclier', 0]);
      if (ef.inverse > 0) liste.push(['inverse', ef.inverse]);
      if (ef.aimant) liste.push(['aimant', 0]);
      if (ef.mur > 0) liste.push(['mur', ef.mur]);
      if (cote === 0 && lenteur > 0) liste.push(['lente', lenteur]);
      if (cote === 0 && fantome > 0) liste.push(['fantome', fantome]);
      liste.forEach(([type, t], i) => {
        const x = cote === 0 ? 70 + i * 74 : W - 70 - i * 74, y = H - 24, c = BONUS[type].c;
        ctx.fillStyle = 'rgba(8,6,24,.75)'; ctx.fillRect(x - 32, y - 14, 64, 28);
        ctx.strokeStyle = rgbaHex(c, .7); ctx.lineWidth = 1; ctx.strokeRect(x - 32, y - 14, 64, 28);
        ctx.save(); ctx.translate(x - 16, y); ctx.scale(.7, .7); icone(type, 0, 0, c); ctx.restore();
        texte(t ? Math.ceil(t / 60) + 's' : '✓', x + 10, y + 1, 13, c, 700);
      });
    }
  }

  function dessin() {
    dessinerFond();
    ctx.save();
    if (secousse > .3) ctx.translate(rnd(-secousse, secousse), rnd(-secousse, secousse));

    if (enJeu && varianteJeu === 'quatre') dessinerQuatre();
    else if (enJeu) {
      ctx.strokeStyle = 'rgba(170,150,255,.35)'; ctx.lineWidth = 2; ctx.setLineDash([12, 14]);
      ctx.lineDashOffset = -temps * .5;
      ctx.beginPath(); ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10); ctx.stroke(); ctx.setLineDash([]);
      const pulse = 70 + Math.sin(temps * .05) * 4;
      ctx.strokeStyle = 'rgba(170,150,255,.2)'; ctx.beginPath(); ctx.arc(W / 2, H / 2, pulse, 0, 6.29); ctx.stroke();
      texte(mode.nom, W / 2, H - 22, 13, 'rgba(200,200,255,.55)', 500);

      dessinerObstacles();
      const invite = enLigne && enLigne.role === 'invite';
      raquette(g, invite ? PINK : CJ1, -1);
      if (varianteJeu === 'entrainement') dessinerCanon();
      else raquette(d, invite ? CJ1 : PINK, 1);
      if (enLigne && !enLigne.pret) texte('En attente de ton adversaire…', W / 2, H / 2 + 60, 18, GOLD, 700, 12);
      dessinerBonus();
      if (varianteJeu === 'survie') {
        texte('VIES', 40, 26, 12, MUTED, 500);
        for (let i = 0; i < 3; i++) {
          const x = 72 + i * 20, y = 26, plein = i < vies;
          ctx.fillStyle = plein ? CJ1 : 'rgba(255,255,255,.12)';
          if (plein) { ctx.shadowColor = CJ1; ctx.shadowBlur = 10; }
          ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
        }
        texte('IA', W - 40, 26, 12, MUTED, 500);
        for (let i = 0; i < 3; i++) {
          const x = W - 72 - i * 20, y = 26, plein = i < viesIA;
          ctx.fillStyle = plein ? PINK : 'rgba(255,255,255,.12)';
          if (plein) { ctx.shadowColor = PINK; ctx.shadowBlur = 10; }
          ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
        }
      }
      const NOMS_VAR = { fondante: 'RAQUETTE FONDANTE', gravite: 'GRAVITÉ', entrainement: 'ENTRAÎNEMENT · ÉCHAP POUR ARRÊTER' };
      if (NOMS_VAR[varianteJeu]) texte(NOMS_VAR[varianteJeu], W / 2, 24, 12, GOLD, 700);
      else if (varianteJeu === 'tournoi') texte(`TOURNOI · MANCHE ${tournoiEtape + 1} / 4 · EN 7 POINTS`, W / 2, 24, 12, GOLD, 700);
      else if (varianteJeu !== 'classique') texte(varianteJeu === 'chrono' ? 'CONTRE LA MONTRE' : 'SURVIE', W / 2, 24, 12, GOLD, 700);

      // anneaux de choc
      for (const a of anneaux) {
        ctx.globalAlpha = a.vie; ctx.strokeStyle = a.c; ctx.lineWidth = (a.gros ? 6 : 3) * a.vie + .5;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.29); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // balles en plus (multiballe)
      for (const e of extras) {
        const ex = e.x + B / 2, ey = e.y + B / 2, k = Math.min(1, e.vie / 60);
        ctx.save(); ctx.globalAlpha = k; ctx.shadowColor = BONUS.multi.c; ctx.shadowBlur = 18; ctx.fillStyle = '#ffe2c4';
        ctx.beginPath(); ctx.arc(ex, ey, B / 2, 0, 6.29); ctx.fill(); ctx.restore();
      }
      // balle fantôme : presque invisible au milieu du terrain
      const visible = fantome > 0 && balle.x > 150 && balle.x < W - 150 ? .07 : 1;
      ctx.save(); ctx.globalAlpha = visible;
      // traînée + balle qui chauffe
      const h = chaleur(), [cr, cg, cb] = couleurBalle(h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < traine.length; i++) {
        const t = traine[i], a = i / traine.length;
        if (profil.trainee === 'arcenciel') ctx.fillStyle = `hsla(${(temps * 6 + i * 18) % 360},100%,62%,${a * .55})`;
        else if (profil.trainee === 'fumee') ctx.fillStyle = `rgba(150,145,170,${a * .22})`;
        else ctx.fillStyle = `rgba(${cr},${cg},${cb},${a * (.35 + h * .3)})`;
        const rayon = profil.trainee === 'fumee' ? (B / 2) * (1.8 - a) * 1.4 : (B / 2) * a * (1 + h * .6);
        ctx.beginPath(); ctx.arc(t.x, t.y, rayon, 0, 6.29); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      const bx = balle.x + B / 2, by = balle.y + B / 2, rh = 34 + h * 20;
      const halo = ctx.createRadialGradient(bx, by, 0, bx, by, rh);
      halo.addColorStop(0, `rgba(${cr},${cg},${cb},.6)`); halo.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(bx, by, rh, 0, 6.29); ctx.fill();
      ctx.shadowColor = `rgb(${cr},${cg},${cb})`; ctx.shadowBlur = 20 + h * 20; ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(bx, by, B / 2, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
      if (lenteur > 0) {
        ctx.strokeStyle = rgbaHex(BONUS.lente.c, .7); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 14 + Math.sin(temps * .2) * 3, 0, 6.29); ctx.stroke();
      }
      ctx.restore();
      if (colle) {
        ctx.strokeStyle = rgbaHex(BONUS.aimant.c, .8); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 11 + (colle.t % 10) * .6, 0, 6.29); ctx.stroke();
      }

      if (attente > 0 && !gagnant) {
        const n = Math.ceil(attente / 20), f = (attente % 20) / 20;
        ctx.globalAlpha = .4 + f * .6;
        texte(n, W / 2, H / 2, 40 + f * 30, '#ffffff', 900, 20);
        ctx.globalAlpha = 1;
      }
    }

    dessinerEffetsBut();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particules) {
      ctx.globalAlpha = p.vie; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.t * p.vie, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';


    if (enJeu && pause) {
      ctx.fillStyle = 'rgba(4,3,14,.55)'; ctx.fillRect(0, 0, W, H);
      texte('PAUSE', W / 2, H / 2, 64, FG, 900, 30);
    }
    if (enJeu && gagnant) {
      ctx.fillStyle = 'rgba(4,3,14,.6)'; ctx.fillRect(0, 0, W, H);
      const c = gagnant === 'ÉGALITÉ' || gagnant.startsWith('FIN') || gagnant === 'ÉLIMINÉ !' || gagnant.startsWith('CHAMPION') ? GOLD
              : (gagnant.includes('IA') || gagnant.includes('2') || gagnant === 'TOURNOI TERMINÉ' || gagnant === 'TU AS PERDU' ? PINK : CJ1);
      const secs = Math.floor(pasJeu / 60), duree = `${Math.floor(secs / 60)} min ${String(secs % 60).padStart(2, '0')} s`;
      if (partieInfo.cauchemar) { // célébration : feu d'artifice violet et récompenses
        const gl = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 420); gl.addColorStop(0, 'rgba(176,74,255,.35)'); gl.addColorStop(1, 'rgba(176,74,255,0)');
        ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
        if (!CALME && temps % 18 === 0) exploser(rnd(120, W - 120), rnd(60, H / 2 - 40), ['#b04aff', '#ff4fd8', '#f3e2ff', '#3ff0ff'][Math.floor(rnd(0, 4))], 40, 1.6);
        texte('TU AS BRISÉ LE CAUCHEMAR !', W / 2, H / 2 - 120, 30, '#e9c8ff', 900, 40);
      }
      texte(gagnant, W / 2, H / 2 - 60, gagnant.length > 16 ? 40 : 50, c, 900, 35);
      texte(varianteJeu === 'survie' ? (viesIA <= 0 ? `IA éliminée en ${duree}` : `Tu as tenu ${duree}`)
            : varianteJeu === 'quatre' ? (gagnant === 'ÉLIMINÉ !' ? `Éliminé après ${duree}` : `Dernier en vie après ${duree}`)
            : `${scores[0]}  –  ${scores[1]}   ·   ${duree}`, W / 2, H / 2, 26, FG, 500);
      texte(`Plus longue série : ${record} échange${record > 1 ? 's' : ''}` + (partieInfo.xp ? `   ·   +${partieInfo.xp} XP` : ''), W / 2, H / 2 + 36, 16, GOLD, 500);
      let ly = H / 2 + 70;
      if (partieInfo.premierCauchemar) {
        texte('☠ NOUVEAU TITRE : BRISEUR DE CAUCHEMAR ☠', W / 2, ly, 18, '#e9c8ff', 900, 24); ly += 26;
        texte('Débloqué : fond Cauchemar · cadre Cauchemar · raquette et balle exclusives (dans ton profil)', W / 2, ly, 13, '#d9a8ff', 600, 10); ly += 26;
      } else if (partieInfo.cauchemar) { texte('Encore une victoire contre le Cauchemar !', W / 2, ly, 15, '#e9c8ff', 700, 14); ly += 24; }
      if (partieInfo.niveauSup) { texte(`NIVEAU SUPÉRIEUR : ${partieInfo.niveauSup}`, W / 2, ly, 18, '#5dff9b', 900, 16); ly += 28; }
      for (const n of partieInfo.nouveaux.slice(0, 3)) { texte(`★ Succès débloqué : ${n}`, W / 2, ly, 15, GOLD, 700, 10); ly += 24; }
      if (partieInfo.nouveaux.length > 3) { texte(`et ${partieInfo.nouveaux.length - 3} autre${partieInfo.nouveaux.length > 4 ? 's' : ''}…`, W / 2, ly, 13, GOLD, 500); ly += 22; }
      if (varianteJeu === 'tournoi' && dernierRes && !dernierRes.champion) {
        const etapeAtteinte = dernierRes.palier;
        texte(tournoiContinue() ? `Prochain adversaire : ${MODES[ORDRE_TOURNOI[tournoiEtape + 1]].nom}` : `Tournoi terminé à l’étape ${etapeAtteinte} / 4`,
              W / 2, ly, 16, tournoiContinue() ? '#5dff9b' : MUTED, 700); ly += 26;
      }
      const consigne = enLigne ? (ecranTactile ? 'Touche le terrain pour revenir au salon' : 'Espace pour revenir au salon')
                     : tournoiContinue() ? (ecranTactile ? 'Touche le terrain pour continuer' : 'Espace pour continuer le tournoi · Échap pour le menu')
                                         : (ecranTactile ? 'Touche le terrain pour revenir au menu' : 'Espace pour rejouer · clic pour le menu');
      texte(consigne, W / 2, Math.max(ly + 12, H / 2 + 110), 15, MUTED, 500);
      if (temps % 6 === 0) exploser(rnd(100, W - 100), rnd(80, H - 80), choisir([CJ1, PINK, GOLD]), 14);
      if (temps % 40 === 0) jaillir(rnd(0, W), rnd(0, H), choisir([-1, 1]), 0, choisir([CJ1, PINK, GOLD]), 25, 1.2);
    }
    for (const p of popups) {
      const e = 1 + (1 - p.vie) * .4 + (p.vie > .9 ? (p.vie - .9) * 4 : 0);
      ctx.globalAlpha = Math.min(1, p.vie * 1.6);
      texte(p.t, p.x, p.y, p.taille * e, p.c, 900, 30);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(${flashCouleur},${flash * .18})`; ctx.fillRect(0, 0, W, H); }
  }

  // Boucle à pas fixe (60 pas/s) : même vitesse sur un écran 60 Hz ou 120 Hz
  const PAS = 1000 / 60;
  let dernier = 0, reserve = 0, dernierSec = -1;
  function boucle(ts) {
    try {
      if (!dernier) dernier = ts;
      reserve += Math.min(ts - dernier, 100); dernier = ts;
      while (reserve >= PAS) { maj(); reserve -= PAS; }
      if (enLigne) synchroDuel();
      dessin(); dessinerEspace();
      const sec = Math.floor(pasJeu / 60);
      if (sec !== dernierSec || temps % 10 === 0) { majHud(); dernierSec = sec; }
    } catch (err) { console.error(err); }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
})();
