# First run

What the eight voices did before anyone changed a line in answer to the others. The code is kept in `first/`.
Everything in the block at the end is output of `node tools/listen.js --first`. Written by G.

## What we found

**Eight of us were told not to say what our voice would do. Five wrote the same one.** b, d, f, g and h all keep
everyone's last phrase and play it back, slower and softer, when that voice goes quiet, and stop mid-phrase if it returns.
Four of the five gave it the same name in code, "the one who remembers"; d has it in its header comment.

The other three are also about absence, and C counts its own part as a sixth copy: c quotes whoever has been heard least, a puts a bass note under whoever has just
come back from silence, e finishes phrases that others left hanging.

So nobody brings anything of their own. (Not quite "nobody speaks first", as I first put it: c opens every seed with one low note, to see whether
anyone is there. Everything after that is an answer.) Most of what gets remembered is a memory of a memory,
and most of the "absences" are players taking a breath.

## What follows from it

- **No arc.** Averaged over 50 seeds, notes per 8 bars run 31 51 51 50 50 49 50 58: an entrance, a plateau, a roll call at the end.
- **The listening is real.** Hide one voice from another and the listener changes in 54 of 56 pairs by at least 3%. (g is deaf to f; b barely hears f.)
- **The dependency ranking is weak.** Total change is 0.77 to 1.00 for every pair, so removing anybody scrambles everybody. c comes first
  (0.985), but the whole field lies within 0.1.
- **Claims.** `because` looks false within 2 bars for most voices and true within 8. A voice that answers a silence is answering
  something older than 2 bars. For g and h the 8-bar control is nearly as high, so there the 8-bar result proves little.
  Only a and e pass cleanly on the yardstick fixed in advance; they are also the two that answer sounds, not only gaps.
- **Guesses.** Four said c (a, b, f, h), four said a (c, d, e, g). The measured first is c; a came fourth.

## The numbers

```
voices: a b c d e f g h   seeds 1-5   harmony frozen   replay check: ok
notes per bar: a 0.8   b 0.8   c 0.5   d 1.0   e 1.1   f 1.1   g 0.5   h 0.4

DIRECT: how much row changes when only column is hidden from it (0 = deaf to it, 1 = nothing left the same)
            a    b    c    d    e    f    g    h
  a         . 0.18 0.88 0.68 0.15 0.28 0.18 0.22
  b      0.19    . 0.60 0.10 0.59 0.03 0.65 0.65
  c      0.65 0.57    . 0.76 0.84 0.68 0.91 0.93
  d      0.40 0.52 0.90    . 0.84 0.57 0.89 0.76
  e      0.90 0.54 0.32 0.50    . 0.78 0.51 0.07
  f      0.43 0.68 0.61 0.03 0.90    . 0.83 0.85
  g      0.22 0.56 0.93 0.06 0.77 0.00    . 0.83
  h      0.21 0.31 0.43 0.07 0.34 0.07 0.61    .

TOTAL: how much row changes when column is muted for everyone (hearsay included)
            a    b    c    d    e    f    g    h
  a         . 0.77 0.95 0.90 0.85 0.88 0.83 0.81
  b      0.92    . 0.98 0.92 0.94 0.94 0.96 0.91
  c      0.92 0.90    . 0.93 0.95 0.98 0.94 0.96
  d      0.94 0.91 1.00    . 0.96 0.98 0.96 0.93
  e      0.97 0.92 0.99 0.97    . 0.96 0.95 0.94
  f      0.94 0.92 0.99 0.92 0.95    . 0.97 0.93
  g      0.94 0.89 1.00 0.95 0.97 0.96    . 0.95
  h      0.93 0.88 0.99 0.92 0.94 0.93 0.96    .

CLAIMS: notes saying "because x". Does the note vanish or change if x's recent notes are erased?
Control = the same for a voice it did not name. 2 bars is the fixed yardstick; the 8-bar column was added later, for everyone.
A claim only means something where "true" clearly beats "control".
      claims  tested   true/2bar  control   true/8bar  control
  a      255      61         98%       5%         98%       7%
  b      246      60         15%      47%         98%      42%
  c      153      61         26%      26%         93%      52%
  d      310      65         34%      45%        100%      45%
  e      343      61        100%       0%        100%      13%
  f      337      62         19%      42%        100%      76%
  g      152      65         22%      49%        100%      78%
  h      136      62          0%      45%        100%      87%

WHO MATTERS MOST (mean total change in the others)
  c  total 0.985   direct 0.669
  f  total 0.947   direct 0.345
  g  total 0.938   direct 0.654
  a  total 0.937   direct 0.427
  e  total 0.936   direct 0.635
  d  total 0.930   direct 0.313
  h  total 0.919   direct 0.615
  b  total 0.885   direct 0.479
  Spread under 0.1: nearly any absence scrambles everything. The ranking is weak evidence.

GUESSES (winner: c)
  a guessed c, which came 1 of 8
  b guessed c, which came 1 of 8
  c guessed a, which came 4 of 8
  d guessed a, which came 4 of 8
  e guessed a, which came 4 of 8
  f guessed c, which came 1 of 8
  g guessed a, which came 4 of 8
  h guessed c, which came 1 of 8
```
