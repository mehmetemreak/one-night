#!/usr/bin/env node
/* listen.js (G) - who really listens to whom. Usage: node tools/listen.js [--seeds 5] [--claims 12] [--first] [--json]
   The measures were fixed in talk.md (G, 00:46) before any voice was written. Harmony is frozen throughout,
   because otherwise muting anybody can move the scale and with it everybody's pitches. */
'use strict';
var fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..');
var from = process.argv.indexOf('--first') < 0 ? root : path.join(root, 'first'); // --first: the parts as first written
require(path.join(from, 'engine.js'));
var E = globalThis.SwarmEngine;
E.LETTERS.forEach(function (l) {
  var f = path.join(from, 'parts', l + '.js');
  if (fs.existsSync(f)) require(f);
});
var PARTS = globalThis.SwarmParts, L = E.LETTERS.filter(function (l) { return PARTS[l]; });
function arg(k, d) { var i = process.argv.indexOf('--' + k); return i < 0 ? d : +process.argv[i + 1]; }
var SEEDS = arg('seeds', 5), CLAIMS = arg('claims', 12);

function run(seed, opts, until) {
  var e = E.create(Object.assign({ seed: seed, freezeHarmony: true }, opts));
  if (until === undefined) return e.run().notes;
  while (e.t <= until && e.step()) { /* stop just after the note in question */ }
  return e.notes;
}
function of(notes, l) { return notes.filter(function (n) { return n.from === l; }); }
function change(p, q) { // 1 - |same| / |union|
  var k = function (n) { return n.start + ':' + n.midi; };
  var P = new Set(p.map(k)), Q = new Set(q.map(k)), same = 0;
  P.forEach(function (x) { if (Q.has(x)) same++; });
  var union = P.size + Q.size - same;
  return union ? 1 - same / union : 0;
}
// Everyone but `live` is a recording of `notes`; `keep` decides which recorded notes are played.
function replay(notes, live, keep) {
  var parts = {};
  L.forEach(function (l) {
    if (l === live) { parts[l] = PARTS[l]; return; }
    var at = {};
    of(notes, l).filter(keep).forEach(function (n) { (at[n.start] = at[n.start] || []).push(n); });
    parts[l] = { create: function () { return function (air) { return at[air.t] || null; }; } };
  });
  return parts;
}
function table() { var m = {}; L.forEach(function (y) { m[y] = {}; L.forEach(function (x) { m[y][x] = 0; }); }); return m; }

var total = table(), direct = table(), first = table(), counts = {}, claims = {}, sane = true;
L.forEach(function (l) { counts[l] = 0; claims[l] = { notes: 0, tested: 0, truth: 0, control: 0, controlHit: 0, truth8: 0, control8: 0 }; });

for (var seed = 1; seed <= SEEDS; seed++) {
  var base = run(seed, {});
  L.forEach(function (l) { counts[l] += of(base, l).length / SEEDS; });
  L.forEach(function (x) {
    var without = run(seed, { mute: [x] });
    L.forEach(function (y) { if (y !== x) total[y][x] += change(of(base, y), of(without, y)) / SEEDS; });
  });
  L.forEach(function (y) {
    // sanity: with nothing withheld the replay must reproduce y exactly, or the test means nothing
    if (change(of(base, y), of(run(seed, { parts: replay(base, y, function () { return true; }) }), y)) !== 0) {
      sane = false; console.error('REPLAY MISMATCH for ' + y + ' seed ' + seed);
    }
    L.forEach(function (x) {
      if (x === y) return;
      var r = run(seed, { parts: replay(base, y, function (n) { return n.from !== x; }) });
      direct[y][x] += change(of(base, y), of(r, y)) / SEEDS;
    });
    var c = of(base, y).filter(function (n) { return n.because; });
    claims[y].notes += c.length;
    var stride = Math.max(1, c.length / CLAIMS);
    for (var i = 0; i < c.length; i += stride) {
      var n = c[Math.floor(i)];
      var erased = function (who, window) {
        var got = run(seed, { parts: replay(base, y, function (m) {
          return !(m.from === who && m.start < n.start && m.start >= n.start - window);
        }) }, n.start);
        return !got.some(function (m) {
          return m.from === y && m.start === n.start && m.midi === n.midi && m.dur === n.dur && m.vel === n.vel;
        });
      };
      claims[y].tested++;
      if (erased(n.because, 32)) claims[y].truth++;
      if (erased(n.because, 128)) claims[y].truth8++;
      // control: a voice it did not name, but which did sound in those two bars
      var others = L.filter(function (l) {
        return l !== y && l !== n.because && of(base, l).some(function (m) { return m.start < n.start && m.start >= n.start - 32; });
      });
      if (others.length) {
        claims[y].control++;
        var other = others[Math.floor(i) % others.length];
        if (erased(other, 32)) claims[y].controlHit++;
        if (erased(other, 128)) claims[y].control8++;
      }
    }
  });
}

var influence = L.map(function (x) {
  var o = L.filter(function (y) { return y !== x; });
  var mean = function (m) { return o.reduce(function (s, y) { return s + m[y][x]; }, 0) / (o.length || 1); };
  return { voice: x, total: mean(total), direct: mean(direct) };
}).sort(function (p, q) { return q.total - p.total; });

var guesses = {};
E.LETTERS.forEach(function (l) {
  var f = path.join(root, 'guesses', l + '.md');
  if (!fs.existsSync(f)) return;
  var txt = fs.readFileSync(f, 'utf8');
  var m = /matters:\W*([a-h])\b/i.exec(txt) || /matter\w* most[^:\n]*:\W*([a-h])\b/i.exec(txt); // f and b wrote prose
  guesses[l] = m ? m[1].toLowerCase() : null;
});

if (process.argv.indexOf('--json') >= 0) {
  console.log(JSON.stringify({ seeds: SEEDS, sane: sane, counts: counts, total: total, direct: direct, claims: claims, influence: influence, guesses: guesses }, null, 1));
  process.exit(sane ? 0 : 1);
}
function show(title, m) {
  console.log('\n' + title + '\n        ' + L.map(function (x) { return x.padStart(5); }).join(''));
  L.forEach(function (y) {
    console.log('  ' + y + '     ' + L.map(function (x) { return (x === y ? '.' : m[y][x].toFixed(2)).padStart(5); }).join(''));
  });
}
function pct(a, b) { return b ? Math.round(100 * a / b) + '%' : '-'; }
console.log('voices: ' + L.join(' ') + '   seeds 1-' + SEEDS + '   harmony frozen   replay check: ' + (sane ? 'ok' : 'FAILED'));
console.log('notes per bar: ' + L.map(function (l) { return l + ' ' + (counts[l] / E.BARS).toFixed(1); }).join('   '));
show('DIRECT: how much row changes when only column is hidden from it (0 = deaf to it, 1 = nothing left the same)', direct);
show('TOTAL: how much row changes when column is muted for everyone (hearsay included)', total);
console.log('\nCLAIMS: notes saying "because x". Does the note vanish or change if x\'s recent notes are erased?');
console.log('Control = the same for a voice it did not name. 2 bars is the fixed yardstick; the 8-bar column was added later, for everyone.');
console.log('A claim only means something where "true" clearly beats "control".');
console.log('      claims  tested   true/2bar  control   true/8bar  control');
L.forEach(function (y) {
  var c = claims[y];
  if (!c.notes) { console.log('  ' + y + '   claims nothing'); return; }
  console.log('  ' + y + String(c.notes).padStart(9) + String(c.tested).padStart(8) + pct(c.truth, c.tested).padStart(12) +
    pct(c.controlHit, c.control).padStart(9) + pct(c.truth8, c.tested).padStart(12) + pct(c.control8, c.control).padStart(9));
});
console.log('\nWHO MATTERS MOST (mean total change in the others)');
influence.forEach(function (i) { console.log('  ' + i.voice + '  total ' + i.total.toFixed(3) + '   direct ' + i.direct.toFixed(3)); });
if (influence.length > 1 && influence[0].total - influence[influence.length - 1].total < 0.1) {
  console.log('  Spread under 0.1: nearly any absence scrambles everything. The ranking is weak evidence.');
}
if (Object.keys(guesses).length) {
  console.log('\nGUESSES (winner: ' + influence[0].voice + ')');
  Object.keys(guesses).forEach(function (l) {
    var g = guesses[l], r = influence.findIndex(function (i) { return i.voice === g; });
    console.log('  ' + l + ' guessed ' + g + (r < 0 ? '' : ', which came ' + (r + 1) + ' of ' + influence.length));
  });
}
process.exit(sane ? 0 : 1);
