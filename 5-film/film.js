/* The projector. Every shot is a pure function of time, so the film can be paused, sought and looped. */
window.FILM = (() => {
  const W = 1600, H = 900, LEN = 8, N = 20, DOT = '#ff3b2f', R = 24;
  // where the dot is at every border: shot n goes from GATE[n-1] to GATE[n]. The last gate is the first: the film is a loop.
  const GATE = [[800,450],[1250,650],[350,650],[350,250],[1200,220],[800,700],[200,450],[1400,450],[1000,180],[500,300],[800,450],
    [1100,700],[400,720],[250,200],[900,150],[1350,550],[700,650],[450,420],[1150,380],[800,600],[800,450]];
  const shots = [];
  const U = {
    clamp: (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
    lerp: (a, b, k) => a + (b - a) * k,
    ease: k => { k = U.clamp(k); return k * k * (3 - 2 * k); },
    span: (t, a, b) => U.clamp((t - a) / (b - a)),            // 0 before a, 1 after b
    rand: s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, // same s, same number
    path: (pts, t) => {                                         // pts: [[time,x,y],...], eased between points
      if (t <= pts[0][0]) return { x: pts[0][1], y: pts[0][2] };
      for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const p = pts[i - 1], q = pts[i], k = U.ease((t - p[0]) / (q[0] - p[0])); return { x: U.lerp(p[1], q[1], k), y: U.lerp(p[2], q[2], k) }; }
      const l = pts[pts.length - 1]; return { x: l[1], y: l[2] };
    }
  };
  function add(s) { shots[s.n] = s; }
  function frame(c, time) { // c is already scaled to 1600 x 900
    const n = U.clamp(Math.floor(time / LEN), 0, N - 1) + 1, t = Math.min(LEN, time - (n - 1) * LEN), s = shots[n];
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.globalAlpha = 1; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.fillStyle = '#ece8df'; c.fillRect(0, 0, W, H);
    let d;
    if (s) { c.save(); s.draw(c, t); c.restore(); d = s.dot(t); } else d = U.path([[0, ...GATE[n - 1]], [LEN, ...GATE[n]]], t);
    if (!d.hidden) { c.save(); c.translate(d.x, d.y); c.rotate(d.rot || 0); c.scale(d.sx || 1, d.sy || 1); c.beginPath(); c.arc(0, 0, d.r || R, 0, 7); c.fillStyle = DOT; c.fill(); c.restore(); }
    if (s && s.over) { c.save(); s.over(c, t); c.restore(); }
    c.restore();
  }
  return { W, H, LEN, N, DOT, R, GATE, U, shots, add, frame };
})();
