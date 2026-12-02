import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---------- dry: boat as the foreground subject ----------
rep(S, `  dry: [
    { f: 0,   pos: [7.0, 1.60, 37.0], look: [-11.0, 1.15, 12.0], fov: 47 },
    { f: 70,  pos: [3.0, 1.42, 33.0], look: [-12.4, 0.95, 12.0], fov: 42 },
    { f: 140, pos: [1.0, 1.34, 29.5], look: [-13.0, 0.85, 11.6], fov: 37 },
  ],`, `  dry: [
    { f: 0,   pos: [3.4, 1.46, 29.0], look: [-13.6, 0.72, 12.6], fov: 45 },
    { f: 70,  pos: [1.8, 1.34, 27.4], look: [-13.9, 0.62, 12.3], fov: 43 },
    { f: 140, pos: [0.6, 1.24, 25.8], look: [-14.1, 0.54, 12.0], fov: 41 },
  ],`, 'dryCams');

// ---------- dam: stand in the reservoir, breach centred, low angle ----------
rep(S, `  dam: [
    { f: 1121, pos: [-92.0, 7.30, 28.0], look: [-64.0, 7.60, 2.6], fov: 43 },
    { f: 1185, pos: [-89.0, 7.25, 24.0], look: [-64.5, 7.55, 3.0], fov: 41 },
    { f: 1245, pos: [-86.0, 7.20, 20.0], look: [-65.0, 7.50, 3.4], fov: 38 },
  ],`, `  dam: [
    { f: 1121, pos: [-88.0, 7.40, 22.0], look: [-62.0, 7.90, 5.6], fov: 40 },
    { f: 1185, pos: [-85.0, 7.20, 19.0], look: [-62.0, 8.00, 5.0], fov: 40 },
    { f: 1245, pos: [-82.0, 7.00, 16.0], look: [-62.0, 8.20, 4.6], fov: 41 },
  ],`, 'damCams2');

// ---------- actors sit higher in frame (portrait full-body) ----------
rep(S, `    { f: 249, pos: [51.0, 2.05, 63.0], look: [47.3, 1.55, 55.2], fov: 35 },
    { f: 320, pos: [50.2, 1.95, 61.6], look: [47.1, 1.52, 54.6], fov: 31 },
    { f: 392, pos: [49.6, 1.88, 60.6], look: [47.0, 1.50, 54.2], fov: 28 },`,
`    { f: 249, pos: [51.0, 2.05, 63.0], look: [47.3, 1.16, 55.2], fov: 35 },
    { f: 320, pos: [50.2, 1.95, 61.6], look: [47.1, 1.14, 54.6], fov: 31 },
    { f: 392, pos: [49.6, 1.88, 60.6], look: [47.0, 1.13, 54.2], fov: 28 },`, 'arriveLook');

rep(S, `    { f: 393, pos: [49.4, 1.88, 60.4], look: [46.8, 1.50, 53.6], fov: 29 },
    { f: 470, pos: [48.9, 1.84, 59.6], look: [46.6, 1.48, 53.0], fov: 26 },
    { f: 590, pos: [48.4, 1.80, 58.8], look: [46.4, 1.45, 52.6], fov: 24, roll: 1.5 },`,
`    { f: 393, pos: [49.4, 1.88, 60.4], look: [46.8, 1.16, 53.6], fov: 29 },
    { f: 470, pos: [48.9, 1.84, 59.6], look: [46.6, 1.15, 53.0], fov: 26 },
    { f: 590, pos: [48.4, 1.80, 58.8], look: [46.4, 1.14, 52.6], fov: 24, roll: 1.5 },`, 'offerLook');

rep(S, `    { f: 1306, pos: [49.0, 2.05, 61.4], look: [46.2, 1.62, 53.9], fov: 34 },
    { f: 1400, pos: [48.5, 2.00, 60.2], look: [46.2, 1.60, 53.6], fov: 31 },
    { f: 1488, pos: [48.1, 1.96, 59.2], look: [46.2, 1.58, 53.3], fov: 28, roll: -2 },`,
`    { f: 1306, pos: [49.0, 2.05, 61.4], look: [46.2, 1.20, 53.9], fov: 34 },
    { f: 1400, pos: [48.5, 2.00, 60.2], look: [46.2, 1.19, 53.6], fov: 31 },
    { f: 1488, pos: [48.1, 1.96, 59.2], look: [46.2, 1.18, 53.3], fov: 28, roll: -2 },`, 'defiantLook');

rep(S, `    { f: 1489, pos: [46.4, 1.76, 60.4], look: [46.2, 1.52, 50.2], fov: 47 },
    { f: 1560, pos: [46.4, 1.73, 59.6], look: [46.2, 1.50, 50.2], fov: 44 },
    { f: 1635, pos: [46.4, 1.70, 58.8], look: [46.2, 1.48, 50.2], fov: 41 },`,
`    { f: 1489, pos: [46.4, 2.02, 60.4], look: [46.2, 1.26, 50.2], fov: 47 },
    { f: 1560, pos: [46.4, 1.99, 59.6], look: [46.2, 1.25, 50.2], fov: 44 },
    { f: 1635, pos: [46.4, 1.96, 58.8], look: [46.2, 1.24, 50.2], fov: 41 },`, 'courtLook');

rep(S, `    { f: 1636, pos: [46.9, 1.72, 58.2], look: [46.8, 1.50, 50.3], fov: 44 },
    { f: 1700, pos: [46.9, 1.69, 57.5], look: [46.8, 1.48, 50.3], fov: 41 },
    { f: 1755, pos: [46.9, 1.66, 56.9], look: [46.8, 1.46, 50.3], fov: 38 },`,
`    { f: 1636, pos: [46.9, 1.98, 58.2], look: [46.8, 1.26, 50.3], fov: 44 },
    { f: 1700, pos: [46.9, 1.95, 57.5], look: [46.8, 1.25, 50.3], fov: 41 },
    { f: 1755, pos: [46.9, 1.92, 56.9], look: [46.8, 1.24, 50.3], fov: 38 },`, 'verdictLook');

// ---------- cloud shot: watch the cloud build over the tower ----------
rep(S, `  cloud: [
    { f: 851, pos: [15.0, 2.20, 13.0], look: [5.0, 10.0, -22.0], fov: 50 },
    { f: 915, pos: [14.0, 2.40, 12.0], look: [3.0, 12.5, -24.0], fov: 53 },
    { f: 975, pos: [13.2, 2.60, 11.0], look: [1.0, 14.5, -26.0], fov: 55 },
  ],`, `  cloud: [
    { f: 851, pos: [26.0, 3.00, 9.0], look: [6.0, 10.4, -20.0], fov: 54 },
    { f: 915, pos: [25.0, 3.10, 8.0], look: [5.0, 11.6, -21.0], fov: 55 },
    { f: 975, pos: [24.2, 3.20, 7.2], look: [4.0, 12.6, -22.0], fov: 56 },
  ],`, 'cloudCams');

// ---------- a cloud that actually reads: shaded mass + ink + rain ----------
rep(S, `const sprayDraw = (k) => (p) => {`, `const cloudDraw = (p, k) => {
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
};
const sprayDraw = (k) => (p) => {`, 'cloudDraw');

rep(S, `    out.push(FX('cl' + k, (p) => T.fxCloud(p, 7), [2, 15.0, -26], 22 + k * 8, { alpha: Math.min(1, 0.2 + k * 1.1) }));`,
`    out.push(FX('cl' + k, (p) => cloudDraw(p, k), [4, 11.6, -24], 15 + k * 6, { alpha: Math.min(1, 0.25 + k * 1.5) }));`, 'cloudFx');

// hero under the cloud stands back from the lens
rep(S, `    case 'cloud': {
      hero({ look: -0.75, L: 'hang', R: 'point', expr: 'grin', tilt: q(-3 + 1.5 * Math.sin(f * 0.3), 1) }, [11.6, DECK, 3.2], { tint });`,
`    case 'cloud': {
      hero({ look: -0.75, L: 'hang', R: 'point', expr: 'grin', tilt: q(-3 + 1.5 * Math.sin(f * 0.3), 1) }, [12.4, DECK, -1.2], { tint });`, 'cloudHero');

// ---------- table a touch lower so the council shows chest, not just heads ----------
rep(M, `add(tbox(4.9, 0.16, 1.7, 1.5), M.plank, 0, 1.02, 0, councilTable);
add(tbox(4.7, 0.08, 1.5, 1), M.woodD, 0, 0.94, 0, councilTable);`,
`add(tbox(4.9, 0.16, 1.7, 1.5), M.plank, 0, 0.86, 0, councilTable);
add(tbox(4.7, 0.08, 1.5, 1), M.woodD, 0, 0.78, 0, councilTable);`, 'tableTop');

// ---------- hat on the dirt: no giant cast shadow ----------
rep(S, `draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.02, order: 6, blob: false, shadow: true, tint, roll: -7 });`,
`draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.02, order: 6, blob: false, shadow: false, tint, roll: -7 });`, 'hatShadow');

console.log('ok');
