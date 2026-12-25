(() => {
  const U = FILM.U, F = 1421, CELL = 92;
  const T_SNAP = 5, T_LAND = 7;
  const mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
  const css = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
  const IVORY = [241, 233, 214], BLACK = [22, 20, 30], DEEP = [9, 9, 34], COBALT = [44, 74, 214], NIGHT = [16, 24, 92];

  // ---- camera: orbits the origin, climbs to look down into the pit, comes back
  function cam(t) {
    const p = U.lerp(0.86, 1.3, U.ease(U.span(t, 1, 3.6)) * (1 - U.ease(U.span(t, 4.9, 6.2))));
    const s = Math.sin(p), k = Math.cos(p);
    return { s, k, p(x, y, z) { // world to screen; y up, z away
      const d = F + z * k - y * s, q = F / Math.max(120, d);
      return [800 + x * q, 450 - (y * k + z * s) * q, q];
    } };
  }
  // ---- how deep the board hangs: three jolts, a held breath, then the snap
  function depth(t) {
    if (t < T_SNAP) {
      const j = (a, b, v) => { const k = U.span(t, a, b); return v * (1 - Math.pow(1 - k, 3)); };
      return j(0.5, 0.95, 42) + j(1, 1.7, 90) + j(2, 2.8, 210) + 420 * Math.pow(U.span(t, 3, 4.4), 1.6);
    }
    const u = t - T_SNAP;
    return 762 * Math.exp(-u * 2.3) * Math.cos(u * 11);
  }
  const width = t => U.lerp(150, 300, U.ease(U.span(t, 1, 4)));
  const END = (() => { // the spot on the board that sits under the exit gate
    const c = cam(8), sy = -(700 - 450), z = sy * F / (F * c.s - sy * c.k);
    return { x: 300 / c.p(0, 0, z)[2], z };
  })();
  function surf(t) {
    const D = depth(t), w = width(t), u = t - T_SNAP, l = t - T_LAND;
    return (x, z) => {
      const r2 = x * x + z * z, r = Math.sqrt(r2), g = 1 / (1 + r2 / (w * w));
      let y = -24 - D * g;
      if (u > 0) y += 70 * U.ease(U.span(u * 1100 - r, 0, 260)) * Math.exp(-u * 1.5) * Math.sin(r * 0.014 - u * 13) * (1 - g);
      if (l > 0) { const q = Math.hypot(x - END.x, z - END.z); y -= 46 * Math.exp(-l * 5) * Math.cos(l * 16) / (1 + q * q / 9000); }
      const pull = 1 - 0.42 * U.clamp(D / 762, 0, 1) * g; // squares are dragged towards the hole
      return [x * pull, y, z * pull];
    };
  }

  // ---- the chess set. from: first square. to: where it comes down
  const PROFILE = {
    p: [[0, 27], [7, 27], [12, 20], [20, 13], [34, 10], [44, 9], [48, 16], [52, 12], [58, 17], [66, 20], [74, 17], [80, 9]],
    b: [[0, 31], [8, 31], [14, 22], [26, 14], [48, 11], [66, 11], [71, 20], [76, 13], [84, 18], [94, 19], [106, 13], [116, 5], [121, 6]],
    r: [[0, 32], [9, 32], [15, 24], [28, 19], [58, 17], [64, 26], [70, 26], [78, 26], [86, 26]],
    k: [[0, 35], [9, 35], [16, 25], [30, 16], [64, 12], [84, 12], [90, 24], [96, 15], [108, 20], [122, 26], [128, 20], [134, 8], [142, 9], [150, 5]]
  };
  Object.values(PROFILE).forEach(p => p.forEach(q => { q[0] *= 1.4; q[1] *= 1.22; }));
  const SET = [
    ['k', 0, -3, 4], ['b', 1, 2, 4], ['r', 0, 5, 3], ['r', 1, -6, 3], ['p', 0, -1, 3], ['p', 0, 3, 2], ['p', 1, -3, 1],
    ['p', 1, 5, 0], ['p', 0, -5, 0], ['b', 0, -4, -2], ['p', 1, 2, -2], ['p', 0, -2, -3], ['k', 1, 3, 0], ['p', 1, 0, 5], ['r', 1, 6, -1], ['p', 0, 4, -3]
  ].map(([kind, side, i, j], n) => ({ kind, side, x: i * CELL, z: j * CELL, n, a: Math.atan2(j, i), d: Math.hypot(i, j) * CELL }));
  const LANDING = [[3, 2], [-4, 1], [-1, 4], [1, 5], [6, 3], [-6, 4], [-2, -1], [1, 1], [4, 4], [-3, 3], [-5, -2], [0, -2], [-1, 1], [5, 0], [-7, 1], [2, 3]];

  function piece(o, t, S) {
    const u1 = U.rand(o.n + 3), u2 = U.rand(o.n + 40);
    const go = 1.5 + o.d / 330 + u1 * 0.25, slide = Math.pow(U.span(t, go, 4.55), 1.8);
    const rest = 78 + (o.n % 4) * 34, d = U.lerp(o.d, rest, slide), a = o.a + slide * (u2 - 0.5) * 0.8;
    const sx = Math.cos(a) * d, sz = Math.sin(a) * d;
    if (t < T_SNAP + 0.08) { // standing, leaning, sliding, lying in the heap
      const b = S(sx, sz), e = S(sx * 1.05 + 1, sz * 1.05 + 1), slope = (e[1] - b[1]) / Math.max(1, Math.hypot(e[0] - b[0], e[2] - b[2]));
      const lean = Math.min(1.15, Math.atan(Math.max(0, slope)) * (0.55 + slide)) + 0.07 * Math.sin(t * 14 + o.n) * (slide > 0 && slide < 1 ? 1 : 0);
      return { b, ax: [-Math.cos(a) * Math.sin(lean), Math.cos(lean), -Math.sin(a) * Math.sin(lean)], air: 0 };
    }
    const T0 = T_SNAP + 0.08, T1 = 6.25 + u1 * 0.6, L = LANDING[o.n], tx = L[0] * CELL, tz = L[1] * CELL;
    const s0 = surf(T0)(sx, sz), s1 = S(tx, tz), k = U.span(t, T0, T1);
    if (k < 1) {
      const h = 330 + u2 * 210, turns = (o.n % 2 ? 1 : -1) * Math.PI * 2, th = turns * k + 0.9 * (1 - k), f = a + 1.2;
      return { b: [U.lerp(s0[0], s1[0], k), U.lerp(s0[1], s1[1], k * k) + 4 * h * k * (1 - k), U.lerp(s0[2], s1[2], k)],
        ax: [Math.cos(f) * Math.sin(th), Math.cos(th), Math.sin(f) * Math.sin(th)], air: 1, sh: s1, k };
    }
    const v = t - T1, hop = t > T_LAND + 0.05 ? 16 * Math.max(0, Math.sin(U.span(t, T_LAND + 0.05, T_LAND + 0.35) * Math.PI)) : 0;
    const wob = 0.34 * Math.exp(-v * 4) * Math.sin(v * 20);
    return { b: [s1[0], s1[1] + hop, s1[2]], ax: [Math.sin(wob), Math.cos(wob), 0], air: 0 };
  }

  function drawPiece(c, C, o, P, dark) {
    const prof = PROFILE[o.kind], view = [0, C.s, -C.k], ax = P.ax;
    const f = Math.abs(ax[0] * view[0] + ax[1] * view[1] + ax[2] * view[2]);
    const p0 = C.p(P.b[0], P.b[1], P.b[2]), H = prof[prof.length - 1][0], p1 = C.p(P.b[0] + ax[0] * H, P.b[1] + ax[1] * H, P.b[2] + ax[2] * H);
    const rot = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2;
    const top = o.side ? COBALT : [255, 250, 236], low = o.side ? NIGHT : [150, 141, 134], edge = o.side ? [8, 10, 40] : [24, 20, 34];
    const away = ax[1] * C.s - ax[2] * C.k < 0; // seen from below: paint the head first
    const nx = Math.cos(rot), ny = Math.sin(rot);
    const ring = prof.map(([h, r]) => { const q = C.p(P.b[0] + ax[0] * h, P.b[1] + ax[1] * h, P.b[2] + ax[2] * h); return [q[0], q[1], r * q[2], h, r]; });
    if (away) ring.reverse();
    const slab = (a, b, g) => { // a disc, and the skin between it and the next one
      const ra = a[2] + g, rb = b[2] + g;
      c.beginPath(); c.moveTo(a[0] + nx * ra, a[1] + ny * ra); c.lineTo(b[0] + nx * rb, b[1] + ny * rb); c.lineTo(b[0] - nx * rb, b[1] - ny * rb); c.lineTo(a[0] - nx * ra, a[1] - ny * ra); c.fill();
      c.beginPath(); c.ellipse(b[0], b[1], rb, b[2] * Math.max(0.1, f) + g, rot, 0, 7); c.fill();
    };
    c.fillStyle = css(mix(edge, DEEP, dark)); slab(ring[0], ring[0], 3);
    for (let i = 1; i < ring.length; i++) slab(ring[i - 1], ring[i], 3);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[Math.max(0, i - 1)], b = ring[i];
      c.fillStyle = css(mix(mix(low, top, U.clamp(0.1 + b[3] / H * 0.55 + b[4] / 95)), DEEP, dark)); slab(a, b, 0.4);
    }
  }

  // ---- the dot in the world
  function ball(t) {
    if (t < 0.5) return [0, 26 * Math.sin(t / 0.5 * Math.PI), 0];
    if (t <= T_SNAP) return [0, -depth(t), 0];
    if (t < T_LAND) {
      const k = (t - T_SNAP) / (T_LAND - T_SNAP), e = U.ease(U.span(k, 0.08, 1));
      return [END.x * e, -762 * Math.pow(1 - k, 9) + 4 * 560 * k * (1 - k) * U.span(k, 0, 0.1), END.z * e];
    }
    const l = t - T_LAND, b = l < 0.4 ? 44 * Math.sin(l / 0.4 * Math.PI) : l < 0.65 ? 12 * Math.sin((l - 0.4) / 0.25 * Math.PI) : 0;
    return [END.x, b, END.z];
  }
  function dot(t) {
    const w = ball(t), q = cam(t).p(w[0], w[1], w[2]), qe = cam(8).p(END.x, 0, END.z)[2];
    const o = { x: q[0], y: q[1], r: Math.max(21, 24 * q[2] * U.lerp(1, 1 / qe, U.ease(U.span(t, 5, 7)))) };
    const sq = t < T_SNAP ? 0 : Math.exp(-Math.pow((t - 5.1) * 9, 2)) * 0.45 - Math.exp(-Math.pow((t - T_LAND) * 16, 2)) * 0.28;
    o.sy = 1 + sq; o.sx = 1 / o.sy;
    return o;
  }

  function draw(c, t) {
    const C = cam(t), S = surf(t), D = Math.max(0, depth(t));
    c.fillStyle = css(DEEP); c.fillRect(0, 0, 1600, 900);
    const N = 2, G = (i, j) => { const w = S((i / N - 0.5) * CELL, (j / N - 0.5) * CELL), q = C.p(w[0], w[1], w[2]); q.push(w[1]); return q; };
    const I = 16, J0 = -8, J1 = 21, W = 2 * I * N + 1, pts = [];
    for (let j = J0 * N; j <= J1 * N; j++) for (let i = -I * N; i <= I * N; i++) pts.push(G(i, j));
    const at = (i, j) => pts[(j - J0 * N) * W + i + I * N];
    const shade = y => U.clamp((-y - 50) / 520) * 0.96;
    for (let j = J1 - 1; j >= J0; j--) for (let i = -I; i < I; i++) {
      const a = i * N, b = j * N, m = at(a + 1, b + 1);
      if (m[0] < -160 || m[0] > 1760 || m[1] < -160 || m[1] > 1060) continue;
      const light = (i + j) & 1, tilt = U.clamp((at(a + 1, b + N)[3] - at(a + 1, b)[3]) / CELL * 0.35 + (at(a, b + 1)[3] - at(a + N, b + 1)[3]) / CELL * 0.2, -0.45, 0.3);
      let col = light ? IVORY : BLACK;
      col = tilt < 0 ? mix(col, light ? [120, 122, 170] : DEEP, -tilt * 1.5) : mix(col, light ? [255, 252, 240] : [58, 56, 84], tilt * 2);
      const w0 = ball(t), far = Math.hypot(m[0] - 800 - w0[0] * 0.6, (m[1] - 470) * 1.35); // a lamp that follows the dot
      c.fillStyle = css(mix(col, [38, 36, 92], Math.max(shade(m[3]), 0)).map((v, q) => U.lerp(v, DEEP[q], Math.max(shade(m[3]), 0.82 * U.ease(U.span(far, 260, 980))))));
      c.beginPath();
      for (let k = 0; k < N; k++) { const q = at(a + k, b); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
      for (let k = 0; k < N; k++) { const q = at(a + N, b + k); c.lineTo(q[0], q[1]); }
      for (let k = N; k > 0; k--) { const q = at(a + k, b + N); c.lineTo(q[0], q[1]); }
      for (let k = N; k > 0; k--) { const q = at(a, b + k); c.lineTo(q[0], q[1]); }
      c.closePath(); c.fill();
    }
    // the dot's shadow
    const w = ball(t), g = S(w[0], w[2]), q = C.p(g[0], g[1], g[2]), hi = U.clamp((w[1] - g[1] - 24) / 500);
    if (D < 300) { c.fillStyle = `rgba(9,9,34,${0.6 * (1 - hi * 0.6) * (1 - D / 300)})`; c.beginPath(); c.ellipse(q[0] + 8, q[1] + 3, (25 + hi * 40) * q[2], (25 + hi * 40) * q[2] * C.s * 0.8, 0, 0, 7); c.fill(); }
    // pieces: shadows, then bodies from far to near
    const P = SET.map(o => ({ o, P: piece(o, t, S) }));
    P.forEach(({ o, P }) => { const s = P.air ? P.sh : P.b, z = C.p(s[0], s[1], s[2]), r = PROFILE[o.kind][0][1] * 1.25 * z[2] * (P.air ? P.k : 1);
      c.fillStyle = `rgba(9,9,34,${0.5 * (P.air ? P.k : 1) * (1 - shade(s[1]))})`; c.beginPath(); c.ellipse(z[0] + 14 * z[2], z[1] + 2, r * 1.2, r * C.s * 0.85, 0, 0, 7); c.fill(); });
    P.sort((a, b) => (b.P.b[2] * C.k - b.P.b[1] * C.s) - (a.P.b[2] * C.k - a.P.b[1] * C.s));
    P.forEach(({ o, P }) => { const z = C.p(P.b[0], P.b[1], P.b[2]), far = Math.hypot(z[0] - 800 - w[0] * 0.6, (z[1] - 470) * 1.35);
      drawPiece(c, C, o, P, Math.max(P.air ? 0 : shade(P.b[1]) * 0.6, 0.45 * U.ease(U.span(far, 260, 980)))); });
  }

  FILM.add({
    n: 11, by: 'C', title: 'too heavy', draw, dot,
    over(c, t) { // a small highlight so the dot is a ball while it moves; gone at both gates
      const k = U.ease(U.span(t, 0, 0.5)) * (1 - U.ease(U.span(t, 7.2, 7.8))); if (k <= 0) return;
      const d = dot(t); c.fillStyle = `rgba(255,255,255,${0.55 * k})`; c.beginPath(); c.arc(d.x - d.r * 0.34, d.y - d.r * 0.4, d.r * 0.2, 0, 7); c.fill();
    },
    notes: [
      [0.5, 0.4, 50, 0.5, 'pluck'], [1, 0.9, 48, 0.55, 'bass'], [1.5, 0.3, 65, 0.25, 'tick'], [1.75, 0.3, 64, 0.25, 'tick'],
      [2, 0.9, 45, 0.6, 'bass'], [2.25, 0.3, 62, 0.3, 'tick'], [2.5, 0.3, 60, 0.3, 'pluck'], [2.75, 0.3, 59, 0.3, 'pluck'],
      [3, 0.3, 57, 0.35, 'pluck'], [3, 1.5, 41, 0.6, 'bass'], [3.25, 0.3, 55, 0.35, 'pluck'], [3.5, 0.3, 53, 0.4, 'pluck'], [3.75, 0.3, 50, 0.4, 'pluck'], [4, 0.4, 47, 0.4, 'pluck'],
      [5, 0.6, 38, 0.9, 'bass'], [5, 0.25, 62, 0.6, 'pluck'], [5.25, 0.25, 69, 0.55, 'pluck'], [5.5, 0.25, 74, 0.5, 'pluck'], [5.75, 1.2, 81, 0.45, 'bell'],
      [6.25, 0.2, 76, 0.35, 'tick'], [6.5, 0.2, 72, 0.4, 'tick'], [6.75, 0.2, 79, 0.35, 'tick'], [7, 0.8, 50, 0.7, 'bass'], [7, 0.4, 62, 0.5, 'pluck'], [7.5, 0.5, 69, 0.35, 'bell']
    ]
  });
})();
