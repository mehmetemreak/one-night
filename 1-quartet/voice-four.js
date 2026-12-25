// four: bass (E2-C4). Written before the theme existed, on three's skeleton.
(function () {
  const S = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, G: 7, A: 9, Bb: 10, B: 11 };
  const midi = n => 12 * (+n.slice(-1) + 1) + S[n.slice(0, -1)];
  // one string per bar: note:beats ("-" is a rest)
  const bars = [
    // A
    'D3:3 A2:1', 'C3:2 G2:2', 'D3:2 A3:1 F3:1', 'G3:3 F3:1',
    'D3:2 A2:1 G2:1', 'F2:3 G2:1', 'A2:2 E3:1 C3:1', 'D3:4',
    // B
    'F3:2 E3:1 D3:1', 'C3:2 D3:1 C3:1', 'Bb2:2 D3:2', 'F2:2 A2:2',
    'G2:1 Bb2:1 D3:2', 'C3:2 Bb2:2', 'A2:2 C3:2', 'A2:1 B2:1 C#3:1 E3:1',
    // C (bar 17's D runs through bar 18)
    'D3:8', '', 'D3:2 -:2', 'Eb3:2 Bb2:2',
    'G2:3 A2:1', 'A2:4', 'E2:3 G2:1', 'A2:.5 B2:.5 C#3:1 E3:.5 G3:.5 E3:.5 C#3:.5',
    // A'
    'D3:3 A2:1', 'C3:2 G2:2', 'D3:2 A3:2', 'G3:3 F3:1',
    'D3:2 C3:2', 'B2:2 G2:2', 'A2:3 A2:1', 'D3:4'
  ];
  const vel = b => b <= 8 ? 0.62 : b <= 16 ? 0.7 : b <= 23 ? 0.45 : b === 24 ? 0.6 : b < 31 ? 0.66 : 0.55;
  const notes = [];
  bars.forEach((line, i) => {
    let t = i * 4;
    line.split(' ').filter(Boolean).forEach((tok, k) => {
      const [n, d] = tok.split(':');
      if (n !== '-') notes.push([t, +d, midi(n), Math.min(1, vel(i + 1) + (k === 0 ? 0.06 : 0))]);
      t += +d;
    });
  });
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.VOICES = root.VOICES || {};
  root.VOICES.four = {
    name: 'four', part: 'bass', color: '#7a4b2a', notes,
    margin: [
      [1, 'I wrote this before anyone had a tune. A floor can go in first.'],
      [6, 'Down to the F, the lowest I go until bar 23.'],
      [9, 'F major. I walk down the stairs instead of jumping.'],
      [17, 'One D, held for two bars. In bar 18 the chord moves to E flat and I do not. The rub is on purpose.'],
      [23, 'Low E: the bottom of my range, and of the piece.'],
      [24, 'I asked for this bar alone, to walk us home.'],
      [27, 'Same leap as bar 3. In between I found out what it was for: I first went the same way as one, and three caught us.'],
      [32, 'Open D. I leave the third out, so nobody has to say whether it ended sad.']
    ]
  };
})();
