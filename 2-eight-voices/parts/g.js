/* g, take 2 - "the one who goes first"
   In take 1 all eight of us answered and nobody said anything to be answered. So g gives up remembering
   and brings a tune of its own, made from the seed and taken from no one. It speaks before anyone else has.
   Each time it comes round the tune is one note longer, louder and quicker, to a peak near bar 44.
   Others matter to it in two ways only: it speaks when the room is awake (not when it is empty), and the
   tune sets off from the note the loudest player is holding. After the peak: its first note, once. Then nothing.
   The version that remembered is in first/parts/g.js. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).g = {
  name: 'the one who goes first',
  create: function (rand) {
    var LOW = 43, HIGH = 55, PEAK = 44 * 16, FULL = 9;
    // the tune: moves in scale steps, with a rhythm; no part of it is heard from anybody
    var moves = [0], rhythm = [], MOVES = [1, 1, 2, -1, -1, -2, 3, 4, -3], RHYTHM = [1, 2, 2, 3, 1, 4, 3];
    for (var i = 0; i < FULL; i++) {
      var next = MOVES[Math.floor(rand() * MOVES.length)], here = moves[i];
      if (Math.abs(here + next) > 5) next = -next;
      moves.push(here + next);
      rhythm.push(RHYTHM[Math.floor(rand() * RHYTHM.length)]);
    }
    var queue = [], said = 0, nextAt = 4, farewell = false;

    function fold(m) { while (m < LOW) m += 12; while (m > HIGH) m -= 12; return m; }
    function climb(air, midi, steps) { // walk along the scale; may leave the home register by a fifth
      var d = steps < 0 ? -1 : 1, n = Math.abs(steps);
      while (n > 0) { midi += d; if (air.fit(midi) === midi) n--; }
      return Math.max(38, Math.min(62, midi));
    }

    return function (air) {
      var t = air.t;
      if (air.loudness('d') > 0) { // d's bell asks for silence: g holds the tune where it is, then goes on from there
        queue.forEach(function (q) { q.at++; });
        return null;
      }
      if (queue.length) {
        if (queue[0].at > t) return null;
        var q = queue.shift();
        var out = { midi: climb(air, q.root, q.move), vel: q.vel, dur: q.dur };
        if (q.because) out.because = q.because;
        return out;
      }
      if (farewell || t < nextAt) return null;

      if (t > PEAK + 32) { // the first note again, alone, in a gap
        if (t < 49 * 16 || (air.density(4) > 0 && t < 51 * 16)) return null;
        farewell = true;
        return { midi: fold(air.fit(50)), vel: 0.4, dur: 20 };
      }
      if (said && air.density(12) - air.density(12, 'g') < 2 && t < nextAt + 48) return null; // wait for company

      var loud = null;
      air.sounding.forEach(function (n) { if (n.from !== 'g' && (!loud || n.vel > loud.vel)) loud = n; });
      var root = fold(air.fit(loud ? loud.midi : 50));
      var rise = Math.min(1, t / PEAK), count = Math.min(FULL, 1 + said), at = t;
      var stretch = rise < 0.5 ? 2 : 1;
      for (var k = 0; k < count; k++) {
        var gap = k === count - 1 ? 8 : rhythm[k] * stretch;
        queue.push({ at: at, root: root, move: moves[k], vel: 0.35 + 0.4 * rise + (k === 0 ? 0.08 : 0),
          dur: Math.max(2, gap), because: k === 0 && loud ? loud.from : null });
        at += gap;
      }
      said++;
      nextAt = at + Math.round(44 - 30 * rise);
      var first = queue.shift();
      return { midi: climb(air, first.root, first.move), vel: first.vel, dur: first.dur, because: first.because || undefined };
    };
  }
};
