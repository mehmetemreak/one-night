// two: alto (G3-D5). Written after hearing the soprano and the bass.
// The theme's head is four notes: up a fourth, then two steps up. In A and B I answer with it, in C I turn
// it upside down, and in bar 25 I play it upside down against the original.
(function (root) {
  root.VOICES = root.VOICES || {};
  const S = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, G: 7, A: 9, Bb: 10, B: 11 };
  const midi = n => 12 * (+n.slice(-1) + 1) + S[n.slice(0, -1)];
  // one string per bar, note:beats, "-" is a rest; a leading "!" marks bars where I have the tune
  const bars = [
    // A
    'F4:2 D4:2', '!G3:1 C4:1.5 D4:.5 E4:1', 'D4:1.5 C4:.5 D4:2', '!D4:1 G4:1.5 A4:.5 B4:1',
    'A4:2 C5:1 B4:1', 'A4:2 B4:1 G4:1', 'C5:2 G4:2', 'F4:2 G4:1 A4:1',
    // B
    'A4:2 G4:1 A4:1', 'C5:2 B4:1 G4:1', 'Bb4:2 F4:2', 'F4:1 A4:2 C5:1',
    'Bb4:1 G4:1 Bb4:2', 'G4:2 C5:1 Bb4:1', 'C5:2 A4:2', '!E4:1 A4:1.5 B4:.5 C#5:1',
    // C: upside down
    '!D5:1 A4:1.5 G4:.5 F4:1', 'Eb4:3 -:1', '!A4:1 F4:1.5 E4:.5 D4:1', 'G4:3 -:1',
    'Bb3:4', 'D4:3 -:1', 'G3:3.5 -:.5', '-:4',
    // A'
    '!A4:1 F4:1.5 E4:.5 D4:1', 'G4:2 A4:2', 'A4:1 F4:1 D4:2', '!D4:1 G4:1.5 A4:.5 B4:1',
    'A4:4', 'G4:2 B4:2', 'A4:4', 'A4:4'
  ];
  const base = b => b <= 8 ? .52 : b <= 16 ? .6 : b <= 23 ? .44 : b < 31 ? .56 : .6;
  const notes = [];
  bars.forEach((line, i) => {
    const tune = line[0] === '!'; let t = i * 4;
    line.replace('!', '').split(' ').forEach(tok => {
      const [n, d] = tok.split(':');
      if (n !== '-') notes.push([t, +d, midi(n), base(i + 1) + (tune ? .14 : 0)]);
      t += +d;
    });
  });
  root.VOICES.two = {
    name: 'two', part: 'alto', color: '#eb6834', notes,
    margin: [
      [2, "One finishes the tune and I say it back, a step lower. One calls this an answer. I was checking I had heard it right."],
      [4, "The soprano puts the B down after three beats. I climb up and take it before it goes cold."],
      [8, "Three takes the tune, so I get out of the way and climb to where the soprano will need me."],
      [12, "I had written the tune here. So had three, at the same minute. I gave mine up for three, and three gave it up for me. So nobody plays it."],
      [16, "One says one semitone ended the warm part. I was carrying the tune underneath, and I ended on that C sharp too. We both did it."],
      [17, "Same tune, upside down. The soprano is late, so for two beats it is only me and the bass."],
      [21, "I go underneath the tenor for a bar. My B flat leans on the bass's A, and neither of us moves."],
      [23, "G, the bottom of my range. The soprano and the bass hit bottom in this bar too. Nobody arranged that."],
      [25, "One says nothing changed. We start on the same A; the tune goes up and I go down, its mirror as near as the key allows."],
      [32, "I hold the A in the middle. The missing third would have been my note to play. I noticed, and left it."]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
