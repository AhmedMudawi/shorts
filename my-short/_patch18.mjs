import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---- no crest parapet: it read as a beam floating over the breach ----
rep(M, `// crest parapet (tracked so it can fall with the wall)
const damCrest = [];
for (let i = 0; i < 11; i++)
  damCrest.push({ m: add(tbox(1.2, 1.1, 8.4, 2), M.stone, DAMX - 2.9, DAMTOP + 0.55, -44 + i * 8.8, world), y0: DAMTOP + 0.55 });`,
`// crest is the wall's own top face; nothing else hangs over the breach
const damCrest = [];`, 'noParapet');

// ---- contract sheet rests on the tabletop ----
rep(S, `x: 46.3, y: 1.10, z: 51.9, s: 0.30,`, `x: 46.3, y: 0.68, z: 51.9, s: 0.30,`, 'paperY');

// ---- dry: get closer to the boat ----
rep(S, `  dry: [
    { f: 0,   pos: [3.4, 1.46, 29.0], look: [-13.6, 0.72, 12.6], fov: 45 },
    { f: 70,  pos: [1.8, 1.34, 27.4], look: [-13.9, 0.62, 12.3], fov: 43 },
    { f: 140, pos: [0.6, 1.24, 25.8], look: [-14.1, 0.54, 12.0], fov: 41 },
  ],`, `  dry: [
    { f: 0,   pos: [8.0, 1.32, 21.4], look: [-13.0, 0.52, 12.2], fov: 46 },
    { f: 70,  pos: [6.6, 1.26, 20.2], look: [-13.3, 0.48, 12.0], fov: 44 },
    { f: 140, pos: [5.4, 1.20, 19.2], look: [-13.5, 0.44, 11.8], fov: 42 },
  ],`, 'dryCams2');

// ---- cloud: a proper cumulus (two passes: shaded mass, lit core) ----
rep(S, `const cloudDraw = (p, k) => {
  const b = 930, g = 0.86 + 0.30 * k;
  // dark belly
  p.ell(300, b - 60, 262 * g, 96 * g, '#8fa2b4', 12);
  // cauliflower top
  const lobes = [[150, b - 150, 100], [255, b - 205, 116], [368, b - 200, 108], [462, b - 150, 92], [300, b - 150, 122]];
  for (const [x, y, r] of lobes) p.ell(x, y + 60, r * g, r * 0.86 * g, '#a8bacb', 11);
  for (const [x, y, r] of lobes) p.ell(x - r * 0.12, y + 46 - r * 0.22 * g, r * 0.80 * g, r * 0.64 * g, '#eef5fa', 0);
  p.ell(300, b - 210, 150 * g, 52 * g, '#fbfdff', 0);
  // rain under it
  for (let i = 0; i < 11; i++) {
    const x = 92 + i * 40 + 8 * Math.sin(i * 1.7);
    p.band([[x, b + 10], [x - 16, b + 150 + (i % 3) * 46]], 'rgba(120,146,168,.55)', 5, 0, 'round');
  }
};`, `const cloudDraw = (p, k) => {
  const b = 946, g = 0.90 + 0.24 * k;
  const lobes = [
    [116, 128, 84], [206, 96, 104], [300, 74, 116], [396, 100, 100], [486, 132, 82],
    [178, 176, 92], [300, 156, 108], [422, 178, 90],
  ];
  // shaded mass + ink
  for (const [x, y, r] of lobes) p.ell(x, b - y, r * g, r * 0.90 * g, '#b9c9d7', 8);
  p.ell(300, b, 300 * g, 34 * g, '#b9c9d7', 8);
  // lit core, nudged up so a cool rim stays along the base
  for (const [x, y, r] of lobes) p.ell(x, b - y - r * 0.14 * g, r * 0.84 * g, r * 0.70 * g, '#f7fbfd', 0);
  p.ell(300, b - 12, 286 * g, 24 * g, '#f2f8fb', 0);
  // rain under it
  for (let i = 0; i < 12; i++) {
    const x = 84 + i * 38 + 6 * Math.sin(i * 1.7);
    const len = 70 + (i % 3) * 34;
    p.band([[x, b + 26], [x - 9, b + 26 + len]], 'rgba(110,136,160,.6)', 4, 0, 'round');
  }
};`, 'cloudDraw2');

console.log('ok');
