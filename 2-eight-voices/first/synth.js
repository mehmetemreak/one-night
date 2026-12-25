/* synth.js (A) - the eight timbres, as sample arithmetic. No WebAudio, no samples, no Math.random.
   SwarmSynth.tone(note, sampleRate) -> mono Float32Array, one engine note including its release tail.
   Pan, room, level balance and limiting live in mix.js. Classic script; load after engine.js. */
(function (G) {
  'use strict';
  var TAU = Math.PI * 2;

  /* parts:   [frequency ratio, amplitude, decay seconds (0 = held until release)]
     attack / release in seconds; ring: true = struck, keeps ringing past its written length;
     wow: [depth in cents, Hz]; breath: noise shaped around the pitch; knock: noise burst at the start;
     bright: how much a loud note adds to the upper partials; peak: loudest sample at vel 1 */
  var TIMBRES = {
    a: { name: 'gut string',        peak: 0.42, attack: 0.012, release: 0.25, bright: 0.6,
         parts: [[1, 1, 4], [2, 0.55, 2.2], [3, 0.32, 1.3], [4, 0.16, 0.8], [5, 0.09, 0.5], [6, 0.05, 0.35]], knock: 0.05 },
    b: { name: 'music box, another room', peak: 0.22, attack: 0.003, release: 0.6, bright: 0.3, ring: true, wow: [5, 0.8],
         parts: [[1, 1, 1.1], [2.005, 0.25, 0.6], [4.1, 0.1, 0.2]] },
    c: { name: 'worn low reed',     peak: 0.3, attack: 0.06, release: 0.2, bright: 0.7, wow: [5, 4.3],
         parts: [[1, 1, 0], [2, 0.12, 0], [3, 0.42, 0], [4, 0.05, 0], [5, 0.17, 0], [7, 0.06, 0]], breath: 0.05 },
    d: { name: 'glass',             peak: 0.16, attack: 0.002, release: 0.9, bright: 0.3, ring: true,
         parts: [[1, 1, 2.2], [2.003, 0.12, 1.1], [2.76, 0.2, 0.5], [5.4, 0.06, 0.15]] },
    e: { name: 'wood',              peak: 0.34, attack: 0.001, release: 0.25, bright: 0.6, ring: true,
         parts: [[1, 1, 0.32], [3.93, 0.28, 0.09], [9.2, 0.08, 0.03]], knock: 0.12 },
    f: { name: 'breath next door',  peak: 0.26, attack: 0.22, release: 0.45, bright: 0.2, wow: [6, 3.9],
         parts: [[1, 1, 0], [2, 0.16, 0], [3, 0.05, 0]], breath: 0.35 },
    g: { name: 'muffled string on tape', peak: 0.32, attack: 0.03, release: 0.4, bright: 0.2, wow: [9, 0.9],
         parts: [[1, 1, 3], [2, 0.45, 1.6], [3, 0.2, 0.9], [4, 0.06, 0.5]], breath: 0.06 },
    h: { name: 'hum through a wall', peak: 0.22, attack: 0.3, release: 0.7, bright: 0, wow: [4, 2.6],
         parts: [[1, 1, 0], [1.0035, 0.35, 0], [2, 0.03, 0]] }
  };

  function tone(note, sr) {
    var T = TIMBRES[note.from];
    var hz = 440 * Math.pow(2, (note.midi - 69) / 12), hold = note.dur * G.SwarmEngine.STEP_SEC;
    var attack = Math.min(T.attack, hold * 0.6), i, p;
    // struck things are not stopped by the end of the written note, they just ring out
    if (T.ring) hold = Math.max(hold, T.parts[0][2]);
    var held = Math.floor(hold * sr), rel = Math.floor(T.release * sr), len = held + rel;
    var out = new Float32Array(len), wow = T.wow, x = note.vel;

    // Phase of the fundamental, shared by every partial. The wow fades in, so attacks start in tune.
    var phase = new Float64Array(len), ph = 0, depth = wow ? wow[0] * Math.LN2 / 1200 : 0;
    var w0 = TAU * hz / sr, ww = wow ? TAU * wow[1] / sr : 0;
    for (i = 0; i < len; i++) {
      phase[i] = ph;
      ph += depth ? w0 * (1 + depth * Math.min(1, i / (0.4 * sr)) * Math.sin(ww * i)) : w0;
    }
    for (p = 0; p < T.parts.length; p++) {
      var ratio = T.parts[p][0], amp = T.parts[p][1], dec = T.parts[p][2];
      if (hz * ratio > sr * 0.45) continue;                      // would fold back as an alias
      if (p) amp *= 1 + T.bright * (x - 0.5) * 2 * 0.7;          // louder is also brighter
      var k = dec ? Math.exp(-1 / (dec * sr)) : 1, a = amp;
      for (i = 0; i < len && a > 1e-5; i++) { out[i] += a * Math.sin(phase[i] * ratio); a *= k; }
    }
    // Noise, seeded by the pitch: the same note is always the same sound.
    var s = (note.midi * 7919 + 17) >>> 0;
    function noise() { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2147483648 - 1; }
    if (T.breath) { // two-pole resonator on the pitch
      var r = Math.exp(-Math.PI * hz * 0.12 / sr), c1 = 2 * r * Math.cos(w0), c2 = -r * r, y1 = 0, y2 = 0;
      var g = Math.sqrt((1 - r * r) * 1.5) * Math.sin(w0), band = new Float32Array(len), pw = 0;
      for (i = 0; i < len; i++) { var y = noise() * g + c1 * y1 + c2 * y2; y2 = y1; y1 = y; band[i] = y; pw += y * y; }
      pw = T.breath / Math.sqrt(pw / len + 1e-12); // so `breath` is its RMS next to a fundamental of 1
      for (i = 0; i < len; i++) out[i] += band[i] * pw;
    }
    if (T.knock) {
      var kn = Math.min(len, Math.floor(0.03 * sr)), lp = 0;
      for (i = 0; i < kn; i++) { lp += 0.25 * (noise() - lp); out[i] += lp * T.knock * 3 * x * (1 - i / kn); }
    }
    // attack and release are raised cosines, so nothing clicks
    var at = Math.max(1, Math.floor(attack * sr)), m = 0;
    for (i = 0; i < at && i < len; i++) out[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / at);
    for (i = 0; i < rel; i++) out[held + i] *= 0.5 + 0.5 * Math.cos(Math.PI * i / rel);
    for (i = 0; i < len; i++) m = Math.max(m, Math.abs(out[i]));
    m = m ? T.peak * Math.pow(x, 1.3) / m : 0;
    for (i = 0; i < len; i++) out[i] *= m;
    return out;
  }

  G.SwarmSynth = { tone: tone, TIMBRES: TIMBRES };
})(globalThis);
