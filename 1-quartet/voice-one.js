// Soprano. Each bar is a list of [duration, midi|null for rest]; expanded to the shared note format below.
(function (root) {
  root.VOICES = root.VOICES || {};
  var D4=62,E4=64,F4=65,G4=67,A4=69,Bb4=70,B4=71,C5=72,Cs5=73,D5=74,Eb5=75,E5=76,F5=77,G5=79,A5=81,r=null;
  var bars = [
    // A: the theme
    [[1,A4],[1.5,D5],[.5,E5],[1,F5]], [[1.5,E5],[.5,D5],[2,C5]], [[1,D5],[1,A4],[1,F4],[1,A4]], [[3,B4],[1,r]],
    [[1,A4],[1.5,D5],[.5,E5],[1,F5]], [[1.5,A5],[.5,G5],[1,F5],[1,C5]], [[1.5,E5],[.5,D5],[1,C5],[1,E5]], [[3,D5],[1,r]],
    // B: the same rise, warmed up in F
    [[2,C5],[1,A4],[1,C5]], [[2,G5],[1,E5],[1,C5]], [[1.5,D5],[.5,E5],[1,F5],[1,D5]], [[3,C5],[1,r]],
    [[1,Bb4],[1,D5],[2,G5]], [[1.5,E5],[.5,F5],[1,G5],[1,E5]], [[2,A5],[1,F5],[1,C5]], [[3,Cs5],[1,r]],
    // C: only a long way down
    [[2,r],[2,A5]], [[3,G5],[1,r]], [[2,r],[2,F5]], [[3,Eb5],[1,r]],
    [[2,D5],[2,Bb4]], [[3,A4],[1,r]], [[2,G4],[2,E4]], [[4,r]],
    // A': the theme again, bent toward the close
    [[1,A4],[1.5,D5],[.5,E5],[1,F5]], [[1.5,E5],[.5,D5],[2,C5]], [[1,D5],[1,A4],[1,F4],[1,A4]], [[3,B4],[1,r]],
    [[1,A4],[1.5,D5],[.5,E5],[1,F5]], [[1.5,G5],[.5,F5],[1,D5],[1,B4]], [[2,Cs5],[1,E5],[1,Cs5]], [[4,D5]]
  ];
  var level = function (b) { return b<8 ? .68 : b<16 ? .76 : b<24 ? .5 : b<28 ? .62 : .72; };
  var notes = [];
  bars.forEach(function (bar, b) {
    var t = b * 4;
    bar.forEach(function (n) { if (n[1] !== null) notes.push([t, n[0], n[1], level(b)]); t += n[0]; });
  });
  root.VOICES.one = {
    name: "one", part: "soprano", color: "#c8553d", notes: notes,
    margin: [
      [1, "I went first, so everything after this is an answer. That is not the same as being in charge."],
      [4, "B natural. It is the only bright note in the phrase and I hold it for three beats."],
      [6, "The top of my range already, in bar 6. I had not planned to go so high so soon."],
      [16, "One semitone up, C to C sharp, and the warm part is over. I think I end it."],
      [17, "I arrive late. From here to bar 23 I only go down."],
      [23, "Lowest note I have. Then I stop, because bar 24 was asked for."],
      [25, "The same four notes as bar 1. I changed nothing. If it sounds different, that is the other three."],
      [32, "No third in the chord: neither major nor minor. We left it undecided on purpose."]
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
