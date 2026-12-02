import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---- main.js: roll is authored in degrees everywhere (camera roll too) ----
rep(M, `c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);`,
`c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), rx(a.roll || 0));`, 'cardRoll');

// ---- story.js ----
// a bowler hat drawn low in the card so a card based at ground level sits on it
rep(S, `// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) =>`, `// ---------- 2D effects ----------
const hatDraw = (p) => {
  p.ell(300, 930, 212, 44, '#2f2a26', 11);
  p.poly([[250, 918], [268, 842], [332, 842], [350, 918]], '#3a332d', 11);
  p.band([[256, 900], [344, 900]], '#191716', 17, 5, 'round');
};
const FX = (key, draw, pos, s, extra = {}) =>`, 'hatDraw');

rep(S, `      out.push({ key: 'hat' + q(f * 0.02), draw: (p) => { p.ell(300, 560, 235, 52, '#2f2a26', 11); p.poly([[238, 545], [262, 440], [338, 440], [362, 545]], '#3a332d', 11); p.band([[246, 520], [354, 520]], '#191716', 17, 5, 'round'); }, x: 45.72, y: 0.02, z: 52.90, s: 0.5, order: 6, blob: false, shadow: true, tint, roll: -9 });`,
`      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: 0.02, z: 52.90, s: 0.34, order: 6, blob: false, shadow: true, tint, roll: -9 });`, 'emptyHat');

rep(S, `    out.push(FX('hat' + q(Math.sin(f * 0.2)), (p) => T.fxHat(p), [6.0, wy + 0.16 + 0.03 * Math.sin(f * 0.2), 26.0], 0.55, { roll: q(Math.sin(f * 0.06) * 10, 1) }));`,
`    out.push(FX('hat' + q(Math.sin(f * 0.2)), hatDraw, [6.0, wy - 0.04 + 0.03 * Math.sin(f * 0.2), 26.0], 0.86, { roll: q(Math.sin(f * 0.06) * 7, 1) }));`, 'lossHat');

// ---- court / verdict: level cameras so the table is an edge, not a wall ----
rep(S, `  court: [
    { f: 1489, pos: [45.7, 2.55, 63.0], look: [46.4, 1.78, 51.2], fov: 42 },
    { f: 1560, pos: [45.6, 2.50, 61.4], look: [46.4, 1.76, 50.8], fov: 39 },
    { f: 1635, pos: [45.5, 2.46, 60.0], look: [46.4, 1.74, 50.4], fov: 36 },
  ],
  verdict: [
    { f: 1636, pos: [47.0, 2.52, 58.4], look: [47.0, 1.80, 50.6], fov: 34 },
    { f: 1700, pos: [47.0, 2.48, 57.2], look: [47.0, 1.78, 50.4], fov: 32 },
    { f: 1755, pos: [47.0, 2.44, 56.2], look: [47.0, 1.76, 50.2], fov: 30 },
  ],`,
`  court: [
    { f: 1489, pos: [45.9, 1.66, 63.4], look: [46.6, 1.62, 50.4], fov: 44 },
    { f: 1560, pos: [45.9, 1.63, 61.6], look: [46.6, 1.60, 50.3], fov: 41 },
    { f: 1635, pos: [45.9, 1.60, 60.0], look: [46.6, 1.58, 50.2], fov: 38 },
  ],
  verdict: [
    { f: 1636, pos: [47.2, 1.68, 60.2], look: [47.2, 1.60, 50.3], fov: 40 },
    { f: 1700, pos: [47.2, 1.65, 58.4], look: [47.2, 1.58, 50.2], fov: 37 },
    { f: 1755, pos: [47.2, 1.62, 57.0], look: [47.2, 1.56, 50.2], fov: 34 },
  ],`, 'courtCams');

rep(S, `      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'cross', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [48.2, DECK, 49.5], { tint }));`,
`      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.4, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [47.9, DECK, 49.5], { tint }));`, 'verdictPos');

// ---- flood: the town under water, not a bridge deck ----
rep(S, `  flood: [
    { f: 976,  pos: [40.0, 13.5, 40.0], look: [17.5, 5.20, 11.5], fov: 44 },
    { f: 1050, pos: [36.0, 12.6, 36.0], look: [17.5, 5.20, 11.5], fov: 41 },
    { f: 1120, pos: [32.5, 11.8, 32.5], look: [17.5, 5.20, 11.5], fov: 38 },
  ],`,
`  flood: [
    { f: 976,  pos: [30.0, 12.5, 47.0], look: [80.0, 3.6, 16.0], fov: 47 },
    { f: 1050, pos: [27.0, 11.8, 43.0], look: [80.0, 3.4, 16.0], fov: 44 },
    { f: 1120, pos: [24.5, 11.2, 39.5], look: [80.0, 3.2, 16.0], fov: 41 },
  ],`, 'floodCams');

// ---- dam: look straight up the reservoir at the wall ----
rep(S, `  dam: [
    { f: 1121, pos: [-30.0, 11.5, 34.0], look: [-57.0, 7.2, 0.0], fov: 40 },
    { f: 1185, pos: [-32.0, 11.2, 31.0], look: [-57.0, 7.0, 0.0], fov: 37 },
    { f: 1245, pos: [-34.0, 10.9, 28.5], look: [-57.0, 6.8, 0.0], fov: 34 },
  ],`,
`  dam: [
    { f: 1121, pos: [-14.0, 14.6, 15.0], look: [-60.0, 5.4, -2.0], fov: 44 },
    { f: 1185, pos: [-16.5, 14.0, 12.0], look: [-60.0, 5.4, -2.0], fov: 40 },
    { f: 1245, pos: [-19.0, 13.4, 9.0], look: [-60.0, 5.4, -2.0], fov: 36 },
  ],`, 'damCams');

// ---- loss: skim the surface ----
rep(S, `  loss: [
    { f: 1246, pos: [7.4, 7.10, 35.5], look: [6.0, 5.50, 26.0], fov: 34 },
    { f: 1276, pos: [7.1, 7.00, 35.0], look: [6.0, 5.50, 26.0], fov: 31 },
    { f: 1305, pos: [6.8, 6.92, 34.4], look: [6.0, 5.48, 26.0], fov: 27 },
  ],`,
`  loss: [
    { f: 1246, pos: [7.0, 6.55, 33.2], look: [6.0, 5.62, 26.0], fov: 36 },
    { f: 1276, pos: [6.8, 6.45, 32.4], look: [6.0, 5.60, 26.0], fov: 32 },
    { f: 1305, pos: [6.6, 6.38, 31.8], look: [6.0, 5.58, 26.0], fov: 28 },
  ],`, 'lossCams');

console.log('ok');
