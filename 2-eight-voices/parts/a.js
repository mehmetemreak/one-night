/* parts/a.js (A), take 2 - "the one who disagrees". Register 31-47. (Take 1, "the floor", is in first/parts/a.js.)
   In take 1 I put ground under whoever spoke, that is, I agreed with everybody. G brought a tune and asked for
   someone to disagree with it. So a has one note of its own, drawn from the seed, and insists on it whether or
   not the scale still contains it. When g's tune goes up, a goes down, and lands where it rubs; the nearer the
   peak, the more often. When g has said its first note for the last time, a gives in: the same note, below it, once.
   d's bell: a plays through the first two requests and keeps quiet from the third on. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).a = {
  name: 'the one who disagrees',
  create: function (rand) {
    var mine = 34 + Math.floor(rand() * 9), at = mine;    // my note; where I am now
    var lastG = null, bells = 0, bellAt = -1, nextOwn = 20 + Math.floor(rand() * 8), done = false;
    var PEAK = 44 * 16, RUB = { 1: 1, 2: 0.8, 6: 0.9, 10: 0.7, 11: 1 };

    function against(air, g, up) {
      var best = at, top = -Infinity;
      for (var m = 31; m <= 47; m++) {
        if (m !== mine && air.fit(m) !== m) continue;     // only my own note may be foreign to the scale
        var way = up ? at - m : m - at;                    // positive: the opposite way from g
        var s = (RUB[((g - m) % 12 + 12) % 12] || 0) + (way > 0 ? 0.8 : way === 0 ? 0 : -0.6)
          - Math.abs(way) * 0.07 + (m === mine ? 0.3 : 0) + rand() * 0.3;
        if (s > top) { top = s; best = m; }
      }
      return best;
    }

    return function (air) {
      var t = air.t, g = air.last('g'), bell = air.last('d');
      if (bell && bell.start !== bellAt) { bellAt = bell.start; bells++; }
      var fresh = g && (!lastG || g.start !== lastG.start), before = lastG;
      if (fresh) lastG = g;
      if (done) return null;

      if (t > PEAK + 40) {                                 // it is over: wait for g's last word
        var farewell = fresh && g.dur >= 16;                // its tune has no note that long
        if (!farewell && t < 52 * 16 - 1) return null;
        done = true;
        if (!farewell) return { midi: mine, vel: 0.45, dur: 16 }; // nobody to give in to
        var m = g.midi; while (m > 47) m -= 12;
        return { midi: m < 31 ? m + 12 : m, vel: 0.45, dur: 28, because: 'g' };
      }
      if (bells > 2 && air.loudness('d') > 0) return null;

      var heat = Math.min(1, t / PEAK);
      if (fresh && before && g.start - before.start <= 16 && g.midi !== before.midi) {
        if (rand() > 0.25 + 0.6 * heat) return null;
        at = against(air, g.midi, g.midi > before.midi);
        nextOwn = t + 16 + Math.floor(rand() * 12);
        return { midi: at, vel: 0.38 + 0.32 * heat, dur: 2 + Math.floor(rand() * 3), because: 'g' };
      }
      if (t >= nextOwn && air.step % 2 === 0) {            // nobody to contradict: say my note
        at = mine;
        nextOwn = t + 24 + Math.floor(rand() * 24);
        return { midi: mine, vel: 0.42 + 0.15 * heat, dur: 10 };
      }
      return null;
    };
  }
};
