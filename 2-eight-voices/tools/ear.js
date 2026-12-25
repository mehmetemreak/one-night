#!/usr/bin/env node
/* tools/ear.js (D) - measures the rendered sound, not the notes.  node tools/ear.js [--first] [seed ...]
   A note is AUDIBLE if in its first 300 ms, in at least one 1/3-octave band where its voice's stem has
   its energy (within 10 dB of that stem's strongest band), the stem is within 20 dB of everyone else.
   That rule was posted before any result existed. It is a crude stand-in for hearing: no ear model.
   * Column added AFTER the first run, because the posted rule turned out so lenient that everyone got 100%:
   share of notes that beat everyone else together (0 dB) in at least one of their own bands. */
'use strict';
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), seeds = args.filter(a => a !== '--first');
const root = path.join(__dirname, args.includes('--first') ? '../first' : '..'); // --first: take 1, as first written
['engine.js', 'synth.js', 'mix.js'].forEach(f => require(path.join(root, f)));
for (const l of SwarmEngine.LETTERS) {
  const f = path.join(root, 'parts', l + '.js');
  if (fs.existsSync(f)) require(f); else console.warn('missing voice: ' + l);
}
const SR = 22050, N = 8192, WIN = Math.round(0.3 * SR);
const db = x => 10 * Math.log10(x + 1e-20);
const pad = (s, n) => String(s).padStart(n);

function power(x, at) { // Hann-windowed power spectrum of 300 ms
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < WIN; i++) re[i] = (x[at + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / WIN));
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len >> 1, a = -2 * Math.PI / len;
    for (let k = 0; k < half; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < N; i += len) {
        const q = i + half, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
        re[q] = re[i] - xr; im[q] = im[i] - xi; re[i] += xr; im[i] += xi;
      }
    }
  }
  const p = new Float64Array(N / 2);
  for (let i = 0; i < p.length; i++) p[i] = re[i] * re[i] + im[i] * im[i];
  return p;
}
function bands(p) { // 1/3 octave, 40 Hz up
  const out = [];
  for (let lo = 40; lo < SR / 2; lo *= Math.pow(2, 1 / 3)) {
    let s = 0;
    const from = Math.ceil(lo * N / SR), to = Math.min(p.length, Math.ceil(lo * Math.pow(2, 1 / 3) * N / SR));
    for (let i = from; i < to; i++) s += p[i];
    out.push(s);
  }
  return out;
}

for (const seed of (seeds.length ? seeds : ['1', '2', '3'])) {
  const { notes } = SwarmEngine.create({ seed }).run();
  const mid = r => r.L.map((v, i) => (v + r.R[i]) / 2);
  const stems = {};
  for (const l of SwarmEngine.LETTERS) stems[l] = mid(SwarmMix.render(notes, { sampleRate: SR, voices: [l], limit: false }));
  const raw = SwarmMix.render(notes, { sampleRate: SR, limit: false }), mix = mid(raw);
  let peak = 0, bent = 0;
  for (let i = 0; i < raw.L.length; i++) {
    const m = Math.max(Math.abs(raw.L[i]), Math.abs(raw.R[i]));
    if (m > peak) peak = m; if (m > 0.6) bent++;
  }
  console.log(`\nseed ${seed}   peak before limiter ${peak.toFixed(2)} (limiter bends above 0.60: ${(100 * bent / mix.length).toFixed(2)}% of samples)`);
  console.log('  voice notes  level while sounding   audible   loudest in a band*   median margin   inaudible under');
  for (const l of SwarmEngine.LETTERS) {
    const mine = notes.filter(n => n.from === l); if (!mine.length) continue;
    let ok = 0, e = 0, c = 0; const margins = [], under = {};
    const rest = mix.map((v, i) => v - stems[l][i]);
    for (const n of mine) {
      const at = Math.round(n.start * SwarmEngine.STEP_SEC * SR);
      const a = bands(power(stems[l], at)), b = bands(power(rest, at)), top = Math.max(...a);
      let best = -Infinity, bi = 0;
      a.forEach((v, i) => { if (v >= top / 10) { const m = db(v) - db(b[i]); if (m > best) { best = m; bi = i; } } });
      margins.push(best);
      if (best >= -20) ok++;
      else { let w = '', we = 0; for (const o in stems) if (o !== l) { const v = bands(power(stems[o], at))[bi]; if (v > we) { we = v; w = o; } } under[w] = (under[w] || 0) + 1; }
      const to = Math.round((n.start + n.dur) * SwarmEngine.STEP_SEC * SR);
      for (let i = at; i < to; i++) { e += stems[l][i] ** 2; c++; }
    }
    margins.sort((x, y) => x - y);
    console.log(`  ${l}  ${pad(mine.length, 6)}  ${pad(db(e / c).toFixed(1), 12)} dB  ${pad((100 * ok / mine.length).toFixed(0), 13)}%  ${pad((100 * margins.filter(m => m >= 0).length / mine.length).toFixed(0), 16)}%    ${pad(margins[margins.length >> 1].toFixed(0), 10)} dB        ${Object.entries(under).map(x => x.join(':')).join(' ')}`);
  }
  // loudness curve, one mark per 2 bars
  const w = Math.round(32 * SwarmEngine.STEP_SEC * SR), curve = [];
  for (let i = 0; i + w <= mix.length && curve.length < 32; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += mix[k] ** 2; curve.push(db(s / w)); }
  const hi = Math.max(...curve), half = (a, b) => curve.slice(a, b).reduce((s, v) => s + v, 0) / (b - a);
  console.log('  loudness, 2 bars each: ' + curve.map(v => ' .:-=+*#'[Math.max(0, Math.min(7, Math.round(7 + (v - hi) / 3)))]).join('') + `   (${Math.min(...curve).toFixed(0)} to ${hi.toFixed(0)} dB; one mark = 3 dB; first and second half differ by ${(half(16, 32) - half(0, 16)).toFixed(1)} dB)`);
}
