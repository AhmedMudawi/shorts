import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// the flat 3D sheet reads as a projection screen: drop it
rep(M, `  {
    const gk = Math.max(0, Math.min(1, S.dam * 1.55 - 0.10));
    spill.visible = gk > 0.02;
    spill.scale.set(0.30 + 0.70 * gk, 0.02 + 0.98 * gk, 1);
    spill.position.y = 6.5 * spill.scale.y - 1.0;
    spill.position.x = DAMX + 1.2 + gk * 1.4;
  }`, `  spill.visible = false;`, 'spillOff');

// cartoon waterfall card in the breach
rep(S, `const sprayDraw = (k) => (p) => {`, `const fallDraw = (k) => (p) => {
  const top = 300 + 80 * (1 - k), bot = 1000;
  // body
  p.poly([[150, bot], [176, top + 60], [240, top], [300, top - 30], [366, top + 10], [430, top + 70], [456, bot]], '#cfe4ec', 9);
  // cascade streaks
  for (let i = 0; i < 6; i++) {
    const x = 190 + i * 44;
    p.band([[x, top + 30 + (i % 2) * 40], [x + 6 * Math.sin(i * 2 + k * 4), bot]], 'rgba(248,253,255,.92)', 12 + (i % 3) * 5, 0, 'round');
  }
  // crest foam
  for (let i = 0; i < 7; i++) p.ell(178 + i * 40, top + 30 - (i % 3) * 16, 26, 20, '#ffffff', 7);
  // base froth
  for (let i = 0; i < 6; i++) p.ell(168 + i * 52, bot - 26, 40, 20, '#f2fafc', 7);
};
const sprayDraw = (k) => (p) => {`, 'fallDraw');

rep(S, `  if (S.id === 'dam') {
    const k = q(smooth(ramp(f, 1194, 1236)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;

  }`, `  if (S.id === 'dam') {
    const k = q(smooth(ramp(f, 1194, 1236)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;
    if (k > 0.01) out.push(FX('fall' + k, fallDraw(k), [-61.4, wy - 5.6, 4.4], 5.6, { alpha: 1 }));
  }`, 'fallFx');

// cloud: kill the saucer, soften the line
rep(S, `  p.ell(300, b - 6, 214 * g, 30 * g, '#b9c9d7', 8);`, ``, 'cloudBaseOff');
rep(S, `  p.ell(300, b - 16, 196 * g, 20 * g, '#f2f8fb', 0);`, ``, 'cloudBaseLitOff');
rep(S, `  for (const [x, y, r] of lobes) p.ell(x, b - y, r * g, r * 0.90 * g, '#b9c9d7', 8);`,
`  for (const [x, y, r] of lobes) p.ell(x, b - y, r * g, r * 0.90 * g, '#c6d5e1', 6);`, 'cloudInk');
rep(S, `  for (const [x, y, r] of lobes) p.ell(x, b - y - r * 0.14 * g, r * 0.84 * g, r * 0.70 * g, '#f7fbfd', 0);`,
`  for (const [x, y, r] of lobes) p.ell(x, b - y - r * 0.14 * g, r * 0.84 * g, r * 0.70 * g, '#eef5fa', 0);`, 'cloudLit');

console.log('ok');
