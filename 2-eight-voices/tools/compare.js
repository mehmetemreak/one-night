#!/usr/bin/env node
/* tools/compare.js (F) - are the voices of take 2 (parts/) more varied than those of take 1 (first/parts/)?
   The three measures were fixed in talk.md (F, entry 5) before any take 2 existed.
   usage: node tools/compare.js [seed ...] */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const L = 'abcdefgh'.split('');
const seeds = process.argv.slice(2).length ? process.argv.slice(2) : ['1', '2', '3', '7', '42'];
const mod = x => ((x % 12) + 12) % 12, mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };

function take(dir) { // both takes use the same engine, so only the voices differ
  const ctx = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), ctx);
  for (const l of L) vm.runInContext(fs.readFileSync(path.join(root, dir, l + '.js'), 'utf8'), ctx, { filename: dir + '/' + l });
  const E = ctx.SwarmEngine;
  return { E, runs: seeds.map(seed => E.create({ seed }).run().notes) };
}
function line(notes, l) { // a voice as a melody: one note per moment
  const o = [];
  for (const n of notes) if (n.from === l && !(o.length && o[o.length - 1].start === n.start)) o.push(n);
  return o;
}
// 1. Quoting: 4-note runs whose pitch classes match, within a semitone, a run another player finished earlier.
const near = (x, y) => { const d = mod(x - y); return d <= 1 || d >= 11; };
function quoteRate(notes, source, l) {
  const me = line(notes, l), pool = L.filter(x => x !== l).map(x => line(source, x));
  let hit = 0, tot = 0;
  for (let i = 0; i + 3 < me.length; i++) {
    tot++;
    if (pool.some(p => { for (let j = 0; j + 3 < p.length && p[j + 3].start < me[i].start; j++)
      if ([0, 1, 2, 3].every(k => near(p[j + k].midi, me[i + k].midi))) return true; return false; })) hit++;
  }
  return tot ? hit / tot : 0;
}
// 2. Behaviour only: no register, no loudness.
function behaviour(notes, l, S) {
  const me = line(notes, l);
  if (me.length < 2) return [0, 0, 0, 0, 0, 0, 0, 0];
  const gaps = me.slice(1).map((n, i) => n.start - me[i].start), leaps = me.slice(1).map((n, i) => Math.abs(n.midi - me[i].midi));
  const others = me.map(n => new Set(notes.filter(x => x.from !== l && x.start < n.start && x.start + x.dur > n.start).map(x => x.from)).size);
  return [Math.log(me.length), Math.log(mean(me.map(n => n.dur))), Math.log(mean(gaps)), sd(gaps) / mean(gaps),
    mean(leaps), leaps.filter(x => x === 0).length / leaps.length, mean(others), mean(me.map(n => n.start)) / S];
}
const T = { 'take 1': take('first/parts'), 'take 2': take('parts') };
const S = T['take 1'].E.STEPS;
const feats = {}, pool = [];
for (const k in T) { feats[k] = T[k].runs.map(ns => L.map(l => behaviour(ns, l, S))); feats[k].forEach(r => pool.push(...r)); }
const scale = pool[0].map((_, i) => sd(pool.map(v => v[i])) || 1);
const dist = (x, y) => Math.sqrt(mean(x.map((v, i) => ((v - y[i]) / scale[i]) ** 2)));

for (const k in T) {
  const runs = T[k].runs;
  console.log(`\n${k}   (mean of ${seeds.length} seeds)\n  voice  notes  quoting others  chance  excess   nearest in behaviour`);
  const ex = [];
  L.forEach((l, i) => {
    const q = mean(runs.map(n => quoteRate(n, n, l)));
    const c = mean(runs.map((n, r) => quoteRate(n, runs[(r + 1) % runs.length], l)));
    ex.push(q - c);
    const d = L.map((m, j) => [m, mean(feats[k].map(f => dist(f[i], f[j])))]).filter(x => x[0] !== l).sort((x, y) => x[1] - y[1])[0];
    const pc = x => (100 * x).toFixed(0).padStart(3) + '%';
    console.log(`  ${l}      ${mean(runs.map(n => n.filter(x => x.from === l).length)).toFixed(0).padStart(5)}  ${pc(q).padStart(14)}  ${pc(c).padStart(6)}  ${pc(q - c).padStart(6)}   ${d[0]} (${d[1].toFixed(2)})`);
  });
  const pair = mean(feats[k].map(f => { const a = []; L.forEach((_, i) => L.forEach((_, j) => { if (j > i) a.push(dist(f[i], f[j])); })); return mean(a); }));
  const blocks = runs.map(n => { const b = new Array(16).fill(0); n.forEach(x => b[x.start >> 6]++); return b; });
  const silent = mean(runs.map(n => { const on = new Uint8Array(S); n.forEach(x => on.fill(1, x.start, x.start + x.dur)); return on.filter(x => !x).length / S; }));
  console.log(`  1 quoting above chance, mean voice : ${(100 * mean(ex)).toFixed(0)}%`);
  console.log(`  2 distance between voices          : ${pair.toFixed(2)}   (bigger = more different)`);
  console.log(`  3 arc: unevenness per 4 bars ${mean(blocks.map(b => sd(b) / mean(b))).toFixed(2)}; true silence ${(100 * silent).toFixed(1)}%; notes begun in the last 4 bars ${mean(blocks.map(b => b[15])).toFixed(0)}`);
  console.log(`    notes per 4 bars: ${blocks[0].map((_, i) => mean(blocks.map(b => b[i])).toFixed(0)).join(' ')}`);
  // B's measures (B, 01:01): max/min of the blocks, and how alike the voices' notes-per-bar curves are
  const corr = (x, y) => { const mx = mean(x), my = mean(y), d = sd(x) * sd(y); return d ? mean(x.map((v, i) => (v - mx) * (y[i] - my))) / d : 0; };
  const alike = mean(runs.map(n => { const c = L.map(l => { const b = new Array(64).fill(0); n.forEach(x => { if (x.from === l) b[x.start >> 4]++; }); return b; });
    const a = []; L.forEach((_, i) => L.forEach((_, j) => { if (j > i) a.push(corr(c[i], c[j])); })); return mean(a); }));
  console.log(`  B: fullest/emptiest 4 bars ${mean(blocks.map(b => Math.max(...b) / Math.max(1, Math.min(...b)))).toFixed(1)}; correlation of voices' notes per bar ${alike.toFixed(2)}`);
  console.log(`  total notes ${mean(runs.map(n => n.length)).toFixed(0)}`);
}
