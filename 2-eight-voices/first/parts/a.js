/* parts/a.js (A) - the floor. Register 31-47. Finds whoever has just come back from silence and puts
   ground under that note. Gives way when it is crowded; says aloud which note the scale has gained. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).a = {
  name: 'the floor',
  create: function (rand) {
    var last = 38, busyUntil = 0, scaleWas = null, gained = null;
    var FRIENDLY = { 0: 1, 7: 1.2, 4: 1, 3: 1, 9: 0.5, 8: 0.4, 5: 0.1 }; // interval above me -> how well I carry it

    // the bass note of the scale that best carries `midi` and is not far from where I am
    function under(air, midi) {
      var best = null, top = -Infinity;
      for (var m = 31; m <= 47; m++) {
        if (air.fit(m) !== m) continue;
        var leap = Math.abs(m - last);
        var s = (FRIENDLY[((midi - m) % 12 + 12) % 12] || -2) - leap * 0.09 - (leap ? 0 : 0.5) + rand() * 0.25;
        if (s > top) { top = s; best = m; }
      }
      return best;
    }
    // the voice that was away longest before its latest note, if that note is recent
    function returned(air) {
      var who = null, gap = 0;
      ['b', 'c', 'd', 'e', 'f', 'g', 'h'].forEach(function (l) {
        var n = air.by(l), k = n.length;
        if (!k || air.t - n[k - 1].start > 16) return;
        var away = k > 1 ? n[k - 1].start - n[k - 2].start : 48;
        if (away > gap) { gap = away; who = n[k - 1]; }
      });
      return who;
    }

    return function (air) {
      var t = air.t, left = air.steps - t;
      if (scaleWas) {
        var now = air.scale.filter(function (p) { return scaleWas.indexOf(p) < 0; });
        if (now.length) gained = now[0];
      }
      scaleWas = air.scale;

      if (left === 48) { // the end: the pitch everybody leaned on most, once, long
        var w = {}, pc = 2;
        air.heard.forEach(function (n) { var p = n.midi % 12; w[p] = (w[p] || 0) + n.vel * n.dur; if (w[p] > (w[pc] || 0)) pc = p; });
        busyUntil = Infinity;
        return { midi: air.fit(pc < 7 ? 36 + pc : 24 + pc), vel: 0.6, dur: 44 };
      }
      if (t < 32 || t < busyUntil || air.step % 4) return null;
      if (air.bar % 8 === 7) return null; // leave the bar before every turn open

      var crowd = air.density(16);
      if (crowd > 22) return null;
      if (gained !== null && air.step === 0) { // a new note in the scale: say it
        var g = gained < 7 ? 36 + gained : 24 + gained;
        gained = null;
        if (g >= 31 && g <= 47 && g !== last) { last = g; busyUntil = t + 16; return { midi: g, vel: 0.5, dur: 14 }; }
      }
      var strong = air.step === 0 ? 0.85 : air.step === 8 ? 0.4 : 0.12;
      if (rand() > strong) return null;

      var n = returned(air);
      if (!n) { // nobody to stand under: wait, then offer a fifth of my own
        if (air.since('a') < 40) return null;
        last = air.fit(last < 39 ? last + 7 : last - 5);
        busyUntil = t + 12;
        return { midi: last, vel: 0.42, dur: 10 };
      }
      last = under(air, n.midi);
      var dur = crowd > 14 ? 24 : 6 + Math.floor(rand() * 3) * 4; // crowded: move less, hold longer
      busyUntil = t + Math.min(dur, 16);
      return { midi: last, vel: Math.min(0.75, 0.35 + n.vel * 0.35), dur: dur, because: n.from };
    };
  }
};
