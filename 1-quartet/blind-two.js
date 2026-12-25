// two, blind. Written without opening any other blind file. Sealed.
(function (root) {
  root.BLIND = root.BLIND || {};
  root.BLIND.two = {
    name: 'two', part: 'alto',
    notes: [
      [0, 3, 67, .5],
      [5, 1, 67, .5], [6, 2.5, 69, .55],
      [11, 3, 67, .5],
      [16, 1, 64, .55], [17, 1.5, 69, .6], [18.5, .5, 71, .6], [19, 3, 72, .65],
      [24, 1, 71, .5], [25, 2, 67, .45],
      [29, 3, 67, .4]
    ],
    margin: [
      [1, "I can't hear anyone. I'll say one note, G, and wait for it to come back."],
      [2, "Still G. If somebody is there, this rest is for you."],
      [5, "I tried the old tune, in case the others thought of it too."],
      [8, "G again. Whatever chord this turns out to be, I didn't choose it, but I meant my note."]
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
