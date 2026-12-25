(() => {
  const U = FILM.U, R = U.rand, TAU = Math.PI * 2, L = U.lerp;
  const PLUM = '#23232f', DEEP = '#16161f', CREAM = '#fffaf0', SHADE = '#c6d0dc';
  const ea = (t, a, b) => U.ease(U.span(t, a, b)), bump = (t, a, b) => Math.sin(U.span(t, a, b) * Math.PI);
  const back = k => { k = U.clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
  const SLOT = [480, 800, 1120], BASE = 640, TALL = 186;
  // honest shuffle: [from, to, slot, slot]. The dot starts in the middle and can really be followed: it ends on the left.
  const SWAPS = [[1.85, 2.3, 0, 1], [2.35, 2.75, 1, 2], [2.8, 3.15, 0, 2], [3.2, 3.5, 0, 1], [3.55, 3.8, 1, 2], [3.85, 4.1, 0, 1]];
  const LIFT = [[4.5, 0], [5.05, 2], [5.5, 1]]; // when each slot is opened
  const SHRUG = 6.0, POP = 6.95, LAND = 7.3;
  function cups(t) { // three cups: x, y offset, tilt, depth
    const at = [0, 1, 2], c = [0, 1, 2].map(i => ({ i, x: SLOT[i], y: 0, a: 0, z: 0, s: 1 }));
    for (const [a, b, p, q] of SWAPS) {
      if (t < a) break; const i = at.indexOf(p), j = at.indexOf(q);
      if (t < b) { const k = ea(t, a, b), h = Math.sin(k * Math.PI), d = SLOT[q] - SLOT[p]; c[i].x = SLOT[p] + d * k; c[j].x = SLOT[q] - d * k; c[i].y = 30 * h; c[i].z = 1; c[i].s = 1 + 0.07 * h; c[j].y = -30 * h; c[j].z = -1; c[j].s = 1 - 0.07 * h; c[i].a = 0.1 * h; c[j].a = -0.1 * h; for (const m of [i, j]) at[m] = -1; at[i] = q; at[j] = p; }
      else { at[i] = q; at[j] = p; c[i].x = SLOT[q]; c[j].x = SLOT[p]; }
    }
    if (t < 1.7) c[1].y = -190 * (1 - U.span(t, 1.42, 1.58) ** 2) * ea(t, 0.15, 0.6);
    for (const [a, s] of LIFT) if (t > a) { const m = c[at.indexOf(s)], u = back((t - a) / 0.28), down = s === 2 ? ea(t, 5.3, 5.46) : ea(t, 5.95, 6.3); m.y = -140 * u * (1 - down); m.a = (s === 0 ? -0.5 : 0.5) * u * (1 - down); m.x += (s === 0 ? -60 : s === 2 ? 60 : 0) * u * (1 - down) + (s === 1 ? 160 * u : 0) * (1 - down) + (s === 1 ? 160 * down : 0); if (s === 1) m.z = -2; }
    return c;
  }
  // where the hands are: wrist x, y, and how much palm-up (0 grip, 1 open)
  function hands(t) {
    const C = cups(t), top = m => ({ x: m.x + Math.sin(m.a) * TALL, y: BASE - TALL * m.s + m.y, o: 0, a: m.a }), by = s => C.reduce((a, b) => Math.abs(b.x - s) < Math.abs(a.x - s) ? b : a);
    const PL = { x: 200, y: 470, o: 1, a: 0 }, PR = { x: 1400, y: 470, o: 1, a: 0 }, mix = (a, b, k) => ({ x: L(a.x, b.x, k), y: L(a.y, b.y, k) - Math.sin(k * Math.PI) * 26, o: L(a.o, b.o, k), a: L(a.a, b.a, k) });
    const now = i => { const s = SWAPS[i], q = SWAPS.slice(0, i).reduce((at, [, , p, r]) => at.map(v => v === p ? r : v === r ? p : v), [0, 1, 2]); return [top(C[q.indexOf(s[2])]), top(C[q.indexOf(s[3])])]; };
    let l, r;
    if (t < 1.85) { r = top(C[1]); const tip = ea(t, 0.12, 0.45); l = mix({ ...PL, a: 0.5 * tip, y: 470 - 10 * tip }, top(C[0]), ea(t, 0.9, 1.7)); }
    else if (t < 4.5) { let i = 0; while (i < 5 && t >= SWAPS[i + 1][0]) i++;
      if (t <= SWAPS[i][1]) [l, r] = now(i); else if (i < 5) { const [a0, b0] = now(i), n = now(i + 1), k = U.span(t, SWAPS[i][1], SWAPS[i + 1][0]); l = mix(a0, n[0], k); r = mix(b0, n[1], k); } else { const [a0, b0] = now(5), k = ea(t, 4.12, 4.42); l = mix(a0, top(by(SLOT[0])), k); r = mix(b0, top(by(SLOT[2])), k); } }
    else { const f = m => top(m), sorted = [...C].sort((a, b) => a.x - b.x); const own = C.map(c => c); // left keeps the left cup, right opens right then middle
      const atL = own.find(m => m === cupOf(t, 0)), c2 = cupOf(t, 2), c1 = cupOf(t, 1), k = ea(t, 5.45, 5.56), s = back((t - SHRUG) / 0.45);
      l = mix(f(C[atL ? atL.i : sorted[0].i]), PL, U.clamp(s, 0, 1.08)); r = mix(mix(f(C[c2.i]), f(C[c1.i]), k), PR, U.clamp(s, 0, 1.08)); }
    if (t > SHRUG + 0.4) { const w = Math.exp(-(t - LAND) * 6); if (t > LAND) r.y += 22 * Math.sin(Math.min(1, (t - LAND) * 5) * Math.PI) * w; }
    return [l, r];
  }
  function cupOf(t, slot) { const at = SWAPS.reduce((at, [, , p, r]) => at.map(v => v === p ? r : v === r ? p : v), [0, 1, 2]); return cups(t)[at.indexOf(slot)]; }
  function dot(t) {
    if (t < 0.4) { const k = U.span(t, 0.12, 0.4); return { x: 200 + 70 * k * k, y: 450 + 8 * k * k }; }
    if (t < 0.72) { const k = (t - 0.4) / 0.32; return { x: L(270, 395, k), y: 458 + 186 * k * k, sy: 1 + 0.15 * k, sx: 1 - 0.1 * k }; }
    if (t < 1.02) { const k = (t - 0.72) / 0.3, s = 0.35 * Math.exp(-(t - 0.72) * 16); return { x: L(395, 560, k), y: 644 - 4 * k * (1 - k) * 74 + 24 * s, sx: 1 + s, sy: 1 - s }; }
    if (t < 1.62) { const k = 1 - Math.pow(1 - U.span(t, 1.02, 1.4), 2); return { x: L(560, 800, k), y: L(644, 612, ea(t, 1.1, 1.4)) }; }
    if (t < POP) return { x: 800, y: 612, hidden: true };
    const h = hands(t)[1], k = U.span(t, POP, LAND);
    if (k < 1) return { r: 24 * U.lerp(0.4, 1, U.span(k, 0, 0.25)), x: L(1262, 1400, k), y: L(486, 450, k) - 4 * k * (1 - k) * 120, sx: 1 + 0.12 * Math.sin(k * 6), sy: 1 - 0.12 * Math.sin(k * 6) };
    return { x: h.x, y: L(h.y - 20, 450, ea(t, 7.7, 8)) };
  }
  const arm = (h, side) => { // rubber-hose sleeve: a curve from shoulder to wrist
    const s = side < 0 ? [598, 250] : [1002, 250], w = [h.x - side * 92 * h.o, h.y + L(-46, 14, h.o)], q = [L(L(s[0], w[0], 0.35) + side * 150, s[0] + side * 60, h.o), L(250, 600, h.o)];
    return { s, w, q, p: u => [(1 - u) * (1 - u) * s[0] + 2 * u * (1 - u) * q[0] + u * u * w[0], (1 - u) * (1 - u) * s[1] + 2 * u * (1 - u) * q[1] + u * u * w[1]] };
  };
  function sleeve(c, h, side, t) {
    const A = arm(h, side), e = A.p(0.97), f = A.p(0.85), a = Math.atan2(A.w[1] - f[1], A.w[0] - f[0]);
    c.lineCap = 'round'; for (const [col, w, o] of [[DEEP, 92, 0], [PLUM, 84, 0], ['#6c7390', 7, -30]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(A.s[0], A.s[1] + o * 0.6); c.quadraticCurveTo(A.q[0] , A.q[1] + o, ...(o ? [A.p(.9)[0], A.p(.9)[1] + o] : A.p(0.9))); c.stroke(); }
    if (side > 0 && t > 6.4 && t < POP + 0.05) { const b = A.p(L(0.25, 0.92, ea(t, 6.4, POP))); c.fillStyle = PLUM; c.beginPath(); c.ellipse(b[0], b[1] - 16, 58, 52, a, 0, TAU); c.fill(); c.strokeStyle = '#8b93b4'; c.lineWidth = 7; c.beginPath(); c.ellipse(b[0], b[1] - 16, 50, 44, a, -2.5, -0.9); c.stroke(); }
    c.save(); c.translate(...A.p(0.92)); c.rotate(a); c.fillStyle = SHADE; c.beginPath(); c.roundRect(-14, -46, 46, 92, 10); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.roundRect(-14, -46, 46, 70, 10); c.fill(); c.fillStyle = '#2456c4'; c.beginPath(); c.arc(10, 6, 7, 0, TAU); c.fill(); c.restore();
  }
  function glove(c, h, side) {
    c.save(); c.translate(h.x, h.y); c.scale(side, 1); c.strokeStyle = PLUM; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round';
    const pill = (x, y, a, l, w, f = CREAM) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-w / 2, -w / 2, l + w, w, w / 2); c.fillStyle = f; c.fill(); c.stroke(); c.restore(); };
    if (h.o > 0.5) { // palm up, fingers outward; the origin is the hollow of the hand
      c.rotate(-h.a * 1.0 * (side < 0 ? 1 : 1));
      pill(-42, -8, -1.15, 40, 27); pill(20, 6, -0.42, 62, 24, SHADE); pill(20, 12, -0.22, 70, 25); pill(16, 20, -0.05, 66, 25);
      c.beginPath(); c.moveTo(-88, -14); c.quadraticCurveTo(-46, 10, 0, 6); c.quadraticCurveTo(30, 4, 44, 14); c.quadraticCurveTo(40, 52, -10, 52); c.quadraticCurveTo(-60, 52, -90, 38); c.closePath(); c.fillStyle = CREAM; c.fill(); c.stroke();
      c.strokeStyle = SHADE; c.lineWidth = 6; c.beginPath(); c.moveTo(-70, 32); c.quadraticCurveTo(-20, 46, 22, 36); c.stroke();
    } else { // gripping a cup from above
      c.rotate(h.a * side); pill(-46, -6, 1.75, 44, 27);
      c.beginPath(); c.ellipse(0, -20, 62, 40, 0, 0, TAU); c.fillStyle = CREAM; c.fill(); c.stroke();
      for (let k = 0; k < 4; k++) pill(-24 + k * 25, -2 - Math.abs(k - 1.5) * 3, 1.62 - k * 0.05, 40 - Math.abs(k - 1.4) * 7, 26);
      c.strokeStyle = SHADE; c.lineWidth = 5; c.beginPath(); for (const x of [-18, 4, 26]) { c.moveTo(x, -44); c.lineTo(x + 1, -24); } c.stroke();
    }
    c.restore();
  }
  function cup(c, m) {
    c.save(); c.translate(m.x, BASE + m.y); if (m.y > -30) { c.fillStyle = 'rgba(20,30,60,.28)'; c.beginPath(); c.ellipse(10, 4, 100, 20, 0, 0, TAU); c.fill(); }
    c.scale(m.s, m.s); c.rotate(m.a);
    const g = c.createLinearGradient(-84, 0, 84, 0); g.addColorStop(0, '#173a94'); g.addColorStop(0.28, '#9cc4ff'); g.addColorStop(0.45, '#2f66d6'); g.addColorStop(1, '#122a6b');
    const p = new Path2D(); p.moveTo(-84, -2); p.lineTo(-60, -TALL + 8); p.quadraticCurveTo(0, -TALL - 12, 60, -TALL + 8); p.lineTo(84, -2); p.quadraticCurveTo(0, 30, -84, -2);
    c.fillStyle = g; c.fill(p); c.save(); c.clip(p); c.strokeStyle = CREAM; c.lineWidth = 11; c.beginPath(); c.moveTo(-90, -28); c.quadraticCurveTo(0, 4, 90, -28); c.moveTo(-80, -140); c.quadraticCurveTo(0, -122, 80, -140); c.stroke();
    c.fillStyle = CREAM; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 13 : 31, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(a) * r, -76 + Math.sin(a) * r); } c.fill(); c.restore();
    c.strokeStyle = PLUM; c.lineWidth = 5; c.stroke(p); c.restore();
  }
  function rabbit(c, t) {
    if (t < 5.5) return; const u = back((t - 5.52) / 0.35), ear = back((t - 5.62) / 0.4), look = ea(t, LAND, LAND + 0.15), jump = 26 * bump(t, LAND, LAND + 0.3);
    c.save(); c.translate(800, BASE + 4 - jump); c.scale(1, 0.7 + 0.3 * u); c.strokeStyle = PLUM; c.lineWidth = 5; c.fillStyle = CREAM;
    for (const s of [-1, 1]) { c.save(); c.translate(s * 20, -112); c.rotate(s * L(1.5, 0.16 + 0.04 * Math.sin(t * 9 + s), ear)); c.beginPath(); c.ellipse(0, -46, 15, 52, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = SHADE; c.beginPath(); c.ellipse(0, -42, 6, 34, 0, 0, TAU); c.fill(); c.fillStyle = CREAM; c.restore(); }
    c.beginPath(); c.ellipse(0, -34, 56, 40, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -88, 46, 40, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = PLUM; const bl = t > 5.95 && t < 6.05 ? 0.15 : 1; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 17 + 12 * look, -94, 6 + 2 * look, (8 + 2 * look) * bl, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(8 * look, -78, 6, 4, 0, 0, TAU); c.fill();
    c.restore();
  }
  function moth(c, t) {
    if (t < 5.05) return; const k = (t - 5.05), x = 1120 + 90 * Math.sin(k * 3) + 60 * k, y = 590 - 250 * k - 20 * Math.sin(k * 9), f = Math.abs(Math.sin(t * 15)); if (y < -60) return;
    c.save(); c.translate(x, y); c.rotate(0.3 * Math.sin(k * 3)); c.strokeStyle = PLUM; c.lineWidth = 4;
    for (const s of [-1, 1]) { c.fillStyle = '#8fc0f2'; c.beginPath(); c.ellipse(s * 21 * f, 10, 17 * f + 2, 17, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = CREAM; c.beginPath(); c.ellipse(s * 26 * f, -12, 25 * f + 2, 22, s * 0.5, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = PLUM; c.beginPath(); c.ellipse(0, 0, 5, 20, 0, 0, TAU); c.fill(); c.restore();
  }
  function magician(c, t) {
    const lx = t < 4.5 ? 0 : -14 * bump(t, 4.5, 5.2) + 14 * bump(t, 5.05, 5.6), up = 16 * ea(t, SHRUG, SHRUG + 0.25), look = 40 * ea(t, LAND - 0.1, LAND + 0.1);
    c.fillStyle = DEEP; c.beginPath(); c.moveTo(560, 640); c.bezierCurveTo(600, 480, 500, 300, 560, 214 - up); c.quadraticCurveTo(680, 158 - up, 800, 158); c.quadraticCurveTo(920, 158 - up, 1040, 214 - up); c.bezierCurveTo(1100, 300, 1000, 480, 1040, 640); c.fill();
    c.fillStyle = CREAM; c.beginPath(); c.moveTo(722, 140); c.lineTo(800, 520); c.lineTo(878, 140); c.fill(); c.fillStyle = '#3d4159'; c.beginPath(); c.moveTo(722, 150); c.lineTo(650, 250); c.lineTo(690, 272); c.lineTo(800, 530); c.closePath(); c.moveTo(878, 150); c.lineTo(950, 250); c.lineTo(910, 272); c.lineTo(800, 530); c.closePath(); c.fill();
    c.fillStyle = PLUM; for (const y of [250, 310, 370]) { c.beginPath(); c.arc(800, y, 7, 0, TAU); c.fill(); }
    c.save(); c.translate(lx + look * 0.5, -up * 0.4); // face, cut off by the top of the frame: only a chin and a moustache
    c.fillStyle = '#f6e2c4'; c.beginPath(); c.ellipse(800, 14, 112, 128, 0, 0, TAU); c.fill(); c.fillStyle = '#e3c79f'; c.beginPath(); c.ellipse(800, 14, 112, 128, 0, 0.35, 1.45); c.quadraticCurveTo(880, 100, 905, 50); c.fill();
    const mood = 0.25 + 0.5 * U.span(t, 1.5, 3) * (1 - ea(t, 4.5, 4.65)) - 0.75 * ea(t, 4.52, 4.7) - 0.35 * ea(t, 5.5, 5.7) + 2 * ea(t, LAND, LAND + 0.12) + 0.12 * Math.sin(t * 11) * (t < 4.4 ? 1 : 0.3);
    c.fillStyle = PLUM; c.beginPath(); c.ellipse(800 + look * 0.4, 78, 17 - 3 * ea(t, 4.5, 4.7), 5 + 11 * ea(t, LAND, LAND + 0.1) + 6 * bump(t, 4.5, 5), 0, 0, TAU); c.fill();
    c.strokeStyle = PLUM; c.lineCap = 'round'; for (const s of [-1, 1]) { const X = v => 800 + look * 0.4 + s * v; c.lineWidth = 19; c.beginPath(); c.moveTo(X(7), 48); c.quadraticCurveTo(X(40), 62, X(68), 46 - 12 * mood); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(X(68), 46 - 12 * mood); c.bezierCurveTo(X(112), 34 - 34 * mood, X(120), 8 - 34 * mood, X(96), 8 - 28 * mood); c.stroke(); } c.restore();
    c.fillStyle = '#2456c4'; c.strokeStyle = PLUM; c.lineWidth = 5; c.save(); c.translate(800, 165); c.rotate(TAU * ea(t, LAND, LAND + 0.45)); c.translate(-800, -165); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(800, 164); c.lineTo(800 + s * 74, 132); c.quadraticCurveTo(800 + s * 88, 164, 800 + s * 74, 198); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.roundRect(784, 148, 32, 34, 9); c.fill(); c.stroke(); c.restore();
  }
  function draw(c, t) {
    // an old magic poster: rays behind the magician's head. When the truth is out, they swing round to it.
    const sp = back(U.span(t, LAND, LAND + 0.3)) * (t > LAND ? 1 : 0), cx = L(800, 1400, sp), cy = L(330, 455, sp), turn = t * 0.05 + 1.1 * ea(t, LAND, LAND + 0.5);
    c.fillStyle = '#fdf0d2'; c.fillRect(0, 0, 1600, 900); c.fillStyle = '#9ed6e6'; c.beginPath();
    for (let k = 0; k < 18; k++) { const a = turn + k * TAU / 18; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 1900, cy + Math.sin(a) * 1900); c.lineTo(cx + Math.cos(a + TAU / 36) * 1900, cy + Math.sin(a + TAU / 36) * 1900); c.closePath(); } c.fill();
    c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(cx, cy, L(330, 150, sp), 0, TAU); c.fill(); c.strokeStyle = '#5fb3cd'; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, L(306, 132, sp), 0, TAU); c.stroke();
    const H = hands(t), C = cups(t); magician(c, t);
     const tg = c.createLinearGradient(0, 590, 0, 700); tg.addColorStop(0, '#d3e6ee'); tg.addColorStop(1, '#fffdf6'); c.fillStyle = '#1b3f9c'; c.beginPath(); c.rect(170, 660, 1260, 300); c.fill();
    c.fillStyle = '#2f62cf'; for (let k = 0; k < 21; k += 2) c.fillRect(170 + k * 60, 690, 60, 210); c.strokeStyle = PLUM; c.lineWidth = 5; c.strokeRect(170, 660, 1260, 300); c.fillStyle = CREAM; c.beginPath(); for (let k = 0; k < 21; k++) { c.moveTo(170 + k * 60, 690); c.arc(200 + k * 60, 694, 30, 0, Math.PI); } c.fill(); c.fillStyle = '#2456c4'; c.beginPath(); for (let k = 0; k < 21; k++) { c.moveTo(207 + k * 60, 708); c.arc(200 + k * 60, 708, 7, 0, TAU); } c.fill();
    c.fillStyle = tg; c.beginPath(); c.roundRect(150, 588, 1300, 110, 44); c.fill(); c.strokeStyle = PLUM; c.lineWidth = 5; c.stroke();
    if (t > 0.45 && t < 1.7) { const d = dot(t); c.fillStyle = 'rgba(20,30,60,.3)'; c.beginPath(); c.ellipse(d.x + 4, L(668, 638, ea(t, 1.1, 1.4)), 24, 7, 0, 0, TAU); c.fill(); }
    if (t > 4.6 && t < SHRUG + 0.3) { c.strokeStyle = '#7aa3b8'; c.lineWidth = 4; c.setLineDash([9, 9]); c.beginPath(); c.ellipse(480, 638, 66, 15, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    const front = t > 1.2 && t < 1.62; // the cup coming down over the dot belongs to over()
    rabbit(c, t); [...C].sort((a, b) => a.z - b.z).forEach(m => { if (!(front && m.i === 1)) cup(c, m); });
    H.forEach((h, i) => { if (!(front && i === 1)) { sleeve(c, h, i ? 1 : -1, t); glove(c, h, i ? 1 : -1); } });
    moth(c, t);
  }
  function over(c, t) {
    if (t > 1.2 && t < 1.62) { const h = hands(t)[1]; cup(c, cups(t)[1]); sleeve(c, h, 1, t); glove(c, h, 1); }
  }
  FILM.add({ n: 7, by: 'B', title: 'Up the sleeve', draw, dot, over,
    notes: [[0, .5, 50, .5, 'bass'], [0, .25, 69, .35, 'pluck'], [.5, .25, 65, .35, 'pluck'], [.75, .25, 74, .45, 'pluck'], [1, .25, 72, .35, 'pluck'], [1.5, .5, 62, .6, 'tick'], [1.5, .5, 45, .5, 'bass'],
      [2, .25, 62, .4, 'pluck'], [2.25, .25, 64, .4, 'pluck'], [2.5, .25, 65, .42, 'pluck'], [2.75, .25, 67, .44, 'pluck'], [3, .25, 69, .46, 'pluck'], [3.25, .25, 71, .5, 'pluck'], [3.5, .25, 72, .52, 'pluck'], [3.75, .25, 74, .56, 'pluck'], [4, .25, 76, .6, 'pluck'],
      [2, 1, 38, .45, 'bass'], [3, 1, 43, .5, 'bass'], [4.5, .5, 53, .6, 'bass'], [4.5, .5, 59, .4, 'pluck'], [5, .75, 84, .4, 'bell'], [5, .5, 52, .5, 'bass'], [5.5, .5, 50, .5, 'bass'], [5.5, .25, 79, .4, 'pluck'], [5.75, .25, 83, .4, 'pluck'],
      [6, .75, 57, .35, 'pad'], [6.5, .25, 64, .35, 'pluck'], [6.75, .25, 69, .4, 'pluck'], [7, .25, 71, .45, 'pluck'], [7.25, .75, 86, .65, 'bell'], [7.25, .75, 62, .5, 'pad'], [7.25, .75, 65, .5, 'pad'], [7.25, .75, 69, .5, 'pad'], [7.25, .5, 38, .7, 'bass']] });
})();
