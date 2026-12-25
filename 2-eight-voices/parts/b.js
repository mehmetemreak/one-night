/* b, take 2 - remembers only the beginning.
   Why changed: in take 1 b was one of five nearly identical voices (see first/parts/b.js, FIRST-RUN.md).
   b keeps the first eight bars that anybody plays and then says nothing for most of the piece. At bar 52
   it plays them back: same pitches, same rhythm, same speed, all voices at once in b's one timbre.
   It does not adjust the notes to the scale, which has moved on since; where they rub, that is the distance
   travelled. If fewer than eight bars were ever played, b plays what there was. After bar 60 it is silent. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).b = {
  name: 'remembers only the beginning',
  create: function () {
    var SPAN = 128, RETURN = 816, END = 944;
    var opening = [], first = -1, seen = -1;
    return function (air) {
      if (first < 0 || air.t <= first + SPAN) {
        air.heard.forEach(function (n) {
          if (n.start <= seen || n.from === 'b') return;
          if (first < 0) first = n.start;
          if (n.start < first + SPAN) opening.push(n);
        });
        seen = air.t - 1;
      }
      if (air.t < RETURN || air.t >= END || first < 0) return null;
      var at = first + air.t - RETURN;
      return opening.filter(function (n) { return n.start === at; }).map(function (n) {
        return { midi: n.midi, vel: Math.max(0.2, n.vel * 0.85), dur: Math.min(n.dur, 960 - air.t), because: n.from };
      });
    };
  }
};
