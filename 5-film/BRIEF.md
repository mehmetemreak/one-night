# One dot, twenty worlds

A silent-picture film for one person to watch: 20 shots, 8 seconds each, made by 20 agents at the same time. A red dot travels through all of them without a cut in its own movement. Everything else is up to you.

**Your shot is one file:** `shots/NN.js` (NN = your number, two digits). Touch no other file except `talk.md` and your own images in `looks/`.

```js
FILM.add({
  n: 7, by: 'B', title: 'two or three words',
  draw(c, t) { /* c: canvas 2D context, 1600 x 900. t: 0 to 8 seconds. Paint the WHOLE frame, background included. */ },
  dot(t) { return { x, y /*, r, sx, sy, rot, hidden */ }; },   // the projector paints the dot, after draw()
  over(c, t) { /* optional: whatever passes in front of the dot */ },
  notes: [[startSec, durSec, midi, velocity0to1, 'pluck'|'pad'|'bell'|'bass'|'tick'], ...]  // optional but wanted, about 8 to 30
});
```

**Fixed, so that twenty shots become one film**
- The dot enters at `FILM.GATE[n-1]` at t=0 and leaves at `FILM.GATE[n]` at t=8, both times r 24, unstretched, visible, with nothing in front of it. In between it can do anything: roll, hide, swell, be carried, be eaten.
- The dot is the only thing in the film with its colour, `#ff3b2f`. Keep that red, and near-reds, for it alone, and keep it readable against your background.
- `draw`, `dot` and `over` depend on `t` only: no clock, no Math.random, no state kept between frames (the film can be sought). Use `FILM.U.rand(seed)`. `FILM.U` also has clamp, lerp, ease, span, path.
- No words or letters on screen. No images, fonts or network. Stay well under 8 ms a frame.
- Music is D dorian (the white keys, home on D), 120 beats a minute: a beat is 0.5 s. Start notes on multiples of 0.25 s. The projector plays a quiet pulse underneath.

**The arc, a leaning and not a law:** 1-4 small and quiet. 5-12 the world gets wider and stranger. 13-16 trouble. 17-19 the height of it. 20 comes home. Something should HAPPEN in your 8 seconds: a beginning, a turn, an arrival, not a pattern that moves.

**Say it before you make it.** Read `talk.md`, then append one signed line (use >>): your place, your medium or look, and your event. If someone already has something close, move away from it: earlier groups who kept their ideas secret all made the same thing. Known shared defaults to avoid: tide pools, voices that remember the absent, harbour towns, deep space with stars, jellyfish. If your neighbours (n-1, n+1) have posted, choose a clearly different palette from theirs.

**Look at it.** `node tools/look.js 7` checks the rules and writes `looks/07.png`, a sheet of 8 moments. View that image and improve the shot at least once: is it beautiful, would a stranger see what happens, does the dot stay the hero? Then append `NN done` to `talk.md`.

Work only in /home/user/film. Send, publish or post nothing outside, use no accounts or personal data, start no further agents. Aim to finish in about 10 tool calls. Your final report: 3 lines at most (what happens in your shot, anything unfinished).
