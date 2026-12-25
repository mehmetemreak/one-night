/* 09 - three. Slow, thick liquid can be un-stirred: run the spoon exactly backwards and the ink comes home.
   Everything painted here turns about one centre; how far depends only on its distance from it, so it all reverses. */
(() => {
  const U = FILM.U, CX = 804, CY = 463, R0 = Math.hypot(196, 283), A0 = Math.atan2(-283, 196), A1 = Math.atan2(-163, -304);
  const BATH = '#e9e3f3', BAND = '#d6cdea', VIO = '#4b3b93', DEEP = '#30256b', MILK = '#faf6ea', TURQ = '#1f9f9b', LEMON = '#f4c934', INK = '#1b1637', LEAF = '#4a9a63', BARK = '#7b6a9e';
  // the stirring: s goes 0 to 1 and back again. at s the dot has turned TURN*s and sits at radius rho(s)
  const TURN = 2.6 * 2 * Math.PI, NS = 160, NR = 600, WID = 74;
  const rho = s => U.lerp(R0, 105, U.ease(s * 1.05)) + 14 * Math.sin(s * 9) * Math.sin(Math.PI * s);
  const T = []; { let row = new Float32Array(NR); T.push(row); for (let i = 1; i <= NS; i++) { const p = rho((i - .5) / NS); row = Float32Array.from(row, (v, r) => { const q = (r * 2 - p) / WID; return v + TURN / NS * Math.exp(-q * q) * .8; }); T.push(row); } }
  const S = t => t < 4 ? Math.pow(U.ease(U.span(t, .8, 3.7)), 1.15) : Math.pow(1 - U.ease(U.span(t, 4.4, 6.7)), 1.15);
  // turn a shape by the stirring and lay it down
  let ta, tb, tk;
  const set = s => { const f = U.clamp(s) * NS, i = Math.min(NS - 1, Math.floor(f)); ta = T[i]; tb = T[i + 1]; tk = f - i; };
  function lay(c, P, col, w) {
    c.beginPath();
    for (let i = 0; i < P.length; i += 2) {
      const x = P[i] - CX, y = P[i + 1] - CY, r = Math.sqrt(x * x + y * y) / 2, j = r | 0, k = r - j;
      let th = 0; if (j < NR - 1) { const a = ta[j] + (ta[j + 1] - ta[j]) * k, b = tb[j] + (tb[j + 1] - tb[j]) * k; th = a + (b - a) * tk; }
      if (th < .0005) i ? c.lineTo(P[i], P[i + 1]) : c.moveTo(P[i], P[i + 1]);
      else { const C = Math.cos(th), D = Math.sin(th), X = CX + x * C - y * D, Y = CY + x * D + y * C; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    }
    if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } else { c.closePath(); c.fillStyle = col; c.fill(); }
  }
  // shapes, as dense rings of points
  const dense = (pts, closed = true, st = 3) => { const o = []; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let k = 0; k < n; k++) o.push(U.lerp(a[0], b[0], k / n), U.lerp(a[1], b[1], k / n)); } return o; };
  const oval = (x, y, rx, ry, rot = 0, st = 3) => { const p = [], n = Math.max(14, Math.ceil(2 * Math.PI * Math.max(rx, ry) / st)); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, X = rx * Math.cos(a), Y = ry * Math.sin(a); p.push(x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)); } return p; };
  const curve = (pts, closed = true, st) => { const o = [], n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[U.clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 14; k++) { const t = k / 14, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); o.push([f(0), f(1)]); } if (!closed) o.push(pts[n - 1]); return dense(o, closed, st); };
  const leaf = (x, y, l, w, a) => { const p = []; for (let i = 0; i <= 20; i++) p.push([i / 20 * l, -w * Math.sin(Math.PI * Math.pow(i / 20, .8))]); for (let i = 19; i > 0; i--) p.push([i / 20 * l, w * Math.sin(Math.PI * Math.pow(i / 20, .8))]); return dense(p.map(q => [x + q[0] * Math.cos(a) - q[1] * Math.sin(a), y + q[0] * Math.sin(a) + q[1] * Math.cos(a)])); };
  const art = [];
  for (let i = 0; i < 7; i++) { const y = 20 + i * 138, w = x => 16 * Math.sin(x / 210 + i * 1.7), a = [], b = []; for (let x = -20; x <= 1620; x += 40) { a.push([x, y + w(x)]); b.unshift([x, y + 62 + w(x + 90)]); } art.push([dense(a.concat(b), true, 5), BAND]); }
  const flip = p => p.map(q => [2 * CX - q[0], q[1]]);
  art.push([curve([[-30, 742], [300, 722], [620, 738], [900, 726], [1250, 742], [1630, 716], [1630, 762], [1240, 782], [900, 764], [600, 776], [300, 760], [-30, 784]]), BARK]);
  [[250, 726, 110, 26, -2.3], [330, 762, 100, 24, .8], [440, 728, 120, 28, -.9], [1190, 744, 120, 28, -2.2], [1290, 740, 130, 30, -.8], [1370, 766, 100, 24, 1], [130, 770, 90, 22, .9], [1500, 726, 100, 24, -1.9]].forEach((l, i) => art.push([leaf(...l), i % 3 ? LEAF : TURQ]));
  const tail = [[762, 700], [846, 700], [838, 850], [804, 872], [770, 850]]; art.push([curve(tail), DEEP]);
  art.push([curve([[640, 236], [700, 262], [804, 250], [908, 262], [968, 236], [986, 340], [996, 520], [950, 680], [804, 742], [658, 680], [612, 520], [622, 340]]), VIO]);
  art.push([oval(804, 578, 122, 140), MILK]);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2) - (r > 2 ? 1 : 0); i++) { const n = 4 - (r % 2) - (r > 2 ? 1 : 0); art.push([curve([[-19, -6], [0, -9], [19, -6], [10, 14], [0, 20], [-10, 14]].map(q => [804 + (i - (n - 1) / 2) * 54 + q[0], 520 + r * 46 + q[1]])), r % 2 ? LEMON : TURQ]); }
  const wing = [[628, 420], [672, 462], [690, 560], [664, 668], [622, 700], [592, 610], [596, 500]]; art.push([curve(wing), DEEP], [curve(flip(wing)), DEEP]);
  [[634, 520], [636, 580], [636, 636]].forEach(p => { art.push([oval(p[0], p[1], 20, 11, .5), TURQ], [oval(2 * CX - p[0], p[1], 20, 11, -.5), TURQ]); });
  [742, 866].forEach(x => [-18, 0, 18].forEach(d => art.push([oval(x + d, 742, 9, 24), LEMON])));
  const EY = 366, EX = [728, 880];
  EX.forEach(x => art.push([oval(x, EY, 86, 86), TURQ], [oval(x, EY, 74, 74), MILK], [oval(x, EY, 50, 50), LEMON]));
  const beak = curve([[780, 412], [804, 402], [828, 412], [816, 446], [804, 468], [792, 446]]);
  const lidOpen = t => t < 6.8 ? U.lerp(.42, 0, U.ease(U.span(t, .75, .95))) : Math.sin(Math.PI * U.span(t, 7.0, 7.28));  // drowsy, then wide, then one blink
  function draw(c, t) {
    c.fillStyle = BATH; c.fillRect(0, 0, 1600, 900); c.lineJoin = 'round';
    set(S(t)); for (const a of art) lay(c, a[0], a[1]);
    const d = dot(t), big = t < .9 ? 0 : U.ease(U.span(t, .9, 1.1));
    EX.forEach(x => { const dx = d.x - x, dy = d.y - EY, m = Math.hypot(dx, dy) || 1, k = Math.min(20, m / 6), px = x + dx / m * k, py = EY + dy / m * k, pr = 27 - 3 * big; lay(c, oval(px, py, pr, pr, 0, 2), INK); lay(c, oval(px - 9, py - 10, 6, 6, 0, 2), MILK); });
    const L = lidOpen(t); if (L > .01) EX.forEach(x => { const p = [], y = EY - 76 + 152 * L; for (let i = 0; i <= 30; i++) { const a = Math.PI + Math.PI * i / 30; p.push([x + 77 * Math.cos(a), EY + 77 * Math.sin(a)]); }
      const e = []; for (let i = 0; i <= 30; i++) { const u = 1 - 2 * i / 30, edge = Math.sqrt(Math.max(0, 1 - u * u)) * 77; e.push([x + 77 * u, EY + Math.max(-edge, Math.min(edge, y - EY + 10 * (1 - u * u)))]); } lay(c, dense(p.concat(e)), DEEP); });
    lay(c, beak, LEMON);
    // the ripple where the dot touches down, and a wake while it stirs
    const q = U.span(t, .72, 1.5); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) { const r = 26 + q * (150 - i * 40); c.beginPath(); c.arc(1000, 180, r, 0, 7); c.strokeStyle = `rgba(255,255,255,${.8 * (1 - q)})`; c.lineWidth = 5 - i; c.stroke(); }
    const h = up(t); c.fillStyle = `rgba(48,37,107,${.38 - .16 * h})`; c.beginPath(); c.ellipse(d.x + 4 + 10 * h, d.y + 7 + 50 * h, 25 - 4 * h, 23 - 5 * h, 0, 0, 7); c.fill();
  }
  const up = t => t < .75 ? Math.sin(Math.PI * U.span(t, .15, .75)) : t > 7 ? .9 * Math.sin(Math.PI * U.span(t, 7.1, 7.8)) : 0;
  function dot(t) {
    let a, r = R0, jit = 0;
    if (t < 7.1) { const s = S(t); a = A0 + TURN * s; r = rho(s); if (t > 3.75 && t < 4.4) jit = 7 * Math.sin((t - 3.75) * 48) * Math.sin(Math.PI * U.span(t, 3.75, 4.4)); }
    else a = U.lerp(A0, A1, U.ease(U.span(t, 7.1, 7.8)));
    const h = up(t); return { x: CX + r * Math.cos(a) + jit, y: CY + r * Math.sin(a) - (t < 1 ? 60 : 24) * h, r: 24 + 6 * h };
  }
  const run = [62, 65, 69, 72, 71, 67, 64, 60], N = [[.75, .8, 62, .6, 'bell']];
  run.forEach((m, i) => N.push([1.25 + i * .25, .4, m, .4 + i * .02, 'pluck'])); run.slice().reverse().forEach((m, i) => N.push([4.75 + i * .25, .4, m, .5, 'pluck'])); // the same tune, backwards
  N.push([1, 2.5, 38, .5, 'bass'], [2.5, 1.5, 53, .35, 'pad'], [2.5, 1.5, 59, .35, 'pad'], [3.75, .75, 41, .5, 'bass'], [4.5, 2.25, 45, .45, 'bass'], [6.75, 1.25, 50, .45, 'pad'], [6.75, 1.25, 57, .45, 'pad'], [7, .25, 81, .4, 'tick'], [7.25, .7, 74, .55, 'bell'], [7.5, .5, 69, .4, 'bell']);
  FILM.add({ n: 9, by: 'three', title: 'un-stirred', draw, dot, notes: N });
})();
