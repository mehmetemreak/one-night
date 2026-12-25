(() => {
const U = FILM.U, S = U.span, E = U.ease, L = U.lerp, P = Math.PI;
const SKY='#27435a', SKY2='#34566e', FAR='#5f8296', SNOW='#dbe7ea', SHADE='#b4c9d3', FUR='#f7f3e8', FURS='#cfd8da', INK='#1c2f40';
const POP = 3.5, WAKE = 6.25;
const breath = t => Math.sin(t * P / 1.5) * (1 - S(t, 2.2, 3)) + Math.sin((t - 4.5) * P / 1.5) * (t > 4.5 ? 1 - S(t, 5.6, 6) : 0);
const stir = t => Math.sin(S(t, 4.05, 4.75) * P);          // it nearly wakes
const look = t => E(S(t, 6.75, 7.1));                       // the head turns after its nose
const tug = t => t > POP ? 0 : .5 * Math.sin(S(t, 2.5, 3) * P) + E(S(t, 3, POP));   // two pulls, the second one holds
function head(t) {
  const back = t > POP ? Math.exp(-(t - POP) * 6) * Math.cos((t - POP) * 22) : tug(t);
  return { x: 800 + 9 * back + 34 * look(t) - 8 * stir(t), y: 450 - 5 * breath(t) + 8 * back - 10 * stir(t) - 30 * E(S(t, WAKE, 6.7)),
    r: .02 * back + .05 * look(t) - .03 * stir(t), sx: 1, sy: 1 };
}
function el(c, x, y, rx, ry, col, rot) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fill(); }
function pine(c, x, y, h, i, t) {
  c.save(); c.translate(x, y);
  c.fillStyle = INK; c.fillRect(-5, -14, 10, 26);
  for (let j = 0; j < 4; j++) {
    const b = -h * (.08 + j * .22), w = h * (.27 - j * .05), top = b - h * .34;
    c.fillStyle = '#1f3a4b'; c.beginPath(); c.moveTo(-w, b); c.lineTo(0, top); c.lineTo(w, b); c.fill();
    c.save(); c.fillStyle = SNOW;
    c.beginPath(); c.moveTo(-w * .62, b - h * .13); c.lineTo(0, top); c.lineTo(w * .62, b - h * .13); c.quadraticCurveTo(w * .3, b - h * .2, w * .1, b - h * .1); c.quadraticCurveTo(-w * .2, b - h * .2, -w * .62, b - h * .13); c.fill(); c.restore();
  }
  c.restore();
}
function flake(c, x, y, r, a, col, w) {
  c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = r * w; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 6; i++) { c.rotate(P / 3); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * .28, -r * .82); c.lineTo(0, -r * .55); c.lineTo(r * .28, -r * .82); }
  c.stroke(); c.restore();
}
const HOPS = [[POP, 864, 502], [4, 985, 567], [4.75, 985, 567], [5.25, 1100, 650], [5.5, 1145, 650], [5.75, 1190, 650]], UP = [120, 0, 60, 26, 26];
function dot(t) {
  if (t <= POP) {
    const h = head(t), w = t > 2 && t < 2.5 ? Math.sin((t - 2) * P * 12) * 4 * (1 - S(t, 2.3, 2.5)) : 0, g = tug(t);
    return { x: h.x + w + 55 * g, y: h.y + 44 * g, rot: .67, sx: 1 + .22 * g, sy: 1 - .14 * g };
  }
  let d = { x: 1190 + 60 * E(S(t, 7.2, 7.75)), y: 650, rot: 0, sx: 1, sy: 1 };
  for (let i = 0; i < 5; i++) { const [a, x0, y0] = HOPS[i], [b, x1, y1] = HOPS[i + 1]; if (t >= a && t < b) { const k = (t - a) / (b - a); d.x = L(x0, x1, k); d.y = L(y0, y1, k) - UP[i] * 4 * k * (1 - k); } }
  for (const b of [4, 5.25, 5.5, 5.75]) if (t >= b && t < b + .14) { const q = Math.sin((t - b) / .14 * P) * .22; d.sx += q; d.sy -= q; d.y += 24 * q; }
  if (t > 4.1 && t < 4.75) { const q = E(S(t, 4.1, 4.2)) * (1 - E(S(t, 4.68, 4.75))) * .16; d.sx += q * .6; d.sy -= q; d.y += 24 * q; }   // ducks, holds its breath
  return d;
}
FILM.add({ n: 1, by: 'one', title: 'The Nose Goes Out',
  draw(c, t) {
    c.fillStyle = SKY; c.fillRect(0, 0, 1600, 900);
    c.fillStyle = SKY2; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(300, 190, 480, 330, 760, 250); c.bezierCurveTo(1050, 170, 1300, 320, 1600, 210); c.lineTo(1600, 900); c.lineTo(0, 900); c.fill();
    c.fillStyle = FAR; c.beginPath(); c.moveTo(0, 520); c.bezierCurveTo(260, 420, 420, 500, 800, 470); c.bezierCurveTo(1200, 440, 1350, 520, 1600, 430); c.lineTo(1600, 900); c.lineTo(0, 900); c.fill();
    [[110, 540, 330], [255, 555, 210], [1330, 530, 230], [1470, 545, 370], [1570, 560, 200]].forEach((p, i) => pine(c, ...p, i, t));
    c.fillStyle = SNOW; c.beginPath(); c.moveTo(0, 570); c.bezierCurveTo(400, 500, 1100, 520, 1600, 560); c.lineTo(1600, 900); c.lineTo(0, 900); c.fill();
    // quiet snowfall behind the bear
    c.fillStyle = '#e9f1f2';
    for (let i = 0; i < 70; i++) { const r = 1.6 + U.rand(i) * 3, y = (U.rand(i + 90) * 960 + t * (26 + r * 9)) % 960 - 30, x = U.rand(i + 200) * 1600 + Math.sin(t * .8 + i) * 14; c.globalAlpha = .75; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    // body: a hill that breathes
    const sw = 1 + .018 * breath(t) + .02 * stir(t);
    el(c, 790, 660, 470, 36, SHADE);
    c.save(); c.translate(800, 660); c.scale(1 + (sw - 1) * .5, sw);
    const body = () => { c.beginPath(); c.moveTo(-440, 0); c.bezierCurveTo(-480, -250, -330, -470, -60, -480); c.bezierCurveTo(230, -490, 420, -260, 400, 0); c.closePath(); };
    body(); c.fillStyle = FURS; c.fill(); c.save(); c.clip(); el(c, -70, -290, 410, 330, '#e6e8e2', -.1); el(c, -120, -350, 300, 210, '#eeece2', -.1); c.restore();
    c.restore();
    // snow blanket on the back; it slips when the bear wakes
    const off = S(t, WAKE, 7.1) ** 2;
    c.save(); c.globalAlpha = 1 - S(off, .7, 1); c.translate(-210 * off, 660 - 480 * sw + 260 * off); c.translate(760, 40); c.rotate(-.7 * off); c.translate(-760, -40); c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(500, 118); c.bezierCurveTo(560, 40, 650, -10, 750, -14); c.bezierCurveTo(880, -16, 960, 30, 1030, 88); c.quadraticCurveTo(980, 78, 950, 56); c.quadraticCurveTo(900, 74, 850, 34); c.quadraticCurveTo(780, 58, 720, 36); c.quadraticCurveTo(650, 80, 610, 70); c.quadraticCurveTo(550, 118, 500, 118); c.fill(); c.restore();
    // paws
    const pat = E(S(t, 5.6, 5.9)) * (1 - E(S(t, 6.4, 6.75)));   // one paw feels for the nose
    const paw = (x, y, r) => { el(c, x, y + 12, 108, 46, SHADE); el(c, x, y, 104, 50, FUR, r); c.strokeStyle = '#a9bac2'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-28, 8]) { c.beginPath(); c.moveTo(x + k - 8, y + 22); c.lineTo(x + k - 12, y + 42); c.stroke(); } };
    paw(985, 640, -.08); if (pat < .02) paw(615, 640, .08); else el(c, 615, 652, 90, 34, SHADE);
    // head
    const h = head(t); c.save(); c.translate(h.x, h.y); c.rotate(h.r); c.scale(h.sx, h.sy);
    const pk = E(S(t, WAKE, 6.45)) * 14;
    for (const s of [-1, 1]) { const perk = pk + (s > 0 ? 12 * Math.abs(Math.sin(S(t, 4.1, 4.7) * P * 3)) : 0); el(c, s * 158, -176 - perk, 58, 62, FURS); el(c, s * 158, -168 - perk, 32, 36, '#9fb4bf'); }
    const face = () => { c.beginPath(); c.moveTo(0, -222); c.bezierCurveTo(170, -222, 226, -110, 236, 0); c.bezierCurveTo(246, 120, 130, 168, 0, 168); c.bezierCurveTo(-130, 168, -246, 120, -236, 0); c.bezierCurveTo(-226, -110, -170, -222, 0, -222); };
    face(); c.fillStyle = FURS; c.fill(); c.save(); c.clip(); el(c, -14, -42, 232, 188, FUR); c.restore();
    el(c, 0, 62, 122, 92, '#e2e6e2'); el(c, 0, 48, 120, 86, '#fffdf6');
    c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round';
    // nose socket once it is empty
    if (t > 2.5) { el(c, 0, 0, 25, 24, '#c3d0d5'); el(c, 0, 4, 20, 18, '#d9e1e2'); }
    // mouth: a closed line, then a small 'o' when it wakes
    const op = .45 * E(S(t, 6.6, 6.8));
    if (op > .04) { el(c, 0, 82, 16 + 24 * op, 44 * op, INK); if (op > .5) el(c, 0, 82 + 20 * op, 18 * op, 14 * op, '#6d8796'); }
    else { c.beginPath(); c.moveTo(0, 32); c.lineTo(0, 62); c.moveTo(-40, 66); c.quadraticCurveTo(-18, 86, 0, 62); c.quadraticCurveTo(18, 86, 40, 66); c.stroke(); }
    // eyes
    const open = E(S(t, WAKE, 6.4));
    for (const s of [-1, 1]) { const x = s * 96, y = -62;
      if (open > .08) { el(c, x, y, 27, 30 * open, INK);
        const cross = E(S(t, 6.4, 6.5)) * (1 - look(t)), px = -s * 12 * cross + 13 * look(t), py = 13 * cross + 9 * look(t); el(c, x + px, y + py * open, 10, 10 * open, '#ffffff'); }
      else { c.beginPath(); c.arc(x, y - 12, 26, .18 * P, .82 * P); c.stroke(); }
      const br = E(S(t, 6.6, 6.9)) * 12; if (t > 6.35) { c.strokeStyle = '#a9bac2'; c.beginPath(); c.moveTo(x - s * 22, y - 52 - br * 1.5); c.lineTo(x + s * 20, y - 48 - br * .3); c.stroke(); c.strokeStyle = INK; }
    }
    // the skin of the muzzle holds on to the nose
    const g = tug(t); if (g > .02) { c.save(); c.rotate(-h.r); const dx = 55 * g, dy = 44 * g; c.fillStyle = '#e4e8e3'; c.beginPath(); c.moveTo(18, -26); c.quadraticCurveTo(dx * .6 + 9, dy * .6 - 13, dx + 13, dy - 18); c.lineTo(dx - 15, dy + 18); c.quadraticCurveTo(dx * .6 - 12, dy * .6 + 14, -20, 24); c.fill(); c.restore(); }
    c.restore();
    if (pat >= .02) { const x = L(615, h.x - 40, pat), y = L(640, h.y + 38 + 7 * Math.sin(t * 25) * S(t, 5.9, 5.95), pat); c.strokeStyle = FURS; c.lineWidth = 92; c.lineCap = 'round'; c.beginPath(); c.moveTo(560, 650); c.quadraticCurveTo(540, 600, x - 30, y + 18); c.stroke(); el(c, x, y, L(104, 62, pat), 50, FUR, -.3 * pat); }
    // near snow
    c.fillStyle = '#edf4f4'; c.beginPath(); c.moveTo(0, 690); c.bezierCurveTo(300, 650, 520, 690, 800, 684); c.bezierCurveTo(1050, 678, 1300, 664, 1600, 690); c.lineTo(1600, 900); c.lineTo(0, 900); c.fill();
    c.fillStyle = SNOW; c.beginPath(); c.moveTo(0, 800); c.bezierCurveTo(420, 740, 700, 850, 1100, 800); c.bezierCurveTo(1300, 775, 1450, 780, 1600, 810); c.lineTo(1600, 900); c.lineTo(0, 900); c.fill();
    // breath while asleep
    for (const b of [1, 5.6]) { const k = S(t, b - .4, b + .9); if (k > 0 && k < 1) { c.globalAlpha = .55 * Math.sin(k * P); for (let i = 0; i < 3; i++) el(c, 880 + k * 110 + i * 26, 545 - k * 60 - i * 18, 20 + k * 22 - i * 5, 16 + k * 16 - i * 4, '#ffffff'); c.globalAlpha = 1; } }
    // the dot's marks on the snow
    if (t > 4.75) { const d = dot(t), hi = U.clamp((650 - d.y) / 160), on = S(d.x, 1040, 1095); c.globalAlpha = .75 * (1 - hi) * on; el(c, d.x, 677, 30 - 14 * hi, 7, '#8fabb9'); c.globalAlpha = 1;
      for (const [b, x] of [[5.25, 1100], [5.5, 1145], [5.75, 1190]]) if (t > b) el(c, x, 679, 17, 5, '#a3bcc8');
      if (t > 7.2) { c.strokeStyle = '#a3bcc8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(1190, 680); c.lineTo(Math.max(1190, d.x - 8), 680); c.stroke(); } }
  },
  dot,
  over(c, t) {
    // the snowflake that starts it: settles on the nose, is shaken off, melts
    if (t < 2.7) { const k = S(t, 0, 2), h = head(t), gone = S(t, 2.2, 2.7), x = k < 1 ? 800 + Math.sin(k * P * 3) * 170 * (1 - k) : h.x - 60 * gone, y = k < 1 ? L(70, 430, k) : h.y - 20 - 50 * Math.sin(gone * P) + 40 * gone;
      c.globalAlpha = 1 - S(gone, .6, 1); flake(c, x, y, 26, k * 4 - gone * 2, '#6f93a6', .3); flake(c, x, y, 25, k * 4 - gone * 2, '#ffffff', .14); }
    const q = (t - POP) / .4;                             // pop
    if (q > 0 && q < 1) { c.globalAlpha = 1 - q; c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = -2.6 + i * .62, r0 = 40 + 40 * q, r1 = 58 + 62 * q; c.moveTo(812 + Math.cos(a) * r0, 456 + Math.sin(a) * r0); c.lineTo(812 + Math.cos(a) * r1, 456 + Math.sin(a) * r1); } c.stroke(); }
    c.globalAlpha = 1;
  },
  notes: [[0,2,50,.4,'pad'],[0,2,57,.3,'pad'],[0,.5,81,.28,'bell'],[.5,.5,79,.28,'bell'],[1,.5,76,.28,'bell'],[1.5,.5,77,.25,'bell'],[2,1,74,.45,'bell'],
    [2.5,.5,62,.45,'pluck'],[3,.25,62,.45,'pluck'],[3.25,.25,64,.5,'pluck'],[3.5,.5,81,.75,'pluck'],[3.5,.25,62,.6,'tick'],[4,.25,69,.5,'pluck'],
    [4.25,.5,38,.6,'bass'],[4.75,.25,74,.45,'pluck'],[5.25,.25,69,.45,'pluck'],[5.5,.25,72,.4,'pluck'],[5.75,.25,74,.4,'pluck'],
    [5,3,53,.3,'pad'],[5,3,57,.3,'pad'],[6,.25,50,.3,'tick'],[6.25,.5,76,.4,'bell'],[6.5,.5,71,.4,'bell'],[7,.5,72,.35,'bell'],[7.25,.25,74,.4,'pluck'],[7.5,.25,76,.4,'pluck'],[7.75,.25,77,.4,'pluck']]
});
})();
