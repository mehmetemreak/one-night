/* 17 (F) - The dance. An overhead shot from a 1930s musical: one asks, then everyone comes. */
(() => {
  const U = FILM.U, TAU = Math.PI * 2, CX = 800, CY = 450, IN = 2.25, HIT = 6.25;
  const IVORY = ['#f6eeda', '#d8cba9', '#fffaf0'], GOLD = ['#dcae3c', '#a47a1c', '#f7dc86'], GREEN = ['#2f7a4c', '#1c5535', '#9cc98a'];
  const out = k => 1 - Math.pow(1 - U.clamp(k), 3);
  const turn = t => { const u = Math.max(0, t - IN); return u < .5 ? 1.7 * u * u : 1.7 * (u - .25); }; // starts from rest
  // how open the flower is: breathes on the beat, shuts like a bud, bursts
  function open(t) {
    const breath = t > 4.25 && t < 5.5 ? .07 * Math.sin((t - 4.25) * TAU / 1.25) : 0;
    if (t < HIT) return U.lerp(1 + breath, .5, U.ease(U.span(t, 5.4, 6.1)));
    const u = t - HIT; return 1.32 - .82 * Math.exp(-u * 5.5) * Math.cos(u * 5);
  }
  const RINGS = [
    { n: 8, R: 150, size: 88, col: IVORY, dir: 1, come: 2.75 },
    { n: 13, R: 268, size: 98, col: GOLD, dir: -.55, come: 3.0 },
    { n: 20, R: 398, size: 92, col: GREEN, dir: .4, come: 3.25, fan: true }
  ];
  function place(ring, i, t) {
    const g = RINGS[ring], a0 = i / g.n * TAU + ring * .2, lead = ring === 0 && i === 0;
    const come = g.come + U.rand(ring * 50 + i) * .45, k = lead ? 1 : out(U.span(t, come, come + 1.35));
    let a = (lead ? 0 : a0) + g.dir * turn(t) - (1 - k) * 1.5 * Math.sign(g.dir);
    let rad = U.lerp(1250, g.R * open(t), k);
    if (lead) {
      const j = out(U.span(t, .75, 1.95));
      rad = U.lerp(1050, U.lerp(140, g.R * open(t), U.span(t, IN, 4)), j); a -= (1 - j) * .75;
    }
    let x = CX + Math.cos(a) * rad, y = CY + Math.sin(a) * rad, squeeze = 1;
    const clear = U.ease(U.span(t, 6.9, 7.65));                       // they part where the dot will land
    if (clear) { const dx = x - 450, dy = y - 420, d = Math.hypot(dx, dy) || 1, p = Math.max(0, 190 - d) * clear; x += dx / d * p; y += dy / d * p; }
    return { x, y, a, k, squeeze, spin: (lead ? (1 - out(U.span(t, .75, 2))) * 12 : (1 - k) * 9) + a };
  }
  function skirt(c, r, rot, col, wave) {
    const n = 10, at = (i, m) => { const a = i / n * TAU + rot, q = r * m * (1 + .05 * Math.sin(i * 2.1 + wave)); return [Math.cos(a) * q, Math.sin(a) * q]; };
    c.beginPath(); c.moveTo(...at(0, .93)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...at(i + .5, 1.14), ...at(i + 1, .93)); c.closePath();
    c.fillStyle = col[0]; c.fill(); c.strokeStyle = col[2]; c.lineWidth = 3; c.stroke();
    c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(...at(i - .35, .3)); c.quadraticCurveTo(...at(i - .22, .7), ...at(i, .93)); c.quadraticCurveTo(...at(i + .1, .6), ...at(i - .35, .3)); } c.fillStyle = col[1]; c.fill();
  }
  function fan(c, r, o) { // a feather fan opening outward (+x); blades of one tone share a path, to stay fast
    const n = 8, half = 1.15 * o, A = i => U.lerp(-half, half, i / (n - 1));
    for (const odd of [0, 1]) {
      c.beginPath();
      for (let i = odd; i < n; i += 2) { const a = A(i), x = Math.cos(a), y = Math.sin(a), P = (u, v) => [u * x - v * y, u * y + v * x]; c.moveTo(0, 0); c.quadraticCurveTo(...P(r * .7, -r * .19), ...P(r, 0)); c.quadraticCurveTo(...P(r * .7, r * .19), 0, 0); }
      c.fillStyle = odd ? '#1c5535' : '#286b42'; c.fill();
    }
    c.beginPath(); for (let i = 0; i < n; i++) { const a = A(i), x = Math.cos(a) * r * .84, y = Math.sin(a) * r * .84; c.moveTo(x + 11, y); c.arc(x, y, 11, 0, TAU); } c.fillStyle = '#e4b642'; c.fill();
    c.beginPath(); for (let i = 0; i < n; i++) { const a = A(i); c.rect(Math.cos(a) * r * .84 - 4, Math.sin(a) * r * .84 - 4, 8, 8); } c.fillStyle = '#1a120a'; c.fill();
  }
  function dancer(c, t, ring, i) {
    const g = RINGS[ring], lead = ring === 0 && i === 0, p = place(ring, i, t);
    if (p.x < -260 || p.x > 1860 || p.y < -260 || p.y > 1160) return;
    const curtsy = lead ? Math.sin(Math.PI * U.span(t, 1.85, 2.5)) * .28 : 0, bow = U.ease(U.span(t, 6.9, 7.5));
    const r = g.size * (1 + curtsy + .1 * bow);
    c.save(); c.translate(p.x, p.y);
    c.beginPath(); c.arc(9, 15, r * 1.02, 0, TAU); c.fillStyle = 'rgba(0,0,0,.38)'; c.fill();
    if (g.fan) { c.save(); c.rotate(p.a); fan(c, 178, U.ease(U.span(t, 4 + i * .025, 4.7 + i * .025)) * U.lerp(1, .35, U.ease(U.span(t, 5.4, 6.1)) * (1 - out(U.span(t, HIT, 6.6))))); c.restore(); }
    skirt(c, r, p.spin, g.col, t * 7 + i);
    // the person, seen from above, facing the middle: arms, shoulders, hair, a gold comb
    c.rotate(p.a + Math.PI); const big = lead ? 1.42 : 1.22; c.scale(big, big); const reach = lead ? U.span(t, 1.6, 2.05) : p.k, sway = Math.sin(t * TAU / 1 + i) * 5;
    const skin = ['#7a4c2a', '#b98850', '#5c3a20', '#a87642'][(i * 3 + ring) % 4], hx = U.lerp(12, 62, reach) * (1 - bow * .35), hy = U.lerp(66, 40, reach);
    c.strokeStyle = skin; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, -hy + sway); c.quadraticCurveTo(16, -46, 0, -20); c.moveTo(hx, hy + sway); c.quadraticCurveTo(16, 46, 0, 20); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 15, 27, 0, 0, TAU); c.fillStyle = g.col[1]; c.fill(); c.strokeStyle = g.col[2]; c.lineWidth = 2; c.stroke();
    const f = 5 + bow * 16; c.beginPath(); c.ellipse(f + 5, 0, 15, 13, 0, 0, TAU); c.fillStyle = skin; c.fill();
    c.beginPath(); c.arc(f, 0, 16, 0, TAU); c.fillStyle = '#1a120a'; c.fill(); c.beginPath(); c.arc(f - 13, 0, 9, 0, TAU); c.fill();
    c.beginPath(); c.arc(f, 0, 12, 2.2, 4.1); c.strokeStyle = '#f7dc86'; c.lineWidth = 3.5; c.stroke(); c.restore();
  }
  function ringOf(c, t, r) { for (let i = 0; i < RINGS[r].n; i++) dancer(c, t, r, i); }

  function dot(t) {
    if (t < 1.25) { const p = U.path([[0, 700, 650], [1.25, 725, 450]], t); return p; }
    if (t < IN) { const h = U.span(t, 1.9, 2.25); return { x: 725, y: 450, r: 24 + 3 * Math.sin(h * Math.PI) }; }
    if (t < HIT) {
      const a = Math.PI + turn(t), rad = 75 * (1 - U.ease(U.span(t, 2.6, 4.25)));
      const beat = t > 4.25 ? Math.exp(-((t * 2) % 1) * 3) : 0, grow = U.ease(U.span(t, 4.25, 5.25)) * (1 - U.ease(U.span(t, 5.5, 6.1)));
      return { x: CX + Math.cos(a) * rad, y: CY + Math.sin(a) * rad, r: 24 + grow * (18 + 10 * beat) };
    }
    const k = U.span(t, HIT, 8), up = Math.sin(Math.PI * Math.pow(k, .8)); // thrown up, straight at the camera
    return { x: U.lerp(CX, 450, U.ease(k)), y: U.lerp(CY, 420, k), r: 24 + 150 * up };
  }

  FILM.add({
    n: 17, by: 'F', title: 'the dance', dot,
    draw(c, t) {
      const d = dot(t), wide = U.ease(U.span(t, 2.6, 4.2));
      const lx = U.lerp(d.x, CX, wide), ly = U.lerp(d.y, CY, wide), lr = U.lerp(250, 1000, wide), g = c.createRadialGradient(lx, ly, lr * .1, lx, ly, lr);
      g.addColorStop(0, '#89652f'); g.addColorStop(.8, '#4f3015'); g.addColorStop(1, '#24170d'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900); // spotlight on walnut
      // inlaid floor
      c.save(); c.translate(CX, CY); c.lineWidth = 2; c.strokeStyle = 'rgba(228,186,90,.34)';
      for (const r of [205, 215, 420, 640, 650, 860]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
      c.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; c.moveTo(Math.cos(a) * 215, Math.sin(a) * 215); c.lineTo(Math.cos(a) * (i % 2 ? 640 : 1000), Math.sin(a) * (i % 2 ? 640 : 1000)); } c.stroke(); c.restore();
      if (t < HIT) { c.beginPath(); c.arc(d.x + 6, d.y + 10, d.r || 24, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); }
      ringOf(c, t, 2); ringOf(c, t, 1); ringOf(c, t, 0);
      if (t >= HIT) {
        const u = t - HIT, h = (d.r - 24) / 150;
        const fl = Math.exp(-u * 5), gg = c.createRadialGradient(CX, CY, 0, CX, CY, 900); gg.addColorStop(0, `rgba(255,246,214,${.9 * fl})`); gg.addColorStop(1, 'rgba(255,246,214,0)'); if (fl > .02) { c.fillStyle = gg; c.fillRect(0, 0, 1600, 900); }
        c.save(); c.translate(CX, CY); // gold paper thrown with the dot
        for (let i = 0; i < 150; i++) {
          const a = U.rand(i) * TAU, v = 250 + 800 * U.rand(i + 200), q = v * (1 - Math.exp(-u * 2.4)), s = (7 + 11 * U.rand(i + 400)) * (1 - U.span(t, 7.1, 7.95));
          if (s <= 0) continue; c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(a + t * 6 * (U.rand(i + 300) - .5)); c.fillStyle = i % 3 ? '#f7dc86' : '#fffaf0'; c.fillRect(-s * 1.6, -s * .4, s * 3.2, s * .8 * Math.abs(Math.cos(t * 9 + i))); c.restore();
        } c.restore();
        c.beginPath(); c.arc(d.x + 8 + 70 * h, d.y + 12 + 110 * h, 26 + 40 * h, 0, TAU); c.fillStyle = `rgba(0,0,0,${.5 - .25 * h})`; c.fill();
      }
    },
    over(c, t) { if (t > 5.5 && t < HIT) ringOf(c, t, 0); },
    notes: [[0, 1, 62, .35, 'pluck'], [.75, .5, 69, .3, 'pluck'], [1.5, .25, 74, .35, 'bell'], [1.75, .25, 76, .35, 'bell'], [2, .5, 77, .45, 'bell'],
      [2.25, .25, 74, .45, 'pluck'], [2.5, .25, 77, .45, 'pluck'], [2.75, .25, 81, .5, 'pluck'], [3, .25, 79, .5, 'pluck'], [3.25, .25, 76, .5, 'pluck'], [3.5, .25, 79, .55, 'pluck'], [3.75, .25, 83, .55, 'pluck'],
      [2.25, 1, 38, .5, 'bass'], [3.25, 1, 43, .55, 'bass'], [4.25, 1, 45, .6, 'bass'], [5.25, .75, 40, .6, 'bass'],
      [4.25, 1.25, 69, .5, 'pad'], [4.25, 1.25, 72, .5, 'pad'], [4.25, .25, 84, .6, 'bell'], [4.75, .25, 81, .55, 'bell'], [5.25, .25, 79, .5, 'bell'],
      [5.5, .25, 76, .4, 'tick'], [5.75, .25, 76, .5, 'tick'], [6.25, 1.75, 38, .9, 'bass'], [6.25, 1.75, 62, .7, 'pad'], [6.25, 1.75, 69, .7, 'pad'], [6.25, 1.5, 77, .7, 'pad'], [6.25, 1, 86, .8, 'bell'], [6.75, .5, 81, .5, 'bell'], [7.25, .5, 77, .4, 'bell']]
  });
})();
