(() => {
const U = FILM.U, S = U.span, E = U.ease, L = U.lerp, P = Math.PI, G = FILM.GATE;
const W = '#f5f2e6', M = '#a9c6da', D = '#5f8fb5', B = '#103a66';
const CX = 800, CY = 450, RING = 374, SEG = 24, NP = 20 * SEG;

/* ---- the line the dot has drawn all film: one closed curve through every gate ---- */
const RAW = [];
for (let i = 0; i < 20; i++) for (let j = 0; j < SEG; j++) {
  const k = j / SEG, p = [-1, 0, 1, 2].map(o => G[(i + o + 20) % 20]), q = [0, 1].map(a =>
    .5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * k + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * k * k + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * k * k * k));
  RAW.push(q);
}
// its harmonics. Letting the high ones die first is what a tangle does when it relaxes; what is left at the end is a circle.
const COS = [], SIN = []; for (let i = 0; i < NP; i++) { COS.push(Math.cos(2 * P * i / NP)); SIN.push(Math.sin(2 * P * i / NP)); }
const H = [];
for (let k = -90; k <= 90; k++) { let a = 0, b = 0; for (let i = 0; i < NP; i++) { const m = ((k * i) % NP + NP) % NP, x = RAW[i][0] - CX, y = RAW[i][1] - CY; a += x * COS[m] + y * SIN[m]; b += y * COS[m] - x * SIN[m]; } H.push([k, a / NP, b / NP]); }
const mag = k => { const h = H[k + 90]; return Math.hypot(h[1], h[2]); }, KEEP = mag(1) >= mag(-1) ? 1 : -1;
const RMS = Math.sqrt(H.reduce((s, h) => s + (h[0] ? h[1] * h[1] + h[2] * h[2] : 0), 0));
function curve(p, R) {
  if (p <= 0) return RAW;
  const tau = .0006 * (Math.exp(p * 7.2) - 1), q = E(S(p, .5, 1)), out = [], use = [];
  for (const [k, a, b] of H) {
    if (k === KEEP) { const m = Math.hypot(a, b); use.push([k, L(a, a / m * R, q), L(b, b / m * R, q)]); continue; }
    const f = Math.exp(-tau * Math.max(1, k * k - 1)) * (1 - q); if (f * Math.hypot(a, b) > .05) use.push([k, a * f, b * f]);
  }
  // it keeps its size while it loosens
  const now = Math.sqrt(use.reduce((s, u) => s + (u[0] ? u[1] * u[1] + u[2] * u[2] : 0), 0)), g = L(RMS, R, q) / now; for (const u of use) { u[1] *= g; u[2] *= g; }
  for (let i = 0; i < NP; i++) { let x = CX, y = CY; for (const [k, a, b] of use) { const m = ((k * i) % NP + NP) % NP; x += a * COS[m] - b * SIN[m]; y += a * SIN[m] + b * COS[m]; } out.push([x, y]); }
  const top = Math.max(...out.map(o => Math.abs(o[1] - CY)));                      // and stays on the paper
  if (R === RING && top > RING) for (const o of out) o[1] = CY + (o[1] - CY) * RING / top;
  const side = Math.max(...out.map(o => Math.abs(o[0] - CX))); if (R === RING && side > 690) for (const o of out) o[0] = CX + (o[0] - CX) * 690 / side;
  return out;
}

/* ---- twenty keepsakes, laid on the paper as sunprints ---- */
const el = (c, x, y, a, b, col, r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, 7); c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const pen = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
const shape = (c, col, d) => { c.fillStyle = col; c.fill(d); };
const X = s => new Path2D(s);
const SEAL = X('M-34 24C-30 4 -14 -2 -4 -14C2 -24 4 -38 18 -40C30 -41 36 -34 44 -34C40 -27 32 -26 28 -20C24 -6 26 10 14 24Z'), DROP = X('M0 -34C14 -14 14 4 0 8C-14 4 -14 -14 0 -34Z');
const SKATE = X('M-26 -42L2 -42C2 -26 6 -14 20 -10C34 -6 40 0 40 14L-28 14C-24 -4 -28 -20 -26 -42Z');
const K = [
  c => { for (let i = 0; i < 6; i++) { c.rotate(P / 3); pen(c, W, 5, () => { c.moveTo(0, 0); c.lineTo(0, -44); c.moveTo(-12, -38); c.lineTo(0, -26); c.lineTo(12, -38); c.moveTo(-8, -22); c.lineTo(0, -14); c.lineTo(8, -22); }); } },
  c => { pen(c, W, 17, () => { c.moveTo(-36, 28); c.lineTo(-26, 28); c.bezierCurveTo(-18, -48, 18, -48, 24, 20); c.lineTo(36, 20); }); pen(c, D, 2.5, () => { for (const [x, y] of [[-24, 4], [-10, -24], [10, -24], [22, 4]]) { c.moveTo(x * .74, y * .7 + 2); c.lineTo(x * 1.12, y * 1.2 - 2); } }); el(c, 37, 17, 4, 4, B); },
  c => { shape(c, W, SKATE); pen(c, W, 5, () => { c.moveTo(-34, 32); c.lineTo(36, 32); c.quadraticCurveTo(46, 32, 46, 22); c.moveTo(-16, 16); c.lineTo(-16, 32); c.moveTo(24, 16); c.lineTo(24, 32); }); pen(c, D, 3, () => { for (let i = 0; i < 4; i++) { c.moveTo(-6, -32 + i * 9); c.lineTo(4 + i * 2, -34 + i * 9); } }); },
  c => { pen(c, W, 3, () => { c.moveTo(0, -48); c.lineTo(0, -30); c.moveTo(-38, -20); c.quadraticCurveTo(0, -40, 38, -20); c.moveTo(-38, -20); c.lineTo(-38, 0); c.moveTo(38, -20); c.lineTo(38, -8); c.moveTo(0, -30); c.lineTo(0, 12); }); el(c, -38, 12, 9, 17, W, .4); el(c, 38, 6, 8, 16, M, -.5); el(c, 0, 28, 10, 18, W, .2); },
  c => { pen(c, W, 4, () => { c.moveTo(0, -40); c.lineTo(0, 34); c.arc(8, 34, 8, P, 0, true); }); c.fillStyle = M; c.beginPath(); c.moveTo(-46, 0); c.bezierCurveTo(-42, -52, 42, -52, 46, 0); c.quadraticCurveTo(34, -12, 23, 0); c.quadraticCurveTo(11, -12, 0, 0); c.quadraticCurveTo(-11, -12, -23, 0); c.quadraticCurveTo(-34, -12, -46, 0); c.fill(); pen(c, W, 3.5, () => { c.moveTo(-46, 0); c.bezierCurveTo(-42, -52, 42, -52, 46, 0); c.moveTo(-23, 0); c.quadraticCurveTo(-20, -30, 0, -39); c.quadraticCurveTo(20, -30, 23, 0); }); },
  c => { c.rotate(-.35); poly(c, W, -25, -40, 25, -40, 21, 24, -21, 24); el(c, 0, -40, 25, 6, M); poly(c, D, -22, 8, 22, 8, 21, 22, -21, 22); el(c, 0, 26, 44, 9, W); },
  c => { poly(c, W, -20, -38, 20, -38, 32, 34, -32, 34); el(c, 0, -38, 20, 5, M); c.fillStyle = W; c.fillRect(-38, 30, 76, 10); c.fillStyle = B; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, a = -P / 2 + i * P / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); },
  c => { shape(c, W, SEAL); el(c, 22, -31, 3, 3, B); poly(c, M, -26, 26, 26, 26, 32, 46, -32, 46); pen(c, W, 3, () => { c.moveTo(-26, 27); c.lineTo(-12, 45); c.lineTo(0, 27); c.lineTo(12, 45); c.lineTo(26, 27); }); },
  c => { poly(c, W, -27, -14, -28, -46, -8, -34, 8, -34, 28, -46, 27, -14); el(c, 0, 0, 29, 36, W); el(c, 0, 12, 18, 21, M); el(c, -12, -15, 12, 12, M); el(c, 12, -15, 12, 12, M); el(c, -11, -15, 6, 6, B); el(c, 11, -15, 6, 6, B); poly(c, D, -4, -7, 4, -7, 0, 2); pen(c, W, 6, () => { c.moveTo(-46, 40); c.quadraticCurveTo(0, 34, 46, 40); c.moveTo(34, 38); c.lineTo(44, 28); }); },
  c => { c.fillStyle = W; c.beginPath(); c.moveTo(-46, 16); c.lineTo(46, 12); c.quadraticCurveTo(36, 42, 14, 42); c.lineTo(-20, 42); c.quadraticCurveTo(-38, 38, -46, 16); c.fill(); for (const x of [-18, 0, 18]) el(c, x, 27, 3.5, 3.5, B); pen(c, W, 4, () => { c.moveTo(-2, 14); c.lineTo(-2, -46); }); c.fillStyle = M; c.beginPath(); c.moveTo(3, -34); c.quadraticCurveTo(38, -14, 34, 6); c.lineTo(3, 8); c.fill(); poly(c, W, -6, -34, -6, 8, -30, 8); poly(c, M, -3, -47, -20, -42, -3, -36); },
  c => { c.rotate(.5); el(c, 0, -26, 16, 16, W); poly(c, W, -9, -14, 9, -14, 16, 28, -16, 28); el(c, 0, -9, 19, 5, M); c.fillStyle = W; c.fillRect(-25, 28, 50, 14); c.fillStyle = M; c.fillRect(-20, 24, 40, 5); },
  c => { poly(c, D, 0, 40, 46, 14, 46, 20, 0, 46, -46, 20, -46, 14); poly(c, W, 0, -12, 46, 14, 0, 40, -46, 14); pen(c, M, 7, () => { for (const [x, y] of [[0, -10], [38, 13], [0, 34], [-38, 13]]) { c.moveTo(x, y); c.lineTo(x, y - 26); } }); },
  c => { c.rotate(.35); pen(c, W, 7, () => { c.moveTo(0, -8); c.lineTo(0, 46); }); pen(c, W, 5, () => { for (const x of [-16, -5.5, 5.5, 16]) { c.moveTo(x, -46); c.lineTo(x, -20); } }); c.fillStyle = W; c.beginPath(); c.moveTo(-18.5, -24); c.lineTo(18.5, -24); c.quadraticCurveTo(18, -4, 0, -2); c.quadraticCurveTo(-18, -4, -18.5, -24); c.fill(); },
  c => { c.fillStyle = W; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 40, a = -P / 2 + i * P / 5; c.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r); } c.fill(); c.fillStyle = M; c.fillRect(-46, 28, 92, 12); for (let i = 0; i < 6; i++) el(c, -38 + i * 15, 34, 3.5, 3.5, B); },
  c => { pen(c, M, 4, () => { c.moveTo(6, 6); c.bezierCurveTo(40, 20, 50, 44, 26, 44); c.bezierCurveTo(10, 44, 16, 26, 34, 34); }); el(c, -4, -6, 34, 34, W); pen(c, M, 3, () => c.arc(-4, -6, 25, 0, 7)); for (const [x, y] of [[-12, -14], [4, -14], [-12, 2], [4, 2]]) el(c, x, y, 4.5, 4.5, B); pen(c, D, 3, () => { c.moveTo(-12, -14); c.lineTo(4, 2); }); },
  c => { poly(c, M, -30, 30, -14, -42, 30, -20, 18, 38); poly(c, W, -8, -30, 20, -14, -4, 16); pen(c, W, 7, () => { c.moveTo(-30, 30); c.lineTo(-14, -42); c.lineTo(30, -20); c.lineTo(18, 38); c.closePath(); }); },
  c => { for (let i = 0; i < 12; i++) { c.rotate(P / 6); el(c, 0, -33, 11, 11, W); } el(c, 0, 0, 35, 35, W); pen(c, M, 3, () => { for (let i = 0; i < 12; i++) { const a = i * P / 6 + .26; c.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); c.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); } }); pen(c, D, 5, () => { c.moveTo(-16, -8); c.quadraticCurveTo(0, -22, 16, -8); }); el(c, 0, 0, 8, 8, B); },
  c => { c.fillStyle = W; c.beginPath(); c.moveTo(46, -8); c.lineTo(34, -14); c.quadraticCurveTo(24, -26, 12, -14); c.lineTo(-4, -8); c.quadraticCurveTo(-26, 2, -46, 22); c.quadraticCurveTo(-10, 30, 16, 14); c.quadraticCurveTo(32, 4, 34, -6); c.closePath(); c.fill(); c.fillStyle = M; c.beginPath(); c.moveTo(10, -6); c.quadraticCurveTo(-4, -42, -34, -46); c.quadraticCurveTo(-30, -12, -10, 8); c.closePath(); c.fill(); el(c, 27, -13, 3, 3, B); },
  c => { pen(c, M, 6, () => { c.moveTo(-14, 48); c.quadraticCurveTo(-8, 30, 0, 10); c.moveTo(-9, 32); c.lineTo(-24, 24); }); c.translate(4, -10); for (let i = 0; i < 5; i++) { c.rotate(P * .4); el(c, 0, -21, 14, 17, W); pen(c, M, 2.5, () => { c.moveTo(0, -10); c.lineTo(0, -22); }); } el(c, 0, 0, 7, 7, D); },
  c => { pen(c, W, 6, () => { for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * P; c.lineTo(15 * (Math.sin(a) + 2 * Math.sin(2 * a)), -15 * (Math.cos(a) - 2 * Math.cos(2 * a))); } }); }
];

/* ---- the paper: brushed by hand, so its edge is ragged ---- */
let PAPER = null;
function paper() {
  if (PAPER) return PAPER;
  PAPER = document.createElement('canvas'); PAPER.width = 1600; PAPER.height = 900; const c = PAPER.getContext('2d'), r = U.rand;
  c.fillStyle = '#0f3a66'; c.fillRect(0, 0, 1600, 900);
  for (let i = 0; i < 150; i++) { c.globalAlpha = .035 + .05 * r(i + 40); c.fillStyle = i % 2 ? '#04203f' : '#2c6b9c'; c.fillRect(r(i) * 1800 - 300, r(i + 300) * 900, 300 + r(i + 500) * 900, 3 + r(i + 700) * 26); }
  for (let i = 0; i < 900; i++) { c.globalAlpha = .05 + .13 * r(i); c.fillStyle = i % 3 ? '#8fb9d6' : '#031a35'; const s = .6 + r(i + 9) * 1.8; c.fillRect(r(i + 1000) * 1600, r(i + 3000) * 900, s, s); }
  c.globalAlpha = 1; c.fillStyle = '#efead9';                                      // bare paper round the edge
  c.beginPath(); c.rect(0, 0, 1600, 900); const e = [];
  for (let i = 0; i <= 80; i++) e.push([20 + i * 19.5, 20 + 9 * r(i + 21) + 5 * Math.sin(i * .5)]);
  for (let i = 1; i < 60; i++) e.push([1578 - 34 * r(i + 121) * r(i + 77), 20 + i * 14.4]);
  for (let i = 80; i >= 0; i--) e.push([20 + i * 19.5, 878 - 9 * r(i + 221) - 5 * Math.sin(i * .4)]);
  for (let i = 59; i > 0; i--) e.push([20 + 38 * r(i + 321) * r(i + 11), 20 + i * 14.4]);
  e.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill('evenodd');
  return PAPER;
}

/* ---- timing ---- */
const CLOSE = 1.75, LOOSE = 2.4, RINGED = 4.45, HOP = 4.5, LAND = 5.95, SWAP = 6.95;
// shot 1 runs backwards behind the door: the bear searches, squints at the dot, pats its nose on, sleeps. (5.2 and .7 are the same breath.)
const T1 = [[4.5, 8], [5.35, 7.2], [LAND, 6.56], [SWAP, 5.2]];
function back(t) { if (t >= SWAP) return .7 * (1 - S(t, SWAP, 7.92)); let i = 0; while (i < 2 && t > T1[i + 1][0]) i++; return L(T1[i][1], T1[i + 1][1], S(t, T1[i][0], T1[i + 1][0])); }
const noseY = t => { const b = back(t), br = b < 2 ? Math.sin(b * P / 1.5) : Math.sin((b - 4.5) * P / 1.5) * (1 - S(b, 5.6, 6)); return 450 - 5 * br - 30 * E(S(b, 6.25, 6.7)); };
const door = t => 311 * E(S(t, 4.6, 5.25)) + 760 * S(t, 7, 7.9) ** 2;
const zoom = t => L(3.1, 1, E(S(t, 0, 1.6)));
const done = t => E(S(t, .1, CLOSE));                                              // how much of the last stretch is drawn
const last = k => { const f = k * SEG, i = Math.min(SEG - 1, Math.floor(f)), a = RAW[19 * SEG + i], b = RAW[(19 * SEG + i + 1) % NP]; return [L(a[0], b[0], f - i), L(a[1], b[1], f - i)]; };

function dot(t) {
  if (t < CLOSE) { const p = last(done(t)); return { x: p[0], y: p[1] }; }
  if (t < HOP) {                                                                    // home, and restless: each beat shakes the knot looser
    const k = S(t, LOOSE, RINGED), b = (t * 2) % 1, q = k > 0 && k < 1 ? Math.exp(-b * 5) * Math.sin(Math.min(1, b * 8) * P / 2) * .24 * Math.min(1, k * 8, (1 - k) * 6) : 0;
    const w = Math.sin(S(t, 4.2, HOP) * P) * .26;
    return { x: 800, y: 450 + 24 * w, sx: 1 + q + w * .8, sy: 1 + q - w };
  }
  if (t < LAND) { const u = 1 - (1 - S(t, HOP, 5.15)) ** 2.4, f = S(t, 5.45, LAND) ** 2, y = L(450 - 262 * u, noseY(LAND), f), v = S(t, 5.6, LAND) * .16 + (1 - S(t, HOP, 4.9)) * .14 * S(t, HOP, 4.56);
    return { x: 800 + 9 * Math.sin((t - 5.15) * 12) * S(t, 5.1, 5.2) * (1 - S(t, 5.4, 5.5)), y, sx: 1 - v, sy: 1 + v }; }
  const q = Math.exp(-(t - LAND) * 8) * Math.cos((t - LAND) * 26) * .3 * (1 - S(t, 7, 7.5));
  return { x: 800, y: noseY(t) + 16 * q, sx: 1 + q, sy: 1 - q };
}

function draw(c, t) {
  const p = S(t, LOOSE, RINGED), open = door(t), z = zoom(t), ds = dot(t), wide = Math.max(RING, open + 63);
  c.drawImage(paper(), 0, 0);
  // before the sun has worked on it, the paper is a greenish yellow; the blue comes up from the dot outward
  if (t < 1.3) { const r = 1500 * S(t, -.12, 1.15) ** 1.5, g = c.createRadialGradient(ds.x, ds.y, r * .55, ds.x, ds.y, r + 60); g.addColorStop(0, 'rgba(214,205,140,0)'); g.addColorStop(.6, 'rgba(120,160,150,.75)'); g.addColorStop(1, '#e3d28f'); c.fillStyle = g; c.fillRect(0, 0, 1600, 900); }
  c.save(); if (t < CLOSE) { c.translate(ds.x, ds.y); c.scale(z, z); c.translate(-ds.x, -ds.y); }
  const pts = open > 312 ? curve(1, wide) : curve(p, RING);
  const n = t < CLOSE ? 19 * SEG + Math.floor(done(t) * SEG) : NP;
  c.beginPath(); for (let i = 0; i <= Math.min(n, NP - 1); i++) c.lineTo(pts[i][0], pts[i][1]);
  if (t < CLOSE) c.lineTo(ds.x, ds.y); else c.closePath();
  c.lineJoin = c.lineCap = 'round';
  const fl = t > CLOSE ? Math.exp(-(t - CLOSE) * 4) : 0;
  c.strokeStyle = `rgba(160,205,235,${.16 + .3 * fl})`; c.lineWidth = 17 + 14 * fl; c.stroke();
  c.strokeStyle = W; c.lineWidth = 4.5 + 3 * fl; c.stroke();
  const sz = L(.86, .98, E(p)) * wide / RING;
  for (let i = 0; i < 20; i++) {
    const j = i * SEG + SEG / 2 + (i === 6 ? -6 : i === 12 ? 7 : 0) * (1 - E(p)), j0 = Math.floor(j), a0 = pts[j0], a1 = pts[(j0 + 1) % NP], a = [L(a0[0], a1[0], j - j0), L(a0[1], a1[1], j - j0)];
    if (i === 19 && done(t) < .5) continue;
    const pop = i === 19 && t < 3 ? E(S(done(t), .5, .8)) : 1, sway = .16 * Math.sin(t * 3 + i * 2.1) * (1 - .6 * E(p)) + .5 * Math.sin(p * P) * Math.sin(p * 9 + i);
    const hop = p >= 1 ? 9 * Math.sin(S(t, LAND + i * .02, LAND + .35 + i * .02) * P) : 0, dx = (a[0] - CX) / RING, dy = (a[1] - CY) / RING;
    c.save(); c.translate(a[0] + dx * hop, a[1] + dy * hop); c.rotate(sway); c.scale(sz * pop, sz * pop);
    c.globalAlpha = .9 * S(t, .7, 1.3); el(c, 0, 0, 43, 43, 'rgba(15,58,102,.8)'); c.globalAlpha = 1; K[i](c); c.restore();
  }
  c.restore();
  // the ring opens onto the place where all this began
  if (open > 1) {
    c.save(); c.beginPath(); c.arc(CX, CY, open, 0, 7); c.clip();
    const one = FILM.shots[1], b = back(t);
    if (one) { c.save(); one.draw(c, b); c.restore(); if (one.over && b < 2) { c.save(); one.over(c, b); c.restore(); } }
    else { c.fillStyle = '#dbe7ea'; c.fillRect(0, 0, 1600, 900); }
    c.restore();
    c.strokeStyle = W; c.lineWidth = 6; c.beginPath(); c.arc(CX, CY, open, 0, 7); c.stroke();
  }
}

FILM.add({ n: 20, by: 'four', title: 'All One Line', draw, dot,
  notes: [[0, 2, 50, .4, 'pad'], [0, 2, 57, .3, 'pad'], [.25, .25, 62, .35, 'pluck'], [.5, .25, 65, .35, 'pluck'], [.75, .25, 69, .4, 'pluck'], [1, .25, 72, .4, 'pluck'], [1.25, .25, 76, .4, 'pluck'],
    [1.75, 1, 74, .6, 'bell'], [1.75, .5, 38, .6, 'bass'],
    [2.5, .25, 77, .4, 'pluck'], [2.75, .25, 71, .35, 'pluck'], [3, .25, 76, .4, 'pluck'], [3.25, .25, 69, .35, 'pluck'], [3.5, .25, 74, .4, 'pluck'], [3.75, .25, 67, .35, 'pluck'], [4, .5, 69, .45, 'pluck'],
    [2.5, 2, 43, .4, 'bass'], [2.5, 2, 55, .3, 'pad'], [4.5, .25, 81, .5, 'pluck'], [4.5, 1.5, 53, .35, 'pad'], [4.5, 1.5, 60, .35, 'pad'], [5, .5, 84, .3, 'bell'],
    [6, .5, 38, .7, 'bass'], [6, .25, 62, .6, 'tick'], [6, 2, 50, .45, 'pad'], [6, 2, 57, .4, 'pad'], [6, 1, 74, .6, 'bell'], [6.5, .5, 77, .35, 'bell'], [7, .5, 76, .32, 'bell'], [7.5, .5, 79, .3, 'bell']]
});
})();
