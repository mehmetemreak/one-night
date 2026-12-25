(() => {
  const { clamp, lerp, ease, span, rand, path } = FILM.U, T = Math.PI * 2;
  const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',') + ')';
  const pop = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * 13);
  const rain = t => ease(span(t, .5, 1.9)) * (1 - ease(span(t, 5.7, 6.6)));
  const wet = t => ease(span(t, .7, 2.4)), sun = (t, x, y) => ease((span(t, 5.9, 7.7) * 2900 - 500 - (1600 - x) - y * .6) / 420);

  // ---- the one without an umbrella, and the one who turns round
  const DOT = [[0, 1200, 220], [1, 1120, 285], [1.35, 1120, 285], [2, 925, 300], [2.2, 925, 300], [2.75, 1010, 440], [4.45, 1010, 440], [5.5, 945, 610], [6.6, 800, 700], [8, 800, 700]];
  const dotAt = t => path(DOT, t);
  const HOST = [[0, 1330, 1010], [1.6, 1290, 900], [3.05, 1140, 250], [3.45, 1130, 215], [4.2, 1062, 404], [4.45, 1062, 404], [5.5, 999, 588], [6.6, 858, 670], [6.9, 858, 670], [8.6, 1130, 480]];
  const hostAt = t => path(HOST, t);
  const lean = t => ease(span(t, 3.75, 4.25)) * (1 - ease(span(t, 6.65, 7)));           // how far the clear umbrella is held over the dot
  const hostOpen = t => pop(span(t, 1.5, 2.1)) * (1 - ease(span(t, 6.75, 7.15)));
  const hostTop = t => { const h = hostAt(t), d = dotAt(t), k = lean(t) * .72; return { x: lerp(h.x, d.x, k), y: lerp(h.y, d.y, k) }; };

  // ---- everybody else
  const INK = [[31, 42, 58], [35, 73, 64], [201, 149, 47], [164, 150, 196], [70, 96, 116], [31, 42, 58], [226, 219, 200], [35, 73, 64]];
  const folk = [];
  for (let i = 0; i < 66; i++) {
    const gx = i % 11, gy = Math.floor(i / 11), a = (rand(i + 3) < .5 ? 0 : Math.PI) + (rand(i + 90) - .5) * 1.1, v = 55 + 60 * rand(i + 40);
    folk.push({ x: -250 + gx * 210 + (gy % 2) * 100 + rand(i) * 90, y: -120 + gy * 228 + rand(i + 20) * 100, a, v, c: INK[Math.floor(rand(i + 7) * 8)], r: 60 + 16 * rand(i + 60), open: 1.15 + .85 * rand(i + 11), shut: 6.45 + .8 * rand(i + 12), s: rand(i + 5) * 9 });
  }
  const at = (f, t) => {
    const hurry = 1 + .5 * wet(t), k = (t - 4) * f.v * hurry; let x = f.x + Math.cos(f.a) * k, y = f.y + Math.sin(f.a) * k;
    const d = dotAt(t), h = hostAt(t), away = (px, py, R) => { const dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1; if (l < R * 2) { const p = R * Math.pow(1 - l / (R * 2), 2) * 1.0 + Math.max(0, 0); const n = Math.max(l, R * .5 + l * .5 + p); x = px + dx / l * n; y = py + dy / l * n; } };
    away(d.x, d.y, lerp(150, 215, ease(span(t, 2.3, 3)))); away(h.x, h.y, 135); away(d.x, d.y, 105); return { x, y };
  };

  // whoever would have to leap aside from the dot takes another lane, or stays at home
  const leaps = f => { let a = at(f, 0); for (let t = 1 / 20; t <= 8; t += 1 / 20) { const b = at(f, t); if (Math.hypot(b.x - a.x, b.y - a.y) > 21 && b.x > -90 && b.x < 1690 && b.y > -90 && b.y < 990) return true; a = b; } return false; };
  const crowd = folk.filter(f => { for (let k = 0; k < 6; k++) { if (!leaps(f)) return true; f.y += 45; } return false; });

  function person(c, x, y, a, t, coat, hair, s) {
    const st = Math.sin(t * 9 + s) * 13; c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#1b2329'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(st * q, 7 * q, 9, 5, 0, 0, T); c.fill(); }
    c.fillStyle = coat; c.beginPath(); c.ellipse(0, 0, 14, 27, 0, 0, T); c.fill();
    c.fillStyle = hair; c.beginPath(); c.arc(2, 0, 12.5, 0, T); c.fill(); c.restore();
  }
  function canopy(c, R, k, rot) { // outline of eight scallops; k: how open
    const r = R * k; c.beginPath();
    for (let i = 0; i <= 8; i++) { const a = rot + i * T / 8, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!i) c.moveTo(x, y); else { const m = a - T / 16, q = r * lerp(.45, .85, clamp(k)); c.quadraticCurveTo(Math.cos(m) * q, Math.sin(m) * q, x, y); } } c.closePath();
  }
  function brolly(c, x, y, f, k, t) {
    if (k < .02) return; const rot = f.a + f.s + Math.sin(t * 2 + f.s) * .06, r = f.r * k; c.save(); c.translate(x, y);
    for (let i = 0; i < 8; i++) { const a = rot + i * T / 8, b = a + T / 8, m = a + T / 16, q = r * .85, l = .5 + .5 * Math.cos(m + .9); // lit from upper right
      c.fillStyle = mix(f.c, l > .5 ? [255, 250, 230] : [10, 18, 28], Math.abs(l - .5) * .42); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.quadraticCurveTo(Math.cos(m) * q, Math.sin(m) * q, Math.cos(b) * r, Math.sin(b) * r); c.fill(); }
    c.strokeStyle = 'rgba(12,20,28,.35)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * T / 8; c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke();
    c.fillStyle = '#ece6d4'; c.beginPath(); c.arc(0, 0, 3.5, 0, T); c.fill(); c.restore();
  }

  // ---- the square: rings of stone
  const STONES = [];
  for (let k = 0; k < 13; k++) { const n = k ? Math.round(5.4 * (k + .5)) : 1, r0 = k * 76 + (k ? 2 : 0), r1 = k * 76 + 73;
    for (let i = 0; i < n; i++) { const g = 1.7 / Math.max(r0, 40), a = i * T / n + k * .7 + g, b = (i + 1) * T / n + k * .7 - g, m = (a + b) / 2, x = 800 + Math.cos(m) * (r0 + 37), y = 450 + Math.sin(m) * (r0 + 37); if (x > -80 && x < 1680 && y > -80 && y < 980) STONES.push({ a, b, r0, r1, x, y, k, z: rand(k * 50 + i) }); } }
  for (const s of STONES) { const o = s.o = new Path2D(), n = Math.max(1, Math.ceil((s.b - s.a) / .22)); // straight-edged stone cut fine enough to read as a curve
    for (let i = 0; i <= n; i++) { const a = lerp(s.a, s.b, i / n); o.lineTo(800 + Math.cos(a) * s.r1, 450 + Math.sin(a) * s.r1); }
    if (s.k) for (let i = n; i >= 0; i--) { const a = lerp(s.a, s.b, i / n); o.lineTo(800 + Math.cos(a) * s.r0, 450 + Math.sin(a) * s.r0); } o.closePath(); }
  function square(c, t) {
    const w = wet(t); c.fillStyle = mix([176, 172, 160], [58, 82, 88], w * (1 - .72 * ease(span(t, 6.3, 7.8)))); c.fillRect(0, 0, 1600, 900);
    for (const s of STONES) {
      const lit = sun(t, s.x, s.y), local = ease(span(w * 1.5 - s.z * .5, 0, 1)), v = (s.z - .5) * 14 + (s.k % 4 === 3 ? -13 : 0);
      const dry = [212 + v, 208 + v, 195 + v], damp = [98 + v, 127 + v, 132 + v], gold = [226 + v, 212 + v, 178 + v];
      const col = dry.map((q, i) => lerp(lerp(q, damp[i], local), gold[i], lit)); c.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
      c.fill(s.o);
    }
    for (let i = 0; i < 9; i++) { // puddles hold the sky
      const x = 120 + 1400 * rand(i + 300), y = 80 + 760 * rand(i + 330), r = (34 + 34 * rand(i + 350)) * ease(span(t, 1.6 + rand(i), 4.5)); if (r < 2) continue;
      c.fillStyle = mix([128, 160, 166], [176, 205, 208], sun(t, x, y)); c.beginPath(); // one soft closed outline
      for (let j = 0; j <= 28; j++) { const a = j * T / 28, q = r * (1 + .22 * Math.sin(2 * a + i) + .13 * Math.sin(3 * a + i * 2.3)); c.lineTo(x + Math.cos(a) * q * 1.45, y + Math.sin(a) * q * .85); } c.fill();
      c.lineWidth = 3; c.strokeStyle = mix([150, 182, 186], [250, 250, 236], sun(t, x, y)); c.beginPath(); for (let j = 3; j <= 11; j++) { const a = -j * T / 28, q = r * .8 * (1 + .22 * Math.sin(2 * a + i) + .13 * Math.sin(3 * a + i * 2.3)); c.lineTo(x + Math.cos(a) * q * 1.45, y + Math.sin(a) * q * .85); } c.stroke();
    }
    const R = rain(t); // rings where the drops land
    c.lineWidth = 2; for (let i = 0; i < 120; i++) { const p = t * 1.9 + rand(i), j = Math.floor(p), k = p - j, s = i * 37 + j * 911; if (rand(s + 5) > R) continue; const x = rand(s) * 1600, y = rand(s + 1) * 900, h = hostTop(t); if (hostOpen(t) > .5 && Math.hypot(x - h.x, y - h.y) < 92) continue; c.strokeStyle = `rgba(226,240,240,${(1 - k) * .6})`; c.beginPath(); c.arc(x, y, 3 + k * 17, 0, T); c.stroke(); }
  }
  const shade = (c, x, y, r, t, a = .3) => { const s = sun(t, x, y); c.fillStyle = `rgba(16,34,44,${a})`; c.save(); c.translate(x - lerp(7, 30, s) * r / 40, y + lerp(9, 26, s) * r / 40); c.rotate(-.7 + Math.PI / 2 * 0); c.beginPath(); c.ellipse(0, 0, r * lerp(1, 1.35, s), r, 0, 0, T); c.fill(); c.restore(); };

  FILM.add({
    n: 5, by: 'two', title: 'room for one',
    draw(c, t) {
      square(c, t);
      const P = crowd.map(f => ({ f, p: at(f, t), q: at(f, t + .05), k: pop(span(t, f.open, f.open + .55)) * (1 - ease(span(t, f.shut, f.shut + .4))) })).filter(o => o.p.x > -110 && o.p.x < 1710 && o.p.y > -110 && o.p.y < 1010);
      const d = dotAt(t), h = hostAt(t), h2 = hostAt(t + .05), g = hostTop(t), ho = hostOpen(t);
      for (const o of P) shade(c, o.p.x, o.p.y, 22 + (o.f.r - 22) * clamp(o.k), t);
      shade(c, d.x, d.y, 24, t, .34); shade(c, h.x, h.y, 24, t);
      if (ho > .02) { c.fillStyle = `rgba(16,34,44,${.12 * clamp(ho)})`; c.save(); c.translate(g.x - 12, g.y + 15); canopy(c, 98, ho, .3); c.fill(); c.restore(); }
      for (const o of P) { const a = Math.atan2(o.q.y - o.p.y, o.q.x - o.p.x); person(c, o.p.x, o.p.y, a, t, mix(o.f.c, [120, 132, 138], .4), ['#2a2623', '#6b5138', '#b3a88f'][Math.floor(o.f.s) % 3], o.f.s); }
      for (const o of P) brolly(c, o.p.x, o.p.y, o.f, o.k, t);
      const alone = ease(span(t, 2.3, 3.1)) * (1 - ease(span(t, 3.8, 4.6)));
      if (alone > .01) { const G = c.createRadialGradient(d.x, d.y, 90, d.x, d.y, 760); G.addColorStop(0, 'rgba(10,24,34,0)'); G.addColorStop(1, `rgba(10,24,34,${.62 * alone})`); c.fillStyle = G; c.fillRect(0, 0, 1600, 900); }
      const mv = Math.hypot(h2.x - h.x, h2.y - h.y), face = mv > .4 ? Math.atan2(h2.y - h.y, h2.x - h.x) : Math.atan2(d.y - h.y, d.x - h.x);
      person(c, h.x, h.y, face, mv > .4 ? t : 0, '#f4eedd', '#2a2623', 0);
    },
    dot(t) {
      const p = dotAt(t), cold = ease(span(t, 2.2, 3)) * (1 - ease(span(t, 4.1, 4.7))), q = dotAt(t + .03), v = Math.hypot(q.x - p.x, q.y - p.y) / .03;
      const st = Math.min(.16, v / 3200) * span(t, 0, .4), hop = .12 * Math.sin(span(t, 4.15, 4.6) * Math.PI);
      return { x: p.x + Math.sin(t * 58) * 2.2 * cold, y: p.y, r: 24 * (1 - .24 * cold + hop), sx: 1 + st, sy: 1 - st, rot: Math.atan2(q.y - p.y, q.x - p.x) };
    },
    over(c, t) {
      const h = hostTop(t), k = hostOpen(t), R = rain(t);
      if (k > .02) { // the clear umbrella
        c.save(); c.translate(h.x, h.y); const rot = .3 + Math.sin(t * 1.8) * .05; canopy(c, 98, k, rot); c.fillStyle = 'rgba(236,250,250,.08)'; c.fill(); c.strokeStyle = 'rgba(250,255,255,.95)'; c.lineWidth = 3.5; c.stroke();
        c.lineWidth = 1.4; c.strokeStyle = 'rgba(250,255,255,.55)'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * T / 8; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 98 * k, Math.sin(a) * 98 * k); } c.stroke();
        c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(0, 0, 74 * k, -1.25, -.45); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 4, 0, T); c.fill();
        for (let i = 0; i < 16; i++) { const p = t * .9 + rand(i + 70), j = Math.floor(p), e = p - j, a = rot + Math.floor(rand(i * 9 + j) * 8) * T / 8, r = (25 + 82 * e * e) * k; if (rand(i + j * 3) > R + .15) continue; c.fillStyle = `rgba(255,255,255,${.9 - e * .5})`; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 3, 0, T); c.fill(); }
        c.restore();
      }
      c.lineCap = 'round'; // drops falling away from us, toward the middle of the square
      for (let i = 0; i < 95; i++) { const p = t * 2.6 + rand(i + 500), j = Math.floor(p), e = p - j, s = i * 53 + j * 677; if (rand(s + 9) > R) continue; const x = rand(s + 2) * 1600, y = rand(s + 3) * 900, z = lerp(1.35, 1.0, e), z2 = z + .05; c.strokeStyle = `rgba(232,246,248,${.55 * Math.sin(e * Math.PI)})`; c.lineWidth = lerp(3.2, 1.2, e); c.beginPath(); c.moveTo(800 + (x - 800) * z, 450 + (y - 450) * z); c.lineTo(800 + (x - 800) * z2, 450 + (y - 450) * z2); c.stroke(); }
    },
    notes: [
      [0, .5, 74, .4, 'pluck'], [.5, .25, 81, .25, 'tick'], [.75, .25, 77, .25, 'tick'], [1, .25, 84, .35, 'tick'], [1.25, .25, 79, .35, 'tick'], [1.5, .25, 83, .4, 'tick'], [1.75, .25, 76, .4, 'tick'],
      [1.5, 2.5, 50, .4, 'pad'], [1.5, 2.5, 53, .35, 'pad'], [2, .5, 72, .45, 'pluck'], [2.25, .5, 71, .4, 'pluck'], [2.75, .75, 69, .35, 'pluck'], [3.25, .5, 64, .25, 'pluck'],
      [4, 1.5, 74, .55, 'bell'], [4.25, 1.5, 81, .5, 'bell'], [4, 2.5, 55, .4, 'pad'], [4, 2.5, 59, .4, 'pad'],
      [4.5, .4, 43, .45, 'bass'], [4.75, .4, 67, .45, 'pluck'], [5, .4, 50, .45, 'bass'], [5.25, .4, 71, .45, 'pluck'], [5.5, .4, 43, .45, 'bass'], [5.75, .4, 74, .5, 'pluck'], [6, .4, 50, .45, 'bass'], [6.25, .4, 76, .5, 'pluck'],
      [6.5, 1.5, 53, .4, 'pad'], [6.5, 1.5, 57, .4, 'pad'], [6.75, 1.2, 81, .5, 'bell'], [7.25, .7, 77, .4, 'bell']
    ]
  });
})();
