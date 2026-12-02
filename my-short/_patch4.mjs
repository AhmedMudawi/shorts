import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(a)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(a, b));
};
const M = 'web/main.js', S = 'web/story.js';

// table a little further back so torsos clear it
rep(M, `councilTable.position.set(46, 0, 51.8);`, `councilTable.position.set(46, 0, 50.6);`, 'table');

// deeper flood
rep(M, `water.position.y = -2.6 + S.water * 8.5;`, `water.position.y = -2.6 + S.water * 10.2;`, 'waterDepth');

// council row sits behind the table
rep(S, `      ['mayor', 44.7, 50.5, seed0 + 1, 'stern', -1],
      ['banker', 46.4, 50.2, seed0 + 2, 'stern', 1],
      ['civC', 48.1, 50.6, seed0 + 3, 'squint', -1],`,
`      ['mayor', 44.7, 49.5, seed0 + 1, 'stern', -1],
      ['banker', 46.3, 49.2, seed0 + 2, 'stern', 1],
      ['civC', 47.9, 49.6, seed0 + 3, 'squint', -1],`, 'councilRows');

// actors stand on the dished basin floor
rep(S, `const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });`,
`const BASIN_R = 66;
const floorY = (x, z) => { const r = Math.hypot(x, z); return r < BASIN_R ? -2.2 * Math.pow(1 - r / BASIN_R, 1.4) : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1] + floorY(pos[0], pos[2]), z: pos[2], ground: floorY(pos[0], pos[2]), ...extra });`, 'floorY');

// ---- build
rep(S, `  build: [
    { f: 591, pos: [22.0, 3.10, 6.5], look: [9.5, 5.0, -13.5], fov: 45 },
    { f: 670, pos: [20.0, 4.20, 3.0], look: [9.5, 6.2, -13.5], fov: 41 },
    { f: 745, pos: [18.4, 5.00, 0.5], look: [9.5, 7.0, -13.5], fov: 37 },
  ],`,
`  build: [
    { f: 591, pos: [21.0, 3.30, 9.5], look: [10.0, 4.30, -12.5], fov: 43 },
    { f: 670, pos: [19.5, 4.00, 7.0], look: [10.0, 5.10, -12.5], fov: 41 },
    { f: 745, pos: [18.2, 4.70, 5.0], look: [10.0, 5.90, -12.5], fov: 38 },
  ],`, 'buildCams');

// ---- flood: above the waterline, bridge and stranded train
rep(S, `  flood: [
    { f: 976,  pos: [33.0, 4.20, 47.0], look: [16.0, 5.00, 12.0], fov: 47 },
    { f: 1050, pos: [30.0, 3.90, 42.0], look: [17.0, 4.80, 12.0], fov: 43 },
    { f: 1120, pos: [27.5, 3.60, 38.0], look: [17.5, 4.70, 12.0], fov: 40 },
  ],`,
`  flood: [
    { f: 976,  pos: [34.0, 8.00, 50.0], look: [16.0, 6.20, 12.0], fov: 46 },
    { f: 1050, pos: [31.5, 7.70, 45.0], look: [17.0, 6.20, 12.0], fov: 43 },
    { f: 1120, pos: [29.0, 7.40, 40.5], look: [17.5, 6.20, 12.0], fov: 40 },
  ],`, 'floodCams');

// ---- loss: skim the surface
rep(S, `  loss: [
    { f: 1246, pos: [27.0, 6.35, 35.0], look: [17.0, 5.85, 22.0], fov: 42 },
    { f: 1275, pos: [25.0, 6.15, 31.0], look: [17.0, 5.75, 22.5], fov: 38 },
    { f: 1305, pos: [23.5, 6.00, 28.0], look: [17.0, 5.70, 23.0], fov: 35 },
  ],`,
`  loss: [
    { f: 1246, pos: [27.0, 8.40, 35.0], look: [17.0, 7.30, 22.0], fov: 42 },
    { f: 1275, pos: [25.0, 8.10, 31.0], look: [17.0, 7.15, 22.5], fov: 38 },
    { f: 1305, pos: [23.5, 7.90, 28.0], look: [17.0, 7.05, 23.0], fov: 35 },
  ],`, 'lossCams');

// ---- court / verdict / empty: back off, wider
rep(S, `  court: [
    { f: 1489, pos: [47.8, 1.80, 61.5], look: [46.6, 1.52, 52.4], fov: 36 },
    { f: 1560, pos: [47.4, 1.74, 59.8], look: [46.5, 1.50, 51.8], fov: 32 },
    { f: 1635, pos: [47.1, 1.70, 58.4], look: [46.5, 1.48, 51.4], fov: 29 },
  ],
  verdict: [
    { f: 1636, pos: [46.4, 1.62, 57.6], look: [46.2, 1.48, 51.6], fov: 26 },
    { f: 1700, pos: [46.3, 1.60, 57.0], look: [46.2, 1.46, 51.4], fov: 24 },
    { f: 1755, pos: [46.2, 1.58, 56.4], look: [46.2, 1.44, 51.2], fov: 22 },
  ],
  empty: [
    { f: 1756, pos: [48.8, 1.74, 59.0], look: [46.7, 1.52, 52.4], fov: 31 },
    { f: 1835, pos: [48.3, 1.72, 58.2], look: [46.7, 1.50, 52.2], fov: 28 },
    { f: 1912, pos: [47.9, 1.70, 57.6], look: [46.7, 1.48, 52.0], fov: 26 },
  ],`,
`  court: [
    { f: 1489, pos: [48.4, 1.95, 64.0], look: [46.4, 1.62, 51.0], fov: 35 },
    { f: 1560, pos: [48.0, 1.92, 62.5], look: [46.4, 1.60, 50.6], fov: 32 },
    { f: 1635, pos: [47.7, 1.90, 61.2], look: [46.4, 1.58, 50.2], fov: 30 },
  ],
  verdict: [
    { f: 1636, pos: [46.6, 1.80, 59.4], look: [46.2, 1.55, 50.6], fov: 27 },
    { f: 1700, pos: [46.5, 1.78, 58.8], look: [46.2, 1.53, 50.4], fov: 25 },
    { f: 1755, pos: [46.4, 1.76, 58.2], look: [46.2, 1.51, 50.2], fov: 23 },
  ],
  empty: [
    { f: 1756, pos: [49.2, 1.92, 61.5], look: [46.7, 1.62, 52.4], fov: 32 },
    { f: 1835, pos: [48.7, 1.90, 60.6], look: [46.7, 1.60, 52.2], fov: 29 },
    { f: 1912, pos: [48.3, 1.88, 59.9], look: [46.7, 1.58, 52.0], fov: 27 },
  ],`, 'courtCams');

// ---- outro: high crane over the basin
rep(S, `  outro: [
    { f: 1913, pos: [31.0, 3.60, 68.0], look: [0.0, 6.0, 6.0], fov: 55 },
    { f: 2000, pos: [29.0, 6.20, 65.0], look: [0.0, 7.2, 4.0], fov: 56 },
    { f: 2077, pos: [27.0, 9.20, 62.0], look: [0.0, 8.4, 2.0], fov: 57 },
  ],`,
`  outro: [
    { f: 1913, pos: [38.0, 12.0, 47.0], look: [2.0, 3.0, -4.0], fov: 55 },
    { f: 2000, pos: [36.0, 18.0, 44.0], look: [1.0, 3.4, -6.0], fov: 56 },
    { f: 2077, pos: [34.0, 24.0, 41.0], look: [0.0, 3.8, -8.0], fov: 57 },
  ],`, 'outroCams');

// ---- hat rides the (higher) surface
rep(S, `[18.0, 5.36 + 0.03 * Math.sin(f * 0.2), 22.5], 0.5`, `[18.0, 6.42 + 0.03 * Math.sin(f * 0.2), 22.5], 0.5`, 'hatY');
rep(S, `[10 + i * 4.5, 5.34, 16 + (i % 2) * 5], 0.28`, `[10 + i * 4.5, 6.40, 16 + (i % 2) * 5], 0.28`, 'debY');

// ---- fewer, smaller splashes so they read as spray not fountains
rep(S, `    for (let i = 0; i < 5; i++) {
      const kk = q(clamp(ramp(f, 985 + i * 12, 1075), 0, 1), 2);
      if (kk > 0) out.push(FX('sp' + kk + i, (p) => { p.g.translate(0, 120); p.g.scale(0.62, 0.62); T.fxSplash(p, kk); }, [12 + i * 3.2, 5.2, 12 + (i % 2) * 1.6], 2.4));
    }`,
`    for (let i = 0; i < 3; i++) {
      const kk = q(clamp(ramp(f, 985 + i * 14, 1075), 0, 1), 2);
      if (kk > 0) out.push(FX('sp' + kk + i, (p) => { p.g.translate(0, 150); p.g.scale(0.34, 0.34); T.fxSplash(p, kk); }, [13 + i * 4.0, 3.4, 11.5 + (i % 2) * 1.6], 0.9, { alpha: 0.85 }));
    }`, 'splash');

console.log('story ok');
