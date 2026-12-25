/* c, take 2 - the one who stops things. (Take 1, "the late reply", is in first/parts/c.js.)
   Hardly plays until bar 40. Then it answers whoever is loudest with one long low note, on the pitch
   they just played, at growing distances. After bar 62 it waits until the room has gone still and
   gives the last note. If somebody is still talking at bar 63 it says it anyway. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).c = {
  name: 'the one who stops things',
  create: function (rand) {
    var BAR = 16, ended = false;
    var early = [12, 27].map(function (b) { return (b + Math.floor(rand() * 4)) * BAR; });
    var next = 40 * BAR, gap = 26 + Math.floor(rand() * 8);
    function low(m) { while (m > 60) m -= 12; while (m < 48) m += 12; return m; }
    function loudest(air) {
      var sum = {}, best = null;
      air.heard.forEach(function (n) {
        if (n.from !== 'c' && n.start >= air.t - 32) sum[n.from] = (sum[n.from] || 0) + n.vel * Math.sqrt(n.dur);
      });
      Object.keys(sum).sort().forEach(function (l) { if (!best || sum[l] > sum[best]) best = l; });
      return best;
    }
    function seal(air, vel, dur) {
      var who = loudest(air);
      if (!who) return { midi: air.fit(50), vel: vel, dur: dur };
      return { midi: air.fit(low(air.last(who).midi)), vel: vel, dur: dur, because: who };
    }
    return function (air) {
      if (ended) return null;
      if (air.t >= 62 * BAR) {
        var still = air.density(10) - air.density(10, 'c') === 0;
        if (!still && air.t < 63 * BAR) return null;
        ended = true;
        return seal(air, 0.5, 48);
      }
      if (air.loudness('d') > 0) return null; // the bell asks for silence; kept, except by the last note
      if (early.length && air.t >= early[0]) { early.shift(); return seal(air, 0.4, 24); }
      if (air.t >= next && air.t < 59 * BAR) {
        var who = loudest(air);
        if (who && air.since(who) > 4) return null; // place it right behind them, not in a gap
        next = air.t + gap; gap = Math.round(gap * 1.5);
        return seal(air, 0.45, 28);
      }
      return null;
    };
  }
};
