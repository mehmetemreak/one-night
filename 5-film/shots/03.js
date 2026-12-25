/* 03, by A. A frozen pond at dusk, from straight above. Someone asks the dot to dance.
   Skater and dot are the two ends of one turning line: centre C, angle A, radii RS and RD. At OFF they let go. */
(() => {
  const U = FILM.U, OFF = 6.35, IN = FILM.GATE[2], OUT = FILM.GATE[3], TAU = Math.PI * 2;
  const SUN = [0.88, 0.47];                                   // the way shadows fall
  // a value through timed knots, eased
  const knots = (k, t) => U.path(k.map(q => [q[0], q[1], 0]), t).x;
  const TURN = [[0, .5], [1.2, 2.1], [3, 4.4], [4.7, 6], [5.7, 11], [OFF, 9.5]]; // radians a second, straight between knots
  const turned = t => { let s = 0; for (let i = 1; i < TURN.length; i++) { const [a, u] = TURN[i - 1], [b, v] = TURN[i]; if (t <= a) break; const e = Math.min(t, b), w = U.lerp(u, v, (e - a) / (b - a)); s += (e - a) * (u + w) / 2; } return s; };
  const angle = t => -Math.PI / 2 - turned(OFF) + turned(t);  // at OFF the skater is above, the dot below: it flies left
  const RS = t => knots([[0, 800], [1.9, 170], [3, 165], [4.6, 125], [5.7, 64], [OFF, 66]], t);
  const RD = t => knots([[2.7, 0], [3.8, 95], [4.7, 100], [5.7, 58], [OFF, 60]], t);
  function centre(t) {
    if (t < 1.6) { const k = 1 - Math.pow(1 - t / 1.6, 2.2); return [U.lerp(IN[0], 590, k), U.lerp(IN[1], 540, k)]; } // rolls in, runs out of push
    const k = U.ease((t - 2.7) / 3), v = 1 - k;               // a wide bow across the pond
    return [v * v * v * 590 + 3 * v * v * k * 720 + 3 * v * k * k * 1130 + k * k * k * 1130, v * v * v * 540 + 3 * v * v * k * 800 + 3 * v * k * k * 760 + k * k * k * 390];
  }
  const held = (t, r) => { const c = centre(t), a = angle(t); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  // after letting go: a Hermite curve that leaves with the speed it had
  function flung(t, r, to, vEnd) {
    const e = .002, p = held(OFF, r(OFF)), q = held(OFF - e, r(OFF - e)), T = 8 - OFF, k = (t - OFF) / T, k2 = k * k, k3 = k2 * k;
    return [0, 1].map(i => (2 * k3 - 3 * k2 + 1) * p[i] + (k3 - 2 * k2 + k) * T * (p[i] - q[i]) / e + (3 * k2 - 2 * k3) * to[i] + (k3 - k2) * T * vEnd[i]);
  }
  const dotAt = t => t < OFF ? held(t, -RD(t)) : flung(t, x => -RD(x), OUT, [-170, -60]);
  const skaterAt = t => t < OFF ? held(t, RS(t)) : flung(t, RS, [1760, 610], [500, 260]);
  const STEP = 1 / 60, TD = [], TS = [];
  for (let i = 0; i <= 481; i++) { TD.push(dotAt(Math.min(8, i * STEP))); TS.push(skaterAt(Math.min(8, i * STEP))); }

  function trail(c, pts, t, from, wide) {
    const n = Math.floor(t / STEP); if (n <= from) return;
    c.beginPath(); c.moveTo(...pts[from]); for (let i = from + 1; i <= n; i++) c.lineTo(...pts[i]);
    const now = pts === TD ? dotAt(t) : skaterAt(t); c.lineTo(...now);
    c.lineJoin = c.lineCap = 'round';
    c.save(); c.translate(2.5, 3); c.strokeStyle = 'rgba(32,18,66,.45)'; c.lineWidth = wide + 1; c.stroke(); c.restore();
    c.strokeStyle = 'rgba(248,243,252,.88)'; c.lineWidth = wide; c.stroke();
  }
  // a fir from above, heavy with snow
  function fir(c, x, y, r, s) {
    for (let l = 0; l < 4; l++) {
      const q = r * (1 - l * .24), n = 13 - l * 2;
      c.beginPath();
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + s + l * .7, d = q * (i % 2 ? .68 : .9 + .16 * U.rand(s * 9 + i + l * 31)); c.lineTo(x - l * 2 + Math.cos(a) * d, y - l * 2 + Math.sin(a) * d); }
      c.closePath(); c.fillStyle = ['#2a2150', '#5a4d86', '#c3b8dd', '#fbf8f6'][l]; c.fill();
    }
  }
  const FIRS = [[70, 90, 105], [235, 40, 80], [30, 300, 75], [1530, 70, 120], [1360, 25, 78], [1575, 300, 80], [1540, 835, 115], [1370, 880, 82], [60, 850, 110], [240, 885, 70], [1585, 640, 60]];
  const shore = new Path2D(); {
    const p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, k = 1 + .055 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 5) + .02 * U.rand(i), s = Math.sign, C = Math.cos(a), S = Math.sin(a); p.push([800 + s(C) * Math.pow(Math.abs(C), .62) * 745 * k, 452 + s(S) * Math.pow(Math.abs(S), .62) * 425 * k]); }
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? shore.quadraticCurveTo(...a, ...m) : shore.moveTo(...m); } shore.quadraticCurveTo(...p[0], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); shore.closePath();
  }

  // the skater standing up, as the low sun lays them on the ice. x runs away from the feet.
  function shadow(c, x, y, t, reach, stride) {
    c.save(); c.translate(x, y); c.rotate(Math.atan2(SUN[1], SUN[0])); c.scale(1.25, 1.25);
    c.strokeStyle = c.fillStyle = 'rgba(26,13,56,.62)'; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.lineWidth = 13; c.moveTo(0, -12 - 12 * stride); c.lineTo(88, -4); c.moveTo(0 + 14 * Math.abs(stride), 12 + 20 * stride); c.lineTo(88, 4); c.stroke();
    c.beginPath(); c.moveTo(80, -26); c.quadraticCurveTo(120, -14, 168, -17); c.lineTo(168, 17); c.quadraticCurveTo(120, 14, 80, 26); c.closePath(); c.fill();
    c.lineWidth = 10; c.beginPath(); c.moveTo(158, -12); c.quadraticCurveTo(140, -48, 150 + 14 * reach, -84); c.moveTo(158, 12); c.quadraticCurveTo(140, 48, 150 + 14 * reach, 84); c.stroke();
    c.beginPath(); c.arc(194, 0, 19, 0, TAU); c.arc(219, 0, 8, 0, TAU); c.fill();
    c.restore();
  }
  function skater(c, t) {
    const [x, y] = skaterAt(t), a = skaterAt(Math.max(0, t - .02)), b = skaterAt(Math.min(8, t + .02));
    const go = Math.atan2(b[1] - a[1], b[0] - a[0]), d = dotAt(t), to = Math.atan2(d[1] - y, d[0] - x);
    const hold = U.ease((t - 2.4) / .9) * (1 - U.ease((t - OFF) / .25)); // 1 while dancing
    let turn = to - go; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const face = go + turn * hold, stride = Math.sin(t * 5.2) * (1 - .5 * hold);
    shadow(c, x, y, t, hold, stride);
    c.save(); c.translate(x, y); c.scale(1.3, 1.3);
    c.save(); c.rotate(go); c.lineCap = 'round';            // boots
    c.strokeStyle = '#1c1038'; c.lineWidth = 12; c.beginPath(); c.moveTo(-14 + 16 * stride, -13); c.lineTo(8 + 16 * stride, -13); c.moveTo(-14 - 16 * stride, 13); c.lineTo(8 - 16 * stride, 13); c.stroke(); c.restore();
    // the scarf lags behind
    const p1 = skaterAt(Math.max(0, t - .07)), p2 = skaterAt(Math.max(0, t - .16)), cap = (p, m) => { const u = p[0] - x, v = p[1] - y, l = Math.hypot(u, v) || 1, k = Math.min(1, m / l); return [u * k, v * k]; };
    const s1 = cap(p1, 42), s2 = cap(p2, 80);
    c.lineCap = 'round'; c.strokeStyle = '#f2c84b'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s1[0], s1[1], s2[0] + 6 * Math.sin(t * 9), s2[1]); c.stroke();
    c.rotate(face);
    const f = U.lerp(-6, 40, hold), w = U.lerp(50, 17, hold); // arms: wide for balance, then held out to the dot
    c.strokeStyle = '#e9eef0'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(f * .3, -w - 4, f, -w); c.moveTo(0, 20); c.quadraticCurveTo(f * .3, w + 4, f, w); c.stroke();
    c.fillStyle = '#f2c84b'; c.beginPath(); c.arc(f, -w, 7.5, 0, TAU); c.arc(f, w, 7.5, 0, TAU); c.fill();
    c.fillStyle = '#e9eef0'; c.beginPath(); c.ellipse(0, 0, 17, 29, 0, 0, TAU); c.fill();
    c.fillStyle = '#cfc6de'; c.beginPath(); c.ellipse(-7, 0, 9, 24, 0, 0, TAU); c.fill();
    c.fillStyle = '#f2c84b'; c.beginPath(); c.arc(3, 0, 16, 0, TAU); c.fill();
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill();
    c.restore();
  }

  FILM.add({
    n: 3, by: 'A', title: 'may I',
    draw(c, t) {
      c.fillStyle = '#e4dff0'; c.fillRect(0, 0, 1600, 900);
      c.save(); c.translate(-9, -8); c.fillStyle = '#fbf8f6'; c.fill(shore); c.restore();
      const g = c.createLinearGradient(100, 0, 1500, 900); g.addColorStop(0, '#8573b4'); g.addColorStop(.5, '#58468c'); g.addColorStop(1, '#33245f');
      c.save(); c.clip(shore); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
      c.strokeStyle = 'rgba(42,26,84,.55)'; c.lineWidth = 34; c.save(); c.translate(10, 12); c.stroke(shore); c.restore();   // the bank's own shade
      for (let i = 0; i < 9; i++) {                          // old cracks, deep in the ice
        let x = 160 + U.rand(i + 3) * 1280, y = 80 + U.rand(i + 40) * 740, a = U.rand(i + 70) * TAU;
        c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (U.rand(i * 11 + k) - .5) * 1.1; x += Math.cos(a) * 55; y += Math.sin(a) * 55; c.lineTo(x, y); }
        c.strokeStyle = 'rgba(222,210,246,.17)'; c.lineWidth = 2 + 3 * U.rand(i); c.stroke();
      }
      for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(140 + U.rand(i + 200) * 1320, 90 + U.rand(i + 300) * 720, 3 + 7 * U.rand(i + 400), 0, TAU); c.fillStyle = 'rgba(222,210,246,.13)'; c.fill(); }
      c.lineCap = 'round'; FIRS.forEach(([x, y, r]) => {     // tree shadows, reaching in from the bank
        const L = r * 2.6, nx = -SUN[1], ny = SUN[0], w = r * .7; c.beginPath();
        const P = (d, h) => c.lineTo(x + SUN[0] * L * d + nx * w * h, y + SUN[1] * L * d + ny * w * h), T = [[0, 1.1], [.45, .55], [.4, .85], [.72, .32], [.68, .58], [1, 0]]; T.forEach(q => P(q[0], q[1])); T.slice(0, -1).reverse().forEach(q => P(q[0], -q[1])); c.fillStyle = 'rgba(36,20,78,.32)'; c.fill(); });
      trail(c, TD, t, 0, 4); trail(c, TS, t, 0, 5.5);
      for (let i = 0; i < 46; i++) {                         // ice dust thrown out of the spin
        const born = 5.2 + 1.2 * i / 46, k = (t - born) / .9; if (k <= 0 || k >= 1) continue;
        const p = skaterAt(born), a = angle(born) + (U.rand(i) - .5) * 1.4, d = (1 - Math.pow(1 - k, 2)) * (60 + 110 * U.rand(i + 9));
        c.fillStyle = `rgba(240,250,255,${.85 * (1 - k)})`; c.beginPath(); c.arc(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, 2 + 4 * U.rand(i + 20), 0, TAU); c.fill();
      }
      const d = dotAt(t); c.save(); c.translate(d[0], d[1]); c.rotate(Math.atan2(SUN[1], SUN[0])); c.fillStyle = 'rgba(26,13,56,.55)'; c.beginPath(); c.ellipse(30, 0, 44, 21, 0, 0, TAU); c.fill(); c.restore();
      c.restore();
      FIRS.forEach(([x, y, r], i) => fir(c, x, y, r, i + 1));
      skater(c, t);
    },
    dot(t) { const p = dotAt(t); return { x: p[0], y: p[1] }; },
    over(c, t) {                                             // a little snow, falling away from us
      for (let i = 0; i < 34; i++) {
        const k = (t / 5 + U.rand(i + 500)) % 1, z = 1.5 - k * .7, x = 800 + (U.rand(i + 600) - .5) * 1900 * z + 30 * k, y = 450 + (U.rand(i + 700) - .5) * 1150 * z;
        const e = Math.min(1, Math.hypot(x - 350, y - 250) / 120 - .4, Math.hypot(x - 350, y - 650) / 120 - .4); if (e <= 0) continue;
        c.fillStyle = `rgba(255,255,255,${.75 * e * Math.sin(k * Math.PI)})`; c.beginPath(); c.arc(x, y, 5.5 - 4 * k, 0, TAU); c.fill();
      }
    },
    // a small waltz-like figure that quickens with the spin; one bell for the letting go
    notes: [[0, 2.5, 38, .35, 'bass'], [0, 3, 65, .2, 'pad'], [.5, .5, 69, .3, 'pluck'], [1.5, .5, 74, .35, 'pluck'], [2, .5, 72, .3, 'pluck'], [2.5, .75, 69, .35, 'pluck'],
      [3, 2, 43, .35, 'bass'], [3, 2.5, 67, .22, 'pad'], [3, .5, 74, .4, 'pluck'], [3.5, .5, 71, .3, 'pluck'], [4, .5, 76, .4, 'pluck'], [4.25, .5, 72, .3, 'pluck'], [4.75, .25, 77, .42, 'pluck'],
      [5, .25, 74, .4, 'pluck'], [5.25, .25, 77, .42, 'pluck'], [5.5, .25, 79, .45, 'pluck'], [5.75, .25, 81, .48, 'pluck'], [6, .25, 83, .5, 'pluck'],
      [6.25, 1.75, 86, .45, 'bell'], [6.25, 1.75, 38, .35, 'bass'], [6.75, 1.25, 69, .2, 'pad'], [7.25, .5, 74, .25, 'pluck']]
  });
})();
