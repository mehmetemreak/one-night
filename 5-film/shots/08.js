(() => {
  const U = FILM.U, G0 = FILM.GATE[7], G1 = FILM.GATE[8], CX = G0[0], CY = G0[1], HIT = 1.1, LAND = 6.75;
  // the picture hidden on the faces
  const SEAL = [[225, 575, 20], [285, 628, 30], [350, 655, 40], [450, 648, 66], [580, 615, 98], [715, 570, 122], [805, 475, 92], [852, 385, 60], [888, 300, 62], [940, 262, 40], [984, 226, 20]];
  const TAIL = [[290, 640, 24], [225, 690, 22], [170, 700, 14]], FLIP = [[800, 600, 40], [850, 680, 34], [925, 722, 22]], FLIPUP = [[820, 560, 40], [935, 540, 32], [1025, 485, 20]];
  const inside = (L, x, y) => { let m = 1e9; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], k = U.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); m = Math.min(m, Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) - U.lerp(a[2], b[2], k)); } return m; };
  const C = { plum: '#16294a', mid: '#31507f', cream: '#fbf0d2', orchid: '#4fa57c', orchid2: '#43966f', gold: '#eab52f', deep: '#1f6350', white: '#fffaf0' };
  function pic(x, y, armUp) {
    if (inside([[930, 274, 27], [984, 230, 13]], x, y) < 0) return C.mid;
    if (inside(armUp ? FLIPUP : FLIP, x, y) < 0) return C.mid;
    const s = Math.min(inside(SEAL, x, y), inside(TAIL, x, y));
    if (s < 0) return y > 560 && x > 420 && x < 790 && inside(SEAL, x, y) > -52 ? C.mid : C.plum;
    if (y > 728 && y < 868 && x > 470 - (y - 728) * .25 && x < 990 + (y - 728) * .25) return y < 760 || y > 840 ? C.gold : (Math.floor((x - 450) / 62) % 2 ? C.gold : C.deep);
    if (y > 800) return C.deep;
    return Math.hypot(x - 800, y - 420) < 395 ? C.cream : (Math.floor(Math.hypot(x - 800, y - 420) / 70) % 2 ? C.orchid : C.orchid2);
  }
  // the dominoes stand in rings round the place where the dot comes in
  const when = (r, da) => HIT + .06 + Math.pow(r - 86, .93) / 262 + da * .2 * Math.min(1, 400 / r + .15);
  const D = [];
  for (let k = 61; k >= 0; k--) { const r = 86 + k * 24, n = Math.round(r * 6.2832 / 25);
    for (let j = 0; j < n; j++) { const a = Math.PI + j / n * 6.2832, ux = Math.cos(a), uy = Math.sin(a), x = CX + ux * r, y = CY + uy * r; if (x < -45 || x > 1645 || y < -45 || y > 945) continue;
      let da = Math.abs(j / n * 6.2832); if (da > Math.PI) da = 6.2832 - da;
      const mx = x + ux * 13, my = y + uy * 13, id = k * 997 + j, face = pic(mx, my, 0), up = pic(mx, my, 1), cheer = (face == C.orchid || face == C.orchid2) && U.rand(id) < .3 ? (U.rand(id + 5) < .5 ? C.gold : C.white) : face;
      D.push({ x, y, a, ux, uy, t: when(r, da) + U.rand(id) * .05, face, cheer, up, tc: LAND + Math.hypot(mx - G1[0], my - G1[1]) / 1150 + U.rand(id + 3) * .08, w: 21.5 }); } }
  // the dot: hesitates, nudges, follows the wave, runs up the seal, hops
  const P = [[HIT, 1343, 450], [1.9, 1235, 520], [3.1, 830, 800], [4.35, 185, 690], [4.75, 235, 560], [5.2, 450, 575], [5.6, 640, 500], [5.95, 770, 370], [6.2, 850, 226]];
  function run(t) { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const p = P[i], q = P[i + 1], h = q[0] - p[0], k = U.clamp((t - p[0]) / h), sl = (j, m) => j == 0 ? 0 : j == P.length - 1 ? (P[j][m] - P[j - 1][m]) / (P[j][0] - P[j - 1][0]) : (P[j + 1][m] - P[j - 1][m]) / (P[j + 1][0] - P[j - 1][0]);
    const f = m => { const k2 = k * k, k3 = k2 * k; return p[m] * (2 * k3 - 3 * k2 + 1) + sl(i, m) * h * (k3 - 2 * k2 + k) + q[m] * (3 * k2 - 2 * k3) + sl(i + 1, m) * h * (k3 - k2); }; return { x: f(1), y: f(2) }; }
  function dot(t) {
    if (t < HIT) { const k = U.span(t, .15, .75), g = U.span(t, .75, HIT); return { x: g > 0 ? U.lerp(1432, 1343, g * g) : U.lerp(CX, 1432, U.ease(k)), y: CY }; }
    if (t < 6.2) return run(t);
    if (t < LAND) { const k = (t - 6.2) / (LAND - 6.2), z = 4 * k * (1 - k); return { x: U.lerp(850, G1[0], k), y: U.lerp(226, G1[1], k) - 62 * z, r: 24 + 17 * z }; }
    const s = t - LAND, w = Math.exp(-s * 3.6) * (1 - U.span(t, 7.5, 7.95)); return { x: G1[0] + 17 * Math.sin(s * 10) * w, y: G1[1] - 9 * Math.abs(Math.sin(s * 10)) * w };
  }
  const H = 29, T = 6.5;
  const shade = (c, d, h) => { const sx = 13 * h, sy = 17 * h, px = -d.uy * d.w / 2, py = d.ux * d.w / 2; c.fillStyle = 'rgba(10,70,55,.34)'; c.beginPath(); c.moveTo(d.x - px, d.y - py); c.lineTo(d.x + px, d.y + py); c.lineTo(d.x + px + sx, d.y + py + sy); c.lineTo(d.x - px + sx, d.y - py + sy); c.fill(); };
  const tilt = (d, t) => { const k = (t - d.t) / .24; return k < 0 ? 0 : k < 1 ? k * k * 1.42 : 1.42 - .1 * Math.abs(Math.sin((k - 1) * 3.2)) * Math.exp(-(k - 1) * 1.8) * (1 - U.clamp((k - 1.6) / .9)); };
  // one domino, at any moment of its life
  function paint(c, d, t) {
    const f = tilt(d, t), len = H * Math.sin(f), th = T * Math.cos(f), px = -d.uy, py = d.ux, arm = d.up != d.face; let w = d.w, col = d.face;
    if (arm || d.cheer != d.face) { const g = U.span(t, arm ? 7 : d.tc, arm ? 7.22 : d.tc + .25); w *= g > 0 ? Math.max(.08, Math.abs(Math.cos(g * Math.PI))) : 1; if (g > .5) col = arm ? d.up : d.cheer; }
    const q = (a, b, hw) => { c.beginPath(); c.moveTo(d.x + d.ux * a - px * hw, d.y + d.uy * a - py * hw); c.lineTo(d.x + d.ux * a + px * hw, d.y + d.uy * a + py * hw); c.lineTo(d.x + d.ux * b + px * hw, d.y + d.uy * b + py * hw); c.lineTo(d.x + d.ux * b - px * hw, d.y + d.uy * b - py * hw); c.fill(); };
    if (len > 1) { c.fillStyle = col; q(0, len, w / 2); if (f < 1.3) { c.fillStyle = 'rgba(255,255,255,' + (.55 * (1 - f / 1.3)) + ')'; q(0, len, w / 2); } }
    if (th > 1.4) { c.fillStyle = '#fffaf0'; q(len, len + th, w / 2); }
  }
  // the three states of rest are painted once: all standing, all fallen, all cheering
  const K = 1.5, still = T0 => { const m = document.createElement('canvas'); m.width = 1600 * K; m.height = 900 * K; const c = m.getContext('2d'); c.scale(K, K); c.fillStyle = TABLE; c.fillRect(0, 0, 1600, 900); if (T0 < 0) D.forEach(d => shade(c, d, 1)); D.forEach(d => paint(c, T0 < 9 ? d : Object.assign({}, d, { up: d.face }), T0)); return m; };
  const TABLE = '#a9d6b4', UP = still(-1), DOWN = still(6.7), CHEER = still(99);
  // the outline the wave has reached at time t
  const front = (c, t) => { c.beginPath(); for (let i = 0; i <= 120; i++) { const da = Math.abs(i / 120 * 2 - 1) * Math.PI, a = i / 120 * 2 * Math.PI; let lo = 0, hi = 1900; for (let n = 0; n < 14; n++) { const r = (lo + hi) / 2; if (when(Math.max(86, r), da) < t) lo = r; else hi = r; } c.lineTo(CX + Math.cos(a) * lo, CY + Math.sin(a) * lo); } c.closePath(); };
  function draw(c, t) {
    if (t < 6) {
      c.drawImage(UP, 0, 0, 1600, 900);
      if (t > HIT - .1) {
        c.save(); front(c, t + .1); c.clip(); c.fillStyle = TABLE; c.fillRect(0, 0, 1600, 900); c.restore();
        c.save(); front(c, t - .64); c.clip(); c.drawImage(DOWN, 0, 0, 1600, 900); c.restore();
        const M = D.filter(d => t > d.t - .22 && t < d.t + .78);
        c.save(); front(c, t + .1); c.clip(); for (const d of M) { const f = tilt(d, t); if (f < 1.3) shade(c, d, Math.cos(f)); } c.restore();
        for (const d of M) paint(c, d, t);
      }
    } else {
      c.drawImage(DOWN, 0, 0, 1600, 900);
      const R = (t - LAND - .36) * 1150; if (R > 0) { c.save(); c.beginPath(); c.arc(G1[0], G1[1], R, 0, 7); c.clip(); c.drawImage(CHEER, 0, 0, 1600, 900); c.restore(); }
      for (const d of D) if (d.up != d.face ? t > 7 : d.cheer != d.face && t > d.tc && t < d.tc + .5) { const h = d.w / 2 + .5, x = d.x, y = d.y, u = d.ux, v = d.uy; c.fillStyle = TABLE; c.beginPath(); c.moveTo(x + v * h, y - u * h); c.lineTo(x - v * h, y + u * h); c.lineTo(x + u * H - v * h, y + v * H + u * h); c.lineTo(x + u * H + v * h, y + v * H - u * h); c.fill(); paint(c, d, t); }
    }
    // the eye: it watches, then shuts with pleasure
    const e = U.span(t, 4.2, 4.5), p = dot(t);
    if (e > 0) { const joy = U.ease(U.span(t, 7.05, 7.2)), a = Math.atan2(p.y - 288, p.x - 885);
      c.save(); c.translate(885, 288); c.globalAlpha = e; c.fillStyle = C.plum; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.lineCap = 'round';
      if (joy < .5) { c.scale(1, 1 - joy); c.fillStyle = C.white; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.fillStyle = C.plum; c.beginPath(); c.arc(Math.cos(a) * 7, Math.sin(a) * 7, 10, 0, 7); c.fill(); }
      else { c.strokeStyle = C.white; c.lineWidth = 6; c.beginPath(); c.arc(0, 9, 16, Math.PI + .35, -.35); c.stroke(); } c.restore(); }
    // whiskers
    if (e > 0) { c.globalAlpha = e; c.strokeStyle = C.plum; c.lineWidth = 4; c.lineCap = 'round'; const tw = t > LAND ? 5 * Math.sin((t - LAND) * 22) * Math.exp(-(t - LAND) * 3) : 0; [[1012, 300], [992, 328], [962, 344]].forEach(([x, y], i) => { c.beginPath(); c.moveTo(958 - i * 8, 268 + i * 8); c.quadraticCurveTo(985 - i * 8, 276 + i * 14, x, y + tw); c.stroke(); }); c.globalAlpha = 1; }
    // the dot's own shadow, further off while it flies
    const z = ((p.r || 24) - 24) / 17; c.fillStyle = 'rgba(8,45,45,' + (.34 - .16 * z) + ')'; c.beginPath(); c.arc(p.x + 9 + 30 * z, p.y + 12 + 62 * z, 23 + 3 * z, 0, 7); c.fill();
  }
  const notes = [[1, .25, 74, .5, 'pluck']], run8 = [72, 71, 69, 67, 65, 64, 62, 60, 59, 57, 55, 53, 52, 50];
  run8.forEach((m, i) => notes.push([1.25 + i * .25, .25, m, .3 + (i % 2 ? 0 : .12), i % 4 ? 'tick' : 'pluck']));
  notes.push([1.5, 2, 38, .5, 'bass'], [3.5, 1.5, 43, .5, 'bass'], [4.75, .25, 57, .4, 'pluck'], [5, .25, 60, .42, 'pluck'], [5.25, .25, 62, .45, 'pluck'], [5.5, .25, 65, .48, 'pluck'], [5.75, .25, 67, .5, 'pluck'], [6, .25, 69, .55, 'pluck'], [5, 1.5, 45, .55, 'bass'],
    [6.75, 1.2, 74, .7, 'bell'], [6.75, 1.25, 50, .5, 'pad'], [7, 1, 57, .4, 'pad'], [7, 1, 38, .6, 'bass'], [7.25, .5, 77, .4, 'bell'], [7.5, .5, 81, .4, 'bell']);
  FILM.add({ n: 8, by: 'against', title: 'nothing on its nose', draw, dot, notes });
})();
