// one, blind: 32 beats at 60 bpm. Written without opening anyone else's blind file.
// One four-note call, repeated; every time round it loses its last note, and the silence grows.
(function (root) {
  root.BLIND = root.BLIND || {};
  var call = [[0, 1, 68], [1, 1.5, 73], [2.5, .5, 71], [3, 3, 76]]; // G#4 C#5 B4 E5
  var notes = [];
  [[2, 4], [10, 3], [18, 2], [26, 1]].forEach(function (p, i) {
    call.slice(0, p[1]).forEach(function (n, k) {
      var last = k === p[1] - 1;
      notes.push([p[0] + n[0], last ? 3 : n[1], n[2], .62 - i * .06]);
    });
  });
  root.BLIND.one = {
    name: "one", part: "soprano", notes: notes,
    margin: [
      [1, "I can't hear anyone, so I wait two beats, in case someone is already talking."],
      [3, "Same call, one note shorter. I leave the gap for an answer I won't know about."],
      [5, "Two notes. I picked a key far from D, guessing the others might drift back there."],
      [7, "One note. It was the first thing I said."]
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
