/* c - carries back what was said quietly.
   When the room leaves a gap, it takes a phrase from whoever has been least heard, some bars late,
   lowers it into its own register and says it slower. In a crowd it waits. With nobody to quote, it
   gives one low note now and then, to find out whether anyone is there. */
(globalThis.SwarmParts = globalThis.SwarmParts || {}).c = {
  name: 'the late reply',
  create: function (rand) {
    var queue = [], restUntil = 24, lastQuoted = null;
    function inRegister(m) { while (m > 60) m -= 12; while (m < 48) m += 12; return m; }
    return function (air) {
      if (queue.length) {
        var q = queue[0];
        if (air.t < q.at) return null;
        // someone loud came in: hold the rest of the phrase, do not talk over them
        if (air.density(4) - air.density(4, 'c') >= 5) { queue.forEach(function (n) { n.at += 4; }); return null; }
        queue.shift();
        if (!queue.length) restUntil = air.t + q.dur + 14 + Math.floor(rand() * 18);
        return { midi: air.fit(q.midi), vel: q.vel, dur: q.dur, because: q.from };
      }
      if (air.t < restUntil || air.step % 2 || air.phase > 0.985) return null;
      var others = air.heard.filter(function (n) { return n.from !== 'c'; });
      if (!others.length) {
        restUntil = air.t + 48;
        return { midi: air.fit(50), vel: 0.4, dur: 16 };
      }
      if (air.density(6) - air.density(6, 'c') > 3) return null; // wait for a gap

      // presence = how much of the last 8 bars each voice took; the smallest one is quoted
      var presence = {};
      others.forEach(function (n) { presence[n.from] = (presence[n.from] || 0) + n.vel * Math.sqrt(n.dur); });
      var who = Object.keys(presence).sort(function (x, y) { return presence[x] - presence[y] || (x < y ? -1 : 1); });
      if (who.length > 1 && who[0] === lastQuoted) who.shift(); // not the same one twice running
      var from = who[0], said = air.by(from).filter(function (n) { return n.start <= air.t - 16; });
      if (!said.length) return null;
      lastQuoted = from;
      var i = Math.floor(rand() * said.length), phrase = [said[i]];
      while (phrase.length < 4 && ++i < said.length && said[i].start - phrase[phrase.length - 1].start <= 12)
        if (said[i].start > phrase[phrase.length - 1].start) phrase.push(said[i]);
      var at = air.t;
      queue = phrase.map(function (n, k) {
        var gap = k + 1 < phrase.length ? Math.max(2, Math.min(12, Math.round((phrase[k + 1].start - n.start) * 1.5))) : 10;
        var note = { at: at, midi: inRegister(n.midi), vel: Math.max(0.3, Math.min(0.62, n.vel * 0.9)), dur: gap + 2, from: from };
        at += gap;
        return note;
      });
      return null;
    };
  }
};
