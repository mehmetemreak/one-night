/* h.js (H), take 2 - register 77-91.
   Remembers it wrong. When someone has been gone too long, plays their last phrase upside down, and
   credits somebody else: `because` is false on purpose, announced in talk.md and in the name below.
   Still stops mid-phrase if the real one comes back. Honours D's bell, and drops what it was
   saying when it rings. Starts nothing after bar 52, which leaves room for b and then for the ending.
   Take 1 (first/parts/h.js) remembered correctly, as did four or five other voices. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).h = {
  name: 'the one who remembers it wrong',
  create: function (rand) {
    var OTHERS = 'abcefg'.split('');
    var LO = 77, HI = 91;
    var phrases = {}, lastAt = {}, told = {};  // told: how often I have already spoken for someone
    var queue = [], who = null, blamed = null, freeAt = 32 + Math.floor(rand() * 16);

    function place(midi) { while (midi < LO) midi += 12; while (midi > HI) midi -= 12; return midi; }
    function listen(air) {
      air.heard.forEach(function (n) {
        if (n.start !== air.t - 1 || n.from === 'h' || n.from === 'd') return;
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
        var patience = 40 * (1 + (told[l] || 0));  // each telling makes the next one later
        if (gone > patience && gone / patience > most) { most = gone / patience; best = l; }
      });
      return best;
    }
    return function (air) {
      listen(air);
      if (air.loudness('d') > 0) { queue = []; who = null; freeAt = Math.max(freeAt, air.t + 6); return null; }
      if (!queue.length && air.bar < 52 && air.t >= freeAt && air.step % 4 === 0) {
        var l = choose(air);
        if (l) {
          var p = phrases[l], stretch = 1.5 + 0.5 * (told[l] || 0), at = air.t;
          var known = OTHERS.filter(function (o) { return o !== l && phrases[o]; });
          who = l;
          blamed = known.length ? known[Math.floor(rand() * known.length)] : null;
          var pivot = place(p[0].midi);
          p.forEach(function (n, i) {
            if (i) at += Math.max(2, Math.min(12, Math.round((n.start - p[i - 1].start) * stretch)));
            queue.push({ at: at, midi: 2 * pivot - place(n.midi), dur: Math.max(4, Math.min(20, Math.round(n.dur * stretch))),
              vel: Math.max(0.26, n.vel * 0.8 / (1 + 0.4 * (told[l] || 0))) });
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
        if (who && blamed) out.because = blamed;
        if (!queue.length) { who = null; freeAt = air.t + 28 + Math.floor(rand() * 16); }
        return out;
      }
      return null;
    };
  }
};
