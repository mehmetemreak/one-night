/* d.js (D) - the one who remembers.
   d has no material of its own. When a voice has been gone for a while, d plays that voice's last
   phrase once more, very high, slower and quieter, and names it. One remembrance per absence.
   If the voice comes back in the middle, d stops: there is nothing left to remember.
   If nobody is missing, d is silent. */
(function (G) {
  'use strict';
  G.SwarmParts = G.SwarmParts || {};
  var OTHERS = ['a', 'b', 'c', 'e', 'f', 'g', 'h'];
  var GONE = 20;      // steps of silence before someone counts as missing
  var LOW = 86;       // register 86-97

  G.SwarmParts.d = {
    create: function (rand) {
      var remembered = {};     // letter -> start step of the last note already remembered
      var current = null;      // { who, at, notes:[{off, midi, vel}] }
      var restUntil = 32;

      function up(midi) { while (midi < LOW) midi += 12; while (midi >= LOW + 12) midi -= 12; return midi; }

      function phrase(notes) { // the last run of notes with no long hole in it, at most four
        var out = [notes[notes.length - 1]];
        for (var i = notes.length - 2; i >= 0 && out.length < 4; i--) {
          if (notes[i].start === out[0].start) continue;
          if (out[0].start - notes[i].start > 8) break;
          out.unshift(notes[i]);
        }
        return out;
      }

      return function (air) {
        var t = air.t;
        if (current && air.last(current.who) && air.last(current.who).start > current.lastHeard) {
          current = null; restUntil = t + 8;            // they are back
        }
        if (!current && t >= restUntil) {
          var who = null, longest = GONE;
          OTHERS.forEach(function (l) {
            var s = air.since(l), n = air.last(l);
            if (n && remembered[l] !== n.start && s > longest) { longest = s; who = l; }
          });
          if (who) {
            var p = phrase(air.by(who)), last = p[p.length - 1].start;
            remembered[who] = last;
            var slow = rand() < 0.5 ? 1.5 : 2;
            current = { who: who, at: t, lastHeard: last, notes: p.map(function (n) {
              return { off: Math.round((n.start - p[0].start) * slow), midi: n.midi, vel: n.vel };
            }) };
          }
        }
        if (!current) return null;
        var out = null;
        if (t - current.at === current.notes[0].off) {
          var n = current.notes.shift(), end = !current.notes.length;
          var midi = air.fit(up(n.midi));
          out = { midi: midi, vel: Math.max(0.12, Math.min(0.42, n.vel * 0.6)), dur: end ? 20 : 8, because: current.who };
          if (end) { current = null; restUntil = t + 20; }
        }
        return out;
      };
    }
  };
})(globalThis);
