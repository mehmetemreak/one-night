(() => {
  const U = FILM.U, P = Math.PI, INK = '#191b22', PX = 775, PY = 196, L = 425, T1 = 1.5, T2 = 7.25;
  // tilt of the main arm: lopsided, then balanced by the dot, then light again
  const tilt = t => {
    if (t < T1) return .25 + .012 * Math.sin(t * 2.4);
    if (t < T2) { const s = t - T1; return .25 * Math.exp(-1.9 * s) * Math.cos(5.2 * s); }
    const s = t - T2; return .2 * (1 - Math.exp(-3 * s) * Math.cos(5 * s));
  };
  const yaw = t => { const k = U.span(t, 2.4, 7.1); return P * U.ease(k) + .05 * Math.sin(t * 1.3) * (1 - U.span(t, .5, 1.5)); };
  // a point d along an arm that starts at o, seen with a little perspective from slightly above
  const along = (o, d, th, ph) => { const z = o.z + d * Math.cos(th) * Math.sin(ph); return { x: o.x - d * Math.cos(th) * Math.cos(ph), y: o.y - d * Math.sin(th) + (z - o.z) * .13, z }; };
  const sc = z => 1 + z / 1500;
  const ROOT = { x: PX, y: PY, z: 0 };
  const hook = t => { const e = along(ROOT, L, tilt(t), yaw(t)), sw = Math.sin((t - T1) * 4.2) * 7 * Math.exp(-.5 * Math.max(0, t - T1)) * U.span(t, T1, T1 + .3); return { x: e.x + sw, y: e.y + 54, z: e.z, e }; };
  const G0 = FILM.GATE[3], G1 = FILM.GATE[4];
  const dotAt = t => {
    if (t < .5) { const k = U.ease(t / .5); return { x: G0[0], y: G0[1] + 14 * k, r: 24, sx: 1 + .13 * k, sy: 1 - .15 * k }; } // crouch
    const h = hook(t);
    if (t < T1) { const k = (t - .5) / (T1 - .5), a = hook(T1), m = 1 - (1 - k) * (1 - k), st = Math.sin(P * Math.min(1, k * 1.6)) * .12; return { x: U.lerp(G0[0], a.x, U.ease(k)), y: U.lerp(G0[1] + 14, a.y, m), r: 24, sx: 1 + .13 * (1 - U.span(k, 0, .12)) - st, sy: 1 - .15 * (1 - U.span(k, 0, .12)) + st }; }
    if (t < T2) return { x: h.x, y: h.y, r: 24 * (1 + h.z / 1100) };
    const a = hook(T2), k = U.span(t, T2, 8), e = U.ease(k); return { x: U.lerp(a.x, G1[0], e), y: U.lerp(a.y, G1[1], k) - 34 * Math.sin(P * k), r: U.lerp(24 * (1 + a.z / 1100), 24, e) };
  };
  const LEAF = {
    big: [[0, 0], [70, 8, 128, 70, 96, 140], [70, 196, -18, 190, -58, 146], [-104, 92, -70, 10, 0, 0]],
    drop: [[0, 0], [44, 30, 58, 84, 26, 112], [0, 132, -36, 116, -40, 78], [-42, 44, -20, 16, 0, 0]],
    fin: [[0, 0], [50, 14, 110, 22, 132, 60], [84, 66, 30, 84, 0, 74], [-22, 54, -20, 16, 0, 0]]
  };
  function mobile(c, t, ink) { // ink: one flat colour for the shadow, null for the real thing
    const col = q => ink || q, th = tilt(t), ph = yaw(t);
    const line = (a, b, w) => { c.strokeStyle = col(INK); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
    const arm = (a, o, b, w, sag) => { c.strokeStyle = col(INK); c.lineWidth = w; c.lineCap = 'round'; sag *= U.clamp(Math.hypot(a.x - b.x, a.y - b.y) / 260); c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + o.x) / 2, (a.y + o.y) / 2 - sag, o.x, o.y); c.quadraticCurveTo((b.x + o.x) / 2, (b.y + o.y) / 2 - sag, b.x, b.y); c.stroke(); c.beginPath(); c.arc(o.x, o.y, 5, 0, 7); c.fillStyle = col(INK); c.fill(); };
    const leaf = (e, drop, shape, colour, s, turn) => {
      const p = { x: e.x, y: e.y + drop }; line(e, p, 2.2);
      const f = Math.cos(turn), k = s * sc(e.z); c.save(); c.translate(p.x, p.y); c.rotate(.05 * Math.sin(t * 1.7 + s * 9)); c.scale((Math.abs(f) < .14 ? .14 * (f < 0 ? -1 : 1) : f) * k, k);
      c.beginPath(); shape.forEach((q, i) => i ? c.bezierCurveTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = col(colour); c.fill(); c.restore();
    };
    line({ x: PX, y: -90 }, ROOT, 3);
    const near = along(ROOT, L, th, ph), far = along(ROOT, -270, th, ph);
    const jig = .1 * Math.sin((t - T1) * 4.4) * Math.exp(-.8 * Math.max(0, t - T1)) * U.span(t, T1, T1 + .2);
    const o2 = { x: far.x, y: far.y + 92, z: far.z }, y2 = .35 - ph + .08 * Math.sin(t), t2 = -.08 + jig - (t < T1 ? 0 : .02 * Math.sin(t * 2));
    const a2 = along(o2, 176, t2, y2), b2 = along(o2, -238, t2, y2);
    const o3 = { x: a2.x, y: a2.y + 120, z: a2.z }, y3 = ph - .4 + .1 * Math.sin(t * .9), a3 = along(o3, 132, .1 - jig, y3), b3 = along(o3, -108, .1 - jig, y3);
    const parts = [
      [near.z, () => { // the empty hook, or the hook with its berry
        const h = hook(t), r = t < T2 ? 24 * (1 + h.z / 1100) : 24, y = h.y - r - 7; line(h.e, { x: h.x, y: y - 7 }, 2.4); c.strokeStyle = col(INK); c.lineWidth = 3; c.beginPath(); c.arc(h.x, y, 7, 0, 7); c.stroke(); }],
      [b2.z, () => leaf(b2, 26, LEAF.big, '#1f3f78', 1.08, y2 * .8 + .2)],
      [a3.z, () => leaf(a3, 18, LEAF.fin, '#f2b01e', .95, y3 + .2)],
      [b3.z, () => leaf(b3, 40, LEAF.drop, '#fbf6e8', 1, y3 - .5)],
      [a2.z, () => { line(a2, o3, 2.4); arm(a3, o3, b3, 3.4, 8); }],
      [far.z, () => { line(far, o2, 2.4); arm(a2, o2, b2, 4, 12); }],
      [0, () => arm(near, ROOT, far, 5, 16)]
    ];
    parts.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
  }
  function wall(c) {
    c.fillStyle = '#b9cad6'; c.fillRect(0, 0, 1600, 900);
    const g = c.createLinearGradient(0, 0, 1600, 700); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(70,95,125,.28)'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = 'rgba(255,248,222,.5)'; // window light
    [[250, 60], [610, 60], [250, 385], [610, 385]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x + y * .32, y); c.lineTo(x + 325 + y * .32, y + 34); c.lineTo(x + 325 + (y + 290) * .32, y + 324); c.lineTo(x + (y + 290) * .32, y + 290); c.fill(); });
    c.fillStyle = '#8ea3b3'; c.fillRect(0, 762, 1600, 5); c.fillStyle = '#d9e2e6'; c.fillRect(0, 767, 1600, 30);
    c.fillStyle = '#6d7f8f'; c.fillRect(0, 797, 1600, 103); c.fillStyle = 'rgba(25,30,45,.16)'; c.fillRect(0, 797, 1600, 9);
    c.strokeStyle = 'rgba(30,40,58,.25)'; c.lineWidth = 2; for (let i = -9; i < 26; i++) { c.beginPath(); c.moveTo(800 + (i - 8) * 120, 797); c.lineTo(800 + (i - 8) * 172, 900); c.stroke(); }
  }
  function cat(c, t) { // seen from behind; only its head and tail give it away
    const d = dotAt(t), X = 1130, Y = 846, wake = U.ease(U.span(t, 1.35, 1.75)), hop = Math.sin(P * U.span(t, 1.5, 1.8)) * 7;
    const look = U.lerp(-.1, U.clamp((d.x - X) / 640, -1, 1), wake), rise = U.lerp(0, 24, wake) + hop + 10 * U.ease(U.span(t, 6.9, 7.6));
    c.fillStyle = 'rgba(20,24,38,.3)'; c.beginPath(); c.ellipse(X + 26, Y + 4, 104, 13, 0, 0, 7); c.fill();
    const w = Math.sin(t * 2.1) * 16 * wake + 26 * Math.sin(t * 9) * U.span(t, 6.6, 7) ; c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 17; c.beginPath(); c.moveTo(X + 44, Y - 9); c.bezierCurveTo(X + 120, Y + 10, X + 176, Y - 4, X + 178 + w * .3, Y - 44 - Math.abs(w) * .5); c.stroke();
    c.fillStyle = INK; const hx = X + look * 20, hy = Y - 132 - rise;
    c.beginPath(); c.moveTo(X - 70, Y); c.bezierCurveTo(X - 84, Y - 66, X - 40, Y - 96, hx - 28, hy + 12); c.lineTo(hx + 28, hy + 12); c.bezierCurveTo(X + 40, Y - 96, X + 84, Y - 66, X + 70, Y); c.quadraticCurveTo(X, Y + 12, X - 70, Y); c.fill();
    const paw = U.ease(U.span(t, 7.05, 7.5)), pat = Math.sin(U.span(t, 7.4, 8) * P * 3) * 9; // it reaches, too late
    if (paw > 0) { c.strokeStyle = INK; c.lineWidth = 21; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 34, Y - 74); c.quadraticCurveTo(X + 34 + 44 * paw, Y - 74 - 70 * paw, X + 34 + 50 * paw + pat, Y - 74 - 150 * paw); c.stroke(); }
    c.save(); c.translate(hx, hy); c.rotate(look * .42); c.beginPath(); c.ellipse(0, 0, 42, 35, 0, 0, 7); c.fill();
    const ear = U.lerp(.6, 1, wake); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 41, -4); c.quadraticCurveTo(s * 43, -34 * ear, s * 34, -61 * ear); c.quadraticCurveTo(s * 16, -46 * ear, s * 7, -30); c.fill(); });
    c.strokeStyle = INK; c.lineWidth = 1.8; const f = look < 0 ? -1 : 1; if (Math.abs(look) > .12) [-5, 3, 11].forEach(q => { c.beginPath(); c.moveTo(f * 36, 8); c.lineTo(f * 72, 5 + q); c.stroke(); }); c.restore();
  }
  FILM.add({
    n: 4, by: 'for', title: 'the empty hook',
    draw(c, t) {
      wall(c); const d = dotAt(t), S = '#96abbd';
      c.save(); c.beginPath(); c.rect(0, 0, 1600, 762); c.clip(); c.translate(92, 74); mobile(c, t, S); c.fillStyle = S; c.beginPath(); c.ellipse(d.x, d.y, d.r * (d.sx || 1), d.r * (d.sy || 1), 0, 0, 7); c.fill(); c.restore();
      cat(c, t); mobile(c, t, null);
    },
    dot: dotAt,
    notes: [[0, 3, 50, .3, 'pad'], [0, 1.5, 57, .22, 'pad'], [.5, .25, 62, .4, 'pluck'], [.75, .25, 65, .36, 'pluck'], [1, .25, 69, .4, 'pluck'], [1.5, 1.5, 86, .5, 'bell'], [1.5, 1, 38, .5, 'bass'], [2, .5, 77, .3, 'bell'], [2.5, .5, 74, .26, 'bell'],
      [3, 2, 55, .3, 'pad'], [3, 2, 59, .26, 'pad'], [3, .5, 67, .34, 'pluck'], [3.5, .5, 71, .34, 'pluck'], [4, .5, 74, .38, 'pluck'], [4.5, .5, 79, .4, 'pluck'], [4.75, 1, 43, .42, 'bass'], [5, 2.25, 57, .3, 'pad'], [5, 2.25, 60, .26, 'pad'], [5, .5, 76, .4, 'pluck'], [5.5, .5, 72, .36, 'pluck'], [6, .5, 69, .34, 'pluck'], [6.5, .5, 67, .32, 'pluck'], [7.25, .75, 81, .44, 'bell'], [7.5, .5, 45, .36, 'bass'], [7.75, .25, 88, .34, 'bell']]
  });
})();
