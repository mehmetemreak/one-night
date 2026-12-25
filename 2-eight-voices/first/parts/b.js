/* b - the one who remembers.
   Says nothing while everyone is here. When a voice has gone quiet, b plays back the last thing it
   said: slower, softer, an octave or more away. Each telling loses a note. If the voice returns,
   b stops mid-phrase. At the very end b calls the roll: one note for each voice it ever heard.
   b's memory is longer than the air's (8 bars), so a voice muted halfway through the piece is
   remembered until there is nothing left of it. Register 72-84. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).b = {
  name: 'the one who remembers',
  create: function (rand) {
    var OTHERS = ['a', 'c', 'd', 'e', 'f', 'g', 'h'];
    var kept = {};                 // letter -> { phrase: [notes], last: step, tellings: n }
    var seen = -1;                 // start of the latest note already taken in
    var telling = null;            // { of, queue: [{at, midi, vel, dur}] }
    var restUntil = 24;
    var patience = {};
    OTHERS.forEach(function (l) { patience[l] = 26 + Math.floor(rand() * 20); });

    function intoRegister(m) { while (m < 72) m += 12; while (m > 84) m -= 12; return m; }

    function listen(air) {
      air.heard.forEach(function (n) {
        if (n.start <= seen || n.from === 'b') return;
        var k = kept[n.from];
        // a gap of more than a bar begins a new phrase, and wipes the wear off the old one
        if (!k || n.start - k.last > 16) k = kept[n.from] = { phrase: [], last: n.start, tellings: 0 };
        var p = k.phrase, prev = p[p.length - 1];
        if (prev && prev.start === n.start) { if (n.midi > prev.midi) p[p.length - 1] = n; }
        else p.push(n);
        if (p.length > 5) p.shift();
        k.last = n.start;
      });
      seen = air.t - 1;
    }

    function begin(air) {
      var who = null, gone = 0;
      OTHERS.forEach(function (l) {
        var k = kept[l];
        if (!k || !k.phrase.length) return;
        var away = air.t - k.last;
        if (away > patience[l] * (1 + k.tellings) && away > gone) { gone = away; who = l; }
      });
      if (!who) return;
      var k = kept[who], t0 = k.phrase[0].start, slow = 1.5 + 0.5 * Math.min(2, k.tellings);
      telling = { of: who, queue: k.phrase.map(function (n) {
        return { at: air.t + Math.round((n.start - t0) * slow), midi: intoRegister(n.midi),
          vel: Math.max(0.16, 0.44 * (0.6 + 0.4 * n.vel) * Math.pow(0.8, k.tellings)),
          dur: Math.max(3, Math.min(14, Math.round(n.dur * slow))) };
      }) };
      k.phrase.splice(Math.floor(rand() * k.phrase.length), 1); // what this telling costs
      k.tellings++;
    }

    return function (air) {
      listen(air);
      var left = air.steps - air.t;

      if (left <= 72) { // the roll call, longest absent first
        if (left === 72) {
          telling = null;
          var roll = OTHERS.filter(function (l) { return kept[l]; })
            .sort(function (x, y) { return kept[x].last - kept[y].last; });
          telling = { of: null, queue: roll.map(function (l, i) {
            var p = kept[l].phrase, n = p[p.length - 1];
            return { at: air.t + i * 8, midi: n ? intoRegister(n.midi) : 72, vel: 0.42 - i * 0.03, dur: 14, of: l };
          }) };
        }
      } else if (telling && telling.of && air.since(telling.of) <= 2) { // it came back: stop, let it speak
        telling = null; restUntil = air.t + 10;
      } else if (!telling && air.t >= restUntil && air.step % 2 === 0) {
        begin(air);
      }

      if (!telling) return null;
      var q = telling.queue;
      if (!q.length) { telling = null; restUntil = air.t + 12 + Math.floor(rand() * 14); return null; }
      if (air.t < q[0].at) return null;
      var n = q.shift();
      return { midi: Math.max(72, Math.min(84, air.fit(n.midi))), vel: n.vel, dur: n.dur, because: n.of || telling.of };
    };
  }
};
