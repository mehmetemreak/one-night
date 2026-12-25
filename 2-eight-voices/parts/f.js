/* parts/f.js (F) - the one who remembers.
   It learns each player's most recent phrase. While everyone is present it says almost nothing: now and
   then, faintly, the note of the scale that nobody has played lately. When a player it has met goes quiet,
   it plays that player's last phrase back, slower and in F's own range, once per absence, and breaks off if they return.
   Take 2: a player only counts as gone after being silent longer than they ever have been before, so f no
   longer mourns people who are only breathing (first/parts/f.js did, constantly).
   It keeps quiet while d's bell rings, and time spent keeping quiet for the bell is not held against anyone.
   So if you mute somebody halfway through, listen here. (Mute them before the start and F never met them.) */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).f = {
  name: 'the one who remembers',
  create: function (rand) {
    var LOW = 57, HIGH = 68;
    var others = ['a', 'b', 'c', 'e', 'g', 'h']; // not d: a bell between strokes is not missing
    var clock = 0;                   // steps so far in which the bell was not asking for silence
    var PHRASE = 6, GONE = 24;       // notes remembered; steps of silence that could be an absence
    var habit = {};                  // the longest rest each player has come back from so far
    var phrase = {}, lastSeen = {}, seenClock = {}, mourned = {};
    var line = null, forWhom = null, wait = 0, idleAt = 40 + Math.floor(rand() * 24);

    function fold(m) { while (m > HIGH) m -= 12; while (m < LOW) m += 12; return m; }

    function learn(air) {
      others.forEach(function (l) {
        air.by(l).forEach(function (n) {
          if (n.start <= (lastSeen[l] === undefined ? -1 : lastSeen[l])) return;
          var p = phrase[l] || (phrase[l] = []);
          // chords: keep one note per moment, the first one
          if (p.length && p[p.length - 1].start === n.start) return;
          p.push({ midi: n.midi, start: n.start, dur: n.dur });
          if (p.length > PHRASE) p.shift();
        });
        var b = air.last(l);
        if (b && b.start !== lastSeen[l]) {
          if (lastSeen[l] !== undefined) habit[l] = Math.max(habit[l] || 0, clock - seenClock[l]);
          lastSeen[l] = b.start; seenClock[l] = clock; mourned[l] = false;
        }
      });
    }

    function longestGone(air) {
      var best = null;
      others.forEach(function (l) {
        if (lastSeen[l] === undefined || mourned[l] || clock - seenClock[l] <= Math.max(GONE, habit[l] || 0)) return;
        if (best === null || lastSeen[l] < lastSeen[best]) best = l;
      });
      return best;
    }

    // the remembered phrase at about half speed, each gap kept between 3 and 12 steps
    function remember(l) {
      var p = phrase[l];
      return p.map(function (n, i) {
        var gap = i + 1 < p.length ? (p[i + 1].start - n.start) * 2 : 12;
        gap = Math.max(3, Math.min(12, gap));
        return { midi: fold(n.midi), gap: gap, vel: 0.52 - 0.05 * i };
      });
    }

    function forgottenNote(air) {
      var latest = {};
      air.heard.forEach(function (n) { latest[n.midi % 12] = n.start; });
      var pick = null, age = -1;
      air.scale.forEach(function (pc) {
        var a = latest[pc] === undefined ? 1e6 : air.t - latest[pc];
        if (a > age) { age = a; pick = pc; }
      });
      return fold(pick + 60);
    }

    return function (air) {
      learn(air);
      if (air.loudness('d') > 0) return null;
      clock++;
      if (wait > 0) { wait--; return null; }

      if (line && lastSeen[forWhom] !== undefined && !mourned[forWhom]) {
        line = null;                 // they came back: stop speaking for them
        wait = 4;
        return null;
      }
      if (!line) {
        if (air.t % 2 || air.bar >= 60) return null; // near the end, start nothing new (C asked)
        var l = longestGone(air);
        if (l) { forWhom = l; line = remember(l); mourned[l] = true; }
      }
      if (line) {
        var n = line.shift();
        if (!line.length) { line = null; wait = n.gap + 8; } else wait = n.gap - 1;
        return { midi: air.fit(n.midi), vel: n.vel, dur: n.gap + 1, because: forWhom };
      }
      if (air.t >= idleAt && air.bar < 52 && air.t % 8 === 4) {
        idleAt = air.t + 32 + Math.floor(rand() * 32);
        return { midi: forgottenNote(air), vel: 0.3, dur: 12 };
      }
      return null;
    };
  }
};
