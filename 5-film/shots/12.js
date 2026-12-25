(() => {
  const U = FILM.U, HW = 120, HH = 60, X0 = 770, Y0 = 619, P = .34;
  const S = (i, j, h = 0) => [X0 + (i - j) * HW, Y0 + (i + j) * HH - h];
  const pop = k => { k = U.clamp(k); const s = 1.9, q = k - 1; return k === 0 ? 0 : 1 + q * q * ((s + 1) * q + s); };
  // the one empty lot, jacked up on the quarter beats
  const JACK = [[4.5, 95], [4.75, 100], [5, 110], [5.25, 125]];
  const lotH = t => JACK.reduce((a, [s, h]) => a + h * pop((t - s) / .24), 0);
  // neighbours: growth start and final height
  const NEAR = { '-1,0': [2.5, 215], '0,-1': [2.75, 190], '1,0': [3, 165], '0,1': [3.25, 150], '1,1': [3.5, 165], '-1,-1': [3, 235],
    '-1,1': [3.25, 230], '1,-1': [3.25, 250], '-1,2': [3.75, 120], '0,2': [3.75, 95], '2,0': [3.5, 130], '2,-1': [3.5, 185], '1,2': [4, 90], '2,1': [4, 105], '1,3': [4, 30], '0,4': [4, 26], '1,4': [4, 40] };
  const FLAT = { '1,0': 1, '2,0': 1, '3,0': 1, '0,3': 1, '0,1': 1, '1,1': 1 };
  const B = [];
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
    if (!i && !j) continue;
    const [x, y] = S(i, j); if (x < -130 || x > 1730 || y < -60 || y > 1230) continue;
    const key = i + ',' + j, r = U.rand(i * 13 + j * 71 + 5), r2 = U.rand(i * 31 + j * 17 + 9), d = Math.hypot(i, j), nr = NEAR[key];
    const park = key === '0,3' || (!nr && r2 > .87);
    B.push({ i, j, r, r2, park, next: key === '0,3', h0: FLAT[key] ? 0 : 16 + r * 20, a: nr ? nr[0] : 2.75 + Math.round((d * .3 + r * .5) * 4) / 4,
      h1: nr ? nr[1] : Math.max(34, (215 - d * 27) * (.55 + r * .75) - Math.max(0, i + j) * 10), kind: Math.floor(r2 * 4), tone: Math.floor(r * 2.99) });
  }
  B.sort((a, b) => a.i + a.j - b.i - b.j);
  const height = (b, t) => {
    let h = b.h0 + (b.h1 - b.h0) * (.45 * pop((t - b.a) / .3) + .55 * pop((t - b.a - .75) / .35));
    const hit = b.i === -1 && b.j === 1 ? 6.75 : b.i === -1 && b.j === 2 ? 7.25 : 0;      // roofs give a little when stepped on
    if (hit && t > hit) h -= 16 * Math.sin((t - hit) * 16) * Math.exp(-(t - hit) * 6);
    return h;
  };
  const poly = (c, f, p) => { c.beginPath(); p.forEach((q, k) => k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
  const TONES = [['#fbfdfa', '#b9dcd8', '#5fa9a8'], ['#fdfefb', '#d7ebe6', '#86c0bc'], ['#f1f8f4', '#93c8c5', '#3a8a8e']];
  const LOT = ['#f6cf5f', '#2b7f86', '#135a63'];
  function box(c, i, j, p, z0, z1, col, win, winCol) {
    const a = S(i - p, j - p, z1), b = S(i + p, j - p, z1), d = S(i + p, j + p, z1), e = S(i - p, j + p, z1), dz = z1 - z0;
    poly(c, col[1], [e, d, [d[0], d[1] + dz], [e[0], e[1] + dz]]);
    poly(c, col[2], [d, b, [b[0], b[1] + dz], [d[0], d[1] + dz]]);
    poly(c, col[0], [a, b, d, e]);
    if (!win || dz < 22) return;
    c.fillStyle = winCol; c.beginPath();
    for (let z = 13; z + 13 < dz; z += 24) for (let k = 0; k < win; k++) for (const s of [0, 1]) {
      const u0 = (k + .28) / win, u1 = (k + .72) / win, A = s ? d : e, C = s ? b : d;
      const x0 = U.lerp(A[0], C[0], u0), y0 = U.lerp(A[1], C[1], u0) + z, x1 = U.lerp(A[0], C[0], u1), y1 = U.lerp(A[1], C[1], u1) + z;
      c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, y1 + 11); c.lineTo(x0, y0 + 11);
    }
    c.fill();
  }
  function roof(c, i, j, p, z, up, col) {
    const b = S(i + p, j - p, z), d = S(i + p, j + p, z), e = S(i - p, j + p, z), top = S(i, j, z + up);
    poly(c, col[0], [e, d, top]); poly(c, col[1], [d, b, top]);
  }
  function tree(c, i, j, s) { const [x, y] = S(i, j); c.fillStyle = '#2f8a72'; c.beginPath(); c.moveTo(x - 11 * s, y); c.lineTo(x, y - 40 * s); c.lineTo(x, y + 5 * s); c.fill(); c.fillStyle = '#1f6d60'; c.beginPath(); c.moveTo(x + 11 * s, y); c.lineTo(x, y - 40 * s); c.lineTo(x, y + 5 * s); c.fill(); }
  function plot(c, i, j, z, p, f) { poly(c, f, [S(i - p, j - p, z), S(i + p, j - p, z), S(i + p, j + p, z), S(i - p, j + p, z)]); }
  function pegs(c, i, j, z) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [x, y] = S(i + a * .3, j + b * .3, z); c.fillStyle = '#fff'; c.fillRect(x - 2.5, y - 13, 5, 14); } }
  function building(c, b, t) {
    if (b.park) {
      plot(c, b.i, b.j, 0, P, b.next ? LOT[0] : '#a9d8c4');
      if (b.next) pegs(c, b.i, b.j, 0); else { tree(c, b.i - .15, b.j - .1, 1); tree(c, b.i + .12, b.j - .12, .8); tree(c, b.i + .05, b.j + .16, 1.15); }
      return;
    }
    const h = height(b, t), T = TONES[b.tone];
    if (h < 2) return plot(c, b.i, b.j, 0, P, '#eef7f2');
    const tall = U.ease((h - 40) / 60), wc = b.tone === 2 ? '#e9f6f1' : '#3f9296';
    if (b.kind === 1 && b.h1 > 110 && tall > 0 && !(b.i === -1 && b.j > 0)) { const m = h * .68; box(c, b.i, b.j, P, 0, m, T, 4, wc); box(c, b.i, b.j, P * .64, m, h, T, 3, wc); }
    else box(c, b.i, b.j, P, 0, h, T, 4, wc);
    if (b.i === -1 && (b.j === 1 || b.j === 2)) return;
    if (b.kind === 0 || b.h1 < 60) roof(c, b.i, b.j, P, h, 26, b.r > .5 ? ['#eadfbe', '#cdbd90'] : ['#cfe6df', '#9ccbc5']);
    else if (b.kind === 2) box(c, b.i - .08, b.j - .08, .13, h, h + 14, T);
    else if (b.kind === 3 && tall > 0) { const [x, y] = S(b.i, b.j, h); c.fillStyle = '#3a8a8e'; c.fillRect(x - 1.5, y - 34 * tall, 3, 34 * tall); poly(c, '#f6cf5f', [[x + 1, y - 34 * tall], [x + 20, y - 28 * tall], [x + 1, y - 21 * tall]]); }
  }
  function shadow(c, i, j, h) {          // sun from the right: long soft shadows to the left
    const L = h * .62, a = S(i - P, j - P), d = S(i + P, j + P), e = S(i - P, j + P);
    poly(c, null, [a, d, [d[0] - L, d[1] + L * .16], [e[0] - L, e[1] + L * .16], [a[0] - L, a[1] + L * .16]]); c.fill();
  }
  const front = b => b.i + b.j > 0;
  // the dot: contact point and flight
  const hop = (t, a, b, p, q, up) => { const k = U.clamp((t - a) / (b - a)); return { x: U.lerp(p[0], q[0], k), y: U.lerp(p[1], q[1], k) - up * 4 * k * (1 - k) }; };
  const TOP = () => [X0, Y0 - 430 - 24], R1 = [530, 365], R2 = [410, 535], ST = [446, 697];
  function dot(t) {
    if (t < 1.5) { const k = t / 1.5, e = k * (1.45 - .45 * k); return { x: U.lerp(1100, 850, e), y: U.lerp(700, 575, e) }; }
    if (t < 2) return hop(t, 1.5, 2, [850, 575], [X0, Y0 - 24], 62);
    const sq = (a, amt, w = 9) => t > a ? amt * Math.exp(-(t - a) * w) * Math.cos((t - a) * 24) : 0;
    const flat = q => ({ sx: 1 + q, sy: 1 - q });
    if (t < 6.25) {
      const h = lotH(t); let y = Y0 - 24 - h, q = sq(2, .22);
      if (t > 4 && t < 4.5) y -= 150 * 4 * (t - 4) * 2 * (1 - (t - 4) * 2) ;   // one jump to see over the walls
      for (const [s] of JACK) q += sq(s, .2, 14);
      if (t > 6) q += .26 * U.ease((t - 6) / .22);
      return { x: X0, y: y + 24 * q, ...flat(q) };
    }
    if (t < 6.75) return hop(t, 6.25, 6.75, TOP(), R1, 85);
    if (t < 7.25) return hop(t, 6.75, 7.25, R1, R2, 80);
    if (t < 7.65) return hop(t, 7.25, 7.65, R2, ST, 45);
    return hop(t, 7.65, 8, ST, [400, 720], 16);
  }
  const free = t => lotH(t) > 170;
  FILM.add({
    n: 12, by: 'economics', title: 'the empty lot', dot,
    draw(c, t) {
      const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#c4e4df'); g.addColorStop(1, '#a5d3cd'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
      for (const b of B) plot(c, b.i, b.j, 0, .385, 'rgba(255,255,255,.45)');
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.setLineDash([14, 16]); c.beginPath();
      for (let k = -9; k < 9; k++) { let a = S(k + .5, -10), b = S(k + .5, 10); c.moveTo(...a); c.lineTo(...b); a = S(-10, k + .5); b = S(10, k + .5); c.moveTo(...a); c.lineTo(...b); }
      c.stroke(); c.setLineDash([]);
      const H = lotH(t);
      c.fillStyle = 'rgba(24,96,104,.2)'; for (const b of B) if (!b.park) shadow(c, b.i, b.j, height(b, t)); if (H > 4) shadow(c, 0, 0, H);
      let done = false;
      const lot = () => {
        if (H < 3) plot(c, 0, 0, 0, P, LOT[0]); else box(c, 0, 0, P, 0, H, LOT, 5, '#f6cf5f');
        pegs(c, 0, 0, Math.max(0, H));
        const d = dot(t); if (t > 1.8 && t < 6.7) { const [x, y] = S(0, 0, H), k = U.clamp(1 - (y - 24 - d.y) / 170) * (1 - U.span(t, 6.25, 6.4)); c.fillStyle = `rgba(120,80,10,${.38 * k})`; c.beginPath(); c.ellipse(x - 9, y + 1, 26 * k, 10 * k, 0, 0, 7); c.fill(); }
      };
      for (const b of B) {
        if (!done && b.i + b.j >= 0) { lot(); done = true; }
        if (front(b) && t > 2.2 && !free(t)) continue;
        building(c, b, t);
      }
      if (t < 1.8) { const d = dot(t), k = t < 1.5 ? 1 : 1 - (t - 1.5) / .3; c.fillStyle = `rgba(15,80,88,${.35 * k})`; c.beginPath(); c.ellipse(d.x - 10, (t < 1.5 ? d.y : 575) + 25, 26, 9, 0, 0, 7); c.fill(); }
      if (t > 7.25) { const d = dot(t), k = U.ease((t - 7.25) / .4), y = U.lerp(721, 744, U.span(t, 7.65, 8)); c.fillStyle = `rgba(15,80,88,${.35 * k})`; c.beginPath(); c.ellipse(d.x - 10, y + 1, 26 * k, 9 * k, 0, 0, 7); c.fill(); }
      const mist = c.createLinearGradient(0, 0, 0, 520); mist.addColorStop(0, 'rgba(236,248,243,.8)'); mist.addColorStop(1, 'rgba(236,248,243,0)'); c.save(); c.fillStyle = mist;
      c.beginPath(); c.rect(0, 0, 1600, 520); if (H > 30) { const a = S(0, 0, H); c.moveTo(a[0] - 82, a[1]); c.lineTo(a[0], a[1] - 41); c.lineTo(a[0] + 82, a[1]); c.lineTo(a[0] + 82, 560); c.lineTo(a[0] - 82, 560); c.closePath(); } c.fill('evenodd'); c.restore();
      // paper birds, startled by the tower
      if (t > 4.7) for (let k = 0; k < 7; k++) {
        const u = t - 4.7 - k * .05, s = k % 2 ? 1 : -1; if (u < 0) continue;
        const x = X0 + s * (50 + u * (150 + 40 * U.rand(k + 2))), y = 330 - u * (70 + 60 * U.rand(k + 8)) - k * 9, f = Math.sin(u * 15 + k) * 11;
        poly(c, '#135a63', [[x - 19, y - f], [x, y], [x + 4, y + 7]]); poly(c, '#2b7f86', [[x + 19, y - f], [x, y], [x + 4, y + 7]]);
      }
    },
    over(c, t) { if (t > 2.2 && !free(t)) for (const b of B) if (front(b)) building(c, b, t); },
    notes: [[0, .25, 62, .35, 'pluck'], [.5, .25, 64, .35, 'pluck'], [1, .25, 65, .4, 'pluck'], [1.5, .25, 69, .45, 'pluck'], [2, .5, 50, .6, 'bass'],
      [2.5, .25, 74, .4, 'tick'], [2.75, .25, 74, .4, 'tick'], [3, .25, 67, .45, 'pluck'], [3.25, .25, 69, .45, 'pluck'], [3.5, .25, 71, .5, 'pluck'], [3.75, .25, 72, .5, 'pluck'],
      [3, 1.5, 53, .35, 'pad'], [4, .5, 76, .45, 'bell'], [4.5, .25, 62, .6, 'pluck'], [4.75, .25, 69, .65, 'pluck'], [5, .25, 74, .7, 'pluck'], [5.25, .75, 81, .7, 'bell'], [4.5, 1, 43, .6, 'bass'],
      [5.25, 1.5, 62, .4, 'pad'], [5.25, 1.5, 67, .35, 'pad'], [5.25, 1.5, 71, .35, 'pad'], [6.25, .25, 79, .4, 'pluck'], [6.75, .5, 76, .5, 'bell'], [7.25, .5, 72, .5, 'bell'], [7.75, .25, 69, .45, 'pluck']]
  });
})();
