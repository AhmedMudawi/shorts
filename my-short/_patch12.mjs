import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';

// ---- dam camera a little further back ----
rep(S, `  dam: [
    { f: 1121, pos: [-86.0, 6.35, 24.0], look: [-66.0, 7.90, 4.4], fov: 43 },
    { f: 1185, pos: [-83.0, 6.25, 20.5], look: [-66.0, 7.70, 4.4], fov: 40 },
    { f: 1245, pos: [-80.4, 6.15, 17.2], look: [-66.0, 7.50, 4.4], fov: 37 },
  ],`,
`  dam: [
    { f: 1121, pos: [-92.0, 7.30, 28.0], look: [-64.0, 7.60, 2.6], fov: 43 },
    { f: 1185, pos: [-89.0, 7.25, 24.0], look: [-64.5, 7.55, 3.0], fov: 41 },
    { f: 1245, pos: [-86.0, 7.20, 20.0], look: [-65.0, 7.50, 3.4], fov: 38 },
  ],`, 'damCams');

// ---- loss: back off, keep the horizon out, hat in the lower third ----
rep(S, `  loss: [
    { f: 1246, pos: [7.2, 6.98, 30.8], look: [6.0, 5.30, 26.2], fov: 34 },
    { f: 1276, pos: [7.0, 6.90, 30.2], look: [6.0, 5.28, 26.2], fov: 30 },
    { f: 1305, pos: [6.85, 6.82, 29.6], look: [6.0, 5.26, 26.2], fov: 26 },
  ],`,
`  loss: [
    { f: 1246, pos: [7.8, 7.20, 34.4], look: [6.2, 5.42, 26.6], fov: 30 },
    { f: 1276, pos: [7.5, 7.12, 33.6], look: [6.2, 5.40, 26.6], fov: 27 },
    { f: 1305, pos: [7.3, 7.05, 33.0], look: [6.2, 5.38, 26.6], fov: 24 },
  ],`, 'lossCams');

// ---- empty: higher, looking down on the hat with the table behind ----
rep(S, `  empty: [
    { f: 1756, pos: [48.0, 1.62, 57.4], look: [45.9, 0.42, 52.9], fov: 36 },
    { f: 1835, pos: [47.7, 1.56, 56.6], look: [45.86, 0.34, 52.85], fov: 32 },
    { f: 1912, pos: [47.4, 1.50, 55.9], look: [45.82, 0.28, 52.82], fov: 28, roll: 1.2 },
  ],`,
`  empty: [
    { f: 1756, pos: [48.4, 2.14, 57.6], look: [46.0, 0.40, 52.9], fov: 38 },
    { f: 1835, pos: [48.1, 2.05, 56.9], look: [45.9, 0.34, 52.88], fov: 34 },
    { f: 1912, pos: [47.85, 1.98, 56.3], look: [45.85, 0.30, 52.86], fov: 30, roll: 1.2 },
  ],`, 'emptyCams');

// hat on the dirt: no fat blob shadow, bigger brim
rep(S, `      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: -0.02, z: 52.90, s: 1.02, order: 6, blob: false, shadow: true, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.55 - t * 0.26 + 0.07 * Math.sin(f * 0.06), y: 2.05 - t * 1.45, z: 52.28, s: 0.19, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });`,
`      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.34, order: 6, blob: false, shadow: true, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.62 - t * 0.30 + 0.07 * Math.sin(f * 0.06), y: 2.10 - t * 1.52, z: 52.20, s: 0.20, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });`, 'emptyProps');

// hero clear of the frame edge
rep(S, `L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.85, DECK, 52.5], { tint }));`,
`L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [45.40, DECK, 53.15], { tint }));`, 'heroCourt');

// ---- dam burst: solid cartoon crown of water ----
rep(S, `const plumeDraw = (k) => (p) => {
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const y = 972 - t * 770 + Math.sin(i * 2.7 + k * 5) * 24;
    const w = 105 + 235 * Math.pow(t, 0.55);
    const x = 300 + Math.sin(i * 1.9 + k * 7) * (26 + 110 * t);
    p.ell(x, y, w, w * (0.70 + 0.22 * Math.sin(i * 1.3)), \`rgba(226,239,243,\${(0.30 * (1 - 0.5 * t)).toFixed(3)})\`, 0);
  }
  for (let i = 0; i < 7; i++) {
    const x = 160 + i * 48;
    p.band([[x, 980], [x + Math.sin(i * 2.2 + k * 4) * 34, 570 - (i % 3) * 70]], 'rgba(252,254,254,.24)', 13, 0, 'round');
  }
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + k * 8, r = 110 + (i % 5) * 68;
    p.ell(300 + Math.cos(a) * r, 880 - Math.sin(a) * 290 - (i % 3) * 90, 10, 10, 'rgba(255,255,255,.72)', 0);
  }
};`,
`const plumeDraw = (k) => (p) => {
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
};`, 'plume');

rep(S, `    if (k > 0.01) {
      const s = 3.0 + k * 3.3;
      out.push(FX('pl1' + k, plumeDraw(k), [-72.4, wy + s * 1.02, 4.4], s, { alpha: 0.95 }));
      out.push(FX('pl2' + k, plumeDraw(k * 0.8), [-73.6, wy + s * 0.86, 10.6], s * 0.78, { alpha: 0.6 }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.3)), [-75.5, wy + 0.7, 4.4], 3.0 + k * 2.0, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.1)), [-78.0, wy + 0.5, 11.0], 2.4 + k * 1.5, { alpha: 0.65 }));
    }`,
`    if (k > 0.01) {
      const s = 4.4 + k * 1.6;
      out.push(FX('pl1' + k, plumeDraw(k), [-73.2, wy - 0.9, 4.4], s, { alpha: 1 }));
      out.push(FX('pl2' + k, plumeDraw(k * 0.72), [-74.6, wy - 0.75, 12.0], s * 0.72, { alpha: 1, tint: '#c6d9e1' }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.3)), [-77.0, wy + 0.55, 4.4], 3.2 + k * 2.0, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.1)), [-79.5, wy + 0.35, 12.0], 2.6 + k * 1.5, { alpha: 0.6 }));
    }`, 'plumePlace');

// loss: debris closer to the hat so it has context
rep(S, `    for (let i = 0; i < 4; i++) out.push(FX('deb' + i, (p) => T.fxPlank(p), [3.4 + i * 2.7, wy + 0.04, 22.0 + i * 1.6], 0.22, { roll: q(18 + i * 41 + f * 0.1, 1) }));`,
`    for (let i = 0; i < 5; i++) out.push(FX('deb' + i, (p) => T.fxPlank(p), [3.2 + i * 1.55, wy + 0.05, 24.4 + (i % 3) * 1.5], 0.19, { roll: q(12 + i * 47 + f * 0.1, 1), alpha: 0.9 }));`, 'lossDebris');

console.log('ok');
