/* 18 - G. A thousand small birds and one big one. Every bird's place is a function of time:
   perch or off-frame -> whirl -> its feather in the giant -> away. */
(() => {
  const U = FILM.U, N = 2500, PERCHED = 190, HIT = .82, UP = 1.18, WAKE = 3.5, BURST = 6.55, R = U.rand;
  const WIRES = [600, 652, 704, 756, 808], HX = 560;
  const sag = (x, i) => WIRES[i] + 46 * (1 - ((x - 800) / 900) ** 2) - (x - 800) * .02;
  const wireDip = (x, t) => { // the top wire bends under the dot, then rings
    if (t < HIT) return 0; const near = Math.exp(-Math.abs(x - HX) / 260);
    return near * (t < UP ? 92 * Math.sin(Math.PI / 2 * (t - HIT) / (UP - HIT)) : 92 * Math.exp(-(t - UP) * 2.6) * Math.cos((t - UP) * 17)); };
  const drift = t => 1250 * U.ease((t - 3.3) / 2.6) ** 1.3; // the ground falls away as the giant climbs
  const scale = t => U.lerp(.92, 1.36, U.ease((t - 3) / 3.4));
  const phase = t => { const k = Math.max(0, t - WAKE); return 5.6 * k + .25 * k * k; };
  const beat = t => Math.sin(phase(t)) * U.span(t, WAKE, WAKE + .5);

  const hitY = sag(HX, 0) - 26;
  function dot(t) {
    if (t < HIT) { const k = t / HIT; return { x: U.lerp(450, HX, k), y: U.lerp(420, hitY, k * k), sy: 1 + .22 * k * k * Math.min(1, (HIT - t) * 12), sx: 1 - .12 * k * k * Math.min(1, (HIT - t) * 12) }; }
    if (t < UP) { const q = Math.sin(Math.PI * (t - HIT) / (UP - HIT)); return { x: HX, y: hitY + wireDip(HX, t), sx: 1 + .25 * q, sy: 1 - .22 * q }; }
    if (t < WAKE) { const k = (t - UP) / (WAKE - UP), y0 = hitY + 92, y1 = 500; // a long throw, up through the whirl and down into the head
      return { x: U.lerp(HX, 720, k), y: U.lerp(y0, y1, k) - 1900 * k * (1 - k) * .72, r: 24 }; }
    const k = U.ease((t - WAKE) / (7.3 - WAKE)), wake = U.span(t, WAKE, WAKE + .5);
    const bob = -34 * beat(t - .12) * (1 - U.span(t, BURST - .3, 7.4));
    return { x: U.lerp(720, 1150, k), y: U.lerp(500, 380, k) + bob, r: 24 + 12 * Math.sin(Math.PI * wake) + 7 * wake * (1 - U.ease((t - BURST) / .8)) };
  }

  // each bird's feather in the giant, head at (0,0), facing right
  const part = i => R(i + 4000), pu = new Float32Array(N), pv = new Float32Array(N), kind = new Uint8Array(N), h1 = new Float32Array(N), h2 = new Float32Array(N), h3 = new Float32Array(N);
  for (let i = 0; i < N; i++) { const p = part(i); kind[i] = p < .32 ? 0 : p < .53 ? 1 : p < .73 ? 2 : p < .81 ? 3 : p < .91 ? 4 : p < .945 ? 5 : 6; pu[i] = R(i + 9000); pv[i] = R(i + 14000); h1[i] = R(i + 20000); h2[i] = R(i + 26000); h3[i] = R(i + 31000); }
  const out = [0, 0];
  function giant(i, t) {
    const s = scale(t), u = pu[i], v = pv[i], a = v * 6.283; let x, y;
    const k = kind[i];
    if (k < 2) { // wings: the tip lags behind the root
      const w = Math.pow(u, .85), ang = .86 * Math.sin(phase(t) - w * 1.15 + .5) + .22, near = k === 0, L = near ? 500 : 430;
      const ch = 185 * (1 - .62 * w * w), fing = w > .62 ? (w - .62) * 190 * (Math.floor(v * 5) / 2 - 1) : 0; // the tip opens into five fingers
      x = -150 - (fing ? (Math.floor(v * 5) + .5 + (v * 5 % 1 - .5) * (1 - (w - .62) * 1.9)) / 5 : v) * ch - fing + (near ? -40 - 210 * w * w : 45 + 120 * w - 60 * w * w); y = 70 - L * w * Math.sin(ang) + (near ? 150 : -70) * w * Math.cos(ang) + v * 22;
    } else if (k === 2) { const r = Math.sqrt(u); x = -245 + 150 * r * Math.cos(a); y = 96 + 80 * r * Math.sin(a) - 8 * r * Math.cos(a); } // body
    else if (k === 3) { x = -350 - 215 * u; y = 100 + 30 * u + (v - .5) * (34 + 120 * u); }        // tail
    else if (k === 4) { const w = U.lerp(-20, -160, u); x = w; y = 12 + 62 * U.ease(u) + (v - .5) * (92 + 48 * u); } // neck
    else if (k === 5) { x = 50 + 105 * u; y = 4 + 14 * u + (v - .5) * 74 * (1 - u); }                 // beak
    else { const r = 35 + 30 * Math.sqrt(u); x = r * Math.cos(a) * 1.05; y = r * Math.sin(a); }      // head, a ring around the eye
    out[0] = x * s; out[1] = y * s;
  }
  function place(i, t, d, o) {
    const j = h1[i], j2 = h2[i], j3 = h3[i]; let x, y;
    // start
    let go, sx, sy;
    if (i < PERCHED) { const w = i % 5; sx = 30 + (Math.floor(i / 5) + .25 + .5 * j) * 1540 / (PERCHED / 5); sy = sag(sx, w) - 9 + (w === 0 ? wireDip(sx, t) : 0); go = HIT + .1 + Math.abs(sx - HX) / 1500 + w * .04 + j2 * .12; }
    else { const e = j * 3; if (e < 1) { sx = -120 - 300 * j2; sy = 900 * j3; } else if (e < 2) { sx = 1720 + 300 * j2; sy = 900 * j3; } else { sx = 1600 * j3; sy = 1000 + 250 * j2; } go = .95 + 1.25 * j2; }
    x = sx; y = sy;
    if (t > go) {
      // whirl: a tilted, turning ribbon round a moving middle
      const a = j * 6.283 + (t - 1) * (1.6 + 1.5 * j3), r = 130 + 330 * j2, cx = 800 + 90 * Math.sin(t * 1.3), cy = 390;
      const wx = cx + r * 1.45 * Math.cos(a) + 60 * Math.sin(a * 2 + j3 * 6), wy = cy + r * .62 * Math.sin(a) + .28 * r * Math.cos(a + 1) + 40 * Math.sin(a * 3 + j2 * 6);
      const k = U.ease((t - go) / (.75 + .5 * j3)); x = U.lerp(sx, wx, k); y = U.lerp(sy, wy, k) - 90 * Math.sin(Math.PI * k) * j;
      const g = U.ease((t - 2.2 - .75 * j3) / .75);
      if (g > 0) { giant(i, t); const hx = t < WAKE ? 720 : d.x, hy = t < WAKE ? 500 : d.y, wob = 2.2 * Math.sin(t * 9 + j * 40); x = U.lerp(x, hx + out[0] + wob, g); y = U.lerp(y, hy + out[1] + wob * (j2 - .5) * 2, g); }
    }
    let size = i < PERCHED ? U.lerp(17, 9.5, U.span(t, 1.4, 3)) : 8.6 + 3.2 * j2;
    size *= t > 3 ? scale(t) * 1.02 : 1;
    const b = t - BURST - .35 * j3;
    if (b > 0) { // away: past the watcher, bigger as they come
      const a = Math.atan2(y - 420, x - 900) + (j - .5) * 1.1, v = 330 * b + (900 + 900 * j2) * b * b;
      x += Math.cos(a) * v; y += Math.sin(a) * v * .8 - 120 * b; size *= 1 + (1.5 + 3.2 * j) * b; }
    o[0] = x; o[1] = y; o[2] = size;
  }
  const A = [0, 0, 0], B = [0, 0, 0];
  function cloud(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); [[0, 0, 70], [80, -28, 88], [175, -8, 74], [250, 14, 52], [-70, 18, 48]].forEach(p => { c.moveTo(x + (p[0] + p[2]) * s, y + p[1] * s); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 7); }); c.rect(x - 105 * s, y + 10 * s, 395 * s, 56 * s); c.fill(); }

  FILM.add({
    n: 18, by: 'G', title: 'a thousand and one birds', dot,
    draw(c, t) {
      const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#c4e3d3'); g.addColorStop(.6, '#eff0c8'); g.addColorStop(1, '#fbf3c4'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
      const dr = drift(t), w = U.ease((t - 6.3) / 1.5);
      const fly = Math.max(0, t - WAKE);
      c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(1180, 250 + dr * .12, 150, 0, 7); c.fill();
      [[200, 170, .9, .35], [900, 120, .6, .25], [1450, 520, 1, .4], [500, -160, 1.2, .55], [1250, -330, 1.5, .7], [250, -520, 1.6, .75], [1500, -760, 1.3, .6]].forEach(p => cloud(c, p[0] - fly * fly * 16 * p[3] - t * 8, p[1] + dr * p[3], p[2], '#fbfcf2'));
      if (dr < 520) { // poles, wires, a low hill
        c.save(); c.translate(0, dr); c.fillStyle = '#a9cdb2'; c.beginPath(); c.moveTo(0, 850); c.quadraticCurveTo(500, 780, 900, 850); c.quadraticCurveTo(1300, 900, 1600, 820); c.lineTo(1600, 1500); c.lineTo(0, 1500); c.fill();
        c.fillStyle = '#17231f'; c.fillRect(1462, 545, 22, 900); WIRES.forEach((_, i) => c.fillRect(1420, sag(1473, i) - 5, 106, 10));
        c.strokeStyle = '#17231f'; c.lineWidth = 3.5; WIRES.forEach((_, i) => { c.beginPath(); for (let x = -10; x <= 1610; x += 12) { const y = sag(x, i) + (i === 0 ? wireDip(x, t) : 0); x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }); c.restore();
      }
      if (w > 0) { c.fillStyle = `rgba(253,252,240,${.8 * w})`; c.fillRect(0, 0, 1600, 900); }
      const d = dot(t), d0 = dot(Math.max(0, t - .04));
      const eye = U.ease((t - 3.2) / .5) * (1 - U.ease((t - BURST) / .3)); if (eye > 0) { c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(d.x, d.y, 41 * scale(t) * eye, 0, 7); c.fill(); }
      const far = U.ease((t - 2.8) / .8) * (1 - U.ease((t - BURST) / .5)), mix = (a, b) => `rgb(${a.map((q, i) => Math.round(U.lerp(q, b[i], far))).join()})`;
      const cols = [mix([20, 32, 29], [70, 104, 92]), mix([20, 32, 29], [20, 32, 29]), mix([20, 32, 29], [36, 60, 53])];
      for (let layer = 0; layer < 3; layer++) { // far wing, body, near wing; small batches, because one huge path is slow to fill
      c.fillStyle = cols[layer]; c.beginPath(); let q = 0;
      for (let i = 0; i < N; i++) {
        if ((kind[i] === 1 ? 0 : kind[i] === 0 ? 2 : 1) !== layer) continue;
        place(i, t, d, A); const x = A[0], y = A[1], s = A[2]; if (x < -90 || x > 1690 || y < -90 || y > 990) continue;
        if (++q % 14 === 0) { c.fill(); c.beginPath(); }
        if (i < PERCHED && t < HIT + .1 + Math.abs(x - HX) / 1500) { // sitting, some looking left, some right, until the dot lands
          const f = (t < HIT ? h2[i] < .5 : x < d.x) ? 1 : -1, z = 1.25 + .3 * h3[i], X = u => x + u * f * z, Y = u => y + 3 + u * z;
          c.moveTo(X(-19), Y(9)); c.lineTo(X(-9), Y(-3)); c.quadraticCurveTo(X(-4), Y(-13), X(3), Y(-14)); c.quadraticCurveTo(X(4), Y(-21), X(10), Y(-19)); c.lineTo(X(17), Y(-15)); c.lineTo(X(11), Y(-13)); c.quadraticCurveTo(X(12), Y(0), X(2), Y(5)); c.lineTo(X(-8), Y(4)); c.closePath(); continue; }
        const dt = Math.max(0, t - .04); place(i, dt, d0, B); let vx = x - B[0], vy = y - B[1]; const m = Math.hypot(vx, vy) + .5; vx = (vx + .3) / m; vy /= m;
        const f = s * (.85 + .75 * Math.sin(t * 24 + h1[i] * 50)), px = -vy, py = vx, bx = vx * s, by = vy * s; // two swept wings and a body
        c.moveTo(x + bx, y + by); c.lineTo(x + px * f * 1.25 - bx * .8, y + py * f * 1.25 - by * .8); c.lineTo(x + px * s * .28 - bx * .25, y + py * s * .28 - by * .25); c.lineTo(x - bx * 1.1, y - by * 1.1); c.lineTo(x - px * s * .28 - bx * .25, y - py * s * .28 - by * .25); c.lineTo(x - px * f * 1.25 - bx * .8, y - py * f * 1.25 - by * .8); c.closePath();
      }
      c.fill(); }
    },
    notes: [[0, .5, 74, .4, 'pluck'], [.25, .5, 69, .4, 'pluck'], [.5, .25, 65, .45, 'pluck'], [.75, 1, 38, .8, 'bass'], [1.25, .25, 74, .5, 'pluck'], [1.5, .25, 76, .5, 'pluck'], [1.75, .25, 77, .5, 'pluck'], [2, .25, 79, .5, 'pluck'], [2.25, .25, 81, .55, 'pluck'], [2.5, .25, 83, .55, 'pluck'], [2.75, .25, 84, .55, 'pluck'], [2, 1.5, 43, .5, 'bass'],
      [3.5, 1.5, 38, .9, 'bass'], [3.5, 2, 62, .55, 'pad'], [3.5, 2, 69, .55, 'pad'], [3.5, 1, 86, .7, 'bell'], [4.5, 1, 43, .8, 'bass'], [4.5, 1, 74, .55, 'bell'], [5.5, 1, 45, .85, 'bass'], [5.5, 1, 76, .6, 'bell'], [5.5, 1.5, 64, .5, 'pad'], [5.5, 1.5, 72, .5, 'pad'],
      [6.5, 1.5, 50, .8, 'bass'], [6.5, .5, 88, .6, 'bell'], [6.75, .25, 86, .4, 'pluck'], [7, .25, 83, .35, 'pluck'], [7.25, .25, 81, .3, 'pluck'], [7.5, .5, 74, .4, 'bell']]
  });
})();
