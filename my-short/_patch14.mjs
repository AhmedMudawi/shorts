import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';

// burst: a foam geyser drawn from overlapping solid lobes (reads at any scale)
rep(S, `    if (k > 0.01) {
      const splash = (tt) => (p) => { p.g.translate(300, 992); p.g.scale(0.72, 0.72); p.g.translate(-400, -800); T.fxSplash(p, tt); };
      out.push(FX('pl1' + k, splash(0.10 + 0.42 * k), [-73.2, wy - 0.1, 4.4], 4.8, { alpha: 1 }));
      out.push(FX('pl2' + k, splash(0.05 + 0.30 * k), [-75.0, wy - 0.1, 12.4], 3.5, { alpha: 0.92, tint: '#c9dce4' }));
    }`,
`    if (k > 0.01) {
      out.push(FX('gey' + k, (p) => geyserDraw(p, k), [-72.6, wy - 0.55, 4.6], 5.6 + k * 1.0, { alpha: 1 }));
      out.push(FX('gey2' + k, (p) => geyserDraw(p, k * 0.7), [-74.4, wy - 0.45, 12.6], 4.2 + k * 0.7, { alpha: 0.95, tint: '#c9dce4' }));
    }`, 'geyserFx');

// k should follow the wall giving way
rep(S, `    const k = q(smooth(ramp(f, 1184, 1232)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;`,
`    const k = q(smooth(ramp(f, 1194, 1236)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;`, 'geyserTime');

// the geyser drawing
rep(S, `const sprayDraw = (k) => (p) => {`,
`const geyserDraw = (p, k) => {
  const b = 900, g = 0.82 + 0.38 * k;
  const lobes = [
    [140, b - 70, 120], [455, b - 70, 118], [300, b - 100, 148],
    [186, b - 230, 112], [415, b - 240, 106], [300, b - 330, 116], [300, b - 430, 88],
  ];
  for (const [x, y, r] of lobes) p.ell(x, y + 40, r * g, r * 0.78 * g, '#dcebf1', 9);
  for (const [x, y, r] of lobes) p.ell(x - r * 0.22, y + 10 - r * 0.30 * g, r * 0.42 * g, r * 0.24 * g, 'rgba(255,255,255,.8)', 0);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.3 + k * 6, d = 130 + (i % 6) * 62;
    p.ell(300 + Math.cos(a) * d * g, b - 380 - Math.abs(Math.sin(a)) * (180 + 120 * k) - (i % 3) * 46, 8, 10, '#e6f1f5', 5);
  }
};
const sprayDraw = (k) => (p) => {`, 'geyserDraw');

// loss flotsam: keep it inside the narrow frame
rep(S, `      const x = [3.0, 8.6, 4.2, 10.2, 2.4][i], z = [28.2, 29.4, 31.4, 26.2, 25.2][i];`,
`      const x = [6.7, 5.6, 7.4, 5.2, 6.2][i], z = [28.8, 27.9, 26.8, 25.4, 24.4][i];`, 'lossDebrisPos');

// empty: gentler push, hat a touch smaller
rep(S, `  empty: [
    { f: 1756, pos: [48.4, 2.14, 57.6], look: [46.0, 0.40, 52.9], fov: 38 },
    { f: 1835, pos: [48.1, 2.05, 56.9], look: [45.9, 0.34, 52.88], fov: 34 },
    { f: 1912, pos: [47.85, 1.98, 56.3], look: [45.85, 0.30, 52.86], fov: 30, roll: 1.2 },
  ],`,
`  empty: [
    { f: 1756, pos: [48.4, 2.14, 57.6], look: [46.0, 0.40, 52.9], fov: 38 },
    { f: 1835, pos: [48.2, 2.08, 57.2], look: [45.95, 0.36, 52.9], fov: 36 },
    { f: 1912, pos: [48.0, 2.02, 56.8], look: [45.9, 0.32, 52.9], fov: 34, roll: 1.2 },
  ],`, 'emptyCams2');

rep(S, `draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.34,`,
`draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.02,`, 'emptyHatSize');

// page settles beside the hat
rep(S, `      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.62 - t * 0.30 + 0.07 * Math.sin(f * 0.06), y: 2.10 - t * 1.52, z: 52.20, s: 0.20, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });`,
`      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.34 - t * 0.12 + 0.08 * Math.sin(f * 0.05), y: 2.10 - t * 1.50, z: 52.32, s: 0.20, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });`, 'emptyPage');

console.log('ok');
