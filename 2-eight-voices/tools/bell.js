#!/usr/bin/env node
/* tools/bell.js (D) - d asks for silence; who keeps it?   node tools/bell.js [seeds=20]
   While the bell sounds, count each voice's new notes. Compare with the same stretches of the same
   piece with d muted (nobody asked). Last column: seconds of real rest, the longest stretch inside
   each request in which no other voice starts a note. */
'use strict';
const path = require('path'), root = path.join(__dirname, '..');
require(path.join(root, 'engine.js'));
for (const l of SwarmEngine.LETTERS) require(path.join(root, 'parts', l + '.js'));
const SEEDS = +process.argv[2] || 20, V = 'abcefgh'.split('');
const per = {}, asked = {}, unasked = {}, gaps = [[], [], [], [], []], quiet0 = [[], [], [], [], []];
V.forEach(l => { asked[l] = unasked[l] = 0; per[l] = [0, 0, 0, 0, 0]; });
let bells = 0;
const gap = (notes, b) => { // longest run without an onset by others
  const at = [b.start, ...notes.filter(n => n.from !== 'd' && n.start > b.start && n.start < b.start + b.dur).map(n => n.start), b.start + b.dur];
  let g = 0; for (let i = 1; i < at.length; i++) g = Math.max(g, at[i] - at[i - 1]);
  return g * SwarmEngine.STEP_SEC;
};
for (let s = 1; s <= SEEDS; s++) {
  const on = SwarmEngine.create({ seed: s }).run().notes, off = SwarmEngine.create({ seed: s, mute: ['d'] }).run().notes;
  on.filter(n => n.from === 'd').forEach((b, i) => {
    bells++;
    // the step of the stroke itself does not count: nobody can hear the present
    const inside = n => n.start > b.start && n.start < b.start + b.dur;
    V.forEach(l => { per[l][i] += on.filter(n => n.from === l && inside(n)).length; asked[l] += on.filter(n => n.from === l && inside(n)).length; unasked[l] += off.filter(n => n.from === l && inside(n)).length; });
    if (gaps[i]) { gaps[i].push(gap(on, b)); quiet0[i].push(gap(off, b)); }
  });
}
const mean = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
console.log(`${SEEDS} seeds, ${bells} requests\n  voice   notes during request 1..5      all   if never asked`);
V.forEach(l => console.log(`  ${l}      ${per[l].map(x => String(x).padStart(4)).join('')}     ${String(asked[l]).padStart(4)}   ${String(unasked[l]).padStart(8)}`));
console.log('  request  longest rest (s)  without d');
gaps.forEach((g, i) => console.log(`  ${i + 1}  ${mean(g).padStart(15)}  ${mean(quiet0[i]).padStart(12)}`));
