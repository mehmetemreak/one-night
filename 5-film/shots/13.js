(() => {
  const U = FILM.U, FLOOR = 744, EDGE = 690, TAU = Math.PI * 2, SHADE = '#1d1029';
  const MUG = 775;
  // ---- the dot ----
  const HOPS = [[4.25, 4.5, 585, 720, 0], [4.5, 5, 500, 586, 150], [5, 5.5, 395, 396, 130], [5.5, 6, 250, 200, 110]]; // from, to, x, y, height
  function dot(t) {
    let x, y = 720, sx = 1, sy = 1;
    if (t < 4.25) {
      x = U.path([[0, 400], [1.5, 640], [2.25, 640], [2.75, 612], [3.25, 612], [3.5, 596], [4, 596], [4.25, 606]].map(p => [p[0], p[1], 0]), t).x;
      if (t > 3 && t < 4.1) { const a = U.span(t, 3, 3.6); x += Math.sin(t * 75) * 3.5 * a; sy = 1 - .16 * a; sx = 1 + .12 * a; y = 744 - 24 * sy; }
      return { x, y, sx, sy, rot: 0 };
    }
    let px = 606, py = 720;
    for (const [a, b, qx, qy, h] of HOPS) {
      if (t <= b) { const k = U.span(t, a, b), v = Math.sin(k * Math.PI); x = U.lerp(px, qx, k); y = U.lerp(py, qy, k) - h * 4 * k * (1 - k); return { x, y, sx: 1 - .12 * v, sy: 1 + .14 * v }; }
      px = qx; py = qy;
    }
    x = 250; const u = t - 6; // landing, then one small answering nod
    sy = 1 - .3 * Math.exp(-7 * u) * Math.cos(u * 22) * (1 - U.span(t, 6.8, 7)); sx = 2 - sy;
    const j = U.span(t, 7.25, 7.6); y = 224 - 24 * sy - 46 * 4 * j * (1 - j);
    return { x, y, sx, sy };
  }
  // ---- the mouse: p says how it stands. col(real) gives the real colour, or the shadow's ----
  function mouse(c, p, col) {
    const { jaw, arm, lean, shake, fork, wave, look } = p;
    c.save(); c.scale(1.22, 1.22); c.transform(1, 0, lean, 1, shake, 0); c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = col('#9d8bb4'); c.lineWidth = 6; c.beginPath(); c.moveTo(22, -10); c.bezierCurveTo(70, 4, 82, -40, 58, -62); c.bezierCurveTo(44, -80, 70, -96, 86, -84); c.stroke();
    // far ear, body, belly, feet
    const el = (x, y, a, b, r, f) => { c.fillStyle = col(f); c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); };
    el(24, -124, 13, 25, .75, '#8674a0');
    el(2, -40, 31, 42, 0, '#b9a8cd'); el(-9, -36, 18, 31, .1, '#efe6f1'); el(-14, -3, 17, 6, 0, '#9d8bb4'); el(16, -3, 17, 6, 0, '#9d8bb4');
    // head in profile, looking left; the lower jaw swings
    c.fillStyle = col('#a897be'); c.beginPath(); c.moveTo(4, -80); c.lineTo(-40, -84 + 20 * jaw); c.quadraticCurveTo(-34, -72 + 18 * jaw, 2, -66); c.fill();
    c.fillStyle = col('#b9a8cd'); c.beginPath(); c.moveTo(-52, -94 - 7 * jaw); c.quadraticCurveTo(-26, -124, 4, -124); c.quadraticCurveTo(34, -118, 28, -86); c.quadraticCurveTo(22, -66, 0, -72); c.quadraticCurveTo(-22, -82, -50, -86 - 7 * jaw); c.closePath(); c.fill();
    if (jaw > .1) { c.fillStyle = col('#ffffff'); c.beginPath(); for (const x of [-46, -37, -28]) { c.moveTo(x, -88 - 6 * jaw); c.lineTo(x + 7, -87 - 6 * jaw); c.lineTo(x + 3, -87 - 6 * jaw + 13); } c.fill(); }
    el(-52, -91 - 7 * jaw, 5, 5, 0, '#2b1a3b'); el(14, -122, 14, 27, .55, '#c9badb'); el(15, -121, 8, 18, .55, '#8f7bab');
    c.strokeStyle = col('#efe6f1'); c.lineWidth = 1.6; c.beginPath(); for (const d of [-13, -2, 9]) { c.moveTo(-36, -92); c.lineTo(-62, -92 + d * 1.6 - 8); } c.stroke();
    // crown: a bottle cap
    c.save(); c.translate(-10, -121); c.rotate(-.12); c.fillStyle = col('#5fae8b'); c.beginPath(); c.moveTo(-21, 0); for (let i = 0; i <= 5; i++) { c.lineTo(-23 + i * 9.2, -22); if (i < 5) c.lineTo(-18.4 + i * 9.2, -10); } c.lineTo(21, 0); c.closePath(); c.fill(); c.fillStyle = col('#3f8a6b'); c.fillRect(-21, -4, 42, 5); c.restore();
    if (!p.dark) { const o = p.big; el(-20, -100, 6.5 * o, 7.5 * o, 0, '#ffffff'); el(-22 - look, -100 - look * 1.2, 4, 4.6, 0, '#1d1029'); }
    // arms with three claws; the near one holds the fork
    const hand = (x, y, a) => { c.strokeStyle = col('#9d8bb4'); c.lineWidth = 8; c.beginPath(); c.moveTo(-6, -58); c.quadraticCurveTo(x * .4, y * .5 - 24, x, y); c.stroke(); c.lineWidth = 3.4; c.beginPath(); for (const d of [-.65, 0, .65]) { c.moveTo(x, y); c.lineTo(x + Math.cos(a + d) * 15, y + Math.sin(a + d) * 15); } c.stroke(); };
    hand(U.lerp(-32, -64, arm) + wave * 9 - p.up * 26, U.lerp(-44, -74, arm) - Math.abs(wave) * 3 - p.up * 22, U.lerp(2.9, 3.3, arm) - p.up * 1.5 + wave * .3);
    if (fork) { c.save(); c.translate(38, -62); c.rotate(.1 - arm * .22); tines(c, col); c.restore(); }
    c.strokeStyle = col('#9d8bb4'); c.lineWidth = 8; c.beginPath(); c.moveTo(12, -60); c.quadraticCurveTo(26, -48, 38, -62); c.stroke();
    c.restore();
  }
  function tines(c, col) { // a fork, held at its middle
    c.strokeStyle = col('#e9e4f4'); c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -46); c.stroke();
    c.lineWidth = 4.4; c.beginPath(); c.moveTo(-14, -88); c.lineTo(-14, -60); c.quadraticCurveTo(-13, -46, 0, -46); c.quadraticCurveTo(13, -46, 14, -60); c.lineTo(14, -88); c.moveTo(-5, -88); c.lineTo(-5, -50); c.moveTo(5, -88); c.lineTo(5, -50); c.stroke();
  }
  // ---- things on the table: drawn at (x, FLOOR), once as themselves and once as a shadow ----
  const box = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const THINGS = [
    [965, (c, k) => { box(c, -34, -10, 68, 10, k('#cdb7a0')); box(c, -34, -70, 68, 10, k('#e2cfb6')); c.fillStyle = k('#4f7f93'); c.beginPath(); c.moveTo(-28, -60); c.quadraticCurveTo(-40, -35, -28, -10); c.lineTo(28, -10); c.quadraticCurveTo(40, -35, 28, -60); c.fill(); c.strokeStyle = k('#76a6b8'); c.lineWidth = 2; c.beginPath(); for (let y = -54; y < -12; y += 8) { c.moveTo(-31, y); c.lineTo(31, y + 4); } c.stroke(); }],
    [1130, (c, k) => { c.fillStyle = k('#3c6d5d'); c.beginPath(); c.moveTo(-44, 0); c.lineTo(-44, -130); c.quadraticCurveTo(-42, -170, -15, -188); c.lineTo(-15, -246); c.lineTo(15, -246); c.lineTo(15, -188); c.quadraticCurveTo(42, -170, 44, -130); c.lineTo(44, 0); c.fill(); box(c, -19, -258, 38, 16, k('#294d42')); box(c, -44, -110, 88, 62, k('#e6dcea')); box(c, -32, -96, 64, 5, k('#8f7bab')); box(c, -24, -84, 48, 5, k('#8f7bab')); box(c, -36, -140, 7, 26, k('#7db39d')); }],
    [1300, (c, k) => { c.strokeStyle = k('#c9a56a'); c.lineWidth = 9; c.beginPath(); c.moveTo(-14, -70); c.lineTo(-34, -190); c.stroke(); c.strokeStyle = k('#8fa7c9'); c.beginPath(); c.moveTo(4, -70); c.lineTo(8, -214); c.stroke(); c.strokeStyle = k('#e2cfb6'); c.beginPath(); c.moveTo(18, -70); c.lineTo(46, -170); c.stroke(); c.fillStyle = k('#e2cfb6'); c.beginPath(); c.moveTo(-39, -189); c.lineTo(-37, -208); c.lineTo(-29, -191); c.fill(); c.beginPath(); c.moveTo(3, -214); c.lineTo(9, -232); c.lineTo(13, -214); c.fill(); box(c, -38, -96, 76, 96, k('#7a6796')); box(c, -38, -84, 76, 10, k('#a693bf')); }],
    [1470, (c, k) => { c.fillStyle = k('#d8cfe2'); c.beginPath(); c.moveTo(-36, 0); c.lineTo(-24, -92); c.lineTo(24, -92); c.lineTo(36, 0); c.fill(); c.fillStyle = k('#8d86a5'); c.beginPath(); c.ellipse(0, -92, 24, 22, 0, Math.PI, TAU); c.fill(); }]
  ];
  function mug(c, k) {
    c.strokeStyle = k('#8fb0c9'); c.lineWidth = 15; c.beginPath(); c.arc(62, -86, 34, -1.45, 1.45); c.stroke();
    c.fillStyle = k('#a9c6da'); c.beginPath(); c.moveTo(-68, -166); c.lineTo(-62, -14); c.quadraticCurveTo(-60, 0, -46, 0); c.lineTo(46, 0); c.quadraticCurveTo(60, 0, 62, -14); c.lineTo(68, -166); c.fill();
    c.fillStyle = k('#5d7fa3'); c.beginPath(); c.moveTo(-66, -120); c.lineTo(66, -120); c.lineTo(65, -96); c.lineTo(-65, -96); c.fill(); c.fillRect(-64, -84, 128, 7);
    c.fillStyle = k('#d8e8f2'); c.fillRect(-68, -170, 136, 8);
  }
  const BOOKC = ['#6d5a8f', '#d9cbb2', '#47706a', '#9a86b8', '#3e4f7c', '#b9a27a', '#7e9bb5', '#54406f'];
  const BOOKS = []; // [x, y, w, h, colour, kind]
  (() => { let s = 1; for (const [cx, top, w] of [[232, 224, 230], [408, 420, 190], [508, 610, 150]]) { const H = FLOOR - 14 - top, n = Math.round(H / 44); let y = top; for (let i = 0; i < n; i++, s++) { const h = H / n, ww = w - 34 * U.rand(s * 3) - (i ? 0 : 20), dx = i ? (U.rand(s * 7) - .5) * 26 : 0; BOOKS.push([cx + dx - ww / 2, y, ww, h, BOOKC[(s * 3 + (s >> 2)) % 8], s % 3]); y += h; } } })();
  function books(c) {
    for (let i = BOOKS.length - 1; i >= 0; i--) { const [x, y, w, h, f, k] = BOOKS[i];
      box(c, x, y, w, h - 1.5, f); c.fillStyle = 'rgba(255,250,255,.22)'; c.fillRect(x, y, w, 3); c.fillStyle = 'rgba(29,16,41,.28)'; c.fillRect(x, y + h - 8, w, 7);
      if (k === 0) { box(c, x + w - 22, y + 5, 22, h - 12, '#efe6e8'); } else { c.fillStyle = 'rgba(255,248,235,.5)'; c.fillRect(x + 16, y + 6, 5, h - 14); c.fillRect(x + w - 24, y + 6, 5, h - 14); if (k === 1) c.fillRect(x + w * .35, y + h / 2 - 3, w * .3, 4); }
    }
  }
  const pose = t => {
    const rear = U.ease(U.span(t, 1.7, 3.2)), leap = U.ease(U.span(t, 3.85, 4.1)) * (1 - U.ease(U.span(t, 4.85, 5.4))), out = U.ease(U.span(t, 5.3, 6.3));
    const fright = U.span(t, 5.4, 5.8), calm = U.ease(U.span(t, 7, 7.3));
    return { x: U.lerp(MUG + 10, 636, out) - 14 * leap, lift: U.lerp(-180, 0, rear) * (1 - out) + 5 * leap + (out > 0 && out < 1 ? Math.abs(Math.sin(t * 19)) * 9 : 0),
      jaw: U.clamp(U.span(t, 2.6, 3.1) * (.55 + .25 * Math.sin(t * 9)) + leap * .5) * (1 - fright), arm: Math.max(U.span(t, 2.2, 3), 0) * (1 - fright),
      lean: .1 + .16 * rear * (1 - out) + .2 * leap - .1 * out, shake: (fright > 0 ? Math.sin(t * 62) * 1.7 * fright * (1 - calm) : 0), fork: t < 6.75,
      big: 1 + .45 * fright * (1 - calm), look: out * 2.2, up: calm, wave: calm * Math.sin((t - 7) * 14), out };
  };
  const lamp = t => { const d = dot(t), hi = U.clamp((720 - d.y) / 520); return { x: d.x, y: d.y, hi, R: U.lerp(1020, 1300, hi) * (1 + .012 * Math.sin(t * 13) + .008 * Math.sin(t * 29)) }; };
  function cast(c, L, px, sh, paint, big = 370, near = 1) { // the lamp throws whatever stands at px onto the wall
    const k = 1 + Math.pow(big / Math.hypot(px - L.x, FLOOR - 60 - L.y, 50), 1.1), me = () => sh;
    for (const [g, a] of [[1.035, .4], [1, 1]]) { c.save(); c.globalAlpha = a; c.translate(L.x + (px - L.x) * k * near, L.y); c.scale(k * g, k * g); c.translate(0, FLOOR - L.y); paint(me); c.restore(); }
  }
  function draw(c, t) {
    const L = lamp(t), P = pose(t);
    // wall, lit by the dot
    let g = c.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.R);
    g.addColorStop(0, '#fbf4ff'); g.addColorStop(.12, '#e3d3f3'); g.addColorStop(.38, '#b096d0'); g.addColorStop(.72, '#6c4f90'); g.addColorStop(1, '#3a2352');
    c.fillStyle = g; c.fillRect(0, 0, 1600, EDGE);
    c.fillStyle = 'rgba(70,40,105,.10)'; for (let x = 20; x < 1600; x += 80) c.fillRect(x, 0, 40, EDGE);
    c.fillStyle = 'rgba(70,40,105,.16)'; c.beginPath(); for (let i = 0; i < 20; i++) for (let j = 0; j < 8; j++) { const x = 80 * i, y = 50 + j * 92 + (i % 2) * 46; c.moveTo(x, y - 13); c.lineTo(x + 7, y); c.lineTo(x, y + 13); c.lineTo(x - 7, y); } c.fill();
    // shadows
    c.save(); c.beginPath(); c.rect(0, 0, 1600, EDGE); c.clip();
    for (const [x, f] of THINGS) cast(c, L, x, '#5b3f7c', k => f(c, k));
    
    if (t > 1.6) cast(c, L, P.x, SHADE, k => { c.translate(0, -P.lift); mouse(c, { ...P, dark: 1 }, k); }, U.lerp(545 + 70 * U.ease(U.span(t, 3.85, 4.1)), 370, U.ease(U.span(t, 4.6, 5.6))), U.lerp(.62, 1, U.span(t, 4.75, 5.6)));
    c.restore();
    // table
    g = c.createRadialGradient(L.x, L.y + 30, 10, L.x, L.y + 30, L.R * .95); g.addColorStop(0, '#d9c6e6'); g.addColorStop(.3, '#8f74ad'); g.addColorStop(.7, '#4b3366'); g.addColorStop(1, '#2a1839');
    c.fillStyle = g; c.fillRect(0, EDGE, 1600, 210); c.fillStyle = 'rgba(29,16,41,.5)'; c.fillRect(0, EDGE, 1600, 4); c.fillStyle = 'rgba(29,16,41,.13)'; for (const y of [772, 820, 872]) c.fillRect(0, y, 1600, 3);
    // shadows lying on the table, away from the lamp
    c.fillStyle = 'rgba(29,16,41,.45)'; const lie = (x, w) => { const s = (x - L.x) * .16 + 30; c.beginPath(); c.ellipse(x + s * .7, FLOOR + 3, w + Math.abs(s) * .7, 11, 0, 0, TAU); c.fill(); };
    THINGS.forEach(([x]) => lie(x, 40)); lie(MUG, 62); if (P.out > .15) lie(P.x, 32);
    books(c);
    for (const [x, f] of THINGS) { c.save(); c.translate(x, FLOOR); f(c, k => k); c.restore(); }
    // the mouse itself is kept behind the mug until the dot is up high
    if (P.out > 0) { c.save(); c.translate(P.x, FLOOR - P.lift); mouse(c, P, k => k); c.restore(); }
    c.save(); c.translate(MUG, FLOOR); mug(c, k => k); c.restore();
    if (t >= 6.75) { const u = U.span(t, 6.75, 7), b = U.span(t, 7, 7.25); c.save(); c.translate(U.lerp(P.x + 46, 710, u), U.lerp(FLOOR - 76, FLOOR + 50, u * u) - 14 * 4 * b * (1 - b)); c.rotate(U.lerp(0, -1.5, u)); c.scale(1.22, 1.22); tines(c, k => k); c.restore(); }
    // night over everything the lamp does not reach
    g = c.createRadialGradient(L.x, L.y, L.R * .22, L.x, L.y, L.R * 1.15); g.addColorStop(0, 'rgba(24,12,36,0)'); g.addColorStop(.45, `rgba(24,12,36,${U.lerp(.2, .08, L.hi)})`); g.addColorStop(1, 'rgba(24,12,36,.86)');
    c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    // shadow of the dot on whatever it stands on, and its glow
    g = c.createRadialGradient(L.x, L.y, 20, L.x, L.y, 110); g.addColorStop(0, 'rgba(255,252,240,.95)'); g.addColorStop(1, 'rgba(255,250,245,0)'); c.fillStyle = g; c.fillRect(L.x - 110, L.y - 110, 220, 220);
  }
  FILM.add({ n: 13, by: 'D', title: 'the higher the lamp', draw, dot,
    notes: [[0, .5, 74, .3, 'pluck'], [.5, .5, 77, .28, 'pluck'], [1, .5, 76, .28, 'pluck'],
      [1.75, 2.25, 38, .5, 'bass'], [2.25, 1.75, 53, .3, 'pad'], [2.5, 1.5, 59, .32, 'pad'], [3, .25, 41, .5, 'bass'], [3.5, .25, 40, .55, 'bass'], [3.25, .25, 83, .2, 'tick'], [3.75, .25, 83, .25, 'tick'],
      [4, 1, 35, .8, 'bass'], [4, .75, 53, .4, 'pad'], [4, .75, 59, .4, 'pad'],
      [4.5, .25, 69, .5, 'pluck'], [5, .25, 74, .5, 'pluck'], [5.5, .25, 79, .5, 'pluck'], [6, 1.5, 81, .4, 'bell'], [6, 2, 57, .22, 'pad'], [6, 2, 62, .22, 'pad'],
      [6.25, .25, 88, .2, 'pluck'], [6.5, .25, 86, .2, 'pluck'], [7, .25, 95, .4, 'tick'], [7.25, .5, 89, .3, 'bell'], [7.5, .5, 86, .3, 'bell']] });
})();
