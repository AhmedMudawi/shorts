import fs from 'fs';
// tolerant of CRLF: normalise the whole file to \n, patch, write back
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js', P = 'web/paint.js';

// ================= paint.js: sun-cracked bed reads at day exposure =================
rep(P, `  g.fillStyle = '#c2a778'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = hsl(36 + r() * 10, 26, 58 + r() * 18, .55);`,
`  g.fillStyle = '#b79b6c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = hsl(36 + r() * 10, 27, 54 + r() * 15, .55);`, 'crackBase');

rep(P, `  const pts = []; for (let i = 0; i < 46; i++) pts.push([r() * 512, r() * 512]);
  g.strokeStyle = 'rgba(78,58,34,.42)'; g.lineWidth = 2.4;`,
`  const pts = []; for (let i = 0; i < 34; i++) pts.push([r() * 512, r() * 512]);
  g.strokeStyle = 'rgba(58,40,22,.62)'; g.lineWidth = 3.6;`, 'crackSeams');

rep(P, `    if (Math.sqrt(d2) - Math.sqrt(d1) < 3.2) { g.fillRect(x, y, 8, 8); }`,
`    if (Math.sqrt(d2) - Math.sqrt(d1) < 4.4) { g.fillRect(x, y, 8, 8); }`, 'crackWidth');

// ================= story.js =================

// drain a beat later so the loss shot keeps its water
rep(S, `- smooth(ramp(f, 1246, 1360)) * 1.02;`, `- smooth(ramp(f, 1300, 1400)) * 1.02;`, 'drain');

// ---- cameras ----
rep(S, `  reservoir: [
    { f: 141, pos: [-6.0, 2.40, 40.0], look: [-56.0, 7.0, 2.0], fov: 44 },
    { f: 200, pos: [-8.0, 2.70, 36.0], look: [-57.0, 7.6, 2.0], fov: 41 },
    { f: 248, pos: [-10.0, 3.00, 32.0], look: [-58.0, 8.2, 2.0], fov: 38 },
  ],`,
`  reservoir: [
    { f: 141, pos: [-4.0, 6.50, 54.0], look: [-56.0, 6.4, 2.0], fov: 46 },
    { f: 200, pos: [-6.0, 7.20, 49.0], look: [-57.0, 6.8, 2.0], fov: 43 },
    { f: 248, pos: [-8.0, 7.90, 44.5], look: [-58.0, 7.2, 2.0], fov: 40 },
  ],`, 'resCams');

rep(S, `  build: [
    { f: 591, pos: [24.0, 4.20, 12.0], look: [10.0, 4.00, -12.0], fov: 44 },
    { f: 670, pos: [22.0, 4.60, 9.5], look: [10.0, 4.30, -12.0], fov: 42 },
    { f: 745, pos: [20.4, 5.00, 7.5], look: [10.0, 4.70, -12.0], fov: 40 },
  ],`,
`  build: [
    { f: 591, pos: [21.4, 3.00, 4.6], look: [11.4, 2.35, -8.6], fov: 46 },
    { f: 670, pos: [20.2, 3.30, 3.0], look: [11.4, 2.65, -8.6], fov: 44 },
    { f: 745, pos: [19.2, 3.60, 1.6], look: [11.4, 2.95, -8.6], fov: 42 },
  ],`, 'buildCams');

rep(S, `  loss: [
    { f: 1246, pos: [7.2, 7.05, 35.0], look: [6.0, 5.65, 26.0], fov: 34 },
    { f: 1275, pos: [7.0, 5.90, 34.4], look: [6.0, 4.45, 26.0], fov: 31 },
    { f: 1305, pos: [6.8, 2.75, 34.0], look: [6.0, 1.30, 26.0], fov: 28 },
  ],`,
`  loss: [
    { f: 1246, pos: [7.4, 7.10, 35.5], look: [6.0, 5.50, 26.0], fov: 34 },
    { f: 1276, pos: [7.1, 7.00, 35.0], look: [6.0, 5.50, 26.0], fov: 31 },
    { f: 1305, pos: [6.8, 6.92, 34.4], look: [6.0, 5.48, 26.0], fov: 27 },
  ],`, 'lossCams');

rep(S, `  defiant: [
    { f: 1306, pos: [2.6, 2.55, 75.0], look: [0.6, 1.55, 68.2], fov: 33 },
    { f: 1400, pos: [2.2, 2.35, 73.4], look: [0.6, 1.53, 67.8], fov: 30 },
    { f: 1488, pos: [1.8, 2.15, 72.0], look: [0.6, 1.51, 67.4], fov: 27, roll: -2 },
  ],`,
`  defiant: [
    { f: 1306, pos: [49.0, 2.05, 61.4], look: [46.2, 1.62, 53.9], fov: 34 },
    { f: 1400, pos: [48.5, 2.00, 60.2], look: [46.2, 1.60, 53.6], fov: 31 },
    { f: 1488, pos: [48.1, 1.96, 59.2], look: [46.2, 1.58, 53.3], fov: 28, roll: -2 },
  ],`, 'defiantCams');

rep(S, `  court: [
    { f: 1489, pos: [46.3, 2.38, 63.4], look: [46.4, 1.58, 51.6], fov: 39 },
    { f: 1560, pos: [46.2, 2.34, 61.8], look: [46.4, 1.56, 51.2], fov: 36 },
    { f: 1635, pos: [46.1, 2.30, 60.4], look: [46.4, 1.54, 50.8], fov: 34 },
  ],
  verdict: [
    { f: 1636, pos: [47.4, 2.26, 59.2], look: [47.3, 1.52, 50.6], fov: 34 },
    { f: 1700, pos: [47.4, 2.22, 58.0], look: [47.3, 1.50, 50.4], fov: 32 },
    { f: 1755, pos: [47.4, 2.18, 57.0], look: [47.3, 1.48, 50.2], fov: 30 },
  ],
  empty: [
    { f: 1756, pos: [48.0, 2.20, 62.2], look: [46.4, 1.56, 53.4], fov: 33 },
    { f: 1835, pos: [47.7, 2.16, 61.0], look: [46.4, 1.54, 53.0], fov: 30 },
    { f: 1912, pos: [47.4, 2.12, 60.0], look: [46.4, 1.52, 52.6], fov: 28 },
  ],`,
`  court: [
    { f: 1489, pos: [45.7, 2.55, 63.0], look: [46.4, 1.78, 51.2], fov: 42 },
    { f: 1560, pos: [45.6, 2.50, 61.4], look: [46.4, 1.76, 50.8], fov: 39 },
    { f: 1635, pos: [45.5, 2.46, 60.0], look: [46.4, 1.74, 50.4], fov: 36 },
  ],
  verdict: [
    { f: 1636, pos: [47.0, 2.52, 58.4], look: [47.0, 1.80, 50.6], fov: 34 },
    { f: 1700, pos: [47.0, 2.48, 57.2], look: [47.0, 1.78, 50.4], fov: 32 },
    { f: 1755, pos: [47.0, 2.44, 56.2], look: [47.0, 1.76, 50.2], fov: 30 },
  ],
  empty: [
    { f: 1756, pos: [46.6, 1.18, 57.8], look: [45.62, 0.52, 52.6], fov: 30 },
    { f: 1835, pos: [46.4, 1.12, 56.8], look: [45.60, 0.48, 52.5], fov: 27 },
    { f: 1912, pos: [46.2, 1.06, 56.0], look: [45.58, 0.45, 52.4], fov: 24, roll: 1.5 },
  ],`, 'townCams');

// ---- actors ----
rep(S, `      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hip', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [0.6, 0, 68.0], { tint });`,
`      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hang', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [46.2, DECK, 53.9], { tint });`, 'defiantPos');

rep(S, `    case 'empty': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1830 ? 'sad' : 'stubborn', facing: 1, blink: blinkAt(f, 3), L: 'hang', R: 'hang', tilt: q(2.2 * Math.sin(f * 0.22), 1) }, [46.5, DECK, 54.4], { tint }));
      break;
    }`,
`    case 'empty': {
      // he is gone: only the bowler hat and a scrap of the recipe are left
      const t = q(ramp(f, 1874, 1910), 2);
      out.push({ key: 'hat' + q(f * 0.02), draw: (p) => T.fxHat(p), x: 45.72, y: 0.03, z: 52.90, s: 0.34, order: 6, blob: false, shadow: true, tint, roll: -9 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.30 + t * 1.45, y: 0.04 + t * 1.55, z: 52.35 - t * 0.65, s: 0.19, order: 6, blob: false, shadow: true, tint, roll: 14 + t * 300, alpha: 1 - t * 0.85 });
      break;
    }`, 'emptyActor');

// the old floating recipe card is now driven inside actorsAt
rep(S, `  if (S.id === 'empty' && f > 1840) {
    const t = q(ramp(f, 1866, 1912), 2);
    out.push(FX('rec' + t, (p) => T.fxPaper(p), [47.2 + t * 2.4 + 0.2 * Math.sin(f * 0.1), 1.44 + t * 2.8, 54.4 - t * 1.6], 0.34, { roll: q(t * 300, 1), alpha: 1 - t * 0.9 }));
  }
`, ``, 'recipe');

// dam burst: spray goes up as pale dust, not a blue crown
rep(S, `      out.push(FX('jet' + k, (p) => { p.g.translate(0, 120); p.g.scale(0.9, 0.9); T.fxSplash(p, k); }, [-56, 10.2, 0], 2.6, { alpha: 0.95 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#e6ecef'), [-54, 3.5, 2], 3.4, { alpha: 0.5 }));`,
`      for (let i = 0; i < 4; i++) out.push(FX('jp' + k + i, (p) => T.fxDust(p, Math.min(1, k * 0.9 + i * 0.1), '#eef3f5'), [-56 + (i % 2) * 3.0, 1.4 + i * 2.1, -4.5 + i * 3.0], 2.2 + i * 0.5, { alpha: 0.62 - i * 0.09 }));`, 'damFx');

// ---- focus ----
rep(S, `const HERO_P = [0.6, 1.5, 68.0], COUNCIL = [46.9, 1.6, 50.4];`,
`const HERO_P = [46.2, 1.5, 53.9], COUNCIL = [46.4, 1.6, 50.2];`, 'focusConsts');

rep(S, `    case 'verdict': return { focus: dist(C.pos, [47.3, 1.4, 50.6]), cinf: 7 };
    case 'empty': return { focus: dist(C.pos, [46.5, 1.5, 54.0]), cinf: 6 };`,
`    case 'verdict': return { focus: dist(C.pos, [47.0, 1.5, 50.4]), cinf: 8 };
    case 'empty': return { focus: dist(C.pos, [45.8, 0.4, 52.8]), cinf: 4 };`, 'dofTown');

console.log('ok');
