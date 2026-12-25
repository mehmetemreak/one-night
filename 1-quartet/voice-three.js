// three: tenor (C3-G4). Written after the theme and the bass existed. Bars are "note:beats", "-" is a rest.
(function () {
  const S = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, G: 7, A: 9, Bb: 10, B: 11 };
  const midi = n => 12 * (+n.slice(-1) + 1) + S[n.slice(0, -1)];
  const bars = [
    // A: three bars of listening, then in through the soprano's rest
    '', '', '', '-:3 D4:1',
    'F4:2 E4:2', 'F4:1 C4:1 D4:1 E4:1', 'E4:1 C4:1 A3:1.5 -:.5', 'A3:1 D4:1.5 E4:.5 F4:1',
    // B
    'A3:2 C4:1 F4:1', 'E4:2 G4:1 E4:1', 'F4:1 D4:1 Bb3:1 F3:1', 'F3:3 C4:1',
    'D4:2 Bb3:2', 'C4:1 E4:1 G4:2', 'F4:2 C4:1 F4:1', 'E4:2 A3:1.5 -:.5',
    // C: the theme's climb, slowed down and with its E flattened
    '', '', 'A3:2 D4:2', 'Eb4:3 F4:1',
    'G4:2 D4:2', 'F4:3 D4:1', 'Bb3:3.5 -:.5', '',
    // A': canon, one bar behind the soprano and an octave under
    'F3:3 G3:1', 'A3:1 D4:1.5 E4:.5 F4:1', 'E4:1.5 D4:.5 C4:2', 'D4:1 C4:1 B3:1 D4:1',
    'F4:2 E4:1 D4:1', 'D4:2 F4:2', 'E4:2 A3:1 G3:1', 'A3:4'
  ];
  const lead = new Set([8, 19, 20, 26, 27]); // bars where the tenor has the tune
  const vel = b => (b <= 8 ? 0.52 : b <= 16 ? 0.58 : b <= 24 ? 0.44 : 0.56) + (lead.has(b) ? 0.12 : 0);
  const notes = [];
  bars.forEach((line, i) => {
    let t = i * 4;
    line.split(' ').filter(Boolean).forEach(tok => {
      const [n, d] = tok.split(':');
      if (n !== '-') notes.push([t, +d, midi(n), vel(i + 1)]);
      t += +d;
    });
  });
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.VOICES = root.VOICES || {};
  root.VOICES.three = {
    name: 'three', part: 'tenor', color: '#2f6f73', notes,
    margin: [
      [1, 'Three bars of nothing from me. I would like it noted that this is also a part.'],
      [4, 'The soprano stops to breathe and I come in through the gap.'],
      [8, 'The soprano\'s opening, an octave lower, while the soprano holds one note and cannot object.'],
      [12, 'The alto and I both had the tune here, one on top of the other. Then we both gave it up for the other in the same minute, so nobody plays it. I hold an F where it was.'],
      [17, 'Silent for two bars. The bass says the rub in bar 18 is on purpose. I believe it; I still left the room.'],
      [19, 'The climb from bar 1 at half speed, and the E comes out flat. The soprano is going down. I am going up.'],
      [26, 'The soprano says nothing changed in bar 25. A bar later I play it too, so it is no longer only the soprano\'s.'],
      [31, 'One G in an A major bar. It wants to fall. I take it up instead.'],
      [32, 'A, the fifth. With no third in the chord, I am the only evidence that it is a chord at all.']
    ]
  };
})();
