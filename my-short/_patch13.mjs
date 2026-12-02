import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---- dam: pilasters on the downstream face + boulders on the right side ----
rep(M, `// downstream buttresses + rocky apron
for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(4 + (i % 3), 8, 6), M.stone, DAMX + 10 + (i % 4), 0.2, -44 + i * 13, world, { cast: false });`,
`// pilasters give the face scale
for (let i = 0; i < 11; i++) add(tbox(0.7, DAMTOP - 1.2, 1.0, 2), M.stone, DAMX - 8.1, (DAMTOP - 1.2) / 2, -39.5 + i * 8.8, world);
// downstream rocky apron
for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(4 + (i % 3), 8, 6), M.stone, DAMX - 10 - (i % 4), 0.2, -44 + i * 13, world, { cast: false });`, 'damDress');

// ---- burst: use the proven fxSplash art, twice, for depth ----
rep(S, `    if (k > 0.01) {
      const s = 4.4 + k * 1.6;
      out.push(FX('pl1' + k, plumeDraw(k), [-73.2, wy - 0.9, 4.4], s, { alpha: 1 }));
      out.push(FX('pl2' + k, plumeDraw(k * 0.72), [-74.6, wy - 0.75, 12.0], s * 0.72, { alpha: 1, tint: '#c6d9e1' }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.3)), [-77.0, wy + 0.55, 4.4], 3.2 + k * 2.0, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.1)), [-79.5, wy + 0.35, 12.0], 2.6 + k * 1.5, { alpha: 0.6 }));
    }`,
`    if (k > 0.01) {
      const splash = (tt) => (p) => { p.g.translate(300, 992); p.g.scale(0.72, 0.72); p.g.translate(-400, -800); T.fxSplash(p, tt); };
      out.push(FX('pl1' + k, splash(0.10 + 0.42 * k), [-73.2, wy - 0.1, 4.4], 4.8, { alpha: 1 }));
      out.push(FX('pl2' + k, splash(0.05 + 0.30 * k), [-75.0, wy - 0.1, 12.4], 3.5, { alpha: 0.92, tint: '#c9dce4' }));
    }`, 'splashFx');

// drop the now unused plume drawing
rep(S, `const plumeDraw = (k) => (p) => {
  const b = 940;
  // ragged crown of water
  const pts = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, x = 5 + 590 * t;
    const h = (140 + 680 * k) * (0.22 + 0.78 * Math.sin(Math.PI * t)) * (0.66 + 0.34 * Math.sin(i * 2.6 + k * 6));
    pts.push([x, b - h]);
  }
  p.poly([...pts, [582, b + 60], [18, b + 60]], '#d3e6ed', 11);
  // inner shadow on the falling side
  p.poly([[300, b - 30], [352, b - (90 + 300 * k)], [492, b - (70 + 200 * k)], [548, b - 30]], 'rgba(96,130,146,.34)', 0);
  // white froth
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 74;
    p.ell(x, b - 40 - (60 + 90 * k) * Math.sin((i / 6) * Math.PI), 26 + 16 * k, 15 + 9 * k, 'rgba(255,255,255,.85)', 0);
  }
  // crown lip
  p.ell(300, b - (110 + 640 * k), 120 + 40 * k, 26 + 12 * k, '#eef7f9', 10);
  // droplets
  for (let i = 0; i < 18; i++) {
    const a = i * 2.1 + k * 7, r = 120 + (i % 6) * 72;
    p.ell(300 + Math.cos(a) * r, b - 90 - Math.abs(Math.sin(a)) * (280 + 300 * k) - (i % 4) * 42, 11, 13, '#e8f3f6', 6);
  }
};
`, '', 'plumeDel');

// ---- bowler: narrower brim ----
rep(S, `const hatDraw = (p) => {
  p.ell(300, 916, 198, 50, '#2f2a26', 10);
  p.poly([[212, 906], [220, 850], [244, 822], [356, 822], [380, 850], [388, 906]], '#3a332d', 10);
  p.band([[224, 898], [376, 898]], '#191716', 16, 4, 'round');
  p.ell(300, 826, 46, 10, '#4b423a', 0);
};`,
`const hatDraw = (p) => {
  p.ell(300, 914, 166, 40, '#2f2a26', 9);
  p.poly([[232, 904], [240, 852], [258, 826], [342, 826], [360, 852], [368, 904]], '#3a332d', 9);
  p.band([[244, 896], [356, 896]], '#191716', 14, 4, 'round');
  p.ell(300, 830, 38, 8, '#4b423a', 0);
};`, 'hatDraw');

// ---- loss: bigger flotsam near the hat ----
rep(S, `    for (let i = 0; i < 5; i++) out.push(FX('deb' + i, (p) => T.fxPlank(p), [3.2 + i * 1.55, wy + 0.05, 24.4 + (i % 3) * 1.5], 0.19, { roll: q(12 + i * 47 + f * 0.1, 1), alpha: 0.9 }));`,
`    for (let i = 0; i < 5; i++) {
      const x = [3.0, 8.6, 4.2, 10.2, 2.4][i], z = [28.2, 29.4, 31.4, 26.2, 25.2][i];
      out.push(FX('deb' + i, (p) => T.fxPlank(p), [x, wy + 0.05, z], 0.40, { roll: q(12 + i * 47 + f * 0.1, 1), alpha: 0.95 }));
    }`, 'lossDebris');

console.log('ok');
