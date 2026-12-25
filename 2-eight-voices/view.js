/* view.js (B) - the live score. Classic script, defines globalThis.SwarmView. No libraries.
   The large panel shows exactly what the voices themselves can remember: the last 8 bars.
   A thread runs from a note to the voice it says it was answering ("because").
   The strip below shows the whole piece, one lane per voice.

   var v = SwarmView.create(el, { onMute: function (letter, on) {} });
   v.notes(arr)       notes from each engine step (may arrive ahead of the playhead)
   v.tick(t)          playhead in steps, fractional, once per animation frame
   v.turn(t, scale)   the scale changed at step t
   v.names(parts)     relabel the voices from a set of parts
   v.setMute(l, on)   v.reset() */
(function (G) {
  'use strict';
  var LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  var COLORS = { a: '#c8694f', b: '#e4ded2', c: '#e0a33e', d: '#8fb04e', e: '#45b39a', f: '#5aa3d8', g: '#9a86dd', h: '#d877a6' };
  var PCS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  var MEMORY = 128, STEPS = 1024, BAR = 16, LO = 28, HI = 100;
  var CSS =
    '.sv{color:#e4ded2;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.sv canvas{display:block;width:100%}' +
    '.sv-score{height:clamp(240px,48vh,520px)}.sv-strip{height:88px;margin-top:12px}' +
    '.sv-cap{margin:8px 0 0;color:#9aa3a6;font-size:14px;min-height:1.4em;font-variant-numeric:tabular-nums}' +
    '.sv-voices{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:4px 16px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}' +
    '.sv-voices button{all:unset;box-sizing:border-box;width:100%;min-height:52px;display:grid;grid-template-columns:28px 1fr auto;align-items:center;column-gap:8px;padding:4px 8px;cursor:pointer;border-radius:6px}' +
    '.sv-voices button:hover{background:#1c2227}.sv-voices button:focus-visible{outline:2px solid #e4ded2;outline-offset:1px}' +
    '.sv-l{font-weight:700;font-size:20px;text-align:center}.sv-n{display:block}.sv-w{display:block;color:#9aa3a6;font-size:13px}' +
    '.sv-m{color:#9aa3a6;font-size:13px}' +
    '.sv-voices [aria-pressed=true] .sv-n{text-decoration:line-through}.sv-voices [aria-pressed=true] .sv-l{color:#6f787c!important}';

  function create(el, opts) {
    opts = opts || {};
    var doc = el.ownerDocument, win = doc.defaultView;
    if (!doc.getElementById('sv-css')) {
      var st = doc.createElement('style'); st.id = 'sv-css'; st.textContent = CSS; doc.head.appendChild(st);
    }
    function mk(tag, cls, parent) { var x = doc.createElement(tag); if (cls) x.className = cls; parent.appendChild(x); return x; }
    var root = mk('div', 'sv', el);
    var score = mk('canvas', 'sv-score', root), strip = mk('canvas', 'sv-strip', root);
    score.setAttribute('role', 'img'); score.setAttribute('aria-label', 'Score of the last eight bars: pitch upwards, time to the right');
    strip.setAttribute('role', 'img'); strip.setAttribute('aria-label', 'The whole piece, one lane per voice');
    var cap = mk('p', 'sv-cap', root), list = mk('ul', 'sv-voices', root);
    var still = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    var all, muted = {}, now, turns, rows = {};
    function names(parts) { // call again when the page switches takes
      LETTERS.forEach(function (l) {
        rows[l].n.textContent = (parts && parts[l] && parts[l].name) || 'voice ' + l;
        setMute(l, !!muted[l]);
      });
    }
    LETTERS.forEach(function (l) {
      var b = mk('button', '', mk('li', '', list));
      b.type = 'button';
      var L = mk('span', 'sv-l', b), mid = mk('span', '', b), n = mk('span', 'sv-n', mid), w = mk('span', 'sv-w', mid), m = mk('span', 'sv-m', b);
      L.textContent = l; L.style.color = COLORS[l];
      rows[l] = { b: b, n: n, w: w, m: m, text: '' };
      b.addEventListener('click', function () { setMute(l, !muted[l]); if (opts.onMute) opts.onMute(l, !!muted[l]); });
    });
    names(G.SwarmParts);

    function setMute(l, on) {
      muted[l] = !!on;
      rows[l].b.setAttribute('aria-pressed', String(!!on));
      rows[l].b.setAttribute('aria-label', 'Mute ' + l + ', ' + rows[l].n.textContent);
      rows[l].m.textContent = on ? 'Unmute' : 'Mute';
      if (all) draw();
    }

    function fit(c) {
      var r = win.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
      var x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
      return { x: x, w: w, h: h };
    }

    function drawScore() {
      var c = fit(score), x = c.x, pad = 14, right = c.w - 26;
      // reduced motion: turn the page every 8 bars instead of scrolling
      var from = still.matches ? Math.floor(now / MEMORY) * MEMORY : now - MEMORY;
      var X = function (t) { return (t - from) / MEMORY * right; };
      var Y = function (m) { return c.h - pad - (m - LO) / (HI - LO) * (c.h - 2 * pad); };
      var thick = Math.max(4, (c.h - 2 * pad) / (HI - LO) * 1.5);

      x.lineWidth = 1; x.font = '12px system-ui,sans-serif'; x.textBaseline = 'top';
      for (var b = Math.max(0, Math.ceil(from / BAR)); b * BAR <= from + MEMORY && b * BAR < STEPS; b++) {
        x.strokeStyle = b % 8 ? '#1d2429' : '#36414a';
        x.beginPath(); x.moveTo(X(b * BAR), 0); x.lineTo(X(b * BAR), c.h); x.stroke();
        x.fillStyle = '#7d878b'; x.fillText(String(b + 1), X(b * BAR) + 4, 2);
      }
      var vis = all.filter(function (n) { return n.start <= now && n.start + n.dur >= from; });
      // threads first, under the notes
      vis.forEach(function (n) {
        if (!n.to || n.start < from) return;
        var x1 = X(n.start), y1 = Y(n.midi), x0 = X(n.to.start), y0 = Y(n.to.midi);
        x.globalAlpha = 0.12 + 0.6 * Math.max(0, 1 - (now - n.start) / 24);
        x.strokeStyle = COLORS[n.from]; x.lineWidth = 1.25;
        x.beginPath(); x.moveTo(x0, y0); x.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); x.stroke();
      });
      vis.forEach(function (n) {
        var ringing = n.start + n.dur > now, age = still.matches ? 0 : (now - n.start) / MEMORY;
        var a = X(n.start), z = X(Math.min(now, n.start + n.dur));
        x.globalAlpha = (muted[n.from] ? 0.25 : 1) * (ringing ? 1 : 0.85 - 0.6 * Math.min(1, age));
        x.fillStyle = COLORS[n.from];
        var h = thick * (0.7 + 0.8 * n.vel);
        x.beginPath();
        if (x.roundRect) x.roundRect(a, Y(n.midi) - h / 2, Math.max(3, z - a - 1), h, Math.min(2, h / 2));
        else x.rect(a, Y(n.midi) - h / 2, Math.max(3, z - a - 1), h);
        x.fill();
        if (ringing) { x.textBaseline = 'middle'; x.font = '700 13px system-ui,sans-serif'; x.fillText(n.from, X(now) + 6, Y(n.midi)); }
      });
      x.globalAlpha = 1; x.strokeStyle = '#7d878b'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(X(now), 0); x.lineTo(X(now), c.h); x.stroke();
    }

    function drawStrip() {
      var c = fit(strip), x = c.x, left = 18, W = c.w - left, lane = c.h / 8;
      x.font = '700 11px system-ui,sans-serif'; x.textBaseline = 'middle';
      turns.forEach(function (u) {
        x.strokeStyle = '#2a333a'; x.beginPath(); x.moveTo(left + u.t / STEPS * W, 0); x.lineTo(left + u.t / STEPS * W, c.h); x.stroke();
      });
      LETTERS.forEach(function (l, i) {
        x.fillStyle = muted[l] ? '#6f787c' : COLORS[l]; x.globalAlpha = 1; x.fillText(l, 2, lane * (i + 0.5));
      });
      all.forEach(function (n) {
        if (n.start > now) return;
        x.fillStyle = COLORS[n.from]; x.globalAlpha = 0.35 + 0.65 * n.vel;
        x.fillRect(left + n.start / STEPS * W, LETTERS.indexOf(n.from) * lane + 2, Math.max(1.5, Math.min(n.dur, now - n.start) / STEPS * W), lane - 4);
      });
      x.globalAlpha = 1; x.strokeStyle = '#e4ded2';
      x.beginPath(); x.moveTo(left + now / STEPS * W, 0); x.lineTo(left + now / STEPS * W, c.h); x.stroke();
    }

    function words() {
      var turn = null;
      turns.forEach(function (u) { if (u.t <= now) turn = u; });
      var s = 'Bar ' + Math.min(64, Math.floor(now / BAR) + 1) + ' of 64' +
        (turn && turn.scale ? '.  Scale: ' + turn.scale.map(function (p) { return PCS[p]; }).join(' ') : '');
      if (cap.textContent !== s) cap.textContent = s;
      LETTERS.forEach(function (l) {
        var last = null;
        for (var i = all.length - 1; i >= 0; i--) if (all[i].from === l && all[i].start <= now) { last = all[i]; break; }
        var gap = last ? now - (last.start + last.dur) : Infinity;
        var t = muted[l] ? 'muted, playing to nobody' : !last ? 'not heard yet' : gap < 2 ? (last.because ? 'answering ' + last.because : 'speaking') :
          gap < BAR ? 'listening' : 'silent for ' + Math.floor(gap / BAR) + (gap < 2 * BAR ? ' bar' : ' bars');
        if (rows[l].text !== t) rows[l].w.textContent = rows[l].text = t;
      });
    }

    function draw() { drawScore(); drawStrip(); words(); }
    function reset() { all = []; now = 0; turns = [{ t: 0, scale: null }]; draw(); }
    reset();
    win.addEventListener('resize', draw);

    return {
      notes: function (arr) {
        (arr || []).forEach(function (n) {
          var to = null;
          if (n.because) for (var i = all.length - 1; i >= 0; i--) {
            if (all[i].from === n.because && all[i].start < n.start) { to = all[i]; break; }
          }
          all.push({ from: n.from, midi: n.midi, vel: n.vel, start: n.start, dur: n.dur, because: n.because, to: to });
        });
      },
      tick: function (t) { now = Math.max(0, Math.min(STEPS, t)); draw(); },
      turn: function (t, scale) { if (!t) turns = []; turns.push({ t: t, scale: scale }); },
      setMute: setMute, names: names, reset: reset, COLORS: COLORS
    };
  }
  G.SwarmView = { create: create, COLORS: COLORS };
})(globalThis);
