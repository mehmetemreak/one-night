/* e (E): "the finisher". Notices when someone leaves a phrase hanging and offers an ending for it. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).e = {
  name: 'the finisher',
  create: function (rand) {
    var queue = [];          // notes I have decided on: {at, midi, vel, dur, because}
    var restUntil = 24;      // I listen first
    var helped = {};         // how often I have answered each voice; I prefer the neglected
    var patience = 5 + Math.floor(rand() * 4);

    function into(midi) { while (midi < 60) midi += 12; while (midi > 71) midi -= 12; return midi; }

    return function (air) {
      var out = [];
      queue = queue.filter(function (q) {
        if (q.at > air.t) return true;
        // if it has become loud since I decided, I let it go
        if (air.loudness() < 3.2) out.push({ midi: into(air.fit(q.midi)), vel: q.vel, dur: q.dur, because: q.because });
        return false;
      });
      if (out.length) return out;
      if (queue.length || air.t < restUntil) return null;

      // A phrase hangs when a voice moved, then stopped `patience` steps ago.
      var best = null;
      'abcdfgh'.split('').forEach(function (l) {
        if (air.since(l) !== patience) return;
        var mine = air.by(l).filter(function (n) { return n.start >= air.t - 40; });
        if (mine.length < 2) return;
        var last = mine[mine.length - 1], prev = mine[mine.length - 2];
        if (last.midi === prev.midi) return; // it already sounds finished
        if (!best || (helped[l] || 0) < (helped[best.l] || 0)) best = { l: l, last: last, prev: prev };
      });
      if (!best) return null;

      helped[best.l] = (helped[best.l] || 0) + 1;
      // Turn back against the direction it left in, by steps, and stop on something held.
      var dir = best.last.midi > best.prev.midi ? -1 : 1;
      var count = 2 + Math.floor(rand() * 2), m = best.last.midi, vel = Math.min(0.6, 0.25 + best.last.vel * 0.5);
      for (var i = 0; i < count; i++) {
        m = air.fit(m + dir * 2);
        queue.push({ at: air.t + 1 + i * 2, midi: m, vel: vel * (1 - i * 0.12), dur: i === count - 1 ? 10 : 2, because: best.l });
      }
      patience = 5 + Math.floor(rand() * 4);
      // Near the end I answer more readily; otherwise I keep out of the way for a bar or two.
      restUntil = air.t + (air.phase > 0.88 ? 14 : 24 + Math.floor(rand() * 20));
      return null;
    };
  }
};
