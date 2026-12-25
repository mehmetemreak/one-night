(() => {
  const U = FILM.U, TOP = 674, WR = 19, LEN = 470, BL = 645, BR = 955, XL = 560, XR = 1000, CY = TOP - WR;
  const key = (ks, t) => { // [[time, v...], ...] eased
    if (t <= ks[0][0]) return ks[0].slice(1);
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const p = ks[i - 1], q = ks[i], k = U.ease((t - p[0]) / (q[0] - p[0])); return p.slice(1).map((v, j) => U.lerp(v, q[j + 1], k)); }
    return ks[ks.length - 1].slice(1);
  };
  const dotX = t => key([[0, 1250], [1.5, 972], [1.85, 962], [2.35, 1082], [4.0, 1082], [6.2, 520], [8, 350]], t)[0];
  // the worm: tail x, head x, head y
  const TAIL = [[0, 130], [.5, 130], [1.0, 345], [1.5, 345], [2.0, XL], [8, XL]];
  const HEAD = [[0, 400, CY], [.5, 545, CY], [1.0, 545, CY], [1.5, 632, CY], [2.1, 632, CY], [2.6, 700, 420], [3.0, 850, 500], [3.2, 830, 470], [3.7, XR, CY], [5.95, XR, CY], [6.4, 900, 440], [6.95, 680, 285], [7.5, 500, 440], [8, 484, 455]];
  const bez = (a, b, d, e, k) => { const m = 1 - k; return m * m * m * a + 3 * m * m * k * b + 3 * m * k * k * d + k * k * k * e; };
  const N = 46;
  function curve(ax, ay, bx, by, h, lean, look) {
    const near = 1 - U.clamp(Math.abs(bx - ax) / 330), p = []; // feet close together: the arch bulges out like an omega
    const c1 = [ax + h * U.lerp(lean - near * .55, .62, look), ay - h], c2 = [bx + h * U.lerp(.1 + near * .55, .72, look), by - h * U.lerp(1, .62, look)];
    for (let i = 0; i <= N; i++) p.push([bez(ax, c1[0], c2[0], bx, i / N), bez(ay, c1[1], c2[1], by, i / N)]);
    return p;
  }
  const long = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
  function worm(t) {
    const x0 = dotX(t);
    if (t >= 3.7 && t <= 5.95) { // a bridge, bending where the weight is
      const u = U.clamp((x0 - 622) / 356), D = 82 * 4 * u * (1 - u) + 5 * Math.sin((t - 3.7) * 14) * Math.exp(-(t - 3.7) * 6) , xm = U.clamp(x0, 690, 910), p = [];
      for (let i = 0; i <= N; i++) { const x = U.lerp(XL, XR, i / N), k = U.clamp(x < xm ? (x - 622) / (xm - 622) : (978 - x) / (978 - xm)); p.push([x, CY + D * U.lerp(Math.sin(k * Math.PI / 2), U.ease(k), .6)]); }
      return p;
    }
    const ax = key(TAIL, t)[0], [bx, by] = key(HEAD, t), look = U.ease(U.span(t, 6.1, 7.1));
    const lift = t < 2 ? Math.sin(Math.PI * U.span(t, .5, 1)) * 14 + Math.sin(Math.PI * U.span(t, 1.5, 2)) * 14 : 0;
    let lo = 0, hi = 700; // the body never changes length: find the arch that fits
    for (let i = 0; i < 11; i++) { const m = (lo + hi) / 2; long(curve(ax, CY - lift, bx, by, m, .1, look)) < LEN ? lo = m : hi = m; }
    return curve(ax, CY - lift, bx, by, lo, .1, look);
  }
  function place(t) {
    const x = dotX(t); let y = over(x) ? 1e4 : 650;
    if (t > 3.4 && t < 7) for (const [px, py] of worm(t)) { const dx = x - px, r = 24 + WR; if (Math.abs(dx) < r) y = Math.min(y, py - Math.sqrt(r * r - dx * dx)); }
    if (y > 9e3) y = 650;
    const j = U.span(t, 1.85, 2.3); y -= 46 * Math.sin(Math.PI * j);
    const s = Math.sin(Math.PI * j) * .14, q = Math.sin(Math.PI * U.span(t, 2.3, 2.5)) * .16;
    return { x, y: y + 24 * q, sx: 1 - s * .6 + q, sy: 1 + s - q };
  }
  const over = x => x > BL && x < BR;
  // paper shadow: the same shape laid down three times, a little further off each time (a blur would cost too much)
  let sh = [0, 0];
  const shade = (c, y, a) => { sh = [y, a]; };
  const cast = (c, paint, a = 0) => { const [y, al] = sh, q = Math.sin(a), k = Math.cos(a); for (let i = 1; i <= 3; i++) { const dx = y * .22 * i, dy = y * .5 * i; c.save(); c.translate(dx * k + dy * q, dy * k - dx * q); c.fillStyle = c.strokeStyle = `rgba(18,52,50,${al})`; paint(); c.restore(); } };
  function leaf(c, x, y, len, w, a, col, vein) {
    c.save(); c.translate(x, y); c.rotate(a); const cut = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .25, -w, len * .7, -w * .8, len, 0); c.bezierCurveTo(len * .7, w * .7, len * .25, w, 0, 0); }; cast(c, () => { cut(); c.fill(); }, a); cut(); c.fillStyle = col; c.fill();
    if (vein) { c.strokeStyle = vein; c.lineWidth = Math.max(2, len * .008); c.beginPath(); c.moveTo(len * .04, 0); c.lineTo(len * .93, 0); for (let i = 1; i < 7; i++) { const u = len * i / 7.6, v = w * .55 * Math.sin(Math.PI * i / 7.6); c.moveTo(u, 0); c.lineTo(u + len * .09, -v); c.moveTo(u, 0); c.lineTo(u + len * .09, v); } c.stroke(); }
    c.restore();
  }
  function branch(c, side) { // torn end at BL / BR, flat enough on top to roll on
    const e = side < 0 ? BL : BR, o = side < 0 ? -40 : 1640, d = side;
    c.beginPath(); c.moveTo(o, TOP); c.lineTo(e, TOP); c.lineTo(e - d * 9, TOP + 13); c.lineTo(e + d * 6, TOP + 21); c.lineTo(e - 0 + d * 26, TOP + 33); c.lineTo(e + d * 20, TOP + 44);
    c.bezierCurveTo(e + d * 200, TOP + 58, e + d * 330, TOP + 62, o, TOP + 92); c.closePath();
  }
  FILM.add({
    n: 2, by: 'logic', title: 'the measure of it',
    draw(c, t) {
      const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#e9efdf'); g.addColorStop(.6, '#cfe0d2'); g.addColorStop(1, '#a9c9c0'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
      const w = Math.sin(t * .8), w2 = Math.sin(t * .6 + 2);
      c.fillStyle = '#f7f3dc'; c.beginPath(); c.arc(800, 300, 215, 0, 7); c.fill();
      // far leaves, then nearer ones, framing the gap
      shade(c, 10, 0.042);
      leaf(c, -60, 330, 620, 120, -.32 + w * .012, '#c0d6c6'); leaf(c, 1680, 250, 640, 130, Math.PI + .22 + w2 * .012, '#bdd4c5');
      leaf(c, 1690, 900, 700, 130, Math.PI + .16 + w * .01, '#93bab0'); leaf(c, -80, 930, 640, 120, -.14 + w2 * .01, '#96bdb2');
      shade(c, 14, 0.084);
      leaf(c, -70, 60, 560, 105, .24 + w2 * .015, '#6fa195', '#83b1a5'); leaf(c, 1660, 20, 500, 95, Math.PI - .3 + w * .015, '#6a9c91', '#7eaca1');
      // the broken branch
      const tap = 3 * Math.sin((t - 1.6) * 16) * Math.exp(-Math.max(0, t - 1.6) * 5) * (t > 1.6 ? 1 : 0);
      [-1, 1].forEach(s => {
        c.save(); shade(c, 16, 0.126); cast(c, () => { branch(c, s); c.fill(); }); branch(c, s); c.fillStyle = '#23504d'; c.fill(); c.clip();
        c.strokeStyle = '#326660'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); const y = TOP + 13 + i * 13; c.moveTo(s < 0 ? -20 : BR + 30 + i * 26, y); c.bezierCurveTo(s < 0 ? 200 : 1150, y - 4, s < 0 ? 400 : 1350, y + 7, s < 0 ? BL - 30 - i * 24 : 1620, y + (s < 0 ? -2 : 5)); c.stroke(); }
        c.fillStyle = '#e8dcae'; c.beginPath(); const e = s < 0 ? BL : BR; c.moveTo(e - s * 20, TOP); c.lineTo(e + s * 3, TOP); c.lineTo(e + s * -2, TOP + 14); c.lineTo(e + s * 13, TOP + 21); c.lineTo(e + s * 32, TOP + 34); c.lineTo(e + s * 26, TOP + 50); c.lineTo(e - s * 30, TOP + 60); c.fill(); c.restore();
      });
      shade(c, 8, 0.105); leaf(c, 1395, TOP + 62, 190, 36, .75 + w * .03, '#3d756c', '#5b9085'); leaf(c, 215, TOP + 56, 170, 34, 2.2 + w2 * .03, '#3d756c', '#5b9085');
      // a bead of dew hangs at the edge until the dot arrives, then shows how deep it is
      const f = Math.max(0, t - 1.65), dy = 900 * f * f * .55, fat = U.span(t, 0, 1.6);
      if (dy < 260) { c.save(); c.translate(BR + 2, TOP + 24 + fat * 6 + dy); c.scale(1 - Math.min(.25, f * .5), 1 + Math.min(.5, f)); c.fillStyle = '#f9fdf3'; c.beginPath(); c.arc(0, 0, 9 + fat * 3, 0, 7); c.fill(); c.strokeStyle = '#6ba39a'; c.lineWidth = 2; c.stroke(); c.restore(); }
      // shadow under the dot, where there is something to fall on
      const d = place(t), x = d.x; if (!over(x)) { c.fillStyle = 'rgba(8,30,30,.35)'; c.beginPath(); c.ellipse(x + 5, TOP + 5, 22, 4, 0, 0, 7); c.fill(); }
      // the inchworm
      const p = worm(t); c.lineCap = c.lineJoin = 'round';
      const trace = (a, b, oy) => { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(p[i][0], p[i][1] + oy); };
      shade(c, 10, 0.134); c.lineWidth = WR * 2; cast(c, () => { trace(0, N, 0); c.stroke(); }); trace(0, N, 0); c.strokeStyle = '#a9b92f'; c.lineWidth = WR * 2; c.stroke();
      c.strokeStyle = '#7f9327'; c.lineWidth = 3; for (let i = 5; i < N - 4; i += 4) { const a = p[i - 1], b = p[i + 1], q = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * (WR - 2), ny = (b[0] - a[0]) / l * (WR - 2); c.beginPath(); c.moveTo(q[0] - nx, q[1] - ny); c.lineTo(q[0] + nx * .5, q[1] + ny * .5); c.stroke(); }
      const h = p[N], m = p[N - 3], an = Math.atan2(h[1] - m[1], h[0] - m[0]); // head
      c.save(); c.translate(h[0], h[1]); c.rotate(an); const flip = Math.cos(an) < 0 ? -1 : 1; c.scale(1, flip);
      c.fillStyle = '#c9d64a'; c.beginPath(); c.ellipse(5, 0, 27, 23, 0, 0, 7); c.fill();
      const blink = (t > 2.75 && t < 2.87) || (t > 7.45 && t < 7.57) ? .15 : 1; c.fillStyle = '#16302f'; c.beginPath(); c.ellipse(14, -6, 5.6, 6.8 * blink, 0, 0, 7); c.fill(); if (blink === 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, -8.4, 2.1, 0, 7); c.fill(); }
      c.restore();
    },
    dot: place,
    notes: [[0, .5, 62, .35, 'pluck'], [.5, .5, 65, .3, 'pluck'], [1, .5, 69, .3, 'pluck'], [1.5, .25, 71, .4, 'tick'], [1.75, 1, 88, .3, 'bell'], [2, .5, 60, .35, 'pluck'],
      [2.5, .25, 64, .3, 'pluck'], [2.75, .25, 67, .3, 'pluck'], [3, .25, 71, .3, 'pluck'], [3.25, .25, 67, .25, 'pluck'], [3.75, .5, 74, .45, 'pluck'], [3.75, 2.25, 38, .4, 'bass'], [3.75, 2.5, 57, .22, 'pad'], [3.75, 2.5, 60, .22, 'pad'],
      [4.25, .5, 72, .35, 'pluck'], [4.5, .5, 69, .35, 'pluck'], [4.75, .5, 67, .38, 'pluck'], [5, .5, 65, .4, 'pluck'], [5.25, .5, 67, .38, 'pluck'], [5.5, .5, 69, .38, 'pluck'], [5.75, .5, 72, .4, 'pluck'],
      [6.25, 1.75, 74, .4, 'bell'], [6.25, 1.75, 50, .25, 'pad'], [6.25, 1.75, 57, .22, 'pad'], [7.25, .5, 81, .22, 'bell'], [7.5, .5, 77, .2, 'bell']]
  });
})();
