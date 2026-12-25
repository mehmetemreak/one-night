#!/usr/bin/env node
// check.js: reads the four voice files and reports what counterpoint teachers mark in red.
// Usage: node check.js        ERROR = broken data or an agreed limit crossed. warn = a matter of taste.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ORDER = ['one', 'two', 'three', 'four'];
const RANGE = { one: [60, 81], two: [55, 74], three: [48, 67], four: [40, 60] };
const A = 'Dm C Dm G Dm F Am Dm', B = 'F C Bb F Gm C F A', C = 'Dm Eb Dm Eb Gm Dm Em7b5 A', A2 = 'Dm C Dm G Dm G A D';
const CHORDS = [A, B, C, A2].join(' ').split(' ');
const PCS = { Dm: [2, 5, 9], D: [2, 9], C: [0, 4, 7], G: [7, 11, 2], F: [5, 9, 0], Am: [9, 0, 4], Bb: [10, 2, 5],
  Gm: [7, 10, 2], A: [9, 1, 4], Eb: [3, 7, 10], Em7b5: [4, 7, 10, 2] };
const END = 128, EPS = 1e-6;
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const nn = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const at = b => `bar ${Math.floor(b / 4 + EPS) + 1} beat ${+(b % 4 + 1).toFixed(2)}`;
let errors = 0, warns = 0;
const err = s => { errors++; console.log('ERROR ' + s); };
const warn = s => { warns++; console.log('warn  ' + s); };

const ctx = { window: {} }; vm.createContext(ctx);
const V = {};
for (const n of ORDER) {
  const f = path.join(__dirname, `voice-${n}.js`);
  if (!fs.existsSync(f)) { console.log(`--    ${n}: no file yet`); continue; }
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { err(`${n}: ${e.message}`); continue; }
  const v = ctx.window.VOICES && ctx.window.VOICES[n];
  if (!v || !Array.isArray(v.notes)) { err(`${n}: VOICES.${n}.notes missing`); continue; }
  V[n] = v.notes.map(x => ({ s: x[0], d: x[1], e: x[0] + x[1], m: x[2], v: x[3] })).sort((a, b) => a.s - b.s);
  for (const k of V[n]) {
    if (![k.s, k.d, k.m, k.v].every(Number.isFinite) || k.d <= 0 || k.s < 0 || k.e > END + EPS || k.v < 0 || k.v > 1)
      err(`${n}: bad note at beat ${k.s}`);
    else if (k.m < RANGE[n][0] || k.m > RANGE[n][1]) err(`${n}: ${nn(k.m)} out of range, ${at(k.s)}`);
  }
  for (let i = 1; i < V[n].length; i++) {
    const p = V[n][i - 1], q = V[n][i];
    if (q.s < p.e - EPS) err(`${n}: overlaps itself, ${at(q.s)}`);
    const leap = Math.abs(q.m - p.m);
    if (q.s - p.e < 0.5 && (leap > 12 || leap === 6 || leap === 11 || leap === 10)) warn(`${n}: leap of ${leap} semitones ${nn(p.m)} to ${nn(q.m)}, ${at(q.s)}`);
  }
}
const have = ORDER.filter(n => V[n]);
const sounding = (n, t) => V[n].find(k => k.s <= t + EPS && k.e > t + EPS);
const next = (n, k) => V[n].find(q => q.s >= k.e - EPS);

// Bar 24 belongs to the bass.
for (const n of have) if (n !== 'four') for (const k of V[n]) if (k.s < 96 - EPS && k.e > 92 + EPS) err(`${n}: sounds in bar 24, which is the bass's alone`);

const times = [...new Set(have.flatMap(n => V[n].map(k => k.s)))].sort((a, b) => a - b);
for (let i = 0; i < have.length; i++) for (let j = i + 1; j < have.length; j++) {
  const hi = have[i], lo = have[j]; let prev = null, wasCross = false;
  for (const t of times) {
    const a = sounding(hi, t), b = sounding(lo, t);
    if (!a || !b) { prev = null; wasCross = false; continue; }
    const cross = a.m < b.m;
    if (cross && !wasCross) warn(`${hi} ${nn(a.m)} dips below ${lo} ${nn(b.m)}, ${at(t)}`);
    wasCross = cross;
    const iv = Math.abs(a.m - b.m) % 12;
    if (prev && a.m !== prev.a.m && b.m !== prev.b.m && Math.sign(a.m - prev.a.m) === Math.sign(b.m - prev.b.m)
      && (iv === 0 || iv === 7) && Math.abs(prev.a.m - prev.b.m) % 12 === iv)
      warn(`parallel ${iv ? 'fifths' : 'octaves'} ${hi}/${lo}: ${nn(prev.a.m)}+${nn(prev.b.m)} to ${nn(a.m)}+${nn(b.m)}, ${at(t)}`);
    prev = { a, b };
    if (t % 2 < EPS && (iv === 1 || iv === 11)) warn(`semitone rub ${hi} ${nn(a.m)} / ${lo} ${nn(b.m)}, ${at(t)}`);
  }
}
// Strong beats: a note outside the bar's chord is fine if it then moves by step.
for (const n of have) for (let t = 0; t < END; t += 2) {
  const k = sounding(n, t); if (!k) continue;
  const c = CHORDS[Math.floor(t / 4)];
  if (PCS[c].includes(k.m % 12)) continue;
  const q = next(n, k);
  if (!q || Math.abs(q.m - k.m) > 2 || q.m === k.m) warn(`${n}: ${nn(k.m)} over ${c} does not resolve by step, ${at(t)}`);
}
console.log(`\n${have.length} voices, ${have.map(n => `${n}:${V[n].length} notes`).join(', ')}. ${errors} errors, ${warns} warnings.`);
process.exit(errors ? 1 : 0);
