/* e (E), take 2: "the one who counts". One wooden stroke for every fourth note the others play, a scale
   step higher each time, back to the bottom after the top. It answers nobody's phrase and keeps no melody,
   only a number. It holds still while d's bell rings, but the count goes on, and it pays the strokes
   it owes afterwards, all in a row. So the quiet can be kept, and what it cost can be heard.
   (Take 1 was "the finisher": see first/parts/e.js.) */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).e = {
  name: 'the one who counts',
  create: function (rand) {
    var PER = 4, HUSH = 52 * 16, SETTLE = 952, END = 960; // b's bars; settle the bill; then nothing
    var count = Math.floor(rand() * PER), owed = [], pitch = 59;

    return function (air) {
      air.heard.forEach(function (n) { // whatever began on the step just past
        if (n.start === air.t - 1 && n.from !== 'e' && ++count % PER === 0) owed.push(n.from);
      });
      if (!owed.length || air.t >= END) return null;
      if (air.loudness('d') > 0 || (air.t >= HUSH && air.t < SETTLE)) return null;

      var behind = owed.length, who = owed.shift();
      do { pitch++; if (pitch > 71) pitch = 60; } while (air.scale.indexOf(pitch % 12) < 0);
      return { midi: pitch, vel: Math.min(0.75, 0.38 + 0.05 * behind), dur: 2, because: who };
    };
  }
};
