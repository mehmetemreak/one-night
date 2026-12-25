/* h.js (H) - register 77-91.
   Keeps the last phrase of everyone else. When someone has been gone too long, plays what they last
   said, higher, slower and softer than they said it. If they come back meanwhile, stops mid-phrase. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).h = {
  name: 'the one who remembers',
  create: function (rand) {
    var OTHERS = 'abcdefg'.split('');
    var LO = 77, HI = 91;
    var phrases = {}, lastAt = {}, told = {};  // told: how often I have already spoken for someone
    var queue = [], who = null, freeAt = 32 + Math.floor(rand() * 16);

    function place(midi) { while (midi < LO) midi += 12; while (midi > HI) midi -= 12; return midi; }
    function listen(air) {
      air.heard.forEach(function (n) {
        if (n.start !== air.t - 1 || n.from === 'h') return;
        var p = phrases[n.from];
        // a rest of a bar and a half starts a new phrase; the old one is let go
        if (!p || n.start - p[p.length - 1].start > 24) p = phrases[n.from] = [];
        if (p.length && p[p.length - 1].start === n.start) { // a chord: keep its top
          if (n.midi > p[p.length - 1].midi) p[p.length - 1] = n;
        } else p.push(n);
        if (p.length > 5) p.shift();
        if (who === n.from) { queue = []; who = null; freeAt = air.t + 12; } // welcome back
        lastAt[n.from] = air.t;
        told[n.from] = 0;
      });
    }
    function choose(air) {
      var best = null, most = 0;
      OTHERS.forEach(function (l) {
        if (!phrases[l]) return;
        var gone = air.t - lastAt[l];
        var patience = 36 * (1 + (told[l] || 0));  // each telling makes the next one later
        if (gone > patience && gone / patience > most) { most = gone / patience; best = l; }
      });
      return best;
    }
    return function (air) {
      listen(air);
      if (!queue.length && air.t >= freeAt && air.step % 4 === 0) {
        var l = choose(air);
        if (l) {
          var p = phrases[l], stretch = 1.5 + 0.5 * (told[l] || 0), at = air.t;
          who = l;
          p.forEach(function (n, i) {
            if (i) at += Math.max(2, Math.min(12, Math.round((n.start - p[i - 1].start) * stretch)));
            queue.push({ at: at, midi: n.midi, dur: Math.max(4, Math.min(20, Math.round(n.dur * stretch))),
              vel: Math.max(0.16, n.vel * 0.6 / (1 + 0.4 * (told[l] || 0))) });
          });
          told[l] = (told[l] || 0) + 1;
        } else if (air.t - freeAt > 48 && air.density(16) < 3) {
          // nobody missing and hardly anyone talking: one tone, to say the room is still open
          queue.push({ at: air.t, midi: LO + Math.floor(rand() * 12), dur: 16, vel: 0.22 });
        }
      }
      if (queue.length && queue[0].at <= air.t) {
        var q = queue.shift(), out = { midi: air.fit(place(q.midi)), dur: q.dur, vel: q.vel };
        if (out.midi < LO) out.midi += 12;
        if (who) out.because = who;
        if (!queue.length) { who = null; freeAt = air.t + 28 + Math.floor(rand() * 16); }
        return out;
      }
      return null;
    };
  }
};
