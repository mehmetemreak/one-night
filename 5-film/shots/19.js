/* 19 - H. Planted. The dot is a seed, then the tip of a tree, then the only fruit. */
(() => {
  const U = FILM.U, S = U.span, E = U.ease, L = U.lerp, R = U.rand, P = Math.PI;
  const PLUM = '#34202f', PLUM2 = '#4a3044', GY = 690, SX = 600, SY = 800, FX = 640, FY = 420, TX = 745, TY = 205, UPT = 3, BLOOM = 5, GUST = 6.1;
  const out = k => 1 - (1 - U.clamp(k)) ** 3, pop = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
  const gust = t => E(S(t, GUST - .1, GUST + .35)) * (1 - E(S(t, 6.9, 7.7)));
  const sway = (y, t) => { const h = Math.max(0, (GY - y) / 500); return h * h * (72 * gust(t) + 9 * gust(t) * Math.sin(t * 19) + 5 * Math.sin(t * 1.7) * S(t, 4.6, 5)); };

  // the path the shoot takes: seed -> ground -> fork -> tip
  const rise = k => { const q = 1 - k; return { x: q * q * q * SX + 3 * q * q * k * 585 + 3 * q * k * k * 640 + k * k * k * TX, y: q * q * q * SY + 3 * q * q * k * 560 + 3 * q * k * k * 420 + k * k * k * TY }; };
  const upK = t => out(S(t, UPT, 4.6));

  function dot(t) {
    if (t < 1) return { x: L(1150, SX, t), y: L(380, 668, t) - 4 * 190 * t * (1 - t) };
    if (t < UPT) {
      const b = t - 1, sq = b < .2 ? .25 * Math.sin(b / .2 * P) : 0, d = E(S(t, 1.25, 1.75));
      const drink = [2.25, 2.5, 2.75].reduce((s, a) => s + (t > a ? 5 * (1 - Math.exp(-(t - a) * 14)) : 0), 0);
      return { x: SX + (t > 2.75 ? 3 * Math.sin(t * 75) : 0), y: L(668 + 24 * sq, SY, d), sx: 1 + sq, sy: 1 - sq, r: 24 + drink };
    }
    if (t < GUST) { const k = upK(t), p = rise(k), v = (1 - S(t, UPT, 3.9)) * .35; const w = Math.sin(P * S(t, BLOOM - .5, BLOOM)); // draws breath, then blooms
      return { x: p.x + sway(p.y, t), y: p.y + 12 * w, r: L(39, 26, S(t, UPT, 3.6)) - 5 * w + 14 * E(S(t, BLOOM, 5.25)) * (1 - S(t, 5.4, 6)), sx: 1 - v * .6, sy: 1 + v, rot: .1 }; }
    // the weight of the fruit swings the bough over and down
    const a0 = Math.atan2(TY - FY, TX - FX), r0 = Math.hypot(TY - FY, TX - FX), a1 = Math.atan2(180, 160), r1 = Math.hypot(180, 160);
    const k = S(t, 6.35, 7.25), u = t < 7.25 ? k * k * (1.6 - .6 * k) : 1 + .085 * Math.sin((t - 7.25) * 12.566) * Math.exp(-(t - 7.25) * 3.2) * (1 - S(t, 7.7, 8));
    const a = L(a0, a1, u), r = L(r0, r1, u), g = sway(TY, t) * (1 - S(t, 6.35, 7));
    return { x: FX + r * Math.cos(a) + g, y: FY + r * Math.sin(a), r: L(26, 24, S(t, GUST, 6.6)) };
  }

  // the tree: grown once, from fixed random numbers
  const seg = [], bl = []; let q = 1;
  const rnd = () => R(q++ * 1.37);
  function start(g) { [[-2.75, 215, 20, 612, 520], [-2.1, 200, 24, 628, 450], [-1.3, 185, 22, 640, 425], [-.62, 235, 24, 634, 440], [-.12, 250, 19, 616, 500]].forEach((m, i) => g(m[3], m[4], m[0], m[1], m[2], 1, 3.5 + i * .06)); }
  start(function grow(x, y, a, len, w, d, t0) {
    const bend = (rnd() - .5) * .6, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    seg.push({ x, y, x1, y1, cx: x + Math.cos(a + bend) * len * .5, cy: y + Math.sin(a + bend) * len * .5, w, t0 });
    if (d >= 2) for (let i = 0; i < (d > 3 ? 3 : 2); i++) { const k = .3 + .8 * rnd(); bl.push({ x: L(x, x1, k) + (rnd() - .5) * 50, y: L(y, y1, k) + (rnd() - .5) * 50, s: 15 + 19 * rnd(), a: rnd() * 6.28, v: rnd() }); }
    if (d === 5) return;
    const n = d === 1 || rnd() < .28 ? 3 : 2;
    for (let i = 0; i < n; i++) { let b = a + (i / (n - 1) - .5) * 1.15 + (rnd() - .5) * .4; b += Math.sin(-P / 2 - b) * (y1 > 440 ? .75 : .08); grow(x1, y1, b, len * (.68 + .16 * rnd()), w * .6, d + 1, t0 + .24); }
  });
  for (let i = 0; i < 330; i++) { const a = rnd() * 6.283, k = .16 + .84 * Math.sqrt(rnd()); bl.push({ x: 720 + Math.cos(a) * 760 * k, y: 200 + Math.sin(a) * 330 * k, s: 17 + 21 * rnd(), a: rnd() * 6.28, v: rnd() }); }
  for (let i = bl.length; i--;) if (bl[i].y > 575 - 60 * R(i) || Math.hypot(bl[i].x - TX, bl[i].y - TY) < 62 || bl[i].y < -25 || bl[i].x < -25 || bl.some((o, j) => j > i && Math.hypot(o.x - bl[i].x, o.y - bl[i].y) < 25)) bl.splice(i, 1);
  bl.forEach(b => { b.t = BLOOM + Math.hypot(b.x - TX, b.y - TY) / 1500 + .06 * b.v; b.off = GUST + U.clamp(b.x / 1500) * .45 + .16 * b.v; });

  // roots: from the seed, in the soil
  const roots = []; for (let i = 0; i < 11; i++) { const a = P * (-.02 + i / 10 * 1.04), l = 90 + 190 * Math.abs(Math.cos(a)) + 60 * R(i + 50), pts = [[SX, SY]]; let x = SX, y = SY, b = a; for (let j = 0; j < 9; j++) { b += (R(i * 11 + j) - .5) * .8; x += Math.cos(b) * l / 9; y += Math.sin(b) * l / 9 * .55; pts.push([x, y]); } roots.push(pts); }

  function limb(c, s, k, t) { // one bough, up to k of its length
    const mx = L(s.x, s.cx, k), my = L(s.y, s.cy, k), nx = L(s.cx, s.x1, k), ny = L(s.cy, s.y1, k), ex = L(mx, nx, k), ey = L(my, ny, k);
    c.lineWidth = Math.max(1.4, s.w * (.35 + .65 * S(t, s.t0, s.t0 + 1.1))); c.beginPath(); c.moveTo(s.x + sway(s.y, t), s.y); c.quadraticCurveTo(mx + sway(my, t), my, ex + sway(ey, t), ey); c.stroke();
  }
  // one blossom, painted once and stamped: lilac edge, white, yellow heart
  let st = null; function stamp() {
    if (st) return st; st = document.createElement('canvas'); st.width = st.height = 80; const c = st.getContext('2d'); c.scale(.625, .625); c.translate(64, 64);
    [['#d3bfdd', 28.5], ['#fffdf6', 25.5]].forEach(([col, r]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.2566) * 33, y = Math.sin(i * 1.2566) * 33; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.moveTo(20, 0); c.arc(0, 0, 20, 0, 6.3); c.fill(); });
    c.fillStyle = '#d8b21f'; c.beginPath(); c.arc(0, 0, 11, 0, 6.3); c.fill(); return st;
  }
  function leaf(c, x, y, a, s, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .5, -s * .42, s, 0); c.quadraticCurveTo(s * .5, s * .42, 0, 0); c.fill(); c.restore(); }

  function child(c, t, d) {
    const hop = S(t, 3, 3.5), walk = E(S(t, 6.6, 7.3)); let x = L(L(695, 905, out(hop)), 848, walk), y = GY + 4 - 90 * 4 * hop * (1 - hop) * (hop < 1 ? 1 : 0);
    const pat = t > 1.2 && t < 2 ? Math.abs(Math.sin((t - 1.25) * P * 2)) : 0, kneel = E(S(t, 1.1, 1.3)) * (1 - E(S(t, 1.8, 2))), wind = gust(t), joy = E(S(t, 5, 5.2)) * (1 - S(t, 5.9, 6.2)), reach = E(S(t, 6.9, 7.4)), pour = E(S(t, 2, 2.2)) * (1 - S(t, 2.95, 3.02));
    y -= joy * 16 * Math.abs(Math.sin(t * P * 2)) ; if (walk > 0 && walk < 1) y -= 5 * Math.abs(Math.sin(t * 16));
    c.save(); c.translate(x, y); c.rotate(-.2 * kneel + .16 * wind + (hop > 0 && hop < 1 ? .3 * Math.sin(hop * P) : 0)); c.lineCap = 'round';
    const h = 12 * kneel, hd = -92 + h;
    c.strokeStyle = PLUM; c.lineWidth = 9; c.beginPath(); c.moveTo(-9, -24); c.lineTo(-10, -2); c.moveTo(9, -24); c.lineTo(10, -2); c.stroke();
    c.fillStyle = '#1d6a70'; c.beginPath(); c.moveTo(-10, -72 + h); c.quadraticCurveTo(0, -80 + h, 10, -72 + h); c.lineTo(27 + 8 * wind, -20); c.quadraticCurveTo(0, -12, -25 + 8 * wind, -20); c.fill();
    // arms: [left, right] hands in the child's own space
    let A = [-20, -38 + h], B = [20, -38 + h]; const to = (p, q2, k) => [L(p[0], q2[0], k), L(p[1], q2[1], k)];
    A = to(A, [-62, -6 - 16 * pat], kneel); B = to(B, [-48, -6 - 16 * (1 - pat) * kneel], kneel); A = to(A, [-34, -58], pour); B = to(B, [-26, -48], pour);
    A = to(A, [-34, -124], Math.max(joy, hop < 1 ? Math.sin(hop * P) : 0)); B = to(B, [34, -124], Math.max(joy, hop < 1 ? Math.sin(hop * P) : 0));
    A = to(A, [d.x - x - 16, d.y - y + 27], reach); B = to(B, [d.x - x + 19, d.y - y + 25], reach);
    c.strokeStyle = '#154f55'; c.lineWidth = 9; c.beginPath(); c.moveTo(-9, -66 + h); c.lineTo(A[0], A[1]); c.moveTo(9, -66 + h); c.lineTo(B[0], B[1]); c.stroke();
    c.fillStyle = '#7a5238'; [A, B].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); });
    // head looks at the dot, always
    const la = Math.atan2(d.y - (y + hd), d.x - x), lx = Math.cos(la), ly = Math.sin(la);
    c.fillStyle = PLUM; c.beginPath(); c.arc(0, hd - 2, 21, 0, 7); c.fill();
    c.fillStyle = '#7a5238'; c.beginPath(); c.arc(lx * 4, hd + 2 + ly * 3, 17, 0, 7); c.fill();
    c.fillStyle = '#fff'; [-6, 6].forEach(e => { c.beginPath(); c.arc(lx * 9 + e, hd + ly * 8, 4, 0, 7); c.fill(); }); c.fillStyle = PLUM; [-6, 6].forEach(e => { c.beginPath(); c.arc(lx * 10.5 + e, hd + ly * 9.5, 2.1, 0, 7); c.fill(); });
    if (pour > .01) { c.save(); c.translate(-34, -56); c.rotate(-.62 * pour); c.fillStyle = '#f8f3e4'; c.fillRect(-26, -16, 30, 28); c.strokeStyle = '#f8f3e4'; c.lineWidth = 6; c.beginPath(); c.moveTo(-24, 6); c.lineTo(-48, -12); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(-11, -16, 11, P, 0); c.stroke(); c.restore(); }
    c.restore();
    // the hat stays on until the gust
    const f = t - GUST - .25, hx = f > 0 ? x + 900 * f * f + 240 * f : x + 2, hy = f > 0 ? y + hd - 18 - 420 * f + 60 * Math.sin(f * 7) : y + hd - 17 - 3 * U.clamp((y - d.y) / 300);
    if (hx < 1700) { c.save(); c.translate(hx, hy); c.rotate(f > 0 ? f * 9 : -.2 * kneel); c.fillStyle = '#f8f3e4'; c.beginPath(); c.ellipse(0, 0, 31, 7, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -2, 17, P, 0); c.fill(); c.fillStyle = '#1d6a70'; c.fillRect(-17, -7, 34, 5); c.restore(); }
  }

  FILM.add({
    n: 19, by: 'H', title: 'the one fruit', dot,
    draw(c, t) {
      const d = dot(t), g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#eeae2c'); g.addColorStop(1, '#fbe4a4'); c.fillStyle = g; c.fillRect(0, 0, 1600, GY);
      c.fillStyle = 'rgba(255,246,214,.55)'; c.beginPath(); c.arc(1130, 560, 250, 0, 7); c.fill();
      [['#f0ca6e', 590, 46, 420, 0], ['#dfb552', 640, 30, 300, 2]].forEach(([col, y, a, w, p]) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, GY); for (let x = 0; x <= 1600; x += 40) c.lineTo(x, y + a * Math.sin(x / w * 2 + p) + a * .4 * Math.sin(x / w * 5)); c.lineTo(1600, GY); c.fill(); });
      // the ground, cut open
      c.fillStyle = PLUM; c.fillRect(0, GY, 1600, 210); c.fillStyle = PLUM2; for (let i = 0; i < 70; i++) { c.beginPath(); c.ellipse(R(i) * 1600, GY + 26 + R(i + 90) * 180, 5 + 15 * R(i + 200), 3 + 6 * R(i + 300), R(i) * 3, 0, 7); c.fill(); }
      c.strokeStyle = '#6d7f2c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 200; i++) { const x = i * 8 + 5 * R(i), h = 7 + 13 * R(i + 7); if (Math.abs(x - SX) < 40) continue; c.moveTo(x, GY + 3); c.lineTo(x + 3 + 14 * gust(t), GY - h); } c.stroke();
      const dig = E(S(t, 1.25, 1.7)), heave = S(t, 2.75, 3) * (1 - S(t, 3.05, 3.6)); if (dig > 0) { c.fillStyle = PLUM; c.beginPath(); c.ellipse(SX, GY + 2, 52, 16 * dig + 26 * heave, 0, P, 0); c.fill(); }
      // water goes down
      if (t > 2.1 && t < 3) { c.fillStyle = '#fffaf0'; for (let i = 0; i < 9; i++) { const k = (t - 2.15 - i * .07) / .22; if (k > 0 && k < 1) { c.beginPath(); c.arc(L(628, 604, k) + 9 * (R(i) - .5), L(632, GY - 6, k * k), 4, 0, 7); c.fill(); } }
        c.fillStyle = 'rgba(248,243,228,.75)'; [2.25, 2.5, 2.75].forEach(a => { const k = (t - a + .22) / .22; if (k > 0 && k < 1) { c.beginPath(); c.ellipse(SX, L(GY, SY - 26, k), 5, 11, 0, 0, 7); c.fill(); } }); }
      c.strokeStyle = '#e6d6b4'; c.lineJoin = 'round'; roots.forEach((r, i) => { const k = out(S(t, 2.25 + (i % 3) * .25, 3.1 + (i % 3) * .25)) * 9; if (k <= 0) return; c.lineWidth = 3 + 3 * S(t, 3, 4.5); c.beginPath(); c.moveTo(r[0][0], r[0][1]); for (let j = 1; j <= 9 && j - 1 < k; j++) { const f = Math.min(1, k - j + 1); c.lineTo(L(r[j - 1][0], r[j][0], f), L(r[j - 1][1], r[j][1], f)); } c.stroke(); });

      if (t > UPT) {
        c.strokeStyle = c.fillStyle = PLUM;
        // the trunk, thick below and thin above, as far as the dot has got; above the fork it follows the fruit
        const k = upK(t), fat = 8 + 50 * E(S(t, UPT + .1, 4.9)), KF = .64, bent = t >= GUST, top = Math.min(k, bent ? KF : 1), n = 26, a = [], b = [];
        for (let i = 0; i <= n; i++) { const u = i / n * top, p = rise(u), w = (fat * (1 - u / Math.max(k, .02) * .84) + (u < .25 ? fat * .5 * (1 - u * 4) : 0)) / 2; a.push([p.x + w + sway(p.y, t), p.y]); b.push([p.x - w + sway(p.y, t), p.y]); }
        c.beginPath(); c.moveTo(a[0][0], a[0][1]); a.concat(b.reverse()).forEach(p => c.lineTo(p[0], p[1])); c.fill();
        if (bent) { const f = rise(KF), fx = f.x + sway(f.y, t), m = S(t, 6.35, 7.25), cx = L((fx + d.x) / 2 - 12, 790, E(m)), cy = L((f.y + d.y) / 2, 250, E(m)); let px = fx, py = f.y; for (let i = 1; i <= 16; i++) { const u = i / 16, v = 1 - u, x = v * v * fx + 2 * v * u * cx + u * u * d.x, y = v * v * f.y + 2 * v * u * cy + u * u * (d.y - 20 * m); c.lineWidth = L(25, 5, u); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); px = x; py = y; }
          const lf = pop(S(t, 7, 7.4)); if (lf) { leaf(c, d.x, d.y - 24, -.5, 46 * lf, '#6d7f2c'); leaf(c, d.x, d.y - 24, -2.7, 38 * lf, '#8a9c35'); } }
        for (const s of seg) { const u = out((t - s.t0) / .42); if (u > 0) limb(c, s, u, t); }
        // after the storm, first leaves
        if (t > 6.9) seg.forEach((s, i) => { if (s.w > 7 || i % 2) return; const u = pop(S(t, 6.9 + s.x1 / 2600 + .2 * R(i), 7.3 + s.x1 / 2600 + .2 * R(i))); if (u > 0) leaf(c, s.x1 + sway(s.y1, t), s.y1, R(i + 5) * 6.28, 24 * u, i % 4 ? '#8a9c35' : '#6d7f2c'); });
        // blossom: lilac shade, white, yellow heart
        if (t > BLOOM) { const on = []; for (const b of bl) if (t > b.t && t < b.off) on.push([b.x + sway(b.y, t), b.y, b.s * pop(S(t, b.t, b.t + .3)), b.a + .25 * (1 - S(t, b.t, b.t + .5))]);
          const pic = stamp(); on.forEach(o => { const z = o[2] * 1.12, C = Math.cos(o[3]) * z / 60, D = Math.sin(o[3]) * z / 60; c.save(); c.transform(C, D, -D, C, o[0], o[1]); c.drawImage(pic, -64, -64, 128, 128); c.restore(); }); }
        // and the gust takes it: every blossom becomes three petals
        if (t > GUST) { c.fillStyle = '#fffdf6'; bl.forEach((b, i) => { const f = t - b.off; if (f <= 0) return; for (let j = 0; j < 3; j++) { const v = 500 + 700 * R(i * 2 + j), x = b.x + 40 + v * f + 700 * f * f, y = b.y + (R(i + j * 77) - .35) * 330 * f + 34 * Math.sin(f * 7 + i); if (x > 1640 || y < -20) continue; const a = i + f * 9, r = b.s * .55; const C = Math.cos(a) * r, D = Math.sin(a) * r, w = .35 + .4 * Math.abs(Math.sin(f * 8 + i)); c.beginPath(); c.moveTo(x - C, y - D); c.quadraticCurveTo(x - D * w * 1.6, y + C * w * 1.6, x + C, y + D); c.quadraticCurveTo(x + D * w * 1.6, y - C * w * 1.6, x - C, y - D); c.fill(); } }); }
        // clods thrown up as it breaks through
        const f = t - UPT; if (f < .8) { c.fillStyle = PLUM; for (let i = 0; i < 16; i++) { const y = GY - (260 + 330 * R(i)) * f + 900 * f * f; if (y < GY) { c.beginPath(); c.arc(SX + (R(i + 30) - .5) * 620 * f, y, 4 + 8 * R(i + 60), 0, 7); c.fill(); } } }
      }
      child(c, t, d);
    },
    notes: [[0, .5, 81, .45, 'pluck'], [.25, .5, 77, .4, 'pluck'], [.5, .5, 74, .4, 'pluck'], [1, 1, 38, .6, 'bass'], [1.5, .25, 50, .4, 'tick'], [1.75, .25, 50, .4, 'tick'], [2.25, .25, 76, .4, 'bell'], [2.5, .25, 77, .45, 'bell'], [2.75, .25, 79, .5, 'bell'],
      [3, 2, 38, .9, 'bass'], [3, .25, 62, .6, 'pluck'], [3.25, .25, 65, .6, 'pluck'], [3.5, .25, 69, .65, 'pluck'], [3.75, .25, 72, .65, 'pluck'], [4, .25, 74, .7, 'pluck'], [4.25, .25, 77, .7, 'pluck'], [4.5, .5, 81, .75, 'pluck'],
      [5, 1.5, 43, .9, 'bass'], [5, 1.5, 62, .7, 'pad'], [5, 1.5, 67, .7, 'pad'], [5, 1.5, 71, .7, 'pad'], [5, 1.5, 86, .8, 'bell'], [5.25, 1, 83, .6, 'bell'], [5.5, 1, 88, .6, 'bell'], [6.25, .25, 84, .5, 'pluck'], [6.5, .25, 79, .45, 'pluck'], [6.75, .25, 74, .4, 'pluck'], [7.25, .75, 50, .6, 'bass'], [7.25, .75, 69, .5, 'bell'], [7.5, .5, 74, .5, 'bell']]
  });
})();
