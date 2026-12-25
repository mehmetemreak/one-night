(() => {
  const U = FILM.U, INK = '#14213d', CREAM = '#fff4d6', YEL = '#f4c22b', MID = '#e3ab14', STEEL = '#33486f';
  const BELT = 640, CX = 800, STEP = 275, R0 = 38, BREAK = 6.75, TAU = Math.PI * 2;
  const adv = t => U.ease(U.span(t, .75, 1.25)) + U.ease(U.span(t, 1.75, 2.25));
  // lower face of the ram
  const KEYS = [[0, 400, 1], [.3, 390, 0], [.5, 556, 1], [.65, 556, 1], [1, 400, 0], [1.3, 390, 0], [1.5, 556, 1], [1.65, 556, 1], [2, 400, 0], [2.3, 390, 0],
    [2.5, 614, 1], [2.75, 614, 1], [3, 420, 0], [3.3, 385, 0], [3.5, 622, 1], [3.9, 622, 1], [4.2, 430, 0], [4.75, 405, 0], [4.88, 405, 0], [5, 625, 1], [5.5, 625, 1]];
  function ram(t) {
    if (t >= 5.5) { // the dot pushes back, one heave to each beat
      const g = .22 * U.ease(U.span(t, 5.5, 5.75)) + .3 * U.ease(U.span(t, 6, 6.25)) + .48 * U.ease(U.span(t, 6.45, BREAK));
      return 625 - 219 * g + Math.sin(t * 70) * 2 * (1 - U.span(t, 6.7, 6.75));
    }
    for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) {
      const p = KEYS[i - 1], q = KEYS[i]; let k = (t - p[0]) / (q[0] - p[0]); k = q[2] ? k * k * k : U.ease(k);
      return U.lerp(p[1], q[1], k) + (t > 4.2 && t < 4.88 ? Math.sin(t * 90) * 3 : 0);
    }
  }
  const at = (x, y, r, sx, sy) => ({ x, y, r, sx, sy });
  function dot(t) {
    if (t < .5) { const k = t / .5; return at(250, 200 + (BELT - R0 - 200) * k * k, U.lerp(24, R0, U.ease(k)), 1 - .12 * k * Math.sin(k * 3.14), 1 + .15 * Math.sin(k * 3.14)); }
    const x = 250 + STEP * adv(t);
    if (t < 5.5) {
      const top = BELT - ram(t);
      let sy = 1, lift = 0;
      if (t < 1) { const u = U.span(t, .55, .95); lift = 70 * 4 * u * (1 - u); sy = 1 - .35 * Math.sin(U.span(t, .5, .6) * Math.PI); }
      for (const [s, a] of [[2.75, .3], [3.9, .5]]) if (t > s && t < s + 1) { const u = t - s; sy = 1 + a * Math.exp(-4.5 * u) * Math.sin(u * 17); }
      const h = Math.min(R0 * 2 * sy, top); sy = h / (R0 * 2);
      const sx = Math.min(3.1, Math.pow(1 / sy, .62));
      return at(x, BELT - h / 2 - lift, R0, sx, sy);
    }
    const w = 115;
    if (t < 6.85) { const h = t < BREAK ? BELT - ram(t) : 230; return at(CX, BELT - h / 2, w, 1 + .01 * Math.sin(t * 60) * (1 - U.span(t, 6.7, 6.85)), h / 2 / w); }
    const k = U.span(t, 6.85, 8), e = U.ease(U.span(t, 6.85, 7.75)), s = .16 * Math.sin(Math.PI * U.span(k, 0, .7));
    return at(U.lerp(800, 900, k), 150 + 375 * (1 - k) * (1 - k), U.lerp(w, 24, e), 1 - s, 1 + s);
  }
  // shapes as outlines of 40 points, so that any of them can be pressed into a square and come back
  const NP = 40, unit = [];
  const poly = pts => { const o = [], n = pts.length, per = []; let L = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); per.push(l); L += l; });
    for (let j = 0; j < NP; j++) { let d = j / NP * L, i = 0; while (d > per[i] && i < n - 1) d -= per[i++]; const p = pts[i], q = pts[(i + 1) % n], k = d / per[i]; o.push([U.lerp(p[0], q[0], k), U.lerp(p[1], q[1], k)]); } return o; };
  const reg = (n, r, r2) => poly(Array.from({ length: n }, (_, i) => { const a = -Math.PI * .75 + i / n * TAU, q = r2 && i % 2 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }));
  const spin = (p, a) => p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  const SQ = poly([[-1, -1], [1, -1], [1, 1], [-1, 1]]);
  const SH = [poly([[-1.15, 1], [0, -1.35], [1.15, 1]]), spin(reg(10, 1.45, .68), Math.PI * .25), reg(40, 1.12), poly([[-.4, -1.2], [.4, -1.2], [.4, -.4], [1.2, -.4], [1.2, .4], [.4, .4], [.4, 1.2], [-.4, 1.2], [-.4, .4], [-1.2, .4], [-1.2, -.4], [-.4, -.4]]),
    spin(reg(4, 1.4), Math.PI / 4), poly([[-.9, 1], [-.9, -.3], [-.55, -.85], [0, -1.15], [.55, -.85], [.9, -.3], [.9, 1]]), reg(6, 1.2), spin(reg(16, 1.35, .95), .1)];
  function shape(c, x, y, s, i, sq, col, rot) { // sq: 1 square, 0 itself
    const a = SH[i]; c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
    for (let j = 0; j < NP; j++) c.lineTo(U.lerp(a[j][0], SQ[j][0], sq) * s, U.lerp(a[j][1], SQ[j][1], sq) * s);
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  }
  const pop = u => u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(u * 15);
  const rect = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  function crack(c, pts, k, w) { if (k <= 0) return; c.strokeStyle = YEL; c.lineWidth = w; c.beginPath(); const n = (pts.length - 1) * k; c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const f = U.clamp(n - i + 1); if (f <= 0) break; c.lineTo(U.lerp(pts[i - 1][0], pts[i][0], f), U.lerp(pts[i - 1][1], pts[i][1], f)); } c.stroke(); }
  const SPLIT = [[0, 130], [-16, 98], [13, 66], [-11, 34], [0, 0]];
  function gear(c, x, y, r, n, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = MID; for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.fillRect(-r * .13, -r * 1.17, r * .26, r * .3); }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = YEL; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.fill(); c.fillStyle = MID; for (let i = 0; i < 3; i++) { c.rotate(TAU / 6); c.fillRect(-r * .7, -r * .07, r * 1.4, r * .14); } c.restore(); }
  function half(c, t, side, d, yr) { // one side of the machine: post, half of the head, one eye
    const b = t - BREAK, ang = side * (b > 0 ? (side < 0 ? .6 : .36) * U.ease(U.span(b, 0, .6)) + .03 * Math.sin(b * 16) * Math.exp(-3 * b) * U.span(b, .4, .6) : 0);
    const jolt = [.5, 1.5, 2.5, 3.5, 5].reduce((s, q) => s + (t >= q && t < q + .3 ? Math.sin((t - q) * 50) * Math.exp(-(t - q) * 14) * (q === 5 ? 14 : 6) : 0), 0);
    const heave = -14 * U.ease(U.span(t, 6.5, 6.75)), px = CX + side * 205;
    c.save(); c.translate(px, BELT + 40); c.rotate(ang); c.translate(-px, -(BELT + 40) + jolt * .5 + heave * (b > 0 ? 1 : 1));
    rect(c, px - 21, 200, 42, BELT - 100, STEEL); rect(c, px - 21, 200, 14, BELT - 100, INK);
    c.fillStyle = INK; c.beginPath(); c.moveTo(CX, 84); c.lineTo(CX + side * 225, 84); c.lineTo(CX + side * 255, 120); c.lineTo(CX + side * 255, 268); c.lineTo(CX, 268);
    if (t > 6.4) { c.lineTo(CX - 12, 215); c.lineTo(CX + 12, 165); c.lineTo(CX - 9, 120); } c.closePath(); c.fill();
    rect(c, Math.min(CX, CX + side * 255), 240, 255, 10, YEL);
    const ex = CX + side * 112, ey = 165, er = 50; // the eye
    c.fillStyle = CREAM; c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.fill();
    const dx = d.x - ex, dy = d.y - ey, L = Math.hypot(dx, dy) || 1, wide = U.ease(U.span(t, 5.4, 5.8)), pr = U.lerp(23, 11, wide);
    c.fillStyle = INK; c.beginPath(); c.arc(ex + dx / L * (er - pr - 6), ey + dy / L * (er - pr - 6), pr, 0, TAU); c.fill();
    const look = t < 2.6 ? .46 : t < 3.6 ? .3 : .18, lid = U.lerp(look, 0, wide), tilt = side * -.3 * U.ease(U.span(t, 2.8, 3.2));
    if (lid > .01) { c.save(); c.beginPath(); c.arc(ex, ey, er + 1, 0, TAU); c.clip(); c.translate(ex, ey); c.rotate(tilt); rect(c, -70, -90, 140, 90 - er + er * 2 * lid, STEEL); c.restore(); }
    c.restore();
  }
  function ramBlock(c, t, yr) {
    const b = t - BREAK, k = U.span(t, 5, 6.7);
    if (b <= 0) {
      rect(c, CX - 40, 260, 80, Math.max(0, yr - 130 - 255), STEEL); rect(c, CX - 40, 260, 22, Math.max(0, yr - 130 - 255), INK);
      c.save(); c.translate(CX, yr - 130); rect(c, -130, 0, 260, 130, INK); rect(c, -130, 112, 260, 18, STEEL);
      crack(c, SPLIT, k, 7); crack(c, [[-14, 98], [-52, 84], [-70, 50], [-112, 38]], U.span(t, 5.5, 6.4), 5); crack(c, [[12, 66], [48, 72], [66, 40], [108, 22]], U.span(t, 5.9, 6.7), 5); c.restore();
    } else for (const s of [-1, 1]) {
      const land = BELT + 175, y = Math.min(land, 280 + 65 - 330 * b + 1500 * b * b), k2 = U.span(b, 0, .72);
      c.save(); c.translate(CX + s * (65 + 250 * k2), y); c.rotate(s * 2.05 * k2); c.fillStyle = INK; c.beginPath();
      SPLIT.forEach(p => c.lineTo(p[0] - s * 65, p[1] - 65)); c.lineTo(s * 65, -65); c.lineTo(s * 65, 65); c.closePath(); c.fill(); c.restore();
    }
  }
  function draw(c, t) {
    const a = adv(t), d = dot(t), yr = ram(Math.min(t, BREAK)), run = U.ease(U.span(t, 6.9, 8)) * .5;
    rect(c, 0, 0, 1600, 900, YEL);
    const flash = U.span(t, BREAK, 7.35); // rays when it gives way
    if (t > BREAK) { c.save(); c.translate(CX, 525); c.fillStyle = '#ffe07a'; c.globalAlpha = 1 - U.ease(U.span(t, 7.3, 7.9)); const r1 = 1200 * Math.sqrt(flash), r0 = 1200 * U.ease(U.span(t, 7.1, 7.9));
      for (let i = 0; i < 16; i++) { const g = i / 16 * TAU + .1; c.beginPath(); c.moveTo(Math.cos(g) * r0, Math.sin(g) * r0); c.lineTo(Math.cos(g - .07) * r1, Math.sin(g - .07) * r1); c.lineTo(Math.cos(g + .07) * r1, Math.sin(g + .07) * r1); c.fill(); } c.restore(); }
    gear(c, 430, 380, 130, 12, a * 1.4); gear(c, 175, 505, 92, 9, -a * 1.98 + .2);
    rect(c, 205, -10, 90, 130, INK); rect(c, 190, 104, 120, 26, STEEL); // the pipe
    // the wall of approved squares
    for (let q = 0; q < 4; q++) rect(c, 1240, 196 + q * 104, 324, 10, INK);
    for (let q = 0; q < 4; q++) for (let p = 0; p < 5; p++) { const i = q * 5 + p, u = t - 6.9 - (p + (3 - q)) * .09, m = pop(u), hop = u > 0 ? 16 * Math.abs(Math.sin(u * 9)) * Math.exp(-3 * u) : 0;
      shape(c, 1276 + p * 63, 196 + q * 104 - 24 - hop, 22, (i * 3 + q) % 8, 1 - m, CREAM, 0); }
    half(c, t, -1, d, yr); half(c, t, 1, d, yr);
    // floor and belt
    rect(c, 0, 830, 1600, 70, INK);
    for (const x of [120, 460, 1140, 1480]) rect(c, x - 14, 690, 28, 150, STEEL);
    rect(c, 700, 690, 200, 145, STEEL); rect(c, 670, 800, 260, 35, INK);
    rect(c, 0, BELT, 1600, 62, INK);
    for (let i = -1; i < 14; i++) { const x = i * 137.5 + (a * STEP) % 137.5; rect(c, x, BELT + 5, 44, 6, YEL); }
    for (let i = 0; i < 13; i++) { const x = 40 + i * 127; c.fillStyle = CREAM; c.beginPath(); c.arc(x, BELT + 36, 15, 0, TAU); c.fill(); c.save(); c.translate(x, BELT + 36); c.rotate(a * STEP / 15); rect(c, -15, -2.5, 30, 5, INK); c.restore(); }
    // what rides on it
    const IT = [[2, 5], [1, 3], [0, 0, .5], [-1, 1, 1.5], [-3, 7, 99], [-4, 3, 99]];
    for (const [k, s, when] of IT) { const x = CX + STEP * (k + a), un = t - 6.85 - Math.abs(x - CX) / 1900, sq = when === 99 ? 0 : when && t < when ? 0 : 1 - pop(un);
      const press = when && when !== 99 && t < when && t > when - .1 ? U.span(BELT - yr, 110, 84) : 0, hop = un > 0 ? 60 * Math.abs(Math.sin(un * 7)) * Math.exp(-2.2 * un) : 0;
      const shy = when === 99 && t > 2.4 && t < BREAK ? -10 * [2.5, 3.5, 5].reduce((z, q) => z + (t > q ? Math.exp(-(t - q) * 2.5) : 0), 0) : 0;
      shape(c, x + shy, BELT - 42 - hop, 42, s, Math.max(sq, press), CREAM, when === 99 ? shy * .012 : 0); }
    ramBlock(c, t, yr);
    // dust of the blows
    for (const [q, f] of [[.5, .6], [1.5, .6], [2.5, .9], [3.5, 1.2], [5, 1.8]]) { const u = (t - q) / .45; if (u > 0 && u < 1) for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, v = .5 + U.rand(i + q * 9), e = 1 - (1 - u) * (1 - u), z = 13 * f * (1 - u) * v;
      c.save(); c.translate(CX + s * (140 + e * 130 * f * v), BELT - 6 - e * (1.2 - u) * 110 * f * U.rand(i * 3 + q)); c.rotate(u * 5 * s); rect(c, -z, -z * .5, z * 2, z, CREAM); c.restore(); } }
    // bolts and splinters
    const b = t - BREAK; if (b > 0) for (let i = 0; i < 26; i++) { const g = -Math.PI * U.rand(i + 40), v = 350 + 650 * U.rand(i + 80), x = CX + Math.cos(g) * v * b * 1.1, y = 380 + Math.sin(g) * v * b + 900 * b * b; if (y > 860) continue;
      const z = 7 + 13 * U.rand(i + 9); c.save(); c.translate(x, y); c.rotate(b * 9 * (U.rand(i) - .5)); c.fillStyle = i % 3 ? INK : CREAM; c.beginPath(); c.moveTo(-z, z); c.lineTo(z, z * .4); c.lineTo(0, -z); c.fill(); c.restore(); }
  }
  FILM.add({ n: 14, by: 'reviewer', title: 'the press', draw, dot, notes: [
    [0, .25, 74, .4, 'pluck'], [.5, .5, 38, .7, 'bass'], [.75, .25, 69, .3, 'tick'], [1, .25, 69, .3, 'tick'], [1.5, .5, 38, .7, 'bass'], [1.75, .25, 69, .3, 'tick'], [2, .25, 69, .3, 'tick'],
    [2.5, .5, 38, .85, 'bass'], [2.75, .25, 69, .5, 'pluck'], [3, .25, 74, .5, 'pluck'], [3.5, .5, 36, .95, 'bass'], [4, .25, 69, .5, 'pluck'], [4.25, .25, 77, .55, 'pluck'],
    [4.25, .75, 59, .35, 'pad'], [5, 1, 35, 1, 'bass'], [5.5, 1.25, 53, .45, 'pad'], [5.5, 1.25, 59, .4, 'pad'], [6, .75, 64, .45, 'pad'], [6.5, .25, 71, .5, 'pluck'],
    [6.75, 1, 38, 1, 'bass'], [6.75, 1.25, 62, .5, 'pad'], [6.75, .5, 74, .7, 'bell'], [7, .5, 77, .6, 'bell'], [7.25, .5, 81, .6, 'bell'], [7.5, .5, 84, .55, 'bell'], [7.75, .25, 86, .5, 'bell']] });
})();
