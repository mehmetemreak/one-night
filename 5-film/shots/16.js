(() => {
  const U = FILM.U, { clamp, lerp, ease, span, rand } = U, BITE = 2.5, BOOM = 5.75;
  // ---- the window: a pointed arch of black stone
  const xL = y => y > 430 ? 60 : 60 + 740 * Math.pow((430 - y) / 480, 1.9);
  const arch = []; for (let y = 900; y >= -50; y -= 19) arch.push([xL(y), y]);
  for (let i = arch.length - 1; i >= 0; i--) arch.push([1600 - arch[i][0], arch[i][1]]);
  const edge = (x, y) => Math.min(x - xL(y), 1600 - xL(y) - x); // how far inside the opening
  // ---- sky: relaxed voronoi panes, made once
  const mid = p => { let x = 0, y = 0; p.forEach(q => { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; };
  const cells = pts => pts.map((a, i) => {
    let p = [[0, -60], [1600, -60], [1600, 720], [0, 720]];
    pts.forEach((b, j) => {
      if (i === j || Math.abs(a[0] - b[0]) > 420 || Math.abs(a[1] - b[1]) > 420) return;
      const nx = b[0] - a[0], ny = b[1] - a[1], k = (nx * (a[0] + b[0]) + ny * (a[1] + b[1])) / 2, o = [];
      for (let m = 0; m < p.length; m++) {
        const s = p[m], e = p[(m + 1) % p.length], ds = nx * s[0] + ny * s[1] - k, de = nx * e[0] + ny * e[1] - k;
        if (ds <= 0) o.push(s);
        if (ds * de < 0) { const f = ds / (ds - de); o.push([lerp(s[0], e[0], f), lerp(s[1], e[1], f)]); }
      }
      p = o;
    });
    return p;
  });
  let seeds = []; for (let i = 0; i < 125; i++) seeds.push([rand(i + 1) * 1600, -60 + rand(i + 401) * 780]);
  seeds = cells(seeds).map(mid);
  const MOON = [1130, 205];
  const sky = cells(seeds).filter(p => p.length > 2 && p.some(q => edge(q[0], q[1]) > 0)).map((p, i) => {
    const m = mid(p), d = Math.hypot(m[0] - MOON[0], m[1] - MOON[1]), k = rand(i + 77);
    const col = d < 250 ? [70 + 40 * k, 120 + 40 * k, 225] : k < .55 ? [28 + 30 * k, 52 + 50 * k, 190] : k < .82 ? [78, 46, 178] : [120, 62, 190];
    return { p, m, col, keep: edge(m[0], m[1]) < 55 && rand(i + 9) < .75, id: i };
  });
  // ---- the serpent swims along one long curve
  const way = [[-900, 900], [-420, 780], [-60, 800], [250, 690], [385, 440], [570, 215], [860, 180], [1070, 330], [1125, 545], [1010, 735], [780, 770], [610, 640], [660, 470], [840, 430], [960, 520]];
  const P = []; let S = 0;
  for (let i = 1; i < way.length - 2; i++) for (let k = 0; k < 60; k++) {
    const [a, b, c, d] = [way[i - 1], way[i], way[i + 1], way[i + 2]], f = k / 60, q = [0, 1].map(j =>
      .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f));
    if (P.length) S += Math.hypot(q[0] - P[P.length - 1][0], q[1] - P[P.length - 1][1]); P.push([q[0], q[1], S]);
  }
  const at = s => {
    s = clamp(s, 0, S - .01); let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; P[m][2] <= s ? a = m : b = m; }
    const p = P[a], q = P[b], k = (s - p[2]) / (q[2] - p[2]); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), Math.atan2(q[1] - p[1], q[0] - p[0])];
  };
  const near = (x, y) => P.reduce((b, p) => { const d = Math.hypot(p[0] - x, p[1] - y); return d < b[0] ? [d, p[2]] : b; }, [1e9, 0])[1];
  const s0 = near(385, 440), sLoom = near(860, 180), sBite = near(1125, 545), sB = near(610, 205);
  const head = t => t < 1.9 ? lerp(s0 - 60, sLoom, ease(t / 1.9)) : t < BITE ? lerp(sLoom, sBite - 45, Math.pow((t - 1.9) / (BITE - 1.9), 2.2))
    : lerp(sBite - 45, S - 30, 1 - Math.pow(1 - span(t, BITE, 6.2), 1.6));
  const sDot = t => lerp(sBite + 15, sB, ease(span(t, BITE + .05, 5)) * .96 + .04 * span(t, BITE, 5.1));
  // ---- the sea, and the dot
  const surf = (x, t) => 574 + 20 * Math.sin((x - 1350) / 120 + t * 2.4) - 20 * Math.sin(t * 2.4) * Math.exp(-t * 3);
  const X = t => U.path([[0, 1350, 0], [1.25, 1130, 0], [1.6, 1120, 0], [2.05, 1190, 0], [BITE, 1125, 0]], t).x;
  const B = at(sB);
  const dot = t => {
    if (t < BITE) { const x = X(t), y = surf(x, t) - 24, k = ease(span(t, 2.15, BITE)), e = at(sBite + 15); return { x: lerp(x, e[0], k), y: lerp(y, e[1], k), r: 24 }; }
    if (t < BOOM) { const p = at(sDot(t)), g = span(t, 4.4, BOOM), b = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 6); return { x: p[0] + g * 3 * Math.sin(t * 71), y: p[1] + g * 3 * Math.cos(t * 83), r: 24 + 4 * b + 15 * g * g }; }
    const u = t - BOOM, r = 24 + 15 * Math.exp(-u * 7) * (1 - span(u, .8, 1.2)), T = 1.15, x = lerp(B[0], 700, 1 - Math.pow(1 - clamp(u / 2.25), 1.7));
    const hop = (a, b, h) => { const k = (u - a) / (b - a); return 650 - h * 4 * k * (1 - k); };
    const y = u < T ? lerp(B[1], 650, u / T) - 4 * 190 * (u / T) * (1 - u / T) : u < 1.7 ? hop(T, 1.7, 62) : u < 2 ? hop(1.7, 2, 16) : 650;
    return { x, y, r };
  };
  // ---- glass: every pane knows how much light it gets, and how it leaves
  let G; // set at the top of every frame, from t alone
  const pane = (c, p, m, col, id, o = 0) => {
    if (G.u <= 0 && !p.some(q => edge(q[0], q[1]) > 0 && q[1] > -5 && q[1] < 905)) return;
    let dx = 0, dy = 0, a = 0, glint = 0;
    if (G.u > 0 && !(o & 1)) {
      const ex = m[0] - B[0], ey = m[1] - B[1], d = Math.hypot(ex, ey) + 1, v = G.u - d / 2600;
      if (v > 0) {
        const sp = (260 + 520 * rand(id + 3)) * (1 + 260 / (d + 160)); dx = ex / d * sp * v; dy = ey / d * sp * v * .7 - 210 * v + 470 * v * v;
        a = (rand(id + 51) - .5) * 6 * v; glint = .5 * Math.max(0, Math.sin(v * 9 + id)); if (m[1] + dy > 1150) return;
      }
    }
    const e = Math.hypot(m[0] - G.d.x, m[1] - G.d.y), mo = Math.hypot(m[0] - MOON[0], m[1] - MOON[1]);
    let L = G.base + .3 * Math.exp(-mo * mo / 60000) + G.glow * Math.exp(-e * e / G.sig) + (o & 2 ? .16 : 0) + .1 * (rand(id + 200) - .5) + glint;
    const W = Math.max(0, L - 1) * .75; L = Math.min(L, 1.05);
    const f = q => 'rgb(' + col.map(k => Math.round(Math.min(255, lerp(k * L * q, 255 - (q < 1 ? 14 : 0), Math.min(.85, W))))).join() + ')';
    const mv = a || dx || dy; if (mv) { c.save(); c.translate(m[0] + dx, m[1] + dy); c.rotate(a); c.scale(Math.cos(a * 1.3) * .5 + .5, 1); c.translate(-m[0], -m[1]); }
    c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
    c.fillStyle = f(.82); c.fill(); c.lineWidth = o & 2 ? 5 : 7; c.strokeStyle = '#07070c'; c.stroke();
    c.beginPath(); p.forEach((q, i) => { const x = lerp(m[0], q[0], .62) - 3, y = lerp(m[1], q[1], .62) - 4; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.fillStyle = f(1.12); c.fill();
    if (mv) c.restore();
  };
  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };

  function serpent(c, t) {
    const h = head(t), sd = t > BITE ? sDot(t) : -1e4, STEP = 40, LEN = 2050;
    const rib = u => { const s = h - u, p = at(s), g = Math.exp(-Math.pow((s - sd) / 62, 2)), w = (50 + 16 * Math.sin(Math.min(1, u / 700) * Math.PI)) * (1 - .8 * span(u, 1250, LEN)) + g * (16 + 16 * span(t, 4.4, BOOM));
      return { p, w, nx: -Math.sin(p[2]), ny: Math.cos(p[2]), s }; };
    const pt = (r, k) => [r.p[0] + r.nx * r.w * k, r.p[1] + r.ny * r.w * k];
    for (let i = Math.floor(LEN / STEP); i >= 0; i--) {
      const a = rib(i * STEP + 20), b = rib(i * STEP + 20 + STEP); if (b.s < 0) continue;
      if (i % 2 === 0) { const f = [pt(a, -.95), [b.p[0] - b.nx * b.w * 1.75, b.p[1] - b.ny * b.w * 1.75], pt(b, -.95)]; pane(c, f, mid(f), [168, 92, 220], 900 + i, 2); }
      [[-1, -.3, [96, 176, 40]], [-.3, .42, [196, 208, 44]], [.42, 1, [240, 232, 186]]].forEach(([k, q, col], j) => {
        const bow = b.w * .22, z = [Math.cos(b.p[2]) * bow, Math.sin(b.p[2]) * bow], n = [pt(a, k), pt(a, q), pt(b, q), pt(b, k)];
        if (j === 1) { const m1 = pt(a, .06), m2 = pt(b, .06); n.splice(1, 0, [m1[0] - z[0], m1[1] - z[1]]); n.splice(4, 0, [m2[0] - z[0], m2[1] - z[1]]); }
        pane(c, n, mid(n), i % 2 ? col : col.map(v => v * .8), 1000 + i * 3 + j, 2);
      });
    }
    // the head
    const p = at(h), open = (.16 + .1 * span(t, .6, 1.6) + .55 * span(t, 1.9, 2.25)) * (1 - span(t, BITE - .06, BITE + .06)) + .03 + .3 * span(t, 5.1, BOOM), up = t < 1.9 ? -.1 : 0;
    const loc = (q, a) => { const A = p[2] + a + up, C = Math.cos(A), Z = Math.sin(A); return [p[0] + q[0] * C - q[1] * Z, p[1] + q[0] * Z + q[1] * C]; };
    const part = (q, a, col, id) => { const n = q.map(v => loc(v, a)); pane(c, n, mid(n), col, id, 2); };
    part([[-30, 8], [70, 6], [150, 22], [128, 44], [60, 56], [-20, 54]], open, [214, 220, 96], 2001);
    for (let i = 0; i < 3; i++) part([[64 + i * 26, 8 + i * 4], [82 + i * 26, 12 + i * 4], [72 + i * 26, -16 + i * 6]], open, [250, 250, 240], 2010 + i);
    part([[-34, -58], [-6, -58], [-62, -118], [-92, -104]], -open * .3, [178, 96, 226], 2002);
    part([[-34, -56], [40, -66], [54, 0], [-34, 16]], -open * .6, [120, 196, 44], 2003);
    part([[40, -66], [110, -44], [118, 2], [54, 0]], -open * .6, [196, 212, 48], 2004);
    part([[110, -44], [168, -22], [172, 4], [118, 2]], -open * .6, [150, 200, 60], 2005);
    for (let i = 0; i < 3; i++) part([[84 + i * 28, 0], [104 + i * 28, 0], [92 + i * 28, 26]], -open * .6, [250, 250, 240], 2020 + i);
    if (G.u <= 0) { // the eye opens when it sees the dot
      const e = loc([50, -36], -open * .6), k = .12 + .88 * ease(span(t, .7, 1.1)), wide = 1 + .35 * span(t, 4.4, 5.2);
      c.save(); c.translate(e[0], e[1]); c.rotate(p[2]); c.scale(wide, wide * k); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = '#fffbe0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#07070c'; c.stroke();
      c.beginPath(); c.ellipse(3, 1, 4.5 / wide, 12, 0, 0, 7); c.fillStyle = '#07070c'; c.fill(); c.restore();
    }
  }

  function draw(c, t) {
    const d = dot(t), g = span(t, 4.2, BOOM); G = { d, u: t - BOOM, base: .43 + .42 * g * g + (t > BOOM ? .25 : 0), glow: (.62 + .5 * g) * (t > BOOM ? Math.exp(-(t - BOOM) * 5) : 1), sig: 30000 + 150000 * g * g };
    // outside: morning
    if (t > BOOM - .3) {
      const s = c.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, '#a9cfe0'); s.addColorStop(.5, '#f7ecc4'); s.addColorStop(.74, '#fff8df'); s.addColorStop(1, '#efe0ae'); c.fillStyle = s; c.fillRect(0, 0, 1600, 900);
      c.fillStyle = 'rgba(255,255,244,.34)'; for (let i = 0; i < 11; i++) { const a = -Math.PI + (i + .5) * Math.PI / 11 + t * .035, w = .05 + .05 * rand(i + 5); c.beginPath(); c.moveTo(1010, 735); c.lineTo(1010 + 1700 * Math.cos(a - w), 735 + 1700 * Math.sin(a - w)); c.lineTo(1010 + 1700 * Math.cos(a + w), 735 + 1700 * Math.sin(a + w)); c.fill(); }
      c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(1010, 735, 78, 0, 7); c.fill();
      const q = c.createLinearGradient(0, 735, 0, 900); q.addColorStop(0, '#9fc6c4'); q.addColorStop(1, '#5f98a2'); c.fillStyle = q; c.fillRect(0, 735, 1600, 165);
      c.fillStyle = 'rgba(255,253,235,.75)'; for (let i = 0; i < 16; i++) { const w = (30 + 70 * rand(i + 31)) * (1 + .3 * Math.sin(t * 5 + i * 2)); c.fillRect(1010 - w / 2 + 40 * (rand(i + 60) - .5), 742 + i * 10, w, 4); }
    } else { c.fillStyle = '#07070c'; c.fillRect(0, 0, 1600, 900); }
    c.lineJoin = 'round';
    const jag = t > BOOM ? 1 : 0;
    sky.forEach(s => pane(c, s.p, s.m, s.col, s.id, s.keep ? 1 : 0));
    // moon: two rings of pale glass
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + r * .3, b = a + Math.PI / 4, R0 = r ? 0 : 52, R1 = r ? 52 : 88, n = []; for (let k = 0; k <= 3; k++) n.push([MOON[0] + R1 * Math.cos(lerp(a, b, k / 3)), MOON[1] + R1 * Math.sin(lerp(a, b, k / 3))]); if (r) n.push(MOON); else n.push([MOON[0] + R0 * Math.cos(b), MOON[1] + R0 * Math.sin(b)], [MOON[0] + R0 * Math.cos(a), MOON[1] + R0 * Math.sin(a)]); pane(c, n, mid(n), r ? [255, 250, 214] : [214, 226, 236], 700 + r * 8 + i, 2); }
    // sea: bands of glass that swell
    const T = Math.min(t, BOOM), row = (j, x) => j === 0 ? surf(x, T) : 574 + j * 66 + (22 - j * 2) * Math.sin((x - 1350) / (120 + j * 22) + T * (2.4 - j * .35) + j * 1.7);
    const sea = [[60, 190, 176], [22, 140, 150], [18, 104, 146], [16, 74, 128], [16, 54, 108]];
    for (let j = 0; j < 5; j++) { const w = 92 + j * 16; for (let i = -1; i * w < 1620; i++) { const x0 = i * w + 40 * rand(j + 90), x1 = x0 + w, sk = 24, n = []; for (let k = 0; k <= 4; k++) n.push([lerp(x0, x1, k / 4), row(j, lerp(x0, x1, k / 4))]); for (let k = 4; k >= 0; k--) { const x = lerp(x0, x1, k / 4) - sk * 0; n.push([x, row(j + 1, x) + 2]); } const m = mid(n), v = .75 + .5 * rand(i * 7 + j * 31 + 500); pane(c, n, m, sea[j].map(z => z * v), 400 + j * 30 + i, (j === 4 || edge(m[0], m[1]) < 45) && rand(i + j * 40) < .8 ? 1 : 0); } }
    serpent(c, t);
    // cracks run out from the dot, in rhythm, before it all goes
    if (t > 4.85 && t < BOOM + .06) {
      const k = Math.floor(span(t, 4.85, BOOM) * 4 + .999) / 4; c.lineJoin = 'miter'; c.strokeStyle = '#fffef2'; 
      for (let i = 0; i < 15; i++) { let a = i * Math.PI * 2 / 15 + rand(i + 11) * .3, x = B[0], y = B[1]; const n = Math.round(k * (7 + 6 * rand(i + 21))); c.lineWidth = 2 + 3 * k; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < n; q++) { a += (rand(i * 20 + q) - .5) * .9; x += 74 * Math.cos(a); y += 74 * Math.sin(a); c.lineTo(x, y); } c.stroke(); }
    }
    // a pale halo keeps the dot the brightest thing in the dark
    if (t < BOOM) { const r = d.r * 3.6, h = c.createRadialGradient(d.x, d.y, d.r, d.x, d.y, r); h.addColorStop(0, 'rgba(255,252,225,.75)'); h.addColorStop(1, 'rgba(255,252,225,0)'); c.fillStyle = h; c.fillRect(d.x - r, d.y - r, 2 * r, 2 * r); }
    if (t >= BOOM) { c.fillStyle = `rgba(255,253,238,${.95 * Math.exp(-(t - BOOM) * 9)})`; c.fillRect(0, 0, 1600, 900); }
    // glass dust hangs in the light after the big pieces are gone
    if (t > BOOM) for (let i = 0; i < 70; i++) { const u = t - BOOM, x = 90 + 1420 * rand(i + 701) + 30 * Math.sin(u * 1.5 + i), y = 900 * rand(i + 801) - 250 + (90 + 150 * rand(i + 901)) * u, k = Math.max(0, Math.sin(u * 5 + i * 1.7)); c.fillStyle = i % 3 ? '#ffffff' : '#5b86e0'; const z = 2 + 7 * k; c.beginPath(); c.moveTo(x, y - z); c.lineTo(x + z * .5, y); c.lineTo(x, y + z); c.lineTo(x - z * .5, y); c.fill(); }
    // iron and stone stay
    c.fillStyle = '#0b0b11'; [230, 674].forEach(y => c.fillRect(0, y, 1600, 13)); [533, 1067].forEach(x => c.fillRect(x - 6, 0, 12, 900));
    poly(c, arch); c.lineTo(1600, 900); c.lineTo(1600, -60); c.lineTo(0, -60); c.lineTo(0, 900); c.closePath(); c.fillStyle = '#121118'; c.fill();
    poly(c, arch); c.lineWidth = 16; c.strokeStyle = '#2a2833'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#07070c'; c.stroke();
  }
  FILM.add({ n: 16, by: 'practice', title: 'the glass serpent', draw, dot, notes: [
    [0, 2.5, 38, .4, 'pad'], [0, 2, 57, .25, 'pad'], [0, .5, 74, .35, 'pluck'], [.5, .5, 72, .35, 'pluck'], [1, .5, 69, .35, 'pluck'], [1.25, 1.2, 41, .35, 'bass'], [2, .5, 47, .45, 'bass'],
    [2.5, 1, 38, .9, 'bass'], [2.5, 2, 53, .35, 'pad'], [3, .3, 38, .5, 'bass'], [3.25, .5, 65, .3, 'pluck'], [3.5, .3, 38, .55, 'bass'], [3.75, .5, 64, .3, 'pluck'], [4, .3, 40, .6, 'bass'], [4.25, .5, 67, .35, 'pluck'],
    [4.5, 1.25, 59, .45, 'pad'], [4.75, .2, 88, .55, 'tick'], [5, .3, 45, .7, 'bass'], [5, .2, 89, .6, 'tick'], [5.25, .2, 91, .7, 'tick'], [5.5, .2, 93, .8, 'tick'],
    [5.75, 2.2, 38, 1, 'bass'], [5.75, 2.2, 62, .6, 'pad'], [5.75, 2.2, 69, .5, 'pad'], [5.75, 1, 98, .7, 'bell'], [6, 1, 93, .55, 'bell'], [6.25, 1, 88, .45, 'bell'], [6.5, 1, 86, .4, 'bell'], [7, .8, 81, .4, 'bell'], [7.5, .5, 74, .45, 'pluck']] });
})();
