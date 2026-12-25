/* mix.js (E) - one signal path for the page and for the WAV: gain -> pan -> room -> soft limit.
   Needs SwarmSynth.tone(note, sampleRate) -> mono Float32Array.
   Classic script: defines globalThis.SwarmMix. render() is pure and runs in node; live() needs WebAudio. */
(function (G) {
  'use strict';
  var LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  // where each voice sits: pan -1..1, gain, and how much of it is sent to the room
  var SEATS = {
    a: { pan: -0.15, gain: 1, room: 0.25 }, b: { pan: 0.45, gain: 1, room: 0.25 },
    c: { pan: -0.45, gain: 1, room: 0.25 }, d: { pan: 0.15, gain: 1, room: 0.25 },
    e: { pan: 0.7, gain: 1, room: 0.3 }, f: { pan: -0.7, gain: 1, room: 0.3 },
    g: { pan: 0.3, gain: 1, room: 0.3 }, h: { pan: -0.3, gain: 1, room: 0.3 }
  };
  var MASTER = 1.5, ROOM_SEC = 1.8;

  function pan(p) { var a = (p + 1) * Math.PI / 4; return [Math.cos(a), Math.sin(a)]; } // equal power

  // Linear below 0.6, then bends towards 1 and never reaches it.
  function limit(x) {
    var m = Math.abs(x);
    if (m <= 0.6) return x;
    return (x < 0 ? -1 : 1) * (0.6 + 0.4 * Math.tanh((m - 0.6) / 0.4));
  }

  // The room: decaying, slowly darkening noise after a short gap. Seeded, so it is always the same room.
  function impulse(sr, side) {
    var n = Math.floor(ROOM_SEC * sr), out = new Float32Array(n), s = side ? 90210 : 1337, lp = 0, e = 0, i;
    for (i = Math.floor((side ? 0.013 : 0.011) * sr); i < n; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var t = i / sr, cut = 1 - Math.exp(-2 * Math.PI * (700 + 5000 * Math.exp(-t * 4)) / sr);
      lp += cut * (s / 2147483648 - 1 - lp);
      out[i] = lp * Math.exp(-t * 3.6);
      e += out[i] * out[i];
    }
    var k = 1 / Math.sqrt(e); // unit energy at any sample rate
    for (i = 0; i < n; i++) out[i] *= k;
    return out;
  }

  function fft(re, im, inverse) {
    var n = re.length, i, j = 0, len, k, t;
    for (i = 1; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (len = 2; len <= n; len <<= 1) {
      var half = len >> 1, ang = (inverse ? 2 : -2) * Math.PI / len;
      var cs = new Float64Array(half), sn = new Float64Array(half);
      for (k = 0; k < half; k++) { cs[k] = Math.cos(ang * k); sn[k] = Math.sin(ang * k); }
      for (i = 0; i < n; i += len) for (k = 0; k < half; k++) {
        var p = i + k, q = p + half;
        var xr = re[q] * cs[k] - im[q] * sn[k], xi = re[q] * sn[k] + im[q] * cs[k];
        re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi;
      }
    }
    if (inverse) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }

  // Overlap-add convolution of `dry` with `ir`, added into `out`.
  function convolveInto(dry, ir, out) {
    var N = 1; while (N < ir.length * 2) N <<= 1;
    var block = N - ir.length + 1, hr = new Float64Array(N), hi = new Float64Array(N), i, pos;
    hr.set(ir); fft(hr, hi, false);
    for (pos = 0; pos < dry.length; pos += block) {
      var xr = new Float64Array(N), xi = new Float64Array(N);
      xr.set(dry.subarray(pos, Math.min(dry.length, pos + block)));
      fft(xr, xi, false);
      for (i = 0; i < N; i++) {
        var r = xr[i] * hr[i] - xi[i] * hi[i];
        xi[i] = xr[i] * hi[i] + xi[i] * hr[i]; xr[i] = r;
      }
      fft(xr, xi, true);
      for (i = 0; i < N && pos + i < out.length; i++) out[pos + i] += xr[i];
    }
  }

  function sound(n, sr) {
    return G.SwarmSynth.tone(n, sr);
  }

  /* notes: the engine's note objects. opts: sampleRate, voices (only these letters),
     dry (no room), limit:false (leave out the limiter, so that stems sum to the mix). */
  function render(notes, opts) {
    opts = opts || {};
    var sr = opts.sampleRate || 44100, step = G.SwarmEngine.STEP_SEC, cache = {}, end = 0;
    var use = notes.filter(function (n) { return !opts.voices || opts.voices.indexOf(n.from) >= 0; });
    // length comes from ALL notes, so every stem is as long as the mix
    notes.forEach(function (n) { end = Math.max(end, (n.start + n.dur) * step); });
    var len = Math.ceil((end + 4 + ROOM_SEC) * sr);
    var L = new Float32Array(len), R = new Float32Array(len), wl = new Float32Array(len), wr = new Float32Array(len);
    use.forEach(function (n) {
      var key = [n.from, n.midi, n.dur, n.vel].join(), s = cache[key] || (cache[key] = sound(n, sr));
      var seat = SEATS[n.from], p = pan(seat.pan), at = Math.round(n.start * step * sr);
      var gl = p[0] * seat.gain * MASTER, gr = p[1] * seat.gain * MASTER, m = Math.min(s.length, len - at);
      for (var i = 0; i < m; i++) {
        var l = s[i] * gl, r = s[i] * gr;
        L[at + i] += l; R[at + i] += r; wl[at + i] += l * seat.room; wr[at + i] += r * seat.room;
      }
    });
    if (!opts.dry) { convolveInto(wl, impulse(sr, 0), L); convolveInto(wr, impulse(sr, 1), R); }
    if (opts.limit !== false) for (var i = 0; i < len; i++) { L[i] = limit(L[i]); R[i] = limit(R[i]); }
    return { L: L, R: R, sampleRate: sr };
  }

  /* The same path in WebAudio. play(note, whenSec) in ctx time; the caller keeps the clock. */
  function live(ctx) {
    var sr = ctx.sampleRate, strips = {}, playing = [], i;
    var bus = ctx.createGain(), room = ctx.createConvolver(), shaper = ctx.createWaveShaper(), pre = ctx.createGain(), vol = ctx.createGain();
    var ir = ctx.createBuffer(2, Math.floor(ROOM_SEC * sr), sr);
    ir.getChannelData(0).set(impulse(sr, 0)); ir.getChannelData(1).set(impulse(sr, 1));
    room.normalize = false; room.buffer = ir;
    // A WaveShaper only looks at -1..1, so scale by 1/4 first and let the curve cover -4..4.
    var curve = new Float32Array(8193);
    for (i = 0; i < curve.length; i++) curve[i] = limit((i / 4096 - 1) * 4);
    pre.gain.value = 0.25; shaper.curve = curve;
    bus.connect(pre); room.connect(pre); pre.connect(shaper); shaper.connect(vol); vol.connect(ctx.destination);
    LETTERS.forEach(function (l) {
      var seat = SEATS[l], p = pan(seat.pan), input = ctx.createGain(), merge = ctx.createChannelMerger(2), send = ctx.createGain();
      [0, 1].forEach(function (ch) {
        var g = ctx.createGain(); g.gain.value = p[ch] * seat.gain * MASTER;
        input.connect(g); g.connect(merge, 0, ch);
      });
      send.gain.value = seat.room;
      merge.connect(bus); merge.connect(send); send.connect(room);
      strips[l] = input;
    });
    return {
      play: function (n, when) {
        var s = sound(n, sr), b = ctx.createBuffer(1, s.length, sr), src = ctx.createBufferSource();
        b.getChannelData(0).set(s); src.buffer = b; src.connect(strips[n.from]);
        src.onended = function () { playing.splice(playing.indexOf(src), 1); src.disconnect(); };
        playing.push(src); src.start(Math.max(when, ctx.currentTime));
      },
      setMute: function (l, on) { strips[l].gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); },
      setVolume: function (v) { vol.gain.setTargetAtTime(v, ctx.currentTime, 0.03); },
      stop: function () { playing.slice().forEach(function (s) { try { s.stop(); } catch (e) { /* already over */ } }); }
    };
  }

  G.SwarmMix = { render: render, live: live, SEATS: SEATS, limit: limit, ROOM_SEC: ROOM_SEC };
})(globalThis);
