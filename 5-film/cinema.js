/* Title, film, credits and sound. Needs film.js and the shots. */
window.CINEMA = (() => {
  const { W, H, LEN, N, DOT, R, GATE, U } = FILM, HEAD = 5, BODY = N * LEN, TAIL = 13, TOTAL = HEAD + BODY + TAIL;
  const FONT = '"Young Serif", Georgia, serif', PAPER = '#ece8df', INK = '#22201c';
  const dot = (c, x, y, r) => { c.fillStyle = DOT; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  function draw(c, T) { // c scaled to 1600 x 900
    if (T >= HEAD && T < HEAD + BODY) { FILM.frame(c, T - HEAD); return; }
    c.save(); c.globalAlpha = 1; c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (T < HEAD) {
      const g = U.ease(U.span(T, .3, 1.1)), a = U.ease(U.span(T, 1, 1.8)) * (1 - U.ease(U.span(T, 4.1, 4.8)));
      dot(c, ...GATE[0], R * g); c.globalAlpha = a; c.fillStyle = INK;
      c.font = '92px ' + FONT; c.fillText('Pass It On', W / 2, 300); c.font = '30px ' + FONT; c.fillText('a film by twenty agents', W / 2, 640);
    } else {
      const t = T - HEAD - BODY, k = U.ease(U.span(t, .2, 1.8)), a = U.ease(U.span(t, 1.2, 2.2));
      dot(c, U.lerp(GATE[N][0], W / 2, k), U.lerp(GATE[N][1], 92, k), R); c.globalAlpha = a; c.fillStyle = INK; c.textAlign = 'left';
      for (let n = 1; n <= N; n++) { const s = FILM.shots[n] || { title: '', by: '' }, x = 150 + Math.floor((n - 1) / 7) * 460, y = 200 + ((n - 1) % 7) * 90; c.font = '27px ' + FONT; c.fillText(s.title, x, y, 420); c.font = '21px ' + FONT; c.globalAlpha = a * .7; c.fillText(s.by, x, y + 30, 420); c.globalAlpha = a; }
    }
    c.restore();
  }
  /* ---- sound ---- */
  const ROOT = [38, 38, 38, 43, 38, 43, 45, 38, 43, 38, 45, 43, 38, 40, 45, 40, 38, 43, 45, 38];
  function score() { // every note as [sec, dur, midi, vel, kind], in cinema time
    const o = []; o.push([.5, 4.5, 50, .3, 'pad'], [.5, 4.5, 57, .22, 'pad'], [1, 2, 74, .3, 'bell']);
    for (let n = 1; n <= N; n++) { const at = HEAD + (n - 1) * LEN, heat = [.25,.28,.32,.36,.42,.46,.5,.54,.58,.6,.62,.66,.75,.8,.85,.9,.9,.95,1,.35][n - 1], r = ROOT[n - 1];
      const step = heat < .4 ? 2 : heat < .7 ? 1 : .5; for (let t = 0; t < LEN; t += step) o.push([at + t, step * .8, t % 4 === 3 ? r + 7 : r, .16 + .2 * heat, 'bass']);
      o.push([at, LEN, r + 12, .06 + .06 * heat, 'pad']);
      for (const m of (FILM.shots[n] && FILM.shots[n].notes) || []) o.push([at + m[0], Math.min(m[1], 6), m[2], Math.min(1, m[3] == null ? .5 : m[3]), m[4] || 'pluck']); }
    const e = HEAD + BODY; [[0,62],[.5,69],[1,74],[1.5,76],[2.5,74],[4,69],[5,67],[6,69],[8,62]].forEach(([t, m]) => o.push([e + t, 2.5, m, .36, 'bell'])); o.push([e, 11, 38, .22, 'pad'], [e, 11, 50, .2, 'pad'], [e, 11, 57, .16, 'pad']);
    return o.sort((a, b) => a[0] - b[0]);
  }
  function bus(ctx) {
    const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(), wet = ctx.createGain(), rev = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 2.2), buf = ctx.createBuffer(2, len, ctx.sampleRate); let s = 11;
    for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k); let lp = 0; for (let i = 0; i < len; i++) { s = s * 16807 % 2147483647; lp += (s / 1073741823.5 - 1 - lp) * .4; d[i] = lp * Math.pow(1 - i / len, 3); } }
    rev.buffer = buf; wet.gain.value = .35; out.connect(comp); out.connect(rev); rev.connect(wet); wet.connect(comp); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(ctx.destination); out.gain.value = .8; return out;
  }
  function play(ctx, dest, [, dur, midi, vel, kind], t) {
    const f = 440 * 2 ** ((midi - 69) / 12), g = ctx.createGain(), v = vel * vel * .5 + vel * .15; g.connect(dest);
    const osc = (type, mult, amp, end) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = f * mult; a.gain.value = amp; o.connect(a); a.connect(g); o.start(t); o.stop(end); };
    const env = (at, peak, end) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + at); g.gain.exponentialRampToValueAtTime(.0005, end); };
    if (kind === 'pad') { const e = t + dur + .8, at = Math.min(1, dur * .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .5, t + at); g.gain.setValueAtTime(v * .5, t + Math.max(at, dur * .7)); g.gain.linearRampToValueAtTime(0, e); osc('triangle', 1, .6, e); osc('triangle', 1.004, .5, e); osc('sine', 2, .15, e); }
    else if (kind === 'bell') { const e = t + Math.max(1.6, dur + .8); env(.004, v * .7, e); osc('sine', 1, .7, e); osc('sine', 2.76, .16, t + .7); osc('sine', 5.4, .05, t + .3); }
    else if (kind === 'bass') { const e = t + Math.max(.3, dur) + .15; env(.015, v * 1.1, e); osc('triangle', 1, .9, e); osc('sine', 2, .2, e); }
    else if (kind === 'tick') { const n = Math.floor(ctx.sampleRate * .05), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let s = 1 + midi * 7919; for (let i = 0; i < n; i++) { s = s * 16807 % 2147483647; d[i] = (s / 1073741823.5 - 1) * (1 - i / n) ** 3; } const q = ctx.createBufferSource(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 6); q.buffer = b; g.gain.value = v * 1.3; q.connect(bp); bp.connect(g); q.start(t); }
    else { const e = t + Math.max(.5, dur * .8 + .4); env(.006, v * .8, e); osc('triangle', 1, .8, e); osc('sine', 2, .25, e); osc('sine', 3, .1, t + .3); }
  }
  return { HEAD, BODY, TAIL, TOTAL, draw, score, bus, play };
})();
