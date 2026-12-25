/* d.js (D), take 2 - the bell.
   In take 1 d was one of five voices that remembered whoever was missing (first/parts/d.js).
   Here it remembers nobody. A few times in the piece, when it has been crowded, it strikes one high
   note, and the length of that note is a request: be quiet until this has died away. Each request is
   longer than the one before; the last runs to the end of the piece.
   Nothing enforces it. Every other voice decides for itself whether to keep the quiet. */
(function (G) {
  'use strict';
  G.SwarmParts = G.SwarmParts || {};
  var ASK = [16, 24, 32, 44];                        // lengths of the first four requests, in steps
  var WINDOW = [[112, 208], [272, 384], [448, 576], [656, 784]]; // when each may come (steps)
  var LAST = 56;                                     // the final request ends with the piece

  G.SwarmParts.d = {
    name: 'the bell',
    create: function (rand) {
      var asked = 0, busiest = 0, note = 86 + Math.floor(rand() * 5);

      function strike(air, len) {
        var midi = air.fit(note);
        note = note > 91 ? note - 5 : note + 2;
        // the one it answers: whoever has been talking most in the last two bars
        var who = null, most = 0;
        ['a', 'b', 'c', 'e', 'f', 'g', 'h'].forEach(function (l) {
          var k = air.density(32, l);
          if (k > most) { most = k; who = l; }
        });
        return { midi: midi, vel: 0.5, dur: len, because: who };
      }

      return function (air) {
        var t = air.t;
        if (t === air.steps - LAST) return strike(air, LAST);
        if (asked >= ASK.length || t < WINDOW[asked][0] || t % 4) return null;
        // inside its window d waits for a crowd at least as big as the biggest it has met there;
        // it settles for less as the window closes, and asks at the end of it regardless
        var crowd = air.density(16), w = WINDOW[asked];
        busiest = Math.max(busiest - 0.25, crowd);
        if (t < w[1] && (t < w[0] + 32 || crowd < busiest)) return null;
        busiest = 0;
        return strike(air, ASK[asked++]);
      };
    }
  };
})(globalThis);
