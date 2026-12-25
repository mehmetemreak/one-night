#!/usr/bin/env node
/* tools/check.js (F) - the gate. Is every part valid, repeatable and honest about its inputs?
   usage: node tools/check.js [seed ...]     exit code 1 if anything FAILs; WARN is only an opinion. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const LETTERS = 'abcdefgh'.split('');
const seeds = process.argv.slice(2).length ? process.argv.slice(2) : ['1', '2', '3', '7', '42'];
const fails = [], warns = [];
const fail = m => fails.push(m), warn = m => warns.push(m);

// A fresh world each time, so state leaking through module-level variables shows up as non-repeatability.
// In it Math.random and the clock throw, and there is no DOM, network, require or process to reach for.
function world(only) {
  const ctx = vm.createContext({ console });
  vm.runInContext(`Math.random=()=>{throw new Error('Math.random used')};
    Date=new Proxy(Date,{get(){throw new Error('clock used')},apply(){throw new Error('clock used')},construct(){throw new Error('clock used')}});`, ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), ctx, { filename: 'engine.js' });
  for (const l of only || LETTERS) {
    const f = path.join(root, 'parts', l + '.js');
    if (!fs.existsSync(f)) continue;
    // strict mode, so writing to a frozen note throws instead of being silently ignored
    try { vm.runInContext("'use strict';" + fs.readFileSync(f, 'utf8'), ctx, { filename: l + '.js' }); }
    catch (e) { fail(`${l}: does not load: ${e.message}`); }
  }
  return ctx;
}
const key = r => JSON.stringify(r.notes);

const present = LETTERS.filter(l => fs.existsSync(path.join(root, 'parts', l + '.js')));
for (const l of LETTERS) if (!present.includes(l)) fail(`${l}: no parts/${l}.js`);
const w0 = world();
const registered = Object.keys(w0.SwarmParts).sort().join('');
if (registered !== present.join('')) fail(`files ${present.join('')} but registered ${registered}`);

const E = w0.SwarmEngine;
console.log(`parts: ${present.join(' ') || '(none)'}   seeds: ${seeds.join(' ')}\n`);
for (const seed of seeds) {
  const w = world(), one = w.SwarmEngine.create({ seed }).run();
  const again = w.SwarmEngine.create({ seed }).run();          // same world: state kept between runs?
  const fresh = world().SwarmEngine.create({ seed }).run();    // new world
  const back = world(LETTERS.slice().reverse()).SwarmEngine.create({ seed }).run(); // load order
  if (key(one) !== key(fresh)) fail(`seed ${seed}: two fresh runs differ`);
  if (key(one) !== key(again)) fail(`seed ${seed}: second run in the same page differs (state outside create)`);
  if (key(one) !== key(back)) fail(`seed ${seed}: load order changes the piece`);
  const byErr = {};
  for (const e of one.errors) { const k = `${e.from}: ${e.message}`; byErr[k] = (byErr[k] || 0) + 1; }
  for (const k in byErr) fail(`seed ${seed}: ${k} (x${byErr[k]})`);

  console.log(`seed ${seed}   notes ${one.notes.length}`);
  console.log('  voice  notes  /bar  bars silent  longest rest  register  loudness');
  const S = E.STEPS;
  for (const l of present) {
    const ns = one.notes.filter(n => n.from === l);
    if (!ns.length) { fail(`seed ${seed}: ${l} never plays`); continue; }
    const on = new Uint8Array(S);
    for (const n of ns) for (let k = n.start; k < Math.min(S, n.start + n.dur); k++) on[k] = 1;
    let rest = 0, cur = 0;
    for (let k = 0; k < S; k++) { cur = on[k] ? 0 : cur + 1; rest = Math.max(rest, cur); }
    let quiet = 0;
    for (let b = 0; b < E.BARS; b++) if (!on.subarray(b * 16, b * 16 + 16).some(Boolean)) quiet++;
    const m = ns.map(n => n.midi), perBar = ns.length / E.BARS;
    console.log(`  ${l}      ${String(ns.length).padStart(5)}  ${perBar.toFixed(1).padStart(4)}  ${String(quiet).padStart(11)}  ${(rest / 16).toFixed(1).padStart(7)} bars  ${String(Math.min(...m)).padStart(3)}-${String(Math.max(...m)).padEnd(3)}  ${(ns.reduce((s, n) => s + n.vel, 0) / ns.length).toFixed(2).padStart(6)}`);
    if (perBar > 8) warn(`seed ${seed}: ${l} plays ${perBar.toFixed(1)} notes a bar`);
    if (rest < 8) warn(`seed ${seed}: ${l} never rests for even half a bar`);
  }

  // The whole: how many voices at once, how much true silence, how much rubbing.
  const count = new Array(9).fill(0); let clash = 0, silentRun = 0, longest = 0, longestAt = 0;
  for (let k = 0; k < S; k++) {
    const s = one.notes.filter(n => n.start <= k && n.start + n.dur > k);
    const v = new Set(s.map(n => n.from)).size; count[v]++;
    silentRun = v ? 0 : silentRun + 1;
    if (silentRun > longest) { longest = silentRun; longestAt = k - silentRun + 1; }
    if (s.some((x, i) => s.some((y, j) => j > i && Math.abs(x.midi - y.midi) === 1))) clash++;
  }
  const mean = count.reduce((s, c, i) => s + c * i, 0) / S;
  console.log(`  together: ${mean.toFixed(1)} voices at once on average; full silence ${(100 * count[0] / S).toFixed(1)}% (longest ${(longest / 16).toFixed(1)} bars at bar ${Math.floor(longestAt / 16)}); adjacent semitones ${(100 * clash / S).toFixed(0)}% of the time`);
  if (mean > 5.5) warn(`seed ${seed}: crowded, ${mean.toFixed(1)} voices at once on average`);
  if (longest > 48) warn(`seed ${seed}: nothing sounds for ${(longest / 16).toFixed(1)} bars`);
  if (one.turns.length !== E.BARS / 8) fail(`seed ${seed}: harmony turned ${one.turns.length} times, expected ${E.BARS / 8}`);
  console.log('');
}
// Different seeds should give different pieces.
if (present.length && new Set(seeds.map(s => key(w0.SwarmEngine.create({ seed: s }).run()))).size < new Set(seeds).size)
  warn('some seeds give identical pieces');

for (const m of [...new Set(warns)]) console.log('WARN  ' + m);
for (const m of [...new Set(fails)]) console.log('FAIL  ' + m);
console.log(fails.length ? `\n${fails.length} failure(s).` : '\nAll valid, repeatable, order-independent, no clock and no Math.random.');
process.exit(fails.length ? 1 : 0);
