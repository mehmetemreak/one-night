(() => {
  const U = FILM.U, E = U.ease, S = U.span, R = U.rand, TAU = Math.PI * 2, L = U.lerp;
  const NIGHT = '#150d2e', PLUM = '#33215f', LAV = '#b9a4ee', LAVD = '#7d64c4', CREAM = '#f7efd8', GOLD = '#e5ab32', GOLDL = '#f8d777', BROWN = '#5a3a12';
  const mix = (t, k) => { let v = k[0][1]; for (let i = 1; i < k.length; i++) v = L(v, k[i][1], E(S(t, k[i - 1][0], k[i][0]))); return v; };

  // the horn: one long pipe, sampled every 8 px, cut in pieces so that crossings overlap properly
  const pipe = [], cuts = [0];
  const line = (x0, x1, y) => { const n = Math.round(Math.abs(x1 - x0) / 8); for (let i = 0; i < n; i++) pipe.push([L(x0, x1, i / n), y]); };
  const loop = (cx, cy, r, a0, a1) => { const n = Math.round(Math.abs(a1 - a0) * r / 8); for (let i = 0; i < n; i++) { const a = L(a0, a1, i / n); pipe.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); if (i === n >> 1) cuts.push(pipe.length); } };
  line(1090, 900, 450); loop(900, 310, 140, Math.PI / 2, Math.PI * 2.5); line(900, 690, 450);
  loop(690, 548, 98, -Math.PI / 2, -Math.PI * 2.5); line(690, 545, 450); loop(545, 372, 78, Math.PI / 2, Math.PI * 2.5); line(545, 492, 450); cuts.push(pipe.length);
  const N = pipe.length - 1, JAM = N - 20;
  const at = s => { s = U.clamp(s, 0, N); const i = Math.min(N - 1, Math.floor(s)), k = s - i; return [L(pipe[i][0], pipe[i + 1][0], k), L(pipe[i][1], pipe[i + 1][1], k)]; };

  const where = t => mix(t, [[2.5, -6], [3.1, N * .43], [3.25, N * .42], [3.9, JAM], [4, JAM], [5.95, JAM + 3], [6, JAM + 4]]) + (t > 4 && t < 6 ? Math.sin(t * 70) * .35 * S(t, 4, 6) : 0);
  const press = t => t < 6 ? Math.max(mix(t, [[2.4, 0], [2.7, .3], [3.15, .06], [3.45, .34], [4, .14]]), mix(t, [[4, .14], [4.5, .46], [4.7, .38], [5.2, .72], [5.4, .64], [5.95, 1]])) : Math.exp(-(t - 6) * 11);
  const MOUTH = t => [1146 - 44 * mix(t, [[1.9, 0], [2.3, 1], [6, 1], [6.25, -1.1], [8, -.6]]), 448 + 34 * S(t, 6.1, 6.6)];

  function dot(t) {
    if (t < 1.1) { const h = t < .5 ? t / .5 : (t - .5) / .5; return { x: L(800, 985, Math.min(1, t)), y: 700 - (t < 1 ? Math.sin(h * Math.PI) * (t < .5 ? 74 : 48) : 0) }; }
    if (t < 1.36) { const m = MOUTH(t), k = E(S(t, 1.14, 1.34)); return { x: L(985, m[0] + 26, k), y: L(700, m[1], k), r: 24 }; }
    if (t < 2.52) return { x: 1130, y: 450, hidden: true };
    if (t < 6) { const p = at(where(t)); return { x: p[0], y: p[1], r: 24 }; }
    if (t < 6.12) { const k = (t - 6) / .12, p = at(L(JAM + 4, N, k)); return { x: L(p[0], 420, k * k), y: p[1], sx: 1 + .5 * k, sy: 1 - .2 * k }; }
    if (t < 6.45) { const k = 1 - (1 - (t - 6.12) / .33) ** 2; return { x: L(420, 118, k), y: 450 - 270 * k, sx: 1.5 - .5 * k, sy: .8 + .2 * k, rot: .72 * (1 - k * k * k) }; }
    const k = (t - 6.45) / 1.55; return { x: 118 + 82 * E(k) + Math.sin(k * Math.PI * 2) * 62, y: L(180, 450, k * k * .35 + k * .65) };
  }

  const speck = []; for (let i = 0; i < 700; i++) speck.push([R(i) * 1600, R(i + 1000) * 900, 1 + R(i + 2000) * 2]);
  function stage(c, t) {
    const gust = t > 6 ? Math.exp(-(t - 6) * 1.3) : 0;
    c.fillStyle = PLUM; c.fillRect(0, 0, 1600, 760);
    for (let i = -1; i < 17; i++) { // curtain folds
      const far = Math.exp(-i * .13), sway = gust * 95 * far * Math.sin((t - 6) * 9 - i * .5) + Math.sin(t * .8 + i) * 4, x = i * 100, g = c.createLinearGradient(x, 0, x + 100, 0);
      g.addColorStop(0, '#24164a'); g.addColorStop(.45, '#5a3d9c'); g.addColorStop(.75, '#46307f'); g.addColorStop(1, '#24164a'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 101, 0); c.quadraticCurveTo(x + 101, 420, x + 101 - sway, 738); c.quadraticCurveTo(x + 50 - sway, 754, x - sway, 738); c.quadraticCurveTo(x, 420, x, 0); c.fill();
    }
    const dim = mix(t, [[4, 0], [5.9, .5], [6, 0], [8, 0]]); if (dim > 0) { c.fillStyle = `rgba(16,8,40,${dim})`; c.fillRect(0, 0, 1600, 760); }
    let g = c.createLinearGradient(0, 730, 0, 900); g.addColorStop(0, '#4b3485'); g.addColorStop(1, NIGHT); c.fillStyle = g; c.fillRect(0, 724, 1600, 176);
    g = c.createLinearGradient(1180, 0, 1000, 760); g.addColorStop(0, 'rgba(240,225,255,.42)'); g.addColorStop(1, 'rgba(240,225,255,.10)'); c.fillStyle = g; c.beginPath(); c.moveTo(1260, -20); c.lineTo(1330, -20); c.lineTo(1570, 760); c.lineTo(560, 760); c.fill();
    c.fillStyle = 'rgba(225,205,255,.2)'; c.beginPath(); c.ellipse(1065, 762, 505, 34, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(240,225,255,.13)'; c.beginPath(); for (const [x, y, r] of speck) c.rect(x, y, r, r); c.fill();
  }

  function horn(c, t) {
    const p = press(t), inside = t > 2.52 && t < 6, s0 = inside ? where(t) : -99, kick = t > 6 ? Math.sin((t - 6) * 40) * Math.exp(-(t - 6) * 6) : 0, sh = t > 4 && t < 6 ? Math.sin(t * 80) * 2.4 * S(t, 4.4, 6) : 0;
    const wave = t > 6 ? (t - 6) * 900 : -99;
    const w = i => 19 + (i < s0 || t > 6 ? p * 15 : 0) + (inside ? 14 * Math.exp(-(((i - s0) / 3.6) ** 2)) : 0) + (t > 6 ? 0 : 0);
    // bell
    const fl = 1 + (t > 6 ? kick * .35 + .25 * Math.exp(-(t - 6) * 3) : p * .05);
    c.save(); c.translate(0, sh);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const a = Math.max(0, cuts[k] - 1), b = Math.min(N, cuts[k + 1] + 1);
      const pass = (col, f, dx, dy, ex) => { c.fillStyle = col; c.beginPath(); for (let i = a; i <= b; i++) { const q = pipe[i], r = w(i) * f + ex; c.moveTo(q[0] + dx + r, q[1] + dy); c.arc(q[0] + dx, q[1] + dy, r, 0, TAU); } c.fill(); };
      pass(BROWN, 1, 0, 0, 5); pass('#b87a1e', 1, 0, 0, 0); pass(GOLD, .78, -2, -3.5, 0); pass(GOLDL, .34, -4, -8, 0);
    }
    const bell = h => { c.beginPath(); c.moveTo(512, 450 - 19); c.bezierCurveTo(455, 450 - 22, 425, 450 - h * .45, 398, 450 - h); c.quadraticCurveTo(372, 450, 398, 450 + h); c.bezierCurveTo(425, 450 + h * .45, 455, 472, 512, 469); c.closePath(); };
    const h = 142 * fl, g = c.createLinearGradient(0, 450 - h, 0, 450 + h); g.addColorStop(0, GOLD); g.addColorStop(.34, '#fbe7a3'); g.addColorStop(.55, GOLD); g.addColorStop(1, '#8d5a17');
    bell(h); c.fillStyle = g; c.fill(); c.strokeStyle = BROWN; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.ellipse(398, 450, 30 * fl, h, 0, 0, TAU); c.fillStyle = '#6d4313'; c.fill(); c.strokeStyle = GOLDL; c.lineWidth = 10; c.stroke();
    c.fillStyle = CREAM; c.strokeStyle = BROWN; c.lineWidth = 5; c.beginPath(); c.roundRect(1080, 427, 20, 46, 7); c.fill(); c.stroke(); // mouthpiece
    // stand
    c.restore(); c.strokeStyle = NIGHT; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(800, 474); c.lineTo(800, 716); c.moveTo(800, 660); c.lineTo(752, 736); c.moveTo(800, 660); c.lineTo(848, 736); c.stroke();
  }

  function frog(c, t) {
    const p = press(t), m = MOUTH(t), d = dot(t), after = S(t, 6, 6.3), hx = m[0] + 128, hy = m[1] - 38, sh = t > 4 && t < 6 ? Math.sin(t * 90) * 5 * S(t, 4.4, 6) : 0;
    const gulp = t > 1.4 && t < 1.9 ? Math.sin((t - 1.4) / .5 * Math.PI) : 0;
    c.save(); c.translate(sh, 0);
    // stool
    c.strokeStyle = NIGHT; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(1290, 690); c.lineTo(1240, 762); c.moveTo(1350, 690); c.lineTo(1400, 762); c.stroke(); c.fillStyle = NIGHT; c.beginPath(); c.roundRect(1205, 672, 230, 26, 13); c.fill();
    // body in a dinner jacket
    const bw = 118 + p * 62 - after * 16, bg = c.createLinearGradient(1200, 0, 1450, 0); bg.addColorStop(0, '#2b1c55'); bg.addColorStop(1, '#120a28');
    c.fillStyle = bg; c.beginPath(); c.moveTo(hx - 20, hy + 40); c.bezierCurveTo(1320 - bw * 1.5, 560, 1320 - bw * 1.25, 690, 1320 - bw * .6, 690); c.lineTo(1320 + bw * .7, 690); c.bezierCurveTo(1320 + bw * 1.45, 690, 1320 + bw * 1.3, 520, hx + 90, hy + 40); c.fill();
    c.fillStyle = LAVD; for (const x of [1230, 1385]) { c.beginPath(); c.ellipse(x - 22, 752, 58, 16, 0, 0, TAU); c.fill(); } // feet
    c.strokeStyle = '#1b1138'; c.lineWidth = 30; c.beginPath(); c.moveTo(1262, 662); c.quadraticCurveTo(1160, 640, 1226, 742); c.moveTo(1372, 662); c.quadraticCurveTo(1470, 640, 1400, 742); c.stroke();
    c.fillStyle = CREAM; c.beginPath(); c.moveTo(hx - 62, hy + 66); c.quadraticCurveTo(1190 - p * 60, 590, 1262, 676); c.quadraticCurveTo(1320, 590, hx + 20, hy + 74); c.fill();
    c.fillStyle = GOLD; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(1252 - p * 12, 588 + i * 40, 6, 0, TAU); c.fill(); }
    // head
    c.translate(hx, hy); c.rotate(after * .16 - (t < 1.9 && t > .9 ? .05 : 0)); c.scale(1 + p * .07, 1 - gulp * .06);
    const hg = c.createRadialGradient(-40, -60, 20, 0, 0, 190); hg.addColorStop(0, '#d9caff'); hg.addColorStop(.55, LAV); hg.addColorStop(1, LAVD);
    const ex = [-62, 58], bulge = 1 + p * .34;
    for (const x of ex) { c.fillStyle = hg; c.beginPath(); c.arc(x, -84, 56 * bulge, 0, TAU); c.fill(); }
    c.fillStyle = hg; c.beginPath(); c.ellipse(0, 0, 150, 98, 0, 0, TAU); c.fill();
    c.fillStyle = LAVD; c.globalAlpha = .55; for (const [x, y, r] of [[70, -22, 15], [100, 6, 10], [44, -34, 8], [96, -34, 7], [8, -52, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
    // eyes
    for (const x of ex) {
      const r = 41 * bulge, a = Math.atan2(d.y - (hy - 84), d.x - (hx + x)), hid = d.hidden, lx = hid ? -6 : Math.cos(a) * r * .42, ly = hid ? 10 : Math.sin(a) * r * .42;
      c.save(); c.beginPath(); c.arc(x, -86, r, 0, TAU); c.fillStyle = CREAM; c.fill(); c.clip();
      c.fillStyle = NIGHT; c.beginPath(); c.ellipse(x + lx, -86 + ly, r * L(.5, .24, p), r * L(.44, .24, p), 0, 0, TAU); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.arc(x + lx - 6, -92 + ly, 5, 0, TAU); c.fill();
      const lid = Math.max(gulp, t > 1.9 && t < 2.5 ? .35 : 0, after * .48, t < .9 ? .3 : 0); c.fillStyle = LAVD; c.fillRect(x - 80, -86 - r - 2, 160, (r * 2 + 4) * lid); c.restore();
    }
    // throat: the balloon
    const tr = 40 + p * 165, tx = -58 + p * 6, ty = 58 + p * 92, tg = c.createRadialGradient(tx - tr * .35, ty - tr * .35, tr * .08, tx, ty, tr); tg.addColorStop(0, '#fffaf0'); tg.addColorStop(.5, '#e3d6ff'); tg.addColorStop(1, '#9a82dd');
    c.fillStyle = tg; c.beginPath(); c.ellipse(tx, ty, tr * 1.08, tr * (after ? .8 : 1), 0, 0, TAU); c.fill();
    // cheeks and mouth
    c.fillStyle = LAV; c.beginPath(); c.ellipse(-78, 26, 62 + p * 22, 42 + p * 26, 0, 0, TAU); c.fill();
    const playing = S(t, 2, 2.3) * (1 - after), gape = t > 1 && t < 1.38 ? Math.sin(S(t, 1, 1.38) * Math.PI) : 0;
    c.strokeStyle = NIGHT; c.lineWidth = 7; c.lineCap = 'round';
    if (playing > .5) { c.fillStyle = LAVD; c.beginPath(); c.ellipse(-128, 38, 17, 24, 0, 0, TAU); c.fill(); if (p > .3) { c.lineWidth = 5; c.beginPath(); for (const y of [14, 38, 62]) { c.moveTo(-104, 38 + (y - 38) * .7); c.lineTo(-84, y); } c.stroke(); } }
    else if (gape > .1) { c.fillStyle = NIGHT; c.beginPath(); c.ellipse(-100, 34, 44, 34 * gape, 0, 0, TAU); c.fill(); }
    else if (after) { c.fillStyle = NIGHT; c.beginPath(); c.ellipse(-96, 40, 20, 15 + 4 * Math.sin(t * 9), 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(-136, 22); c.quadraticCurveTo(-60, 60 + gulp * 14, 66, 26); c.stroke(); }
    c.restore();
    // bow tie
    c.save(); c.translate(hx - 26 + sh, hy + 108 + p * 205); c.rotate(p * .3 * Math.sin(t * 50) + after * .5); c.fillStyle = NIGHT; c.beginPath(); c.moveTo(0, 0); c.lineTo(-38, -21); c.lineTo(-38, 21); c.lineTo(38, -21); c.lineTo(38, 21); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.restore();
    // steam rings after the bang
    if (t > 6.5) for (let i = 0; i < 3; i++) { const k = S(t, 6.6 + i * .4, 7.8 + i * .4); if (k > 0 && k < 1) { c.globalAlpha = (1 - k) * .8; c.strokeStyle = CREAM; c.lineWidth = 6; c.beginPath(); c.ellipse(m[0] - 20 - k * 90, m[1] - k * 130, 12 + k * 26, 8 + k * 16, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
  }

  function tongue(c, t) {
    if (t < 1 || t > 1.36) return; const m = MOUTH(t), d = dot(t), k = E(S(t, 1, 1.1)), x0 = m[0] + 24, y0 = m[1] + 2, x = t < 1.12 ? L(x0, 985, k) : d.x, y = t < 1.12 ? L(y0, 700, k) : d.y;
    c.lineCap = 'round'; c.strokeStyle = '#7fe0c8'; c.lineWidth = 20; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x) / 2 - 30, (y0 + y) / 2 - 26, x, y); c.stroke(); c.fillStyle = '#7fe0c8'; c.beginPath(); c.arc(x, y, 31, 0, TAU); c.fill();
  }

  function crowd(c, t) { // front row, with hats, until six
    const b = t - 6;
    for (let i = 0; i < 12; i++) {
      const x = 60 + i * 136 + R(i + 5) * 30, near = Math.exp(-i * .16), duck = b > 0 ? 34 * near * Math.sin(U.clamp(b / 1.5) * Math.PI) : 0, y = 878 + R(i + 60) * 18 + duck + Math.sin(t * TAU / 2 + i) * 2.5, r = 40 + R(i + 80) * 10;
      c.fillStyle = '#0d0720'; c.beginPath(); c.ellipse(x, y, r, r * 1.05, 0, 0, TAU); c.fill();
      if (i % 3 === 1) { c.beginPath(); c.ellipse(x - 15, y - 58, 10, 34, -.15, 0, TAU); c.ellipse(x + 15, y - 58, 10, 34, .15, 0, TAU); c.fill(); }
      else { let hx = x, hy = y - r + 6, a = 0; if (b > 0) { const v = 330 + near * 420; hx += -b * 90 * near * (i % 2 ? 1 : -.4); hy += -v * b + 330 * b * b; a = b * (4 + R(i) * 4) * (i % 2 ? -1 : 1); hy = Math.min(hy, y + 200); }
        c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = '#0d0720'; c.fillRect(-44, -5, 88, 10); c.fillRect(-27, -54, 54, 52); c.fillStyle = LAVD; c.fillRect(-27, -17, 54, 9); c.restore(); }
    }
  }

  function bang(c, t) {
    const f = S(t, 6.03, 6.42); if (f > 0 && f < 1) { // the blast itself: a jagged fan of light out of the bell
      const g = c.createRadialGradient(410, 450, 30, 410, 450, 720); g.addColorStop(0, '#fffdf2'); g.addColorStop(.45, GOLDL); g.addColorStop(1, 'rgba(248,215,119,0)');
      c.globalAlpha = 1 - f * f; c.fillStyle = g; c.beginPath(); c.moveTo(430, 450);
      for (let i = 0; i <= 26; i++) { const a = Math.PI + (i / 26 - .5) * 2.7, r = (i % 2 ? 1 : .5) * (260 + 520 * E(f * 1.6)) * (.8 + R(i + 31) * .4); c.lineTo(410 + Math.cos(a) * r, 450 + Math.sin(a) * r); }
      c.closePath(); c.fill(); c.globalAlpha = 1;
    }
    const b = t - 6.1; if (b < 0) return;
    if (b < .75) { const k = b / .75; c.strokeStyle = CREAM; c.globalAlpha = 1 - k; for (let i = 0; i < 4; i++) { const q = k * 1.2 - i * .12; if (q <= 0) continue; c.lineWidth = 20 * (1 - k); c.beginPath(); c.ellipse(398 - q * 330, 450, 40 + q * 90, 130 + q * 330, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    const col = [GOLDL, '#7fe0c8', LAV, CREAM];
    for (let i = 0; i < 64; i++) { const a = Math.PI + (R(i + 11) - .5) * 1.9, v = 380 + R(i + 77) * 900, dr = (1 - Math.exp(-b * 2.6)) / 2.6, x = 390 + Math.cos(a) * v * dr, y = 450 + Math.sin(a) * v * dr + 95 * b * b + 20 * b; c.save(); c.translate(x, y); c.rotate(b * (3 + R(i) * 6)); c.scale(1, Math.cos(b * 8 + i)); c.fillStyle = col[i % 4]; c.fillRect(-9, -5, 18, 10); c.restore(); }
  }

  function draw(c, t) {
    stage(c, t);
    const q = t > 6 ? Math.exp(-(t - 6) * 7) * 14 : 0; c.translate(Math.sin(t * 95) * q, Math.cos(t * 83) * q);
    bang(c, t); frog(c, t); horn(c, t); tongue(c, t); crowd(c, t);
  }
  function over(c, t) { // a gleam on the pipe where the dot is pressed inside it
    if (t < 2.52 || t > 6) return; const d = dot(t); c.strokeStyle = 'rgba(255,240,190,.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(d.x, d.y, 29, -2.6, -1.3); c.stroke();
  }

  FILM.add({ n: 6, by: 'evidence', title: 'stage fright', draw, dot, over, notes: [
    [0, .25, 62, .4, 'pluck'], [.5, .25, 65, .4, 'pluck'], [1, .25, 81, .6, 'pluck'], [1.25, .25, 57, .5, 'tick'], [1.5, .5, 41, .5, 'bass'],
    [2.5, .5, 50, .5, 'bass'], [2.5, .5, 57, .35, 'pad'], [3.25, .5, 52, .55, 'bass'], [3.25, .5, 59, .35, 'pad'], [4, .5, 53, .5, 'tick'],
    [4, .5, 40, .5, 'bass'], [4.5, .5, 41, .55, 'bass'], [5, .5, 43, .6, 'bass'], [5.5, .5, 45, .7, 'bass'], [5, 1, 64, .3, 'pad'], [5.5, .25, 71, .45, 'tick'], [5.75, .25, 72, .55, 'tick'],
    [6, 1.5, 38, 1, 'bass'], [6, 1.5, 62, .8, 'pad'], [6, 1.5, 65, .8, 'pad'], [6, 1.5, 69, .8, 'pad'], [6, 1, 86, .7, 'bell'], [6.5, .5, 81, .45, 'bell'], [7, .5, 77, .4, 'bell'], [7.5, .5, 74, .35, 'bell'] ] });
})();
