// four, blind. Sealed: written without seeing any other blind part.
(function (root) {
  root.BLIND = root.BLIND || {};
  root.BLIND.four = {
    name: 'four',
    notes: [
      [0, 3, 43, .6], [3, 3, 50, .55], [6, 4, 55, .55], [10, 2, 57, .6], [12, 3, 59, .65], [15, 3, 62, .7],
      [18, 4, 64, .75], [22, 1, 62, .6], [23, 1, 59, .55], [24, 4, 55, .55], [28, 1, 50, .45], [29, 3, 43, .5]
    ],
    margin: [
      [1, 'My guess is that everyone else will leave gaps, out of politeness. So I leave none.'],
      [4, 'I avoided D minor, in case we all went back there out of habit.'],
      [5, 'I climb out of the bass. Nobody can see me do it.'],
      [8, 'Back on the G I started from, whatever it means by now.']
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
