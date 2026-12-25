/* g - "the one who remembers"
   Keeps the last phrase of every other voice. When someone has been gone long enough, sings their
   phrase back in its own register, slower and quieter, and loses one note each time it does.
   If they return, it stops mid-phrase. If they never return, it eventually forgets them. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).g = {
  name: 'the one who remembers',
  create: function (rand) {
    var memory = {};      // letter -> {notes:[{midi,start}], left, told}
    var telling = null;   // {who, queue:[{at,midi,dur,vel}]}
    var restUntil = 24, seen = 0;
    var BREAK = 12, KEEP = 7;

    function fold(m) { while (m < 43) m += 12; while (m > 55) m -= 12; return m; }

    function listen(air) {
      air.heard.forEach(function (n) {
        if (n.from === 'g' || n.start < seen) return;
        var m = memory[n.from];
        var tail = m && m.notes[m.notes.length - 1];
        if (!m || n.start - tail.start > BREAK || m.told) {
          m = memory[n.from] = { notes: [], told: 0 };
          tail = null;
        }
        if (tail && tail.start === n.start) { if (n.midi > tail.midi) tail.midi = n.midi; }
        else m.notes.push({ midi: n.midi, start: n.start });
        if (m.notes.length > KEEP) m.notes.shift();
      });
      seen = air.t;
    }

    return function (air) {
      listen(air);
      var t = air.t;

      if (telling) {
        if (air.since(telling.who) <= 2) {          // they are back: no need to speak for them
          telling = null; restUntil = t + 16;
          return null;
        }
        if (telling.queue[0].at > t) return null;
        var n = telling.queue.shift(), who = telling.who;
        if (!telling.queue.length) { telling = null; restUntil = t + n.dur + 12 + Math.floor(rand() * 20); }
        return { midi: fold(air.fit(n.midi)), vel: n.vel, dur: n.dur, because: who };
      }

      if (t < restUntil || air.loudness() > 2.4) return null;
      // the longer I have waited, the shorter an absence I notice
      var patience = Math.max(10, 44 - (t - restUntil) / 2), gone = null, longest = patience;
      Object.keys(memory).forEach(function (l) {
        var m = memory[l], away = t - m.notes[m.notes.length - 1].start;
        if (m.notes.length > m.told && away > longest) { longest = away; gone = l; }
      });
      if (!gone) return null;

      var m = memory[gone], kept = m.notes.slice(m.told); // earliest notes go first
      m.told++;
      var vel = Math.max(0.22, 0.5 - 0.06 * m.told), at = t;
      telling = { who: gone, queue: kept.map(function (k, i) {
        var gap = i + 1 < kept.length ? Math.max(2, Math.round((kept[i + 1].start - k.start) * 1.5)) : 12;
        var q = { at: at, midi: k.midi, dur: gap + 2, vel: vel };
        at += gap;
        return q;
      }) };
      var first = telling.queue.shift();
      if (!telling.queue.length) { telling = null; restUntil = t + first.dur + 16; }
      return { midi: fold(air.fit(first.midi)), vel: first.vel, dur: first.dur, because: gone };
    };
  }
};
