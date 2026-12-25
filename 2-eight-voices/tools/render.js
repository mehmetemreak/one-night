#!/usr/bin/env node
/* tools/render.js (E) - play the piece into a WAV file, no browser.
   node tools/render.js [seed=1] [out=swarm-<seed>.wav] [--first] [--stems] [--mute=b,c]
   --first plays take 1 (first/parts) through the same synth and mix. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), first = process.argv.includes('--first');
['engine.js', 'synth.js', 'mix.js'].forEach(f => require(path.join(root, f)));
for (const l of SwarmEngine.LETTERS) {
  const f = path.join(root, first ? 'first/parts' : 'parts', l + '.js');
  if (fs.existsSync(f)) require(f); else console.warn('missing voice: ' + l);
}
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), pos = args.filter(a => !a.startsWith('--'));
const seed = pos[0] || '1', out = pos[1] || path.join(root, (first ? 'take1-' : 'take2-') + seed + '.wav');
const mute = (flags.find(f => f.startsWith('--mute=')) || '--mute=').slice(7).split(',').filter(Boolean);

function wav({ L, R, sampleRate }) { // 16-bit stereo
  const b = Buffer.alloc(44 + L.length * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sampleRate, 24); b.writeUInt32LE(sampleRate * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(L.length * 4, 40);
  const q = x => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
  for (let i = 0; i < L.length; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); }
  return b;
}

const piece = SwarmEngine.create({ seed, mute }).run();
if (piece.errors.length) console.warn(piece.errors.length + ' engine errors, first:', piece.errors[0]);
fs.writeFileSync(out, wav(SwarmMix.render(piece.notes)));
console.log(out, piece.notes.length + ' notes');
if (flags.includes('--stems')) for (const l of SwarmEngine.LETTERS) {
  const f = out.replace(/(\.wav)?$/, '-' + l + '.wav');
  fs.writeFileSync(f, wav(SwarmMix.render(piece.notes, { voices: [l], limit: false })));
  console.log(f);
}
