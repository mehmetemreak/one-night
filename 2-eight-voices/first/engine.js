/* engine.js (C) - steps eight voices through one shared air. No sound, no DOM, no Math.random.
   Classic script: defines globalThis.SwarmEngine. Interface notes: talk.md, "INTERFACE". */
(function (G) {
  'use strict';
  var LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  var BPM = 76, STEPS_PER_BAR = 16, BARS = 64, STEPS = BARS * STEPS_PER_BAR;
  var STEP_SEC = 60 / BPM / 4;
  var MEMORY = 128;            // steps a note stays in the air's memory (8 bars)
  var TURN = 8 * STEPS_PER_BAR; // the scale turns every 8 bars
  var LO = 28, HI = 100, MAX_PER_STEP = 4;

  function rng(str) { // xmur3 + mulberry32
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mod12(x) { return ((x % 12) + 12) % 12; }
  // seven pitch classes as a run of fifths; start 5 = F C G D A E B, the white keys
  function collection(start) {
    var s = [];
    for (var i = 0; i < 7; i++) s.push(mod12(start + 7 * i));
    return s.sort(function (x, y) { return x - y; });
  }

  function create(opts) {
    opts = opts || {};
    var seed = String(opts.seed === undefined ? 1 : opts.seed);
    var parts = opts.parts || G.SwarmParts || {};
    var muted = {}, voices = {}, errors = [], all = [], heard = [], turns = [];
    var t = 0, fifth = 5; // pitch class the run of fifths starts on
    var scale = collection(fifth);
    (opts.mute || []).forEach(function (l) { muted[l] = true; });
    turns.push({ t: 0, scale: scale.slice() });
    LETTERS.forEach(function (l) {
      if (!parts[l]) return;
      try { voices[l] = parts[l].create(rng(seed + '/' + l)); }
      catch (e) { errors.push({ t: -1, from: l, message: String(e) }); }
    });

    // Nobody owns the harmony. Every 8 bars one note of the scale must change by a semitone, and only
    // the two ends of the run of fifths can. Whichever end was sounded less gives way.
    function turn() {
      if (opts.freezeHarmony) return;
      var w = {};
      heard.forEach(function (n) { var p = mod12(n.midi); w[p] = (w[p] || 0) + n.vel * Math.sqrt(n.dur); });
      var first = w[fifth] || 0, last = w[mod12(fifth + 42)] || 0;
      fifth = first <= last ? mod12(fifth + 7) : mod12(fifth - 7);
      scale = collection(fifth);
      turns.push({ t: t, scale: scale.slice() });
    }

    function air() {
      var mem = heard.map(function (n) { return Object.freeze({ from: n.from, midi: n.midi, vel: n.vel, start: n.start, dur: n.dur }); });
      var sounding = mem.filter(function (n) { return n.start + n.dur > t; });
      var by = function (l) { return l ? mem.filter(function (n) { return n.from === l; }) : mem; };
      return {
        t: t, bar: Math.floor(t / STEPS_PER_BAR), step: t % STEPS_PER_BAR, phase: t / STEPS, steps: STEPS,
        scale: scale.slice(),
        heard: mem, sounding: sounding,
        by: by,
        last: function (l) { var b = by(l); return b.length ? b[b.length - 1] : null; },
        since: function (l) { var b = by(l); return b.length ? t - b[b.length - 1].start : Infinity; },
        loudness: function (l) { return sounding.reduce(function (s, n) { return !l || n.from === l ? s + n.vel : s; }, 0); },
        density: function (k, l) { k = k || 16; return by(l).filter(function (n) { return n.start >= t - k; }).length; },
        fit: function (midi) { // nearest note of the current scale (ties go down)
          midi = Math.round(midi);
          for (var d = 0; d < 7; d++) {
            if (scale.indexOf(mod12(midi - d)) >= 0) return midi - d;
            if (scale.indexOf(mod12(midi + d)) >= 0) return midi + d;
          }
          return midi;
        }
      };
    }

    function clean(l, n) {
      if (!n || !isFinite(n.midi)) { errors.push({ t: t, from: l, message: 'bad note' }); return null; }
      var midi = Math.round(n.midi), vel = isFinite(n.vel) ? +n.vel : 0.5, dur = isFinite(n.dur) ? Math.round(n.dur) : 2;
      if (midi < LO || midi > HI) { errors.push({ t: t, from: l, message: 'out of range ' + midi }); return null; }
      if (vel <= 0) return null;
      return { from: l, midi: midi, vel: Math.min(1, vel), start: t, dur: Math.max(1, Math.min(64, dur)),
        because: LETTERS.indexOf(n.because) >= 0 && n.because !== l ? n.because : null };
    }

    // Advance one step. Returns the notes that start on it (muted voices are neither heard nor returned).
    function step() {
      if (t >= STEPS) return null;
      if (t && t % TURN === 0) turn();
      heard = heard.filter(function (n) { return n.start >= t - MEMORY; });
      var out = [];
      LETTERS.forEach(function (l) {
        if (!voices[l]) return;
        var r;
        try { r = voices[l](air()); }
        catch (e) { errors.push({ t: t, from: l, message: String(e) }); return; }
        if (!r || muted[l]) return;
        (Array.isArray(r) ? r : [r]).slice(0, MAX_PER_STEP).forEach(function (n) { n = clean(l, n); if (n) out.push(n); });
      });
      // added only after everyone has spoken: nobody hears the present, only the past
      out.forEach(function (n) { heard.push(n); all.push(n); });
      t++;
      return out;
    }
    return {
      step: step,
      run: function () { while (step()) { /* to the end */ } return { notes: all, turns: turns, errors: errors }; },
      setMute: function (l, on) { muted[l] = !!on; },
      isMuted: function (l) { return !!muted[l]; },
      get t() { return t; }, get scale() { return scale.slice(); }, get done() { return t >= STEPS; },
      notes: all, turns: turns, errors: errors
    };
  }

  G.SwarmParts = G.SwarmParts || {};
  G.SwarmEngine = { create: create, LETTERS: LETTERS, BPM: BPM, STEP_SEC: STEP_SEC, STEPS: STEPS,
    STEPS_PER_BAR: STEPS_PER_BAR, BARS: BARS, LO: LO, HI: HI };
})(globalThis);
