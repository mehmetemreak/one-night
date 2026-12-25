/* 15 (E) - unpicked. A stitched landscape; the loose end is pulled; everything comes out but the holes. */
(() => {
  const { clamp, lerp, ease, span, rand } = FILM.U, G0 = FILM.GATE[14], G1 = FILM.GATE[15];
  const INK = ['#27306b', '#3c4a94', '#5d70b4', '#93a5d2'], MOSS = ['#3f5a34', '#5d7b3f', '#839c51', '#a9b56d'], OAT = ['#c99a2c', '#ddb850'];
  const COL = [...INK, ...MOSS, ...OAT, '#fffdf6'];
  const EXIT = [1690, 770];
  const all = []; let seed = 1;
  const r = () => rand(seed++);
  // one stitch: ends, colour, thread width; `g` = group, `o` = order inside the group
  const st = (g, o, x1, y1, x2, y2, col, w = 5) => all.push({ g, o, x1, y1, x2, y2, col, w });

  const far = x => 470 - 95 * Math.exp(-(((x - 1240) / 330) ** 2)) - 60 * Math.exp(-(((x - 260) / 300) ** 2));
  const mid = x => 575 - 85 * Math.exp(-(((x - 520) / 380) ** 2)) + 25 * Math.sin(x / 210);
  const near = x => 735 - 70 * Math.exp(-(((x - 1330) / 420) ** 2)) + 22 * Math.sin(x / 170 + 1);
  function hill(g, top, bottom, cols, dir, gap, len) {
    for (let row = 0; row < 40; row++) for (let x = -20 - (row % 2) * len / 2; x < 1620; x += len) {
      const f = (X) => top(X) + 6 + row * gap, y = f(x);
      if (y > bottom(x) + 12 || y > 925) continue;
      const k = clamp(row * gap / 130 + (r() - .5) * .5 + .12 * Math.sin(x / 90 + row));
      st(g, dir * x + r() * 110 + row * 3, x + 2, y, x + len - 3, f(x + len), cols[Math.min(cols.length - 1, Math.floor(k * cols.length))], gap * .72);
    }
  }
  hill(3, far, mid, [INK[3], INK[2], INK[3]], -1, 11, 40);
  hill(2, mid, near, [INK[2], INK[1], INK[0]], 1, 11, 38);
  // house, on the middle hill
  { const X = 430, Y = 505;
    for (let i = 0; i < 17; i++) st(1, 300 + i * 4, X + i * 9, Y, X + i * 9, Y - 82, '#fffdf6', 8);
    for (let i = 0; i < 10; i++) st(1, 220 + i * 5, X - 18 + i * 9, Y - 84 - i * 8, X + 162 - i * 9, Y - 84 - i * 8, i % 2 ? OAT[0] : OAT[1], 7);
    for (let i = 0; i < 5; i++) st(1, 290 + i, X + 92 + i * 7, Y, X + 92 + i * 7, Y - 48, INK[0], 6);
    for (let i = 0; i < 4; i++) st(1, 285 + i, X + 28, Y - 60 + i * 8, X + 58, Y - 60 + i * 8, INK[1], 6);
    for (let i = 0; i < 3; i++) st(1, 215 + i, X + 104 + i * 8, Y - 118, X + 104 + i * 8, Y - 172, INK[0], 7);
    let px = X + 112, py = Y - 180; // smoke, in running stitch
    for (let i = 0; i < 13; i++) { const nx = X + 112 + 26 * Math.sin(i * .75) + i * 7, ny = py - 14; if (i % 4 !== 3) st(4, i, px, py, nx, ny, INK[3], 5); px = nx; py = ny; } }
  // trees, in feather stitch
  [[250, 545, 1], [330, 528, .75], [700, 545, 1.15], [1010, 610, .9], [1110, 615, 1.25], [1420, 590, .8]].forEach(([x, y, s], n) => {
    for (let i = 0; i < 3; i++) st(1, 1000 - n * 120, x + i * 6 - 6, y + 14, x + i * 6 - 6, y - 40 * s, INK[0], 6);
    for (let i = 0; i < 15; i++) { const w = (15 - i) * 4.6 * s, yy = y - 26 * s - i * 11 * s;
      st(1, 1000 - n * 120 + i * 3 + 5, x, yy - 20 * s, x - w, yy, MOSS[(i + n) % 3], 7 * s + 1); st(1, 1000 - n * 120 + i * 3 + 6, x, yy - 20 * s, x + w, yy, MOSS[(i + n + 1) % 3], 7 * s + 1); }
  });
  hill(0, near, () => 930, [MOSS[2], MOSS[1], MOSS[0]], -1, 12, 42);
  for (let i = 0; i < 46; i++) { const x = 20 + i * 35 + r() * 20, y = near(x) + 40 + r() * 130; // flowers: small crosses
    st(0, -x + 60, x - 8, y - 8, x + 8, y + 8, i % 3 ? '#fffdf6' : OAT[1], 5); st(0, -x + 61, x + 8, y - 8, x - 8, y + 8, i % 3 ? '#fffdf6' : OAT[1], 5); }
  [[1130, 250], [1215, 215], [1280, 275], [610, 190]].forEach(([x, y], n) => { st(4, 30 + n * 2, x - 26, y - 13, x, y, INK[0], 5); st(4, 31 + n * 2, x, y, x + 26, y - 13, INK[0], 5); });
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 - 1, q = i % 2 ? 98 : 74; // the sun's rays
    st(5, i, G0[0] + 40 * Math.cos(a), G0[1] + 40 * Math.sin(a), G0[0] + q * Math.cos(a), G0[1] + q * Math.sin(a), OAT[i % 2], 6); }

  // every group comes out during its own span; inside it, in its own order
  const SPAN = [[1.5, 2.75], [2.75, 3.6], [3.6, 4.4], [4.4, 4.95], [4.95, 5.2], [5.2, 5.65]];
  SPAN.forEach(([a, b], g) => { const L = all.filter(s => s.g === g).sort((p, q) => p.o - q.o);
    L.forEach((s, i) => { s.out = lerp(a, b, i / L.length); if (g === 0 && i < 34) s.out = i < 12 ? .75 + i * .01 : 1.25 + (i - 12) * .008; }); });
  const line = all.slice().sort((p, q) => p.out - q.out);

  function front(t) { // where the thread is leaving the cloth, smoothed
    let x = 0, y = 0, w = 0;
    for (const s of line) { const d = (s.out - t) / .07; if (d > -3 && d < 3) { const k = Math.exp(-d * d); x += k * (s.x1 + s.x2) / 2; y += k * (s.y1 + s.y2) / 2; w += k; } }
    if (w < .01) { const s = line.find(s => s.out > t) || line[line.length - 1]; return [(s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2]; }
    return [x / w, y / w];
  }
  const DROP = 5.65, LEFT = 6.2, SNAP = 7.2, LONG = 330;
  function herm(k, p0, m0, p1, m1) { const a = k * k, b = a * k; return p0 * (2 * b - 3 * a + 1) + m0 * (b - 2 * a + k) + p1 * (3 * a - 2 * b) + m1 * (b - a); }
  function swing(t) { const L = LONG * (1 - (1 - span(t, DROP, LEFT)) ** 2.2) ;
    const th = t < LEFT ? -.5 * ease(span(t, DROP, LEFT)) : herm((t - LEFT) / (SNAP - LEFT), -.5, 0, .7, 1.25);
    return { x: G0[0] + L * Math.sin(th), y: G0[1] + L * Math.cos(th) }; }
  const S = swing(SNAP), T = 8 - SNAP, GR = 1150, VX = (G1[0] - S.x) / T, VY = (G1[1] - S.y - GR * T * T / 2) / T;
  function dot(t) {
    if (t >= 7.999) return { x: G1[0], y: G1[1] };
    if (t > SNAP) { const u = t - SNAP; return { x: S.x + VX * u, y: S.y + VY * u + GR * u * u / 2, rot: u * 5 }; }
    if (t > DROP) return swing(t);
    const tug = t > .7 ? Math.exp(-((t % .5) * 9)) * span(t, 3.4, 5.4) * 9 : 0, turn = ease(span(t, 5.2, DROP));
    return { x: G0[0] + tug * (1 - turn), y: G0[1] + tug * .7 * (1 - turn), rot: turn * 6.28 };
  }

  const weaveA = new Path2D(), weaveB = new Path2D(), slub = new Path2D();
  for (let x = 3; x < 1600; x += 7) weaveA.rect(x, 0, 2, 900);
  for (let y = 3; y < 900; y += 7) weaveB.rect(0, y, 1600, 2);
  for (let i = 0; i < 150; i++) { const x = rand(i) * 1600, y = Math.floor(rand(i + 500) * 128) * 7, l = 40 + rand(i + 900) * 160; if (i % 2) slub.rect(x, y, l, 4); else slub.rect(Math.floor(x / 7) * 7, y, 4, l); }

  function thread(c, pts, col, w) { // with its little shadow
    const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    p.lineTo(...pts[pts.length - 1]);
    c.lineCap = 'round'; c.save(); c.translate(5, 9); c.strokeStyle = 'rgba(70,58,40,.22)'; c.lineWidth = w; c.stroke(p); c.restore();
    c.strokeStyle = col; c.lineWidth = w; c.stroke(p);
  }

  // Everything that is not coming out right now is painted once, when the file loads: STILL[g] is the cloth, the
  // holes of groups 0..g (hidden under their stitches while those are in) and the groups whose turn is later.
  const Q = 1.25;
  function stitches(c, L, t) {
    c.lineCap = 'round';
    c.beginPath(); c.strokeStyle = 'rgba(48,40,34,.33)'; c.lineWidth = 6; // the rows of a hill lie too close to show a shadow
    for (const s of L) if (s.out > t && (s.g === 1 || s.g > 3 || s.w === 5)) { c.moveTo(s.x1 + 2, s.y1 + 4); c.lineTo(s.x2 + 2, s.y2 + 4); }
    c.stroke();
    let col = null, w = 0, open = false;
    for (const s of L) if (s.out > t) {
      const lift = t > .7 ? clamp(1 - (s.out - t) / .1) : 0;
      if (s.col !== col || s.w !== w) { if (open) c.stroke(); c.beginPath(); open = true; c.strokeStyle = col = s.col; c.lineWidth = w = s.w; }
      c.moveTo(s.x1, s.y1); if (lift) c.quadraticCurveTo((s.x1 + s.x2) / 2 + 22 * lift, (s.y1 + s.y2) / 2 - 34 * lift, s.x2, s.y2); else c.lineTo(s.x2, s.y2);
    }
    if (open) c.stroke();
    c.beginPath(); c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 1.4; // sheen
    for (const s of L) if (s.out > t + .1) { c.moveTo(lerp(s.x1, s.x2, .15), lerp(s.y1, s.y2, .15) - 1.5); c.lineTo(lerp(s.x1, s.x2, .8), lerp(s.y1, s.y2, .8) - 1.5); }
    c.stroke();
  }
  // hills do not overlap themselves, so their stitches can be painted colour by colour
  const LIVE = [0, 1, 2, 3, 4, 5].map(g => { const L = all.filter(s => s.g === g); return g === 1 ? L : L.map((s, i) => [s, i]).sort((p, q) => p[0].w - q[0].w || COL.indexOf(p[0].col) - COL.indexOf(q[0].col) || p[1] - q[1]).map(p => p[0]); });
  const FLOWERS = LIVE[0].filter(s => s.w === 5); LIVE[0] = LIVE[0].filter(s => s.w !== 5);
  const STILL = [0, 1, 2, 3, 4, 5, -1].map(g => { // the last one is everything intact
    const k = document.createElement('canvas'); k.width = 1600 * Q; k.height = 900 * Q; const c = k.getContext('2d'); c.scale(Q, Q);
    c.fillStyle = '#eadfc8'; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(150,126,88,.13)'; c.fill(weaveA); c.fillStyle = 'rgba(255,252,240,.35)'; c.fill(weaveB);
    c.fillStyle = 'rgba(160,134,92,.13)'; c.fill(slub);
    c.fillStyle = 'rgba(92,72,42,.62)'; c.beginPath();
    for (const s of all) if (s.g <= g) { c.rect(s.x1 - 1.7, s.y1 - 1.7, 3.6, 3.6); c.rect(s.x2 - 1.7, s.y2 - 1.7, 3.6, 3.6); }
    c.fill();
    for (const q of [3, 2, 1, 0, 4, 5]) if (q > g) { stitches(c, LIVE[q], 0); if (!q) stitches(c, FLOWERS, 0); }
    return k;
  });

  function draw(c, t) {
    let g = SPAN.findIndex(s => t < s[1]); if (g < 0) g = 5;
    const intact = t < .7;
    c.drawImage(STILL[intact ? 6 : g], 0, 0, 1600, 900);

    const f = front(t), pulling = t > .75 && t < DROP, tug = pulling ? .5 + .5 * Math.exp(-((t % .25) * 10)) : 0;
    // the cloth puckers towards whoever is pulling
    if (pulling) { const a = Math.atan2(EXIT[1] - f[1], EXIT[0] - f[0]);
      c.save(); c.translate(f[0], f[1]); c.rotate(a); c.lineCap = 'round';
      for (let i = -4; i <= 4; i++) { if (!i) continue; const q = i * 34, l = 330 - Math.abs(i) * 45;
        [['rgba(80,62,40,.13)', 0], ['rgba(255,253,244,.2)', 7]].forEach(([s, o]) => { c.strokeStyle = s; c.lineWidth = 7 * tug + 2; c.beginPath(); c.moveTo(-l * .5, q * 1.7 + o); c.quadraticCurveTo(0, q * .35 + o, l, q * 1.5 + o); c.stroke(); }); }
      c.restore(); }

    if (!intact) { stitches(c, LIVE[g], t); if (!g) stitches(c, FLOWERS, t); }

    // the loose end, first lying there, then taut
    if (t < DROP + .3) {
      const taut = ease(span(t, .55, .78)), go = ease(span(t, DROP, DROP + .3)), a = go ? [lerp(G0[0], EXIT[0], go), lerp(G0[1], EXIT[1], go)] : f, pts = [], M = 26;
      const hum = pulling ? 5 * Math.sin(t * 75) + 12 * tug * Math.sin(t * 21) : 0;
      for (let i = 0; i <= M; i++) { const k = i / M, slack = (1 - taut) * Math.sin(k * Math.PI);
        pts.push([lerp(a[0], EXIT[0], k) + slack * 45 * Math.sin(k * 17), lerp(a[1], EXIT[1], k) - slack * (90 * Math.cos(k * 12)) + hum * Math.sin(k * Math.PI)]); }
      if (taut < 1 || go) thread(c, pts, go ? OAT[0] : MOSS[1], 5.5);
      else { // its colours are those of the stitches it just was
        thread(c, pts, MOSS[1], 5.5); let j = line.findIndex(s => s.out > t); if (j < 0) j = line.length;
        for (let i = 0; i < M; i++) { const s = line[Math.max(0, j - 1 - i * 3)]; c.strokeStyle = s.col; c.lineWidth = 5.5; c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke(); }
      }
    }

    // the button's shadow, and the last thread
    const d = dot(t), up = ease(span(t, DROP, LEFT));
    c.fillStyle = 'rgba(70,52,30,.26)'; c.beginPath(); c.arc(d.x + 4 + 14 * up, d.y + 6 + 20 * up, 24, 0, 7); c.fill();
    if (t > DROP) {
      const u = t - SNAP;
      if (u < 0) thread(c, [G0, [lerp(G0[0], d.x, .5), lerp(G0[1], d.y, .5)], [d.x, d.y]], INK[0], lerp(5, 2.4, span(t, 6.4, SNAP)));
      else { const k = Math.exp(-u * 5), n = [], q = []; // both ends spring back and curl
        for (let i = 0; i <= 12; i++) { const p = i / 12; n.push([G0[0] + p * 60 * Math.sin(p * 5 + u * 9 * k) + p * 70 * k, G0[1] + p * (70 + 90 * k)]);
          const l = 95 * (1 - span(u, .1, .72)); q.push([d.x - p * l, d.y - p * l * .7 + 12 * Math.sin(p * 7 - u * 16) * p]); }
        thread(c, n, INK[0], 4); if (u < .72) thread(c, q, INK[0], 4); }
      c.fillStyle = 'rgba(70,52,30,.8)'; [[-6, -6], [6, 6], [6, -6], [-6, 6]].forEach(([x, y]) => { c.beginPath(); c.arc(G0[0] + x, G0[1] + y, 2.6, 0, 7); c.fill(); });
    }
  }

  function over(c, t) { // it is a button: four holes, sewn crosswise. Plain dot at both gates.
    const k = ease(span(t, .15, .5)) * (1 - ease(span(t, 7.35, 7.8))); if (k <= 0) return;
    const d = dot(t); c.save(); c.translate(d.x, d.y); c.rotate(d.rot || 0); c.scale(k, k);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 17.5, 0, 7); c.stroke();
    c.fillStyle = '#2b2348'; [[-6, -6], [6, 6], [6, -6], [-6, 6]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); });
    if (t < SNAP) { c.strokeStyle = INK[0]; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, 6); if (t < DROP) { c.moveTo(6, -6); c.lineTo(-6, 6); } c.stroke(); }
    c.restore();
  }

  FILM.add({ n: 15, by: 'E', title: 'the loose end', draw, dot, over, notes: [
    [0, 1, 50, .35, 'pad'], [0, .5, 69, .3, 'bell'], [.75, .25, 62, .6, 'pluck'], [1.25, .25, 64, .65, 'pluck'],
    [1.5, .25, 74, .5, 'pluck'], [1.75, .25, 72, .5, 'pluck'], [2, .25, 71, .5, 'pluck'], [2.25, .25, 69, .5, 'pluck'], [2.5, .25, 67, .5, 'pluck'],
    [2.75, .5, 41, .6, 'bass'], [2.75, .25, 72, .5, 'pluck'], [3, .25, 71, .5, 'pluck'], [3.25, .25, 69, .55, 'pluck'], [3.5, .5, 40, .6, 'bass'], [3.5, .25, 67, .55, 'pluck'], [3.75, .25, 65, .55, 'pluck'],
    [4, .25, 76, .6, 'pluck'], [4.25, .25, 74, .6, 'pluck'], [4.5, .5, 38, .65, 'bass'], [4.5, .25, 72, .6, 'pluck'], [4.75, .25, 71, .6, 'pluck'], [5, .25, 77, .65, 'pluck'], [5.25, .25, 79, .7, 'pluck'], [5.5, .25, 81, .75, 'pluck'],
    [5.75, 1.25, 45, .5, 'bass'], [6.25, .75, 64, .3, 'pad'], [7.25, .25, 88, .8, 'tick'], [7.25, .5, 81, .55, 'bell'], [7.75, .25, 57, .5, 'pluck']] });
})();
