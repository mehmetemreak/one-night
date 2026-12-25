// Five files, whole and unedited, printed on top of each other so that the one phrase they share falls in the same place.
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const P = 'the one who remembers', files = ['b', 'd', 'f', 'g', 'h'].map(l => fs.readFileSync(`/home/user/swarm/first/parts/${l}.js`, 'utf8').replace(/\s+$/, ''));
  const at = files.map(t => { const i = t.indexOf(P), b = t.slice(0, i).split('\n'); return { t: t.split('\n'), row: b.length - 1, col: b[b.length - 1].length }; }); console.log(at.map(a => [a.row, a.col, a.t.length, Math.max(...a.t.map(l => l.length))].join('/')));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.setContent('<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono&display=swap"><canvas id=k></canvas>'); await p.evaluate(() => document.fonts.load('40px "IBM Plex Mono"'));
  const d = await p.evaluate(at => { const S = 40, W = 24, LH = 46, R = Math.max(...at.map(a => a.row)), C = Math.max(...at.map(a => a.col)), k = document.getElementById('k'), c = k.getContext('2d');
    const cols = Math.max(...at.flatMap(a => a.t.map(l => l.length - a.col))) + C, rows = Math.max(...at.map(a => a.t.length - a.row)) + R, M = 420; k.width = cols * W + 2 * M; k.height = rows * LH + 2 * M;
    c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, k.width, k.height); c.globalCompositeOperation = 'multiply'; c.font = S + 'px "IBM Plex Mono"'; c.textBaseline = 'top'; c.fillStyle = 'rgba(18,16,14,.4)';
    for (const a of at) a.t.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== ' ') c.fillText(ch, M + (C - a.col + x) * W, M + (R - a.row + y) * LH); })); return [k.width, k.height, k.toDataURL('image/png').slice(22)]; }, at);
  console.log(d[0], d[1]); fs.writeFileSync('print.png', Buffer.from(d[2], 'base64')); await b.close(); })();
