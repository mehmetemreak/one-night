(() => {
  const U = FILM.U, PI = Math.PI, TAU = PI * 2, rad = d => d * PI / 180;
  const BIR = '#ecdab4', BIR2 = '#dcc496', MAP = '#d2ac6c', WAL = '#6b4a2f', WAL2 = '#4b3321', WEN = '#2c211b', G1 = '#8fae95', G2 = '#4d7f6e', G3 = '#28564f', CRM = '#f8eed6';
  const LAND = 4.55, GO = 4.8, REL = 3.5, P = [690, 800], L = 200;
  // how far the works have turned: nothing, a reluctant tooth, then away
  const th = t => { const k = t - GO; return k < 0 ? (t > LAND ? .03 * Math.sin((t - LAND) * 40) * Math.exp(-(t - LAND) * 12) : 0) : (k < 1.1 ? k * k / 2.2 : k - .55) * 1.15; };
  const alive = t => U.ease(U.span(t, GO + .1, GO + 1.1));
  // ---- the way of the dot
  const arm = t => t < 2.7 ? rad(8) : t < 3.34 ? rad(8 - 13 * U.ease((t - 2.7) / .35) + 3 * Math.sin((t - 2.7) * 22) * Math.exp(-(t - 2.7) * 6)) : t < REL ? rad(-5 + 67 * Math.pow((t - 3.34) / .16, 2)) : rad(62 + 22 * Math.exp(-(t - REL) * 5) * Math.sin((t - REL) * 26));
  const cup = a => [P[0] - L * Math.cos(a) + 22 * Math.sin(a), P[1] - L * Math.sin(a) - 22 * Math.cos(a)];
  const C0 = cup(rad(8)), F0 = cup(rad(62)), T = LAND - REL, UP = F0[1] - 72, DN = 450 - 72, T1 = T / (1 + Math.sqrt(DN / UP)), GR = 2 * UP / (T1 * T1);
  const dot = t => {
    if (t < 1.1) { const k = t / 1.1, e = .55 * k + .45 * k * k; return { x: U.lerp(500, 222, e), y: U.lerp(300, 372, e) }; }
    if (t < 1.4) { const k = (t - 1.1) / .3; return { x: U.lerp(222, 190, k), y: U.lerp(372, 503, .35 * k + .65 * k * k) }; }
    if (t < 2.4) { const k = t - 1.4, e = .25 * k + .75 * k * k; return { x: U.lerp(190, 440, e), y: U.lerp(503, 573, e) - 16 * Math.abs(Math.sin(k * 11)) * Math.exp(-k * 6) }; }
    if (t < 2.7) { const k = (t - 2.4) / .3; return { x: U.lerp(440, C0[0], k), y: U.lerp(573, C0[1], .4 * k + .6 * k * k) }; }
    if (t < REL) { const [x, y] = cup(arm(t)); return { x, y }; }
    if (t < LAND) { const k = t - REL, v = GR * T1; return { x: U.lerp(F0[0], 800, k / T), y: F0[1] - v * k + GR * k * k / 2, sx: 1 - .1 * Math.sin(PI * k / T), sy: 1 + .1 * Math.sin(PI * k / T) }; }
    const k = t - LAND; return { x: 800, y: 450, r: 24 + (t < 7 ? 5 * Math.exp(-k * 5) * Math.cos(k * 18) : 0) };
  };
  // ---- carpentry
  const blob = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); };
  const cast = (c, f, d = 9) => { c.save(); c.translate(d * .7, d); f('rgba(60,36,16,.26)'); c.restore(); f(null); };
  const grain = (c, x, y, w, h, n, s, col) => { c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < n; i++) { const yy = y + h * (i + .5) / n + 6 * (U.rand(s + i) - .5), b = 14 * (U.rand(s + i * 3 + 1) - .5); c.moveTo(x, yy); c.bezierCurveTo(x + w * .3, yy + b, x + w * .6, yy - b, x + w, yy + b * .4); } c.stroke(); };
  function board(c, x1, y1, x2, y2, h, col, s) {
    const l = Math.hypot(x2 - x1, y2 - y1); c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    cast(c, q => { c.beginPath(); c.roundRect(-10, 0, l + 20, h, h / 2.4); c.fillStyle = q || col; c.fill(); });
    grain(c, 0, 3, l, h - 6, 3, s, 'rgba(255,225,170,.17)'); peg(c, 14, h / 2, 5); peg(c, l - 14, h / 2, 5); c.restore();
  }
  const peg = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = BIR2; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(40,24,12,.5)'; c.stroke(); };
  function gear(c, x, y, R, n, a, col, rim, spokes, hole) {
    c.save(); c.translate(x, y);
    cast(c, q => {
      c.save(); c.rotate(a); c.beginPath(); const p = TAU / n;
      for (let i = 0; i < n; i++) { const m = i * p; [[-.27, R - 11], [-.15, R + 10], [.15, R + 10], [.27, R - 11]].forEach(([k, r]) => c.lineTo(r * Math.cos(m + k * p), r * Math.sin(m + k * p))); }
      c.closePath(); const r1 = R - 34, r0 = hole + 24, g = 11;
      for (let i = 0; i < spokes; i++) { const m = i * TAU / spokes, h = PI / spokes; c.moveTo(r0 * Math.cos(m + h * .4), r0 * Math.sin(m + h * .4)); c.arc(0, 0, r1, m + g / r1, m + 2 * h - g / r1); c.arc(0, 0, r0, m + 1.6 * h, m + .4 * h, true); c.closePath(); }
      c.fillStyle = q || col; c.fill('evenodd'); c.restore();
    }, 12);
    c.rotate(a); c.lineWidth = 2; c.strokeStyle = rim; [R - 17, R - 27].forEach(r => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); });
    c.beginPath(); c.arc(0, 0, hole + 15, 0, TAU); c.fillStyle = rim; c.fill(); c.restore();
  }
  // gears that really mesh: [x, y, radius, teeth]
  const A = [800, 450, 170, 24], from = (g, deg, R, n) => [g[0] + (g[2] + R) * Math.cos(rad(deg)), g[1] + (g[2] + R) * Math.sin(rad(deg)), R, n, rad(deg), g[3]];
  const B = from(A, -28, 99, 14), D = from(B, 33, 127.5, 18), E = from(A, 236, 85, 12);
  const mesh = (g, a) => g[4] + PI - (PI - (g[4] - a) * g[5]) / g[3];
  function gull(c, x, y, s, a, phase, k) { // k: 0 limp, 1 flying
    const w = U.lerp(-1.05, -.32 + .5 * Math.sin(phase), k), nod = U.lerp(2.72, .05 * Math.sin(phase + 1), k);
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(nod);
    const wing = (dir, col) => { c.save(); c.translate(dir * 6, -6); c.rotate(dir * w); cast(c, q => { c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(dir * 70, -42, dir * 138, 4); c.quadraticCurveTo(dir * 66, -6, 0, 13); c.closePath(); c.fillStyle = q || col; c.fill(); }, 7); blob(c, [[dir * 102, -13], [dir * 138, 4], [dir * 98, -1]], WEN); c.restore(); };
    wing(1, BIR2);
    cast(c, q => { c.beginPath(); c.ellipse(0, 0, 46, 17, 0, 0, TAU); c.moveTo(-38, 0); c.lineTo(-74, -12); c.lineTo(-70, 12); c.closePath(); c.fillStyle = q || CRM; c.fill(); c.beginPath(); c.arc(43, -9, 15, 0, TAU); c.fill(); }, 7);
    blob(c, [[55, -14], [80, -5], [55, -2]], MAP); c.beginPath(); c.arc(47, -12, 3, 0, TAU); c.fillStyle = WEN; c.fill();
    wing(-1, CRM); peg(c, 0, 2, 6); c.restore();
  }
  function rodGull(c, g, a, off, len, s, t, dx) {
    const px = g[0] + g[2] * .5 * Math.cos(a + off), py = g[1] + g[2] * .5 * Math.sin(a + off), x = g[0] + dx, y = g[1] - len + (py - g[1]) * .8;
    c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = WAL2; c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); peg(c, px, py, 8);
    gull(c, x, y, s, 0, th(t) * 5 + off, alive(t));
  }
  function wave(c, y, dx, amp, len, col, s) {
    cast(c, q => { c.beginPath(); c.moveTo(-200, 960); const o = dx - len; for (let x = o - len; x < 1700; x += len) { c.lineTo(x, y); c.bezierCurveTo(x + len * .35, y - amp * .1, x + len * .55, y - amp * 1.5, x + len * .86, y - amp); c.bezierCurveTo(x + len * .7, y - amp * .75, x + len * .78, y, x + len, y); } c.lineTo(1800, 960); c.closePath(); c.fillStyle = q || col; c.fill(); }, -8);
    grain(c, 0, y + 8, 1600, 60, 3, s, 'rgba(255,245,210,.16)');
  }
  function boat(c, t) {
    const k = alive(t), a = th(t) * 2.4, x = 1010 + 26 * Math.sin(a) * k, y = 772 - 22 * k + 14 * Math.cos(a) * k;
    c.save(); c.translate(x, y); c.rotate(U.lerp(.62, .15 * Math.sin(a + .8), k));
    c.lineWidth = 9; c.strokeStyle = WAL2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -168); c.stroke();
    cast(c, q => blob(c, [[10, -160], [88, -34], [10, -34]], q || CRM), 7); cast(c, q => blob(c, [[-10, -140], [-60, -34], [-10, -34]], q || MAP), 7);
    blob(c, [[0, -168], [-34 , -182], [0, -190]], G2);
    cast(c, q => { c.beginPath(); c.moveTo(-104, -22); c.lineTo(108, -22); c.quadraticCurveTo(84, 38, 40, 42); c.lineTo(-52, 42); c.quadraticCurveTo(-88, 34, -104, -22); c.fillStyle = q || WAL; c.fill(); });
    grain(c, -84, -14, 168, 44, 3, 7, 'rgba(255,225,170,.2)'); [-44, 0, 44].forEach(v => peg(c, v, 2, 8)); c.restore();
  }
  function whale(c, t) {
    const k = U.ease(U.span(t, 5.35, 6.5)), bob = th(t) * 2; c.save(); c.translate(1370, U.lerp(1030, 806, k) + 10 * Math.sin(bob) * k); c.rotate(U.lerp(.35, -.1 + .06 * Math.cos(bob), k));
    cast(c, q => { c.beginPath(); c.moveTo(-150, 60); c.bezierCurveTo(-176, -60, -80, -104, 10, -92); c.bezierCurveTo(90, -80, 110, -30, 150, -70); c.bezierCurveTo(140, -104, 160, -128, 200, -132); c.bezierCurveTo(186, -108, 190, -92, 214, -76); c.bezierCurveTo(196, -40, 170, 30, 100, 90); c.lineTo(-150, 90); c.closePath(); c.fillStyle = q || WEN; c.fill(); });
    grain(c, -120, -60, 200, 90, 5, 40, 'rgba(255,225,170,.13)'); c.beginPath(); c.arc(-94, -18, 9, 0, TAU); c.fillStyle = CRM; c.fill(); c.beginPath(); c.arc(-96, -18, 4, 0, TAU); c.fillStyle = WEN; c.fill();
    const j = U.span(t, 6.45, 7); for (let i = -2; i <= 2; i++) for (let m = 1; m <= 3; m++) { const u = U.ease(j * 1.6 - m * .2), v = m / 3; if (u > 0) { c.beginPath(); c.arc(-40 + i * 20 * v * u, -96 - (92 * v - 9 * i * i * v * v) * u - 4 * Math.sin(bob * 3 + m), 8 * u, 0, TAU); c.fillStyle = m % 2 ? G1 : CRM; c.fill(); } }
    c.restore();
  }
  function fish(c, t, t0, x, dir, col) {
    const k = (t - t0) / 1.05; if (k < 0 || k > 1) return; const u = k * 2 - 1;
    c.save(); c.translate(x + dir * 95 * u, 690 + 175 * u * u); c.scale(dir, 1); c.rotate(Math.atan2(350 * u, 95) * .8);
    cast(c, q => { c.beginPath(); c.moveTo(48, 0); c.quadraticCurveTo(10, -32, -34, -4); c.lineTo(-62, -22); c.lineTo(-54, 2); c.lineTo(-62, 24); c.lineTo(-34, 6); c.quadraticCurveTo(10, 30, 48, 0); c.fillStyle = q || col; c.fill(); }, 7);
    c.lineWidth = 2; c.strokeStyle = 'rgba(40,24,12,.45)'; c.beginPath(); c.arc(8, 0, 17, -1.1, 1.1); c.stroke(); c.beginPath(); c.arc(32, -4, 3.5, 0, TAU); c.fillStyle = WEN; c.fill(); c.restore();
  }
  function spoon(c, t) {
    const a = arm(t); c.save(); c.translate(P[0], P[1]); c.rotate(a);
    cast(c, q => { c.beginPath(); c.roundRect(-L + 16, -8, L + 24, 17, 8); c.fillStyle = q || MAP; c.fill(); c.beginPath(); c.arc(-L, -14, 34, 0, PI); c.closePath(); c.fill(); });
    grain(c, -L + 30, -6, L - 20, 13, 2, 77, 'rgba(90,55,20,.35)'); c.restore();
    cast(c, q => blob(c, [[P[0] - 44, 900], [P[0] - 13, P[1] - 16], [P[0] + 13, P[1] - 16], [P[0] + 44, 900]], q || WAL)); peg(c, P[0], P[1], 9);
  }
  FILM.add({
    n: 10, by: 'rivals', title: 'the missing piece', dot,
    draw(c, t) {
      const jolt = t > LAND ? 7 * Math.exp(-(t - LAND) * 9) * Math.sin((t - LAND) * 55) : 0, a = th(t), k = alive(t);
      c.fillStyle = BIR; c.fillRect(0, 0, 1600, 900); // back board, six planks
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e8d3a8' : '#eedebb'; c.fillRect(0, i * 150, 1600, 148); grain(c, 0, i * 150 + 4, 1600, 140, 6, i * 11 + 2, 'rgba(150,105,50,.2)'); c.fillStyle = 'rgba(90,58,28,.35)'; c.fillRect(0, i * 150 + 148, 1600, 2); }
      c.translate(0, jolt);
      board(c, 548, 316, 205, 406, 24, WAL, 3); board(c, 168, 521, 432, 595, 24, WAL, 9); board(c, 146, 330, 146, 560, 22, WAL2, 5);
      const b = mesh(B, a), d = mesh(D, b), e = mesh(E, a);
      gear(c, ...E.slice(0, 4), e, MAP, WAL, 4, 12); gear(c, ...D.slice(0, 4), d, G2, WEN, 5, 14); gear(c, ...B.slice(0, 4), b, MAP, WAL, 4, 12);
      gear(c, ...A, a, WAL, WAL2, 6, 34);
      c.beginPath(); c.arc(800, 450, 42, 0, TAU); c.fillStyle = CRM; c.fill(); c.beginPath(); c.arc(800, 450, 28, 0, TAU); c.fillStyle = '#1d1410'; c.fill();
      rodGull(c, E, e, 2.5, 100, .72, t, -40); rodGull(c, B, b, 1, 190, .95, t, 50); rodGull(c, D, d, 4, 235, 1.12, t, 110);
      wave(c, 792 + 9 * Math.cos(a * 2.4) * k, 60 + 60 * Math.sin(a * 2.4), 34, 150, G1, 21);
      boat(c, t); fish(c, t, 5.75, 250, 1, MAP); fish(c, t, 6.35, 420, -1, G1); fish(c, t, 7, 230, 1, WAL); wave(c, 822 + 9 * Math.cos(a * 2.4 + 2) * k, 60 * Math.sin(a * 2.4 + 2), 38, 176, G2, 22);
      whale(c, t); spoon(c, t); wave(c, 846 + 8 * Math.cos(a * 2.4 + 4) * k, 60 * Math.sin(a * 2.4 + 4) + 90, 34, 204, G3, 23);
      // the room is dim until the toy runs
      c.translate(0, -jolt); const dim = 1 - U.ease(U.span(t, LAND, GO + 1)), v = c.createRadialGradient(760, 430, 200, 760, 430, 1000);
      v.addColorStop(0, `rgba(84,46,20,${.16 * dim})`); v.addColorStop(1, `rgba(58,30,18,${.16 + .5 * dim})`); c.fillStyle = v; c.fillRect(0, 0, 1600, 900);
    },
    notes: [[0, .3, 74, .35, 'pluck'], [.25, .3, 72, .3, 'pluck'], [.5, .3, 69, .3, 'pluck'], [.75, .3, 67, .3, 'pluck'], [1, .3, 65, .3, 'pluck'], [1.5, .2, 50, .5, 'tick'], [1.5, .3, 57, .35, 'pluck'], [1.75, .3, 60, .3, 'pluck'], [2, .3, 62, .32, 'pluck'], [2.25, .3, 64, .34, 'pluck'],
      [2.75, .6, 38, .5, 'bass'], [3.5, .3, 81, .55, 'pluck'], [3.75, .4, 86, .4, 'bell'], [4.5, .2, 62, .9, 'tick'], [4.5, .8, 38, .75, 'bass'],
      [5, .2, 74, .4, 'tick'], [5.25, 2.7, 62, .35, 'pad'], [5.25, 2.7, 69, .35, 'pad'], [5.5, .3, 74, .45, 'pluck'], [5.5, .4, 50, .45, 'bass'], [5.75, .3, 77, .4, 'pluck'], [6, .3, 81, .45, 'pluck'], [6, .4, 55, .45, 'bass'], [6.25, .3, 79, .4, 'pluck'],
      [6.5, .8, 88, .5, 'bell'], [6.5, .4, 50, .45, 'bass'], [6.75, .3, 83, .45, 'pluck'], [7, .3, 81, .45, 'pluck'], [7, .4, 57, .45, 'bass'], [7.25, .3, 77, .4, 'pluck'], [7.5, .5, 74, .5, 'bell'], [7.5, .5, 50, .5, 'bass']]
  });
})();
