// three, blind: written without opening any other blind file.
// One A, struck on beats 0, 2, 5, 10, 17, 28: the gaps are 2, 3, 5, 7, 11, and the last leaves four beats, exactly the end.
(function (root) {
  root.BLIND = root.BLIND || {};
  const A = 57;
  root.BLIND.three = {
    name: 'three', part: 'tenor', color: '#2f6f73',
    notes: [
      [0, 1.5, A, .6],
      [2, 1, A, .6], [3, 1.5, 64, .45],
      [5, 1, A, .6], [6, 1, 64, .45], [7, 2, 66, .45],
      [10, 1, A, .62], [11, 1, 64, .47], [12, 1, 66, .47], [13, 3, 71, .5],
      [17, 1, A, .64], [18, 1, 64, .5], [19, 1, 66, .5], [20, 1, 71, .52], [21, 4, 69, .5],
      [28, 4, A, .55]
    ],
    margin: [
      [1, 'I cannot hear anyone, so I knock. One A.'],
      [2, 'The same A, and one more note after it each time, as if someone had answered.'],
      [5, 'The waits are 2, 3, 5, 7 and 11 beats. I needed a rule, since I had no company.'],
      [7, 'The longest wait. If this sounds full, that is the others, and I did not know.'],
      [8, 'One A again. I end where I knocked.']
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
