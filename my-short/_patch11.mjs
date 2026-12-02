import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---------------- main.js ----------------
// crest blocks must fall with the wall
rep(M, `// crest parapet
for (let i = 0; i < 11; i++) add(tbox(1.2, 1.1, 8.4, 2), M.stone, DAMX - 2.9, DAMTOP + 0.55, -44 + i * 8.8, world);`,
`// crest parapet (tracked so it can fall with the wall)
const damCrest = [];
for (let i = 0; i < 11; i++)
  damCrest.push({ m: add(tbox(1.2, 1.1, 8.4, 2), M.stone, DAMX - 2.9, DAMTOP + 0.55, -44 + i * 8.8, world), y0: DAMTOP + 0.55 });

// foam shock rings on the water at the toe of the dam
const rings = [0, 1].map((i) => {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 72),
    new THREE.MeshBasicMaterial({ color: '#eaf5f6', transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.set(-73, -3, 4.4 + i * 3.2); r.visible = false; world.add(r); return r;
});`, 'crest');

// only the centre block drops out; neighbours lean
rep(M, `    const drop = k <= 1 ? 17 : 1.2;
    b.m.position.set(b.x0 + e * (0.5 + (i - 5) * 0.18), -e * drop, b.z0 + e * (i - 5) * 0.5);
    b.m.rotation.set(0, 0, e * (0.06 + (i - 5) * 0.015));`,
`    const drop = k === 0 ? 16 : 0.7;
    b.m.position.set(b.x0 + e * (0.5 + (i - 5) * 0.18), -e * drop, b.z0 + e * (i - 5) * 0.5);
    b.m.rotation.set(0, 0, e * (k === 0 ? 0.34 : 0.02 + (i - 5) * 0.008));`, 'blockDrop');

rep(M, `  spill.visible = false;`,
`  spill.visible = false;
  damCrest.forEach((c, i) => {
    const k = Math.abs(i - 5);
    const t = Math.max(0, Math.min(1, S.dam * 1.25 - k * 0.22));
    const e = t * t;
    c.m.position.y = c.y0 - e * (k === 0 ? 17 : 0.9);
    c.m.rotation.z = e * (k === 0 ? 0.3 : 0.02);
  });
  rings.forEach((m, i) => {
    const kk = Math.max(0, Math.min(1, S.dam * (i ? 1.4 : 1.2) - i * 0.14));
    m.visible = kk > 0.02;
    if (m.visible) {
      m.position.y = water.position.y + 0.07 + i * 0.02;
      const r = 2.2 + kk * (i ? 15 : 25);
      m.scale.set(r, r, 1);
      m.material.opacity = 0.40 * Math.min(1, kk * 6) * (1 - kk * 0.85);
    }
  });`, 'crestAnim');

// ---------------- story.js ----------------
// dam: downstream, close on the breach as it gives way
rep(S, `  dam: [
    { f: 1121, pos: [-97.0, 6.6, 17.0], look: [-64.0, 5.2, 0.0], fov: 47 },
    { f: 1185, pos: [-92.5, 6.2, 13.5], look: [-64.0, 5.4, 0.0], fov: 43 },
    { f: 1245, pos: [-88.5, 5.8, 10.5], look: [-64.0, 5.6, 0.0], fov: 39 },
  ],`,
`  dam: [
    { f: 1121, pos: [-86.0, 6.35, 24.0], look: [-66.0, 7.90, 4.4], fov: 43 },
    { f: 1185, pos: [-83.0, 6.25, 20.5], look: [-66.0, 7.70, 4.4], fov: 40 },
    { f: 1245, pos: [-80.4, 6.15, 17.2], look: [-66.0, 7.50, 4.4], fov: 37 },
  ],`, 'damCams');

// loss: skim the surface, horizon out of frame
rep(S, `  loss: [
    { f: 1246, pos: [7.0, 6.55, 33.2], look: [6.0, 5.62, 26.0], fov: 36 },
    { f: 1276, pos: [6.8, 6.45, 32.4], look: [6.0, 5.60, 26.0], fov: 32 },
    { f: 1305, pos: [6.6, 6.38, 31.8], look: [6.0, 5.58, 26.0], fov: 28 },
  ],`,
`  loss: [
    { f: 1246, pos: [7.2, 6.98, 30.8], look: [6.0, 5.30, 26.2], fov: 34 },
    { f: 1276, pos: [7.0, 6.90, 30.2], look: [6.0, 5.28, 26.2], fov: 30 },
    { f: 1305, pos: [6.85, 6.82, 29.6], look: [6.0, 5.26, 26.2], fov: 26 },
  ],`, 'lossCams');

// court / verdict: whole table + council in frame, hero in the left third
rep(S, `  court: [
    { f: 1489, pos: [46.3, 1.70, 60.0], look: [46.4, 1.64, 50.4], fov: 43 },
    { f: 1560, pos: [46.3, 1.67, 58.8], look: [46.4, 1.62, 50.3], fov: 40 },
    { f: 1635, pos: [46.3, 1.64, 57.8], look: [46.4, 1.60, 50.2], fov: 37 },
  ],
  verdict: [
    { f: 1636, pos: [47.2, 1.70, 56.4], look: [47.2, 1.62, 50.3], fov: 39 },
    { f: 1700, pos: [47.2, 1.67, 55.4], look: [47.2, 1.60, 50.2], fov: 36 },
    { f: 1755, pos: [47.2, 1.64, 54.6], look: [47.2, 1.58, 50.2], fov: 33 },
  ],`,
`  court: [
    { f: 1489, pos: [46.4, 1.76, 60.4], look: [46.2, 1.52, 50.2], fov: 47 },
    { f: 1560, pos: [46.4, 1.73, 59.6], look: [46.2, 1.50, 50.2], fov: 44 },
    { f: 1635, pos: [46.4, 1.70, 58.8], look: [46.2, 1.48, 50.2], fov: 41 },
  ],
  verdict: [
    { f: 1636, pos: [46.5, 1.72, 58.2], look: [46.4, 1.50, 50.3], fov: 44 },
    { f: 1700, pos: [46.5, 1.69, 57.5], look: [46.4, 1.48, 50.3], fov: 41 },
    { f: 1755, pos: [46.5, 1.66, 56.9], look: [46.4, 1.46, 50.3], fov: 38 },
  ],`, 'courtCams');

// empty: low in front of the table, hat on the dirt
rep(S, `  empty: [
    { f: 1756, pos: [49.3, 2.48, 56.2], look: [45.7, 1.34, 50.7], fov: 37 },
    { f: 1835, pos: [48.9, 2.38, 55.4], look: [45.7, 1.32, 50.7], fov: 34 },
    { f: 1912, pos: [48.6, 2.30, 54.8], look: [45.7, 1.30, 50.7], fov: 31, roll: 1.5 },
  ],`,
`  empty: [
    { f: 1756, pos: [48.0, 1.62, 57.4], look: [45.9, 0.42, 52.9], fov: 36 },
    { f: 1835, pos: [47.7, 1.56, 56.6], look: [45.86, 0.34, 52.85], fov: 32 },
    { f: 1912, pos: [47.4, 1.50, 55.9], look: [45.82, 0.28, 52.82], fov: 28, roll: 1.2 },
  ],`, 'emptyCams');

// council: three chairs, tighter spread
rep(S, `      ['mayor', 44.7, 49.5, seed0 + 1, 'stern', -1],
      ['banker', 46.3, 49.2, seed0 + 2, 'stern', 1],
      ['civC', 47.9, 49.6, seed0 + 3, 'squint', -1],`,
`      ['mayor', 45.2, 49.4, seed0 + 1, 'stern', -1],
      ['banker', 46.4, 49.2, seed0 + 2, 'stern', 1],
      ['civC', 47.6, 49.45, seed0 + 3, 'squint', -1],`, 'councilPos');

rep(S, `    case 'court': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.9, DECK, 52.4], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [48.2, DECK, 49.5], { tint }));
      break;
    }
    case 'verdict': {
      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.4, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [47.9, DECK, 49.5], { tint }));
      break;
    }`,
`    case 'court': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.85, DECK, 52.5], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [45.2, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [46.4, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'stern', facing: -1, blink: blinkAt(f, 83), L: 'hang', R: 'hip' }, [47.6, DECK, 49.45], { tint }));
      break;
    }
    case 'verdict': {
      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'point' }, [45.2, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [46.4, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'squint', facing: -1, blink: blinkAt(f, 83), L: 'cross', R: 'hip' }, [47.6, DECK, 49.45], { tint }));
      break;
    }`, 'courtCast');

// empty: hat + page on the dirt where he stood
rep(S, `      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.62, y: 1.12, z: 50.72, s: 0.32, order: 6, blob: false, shadow: true, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.10 + t * 0.9, y: 1.14 + t * 1.5, z: 51.02 - t * 0.5, s: 0.17, order: 6, blob: false, shadow: true, tint, roll: 8 + t * 260, alpha: 1 - t * 0.85 });`,
`      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: -0.02, z: 52.90, s: 1.02, order: 6, blob: false, shadow: true, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.55 - t * 0.26 + 0.07 * Math.sin(f * 0.06), y: 2.05 - t * 1.45, z: 52.28, s: 0.19, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });`, 'emptyProps');

// dam FX: a plume of water out of the breach instead of the white board
rep(S, `  if (S.id === 'dam') {
    const k = q(ramp(f, 1178, 1244), 2);
    if (k > 0.02) {
      out.push(FX('falls' + k, (p) => {
        p.poly([[54, 150], [300, 120], [546, 150], [566, 900], [470, 934], [392, 872], [300, 940], [206, 874], [128, 936], [36, 900]], '#e7eff1', 9);
        for (let i = 0; i < 5; i++) p.band([[110 + i * 96, 200], [104 + i * 96, 880]], 'rgba(255,255,255,.75)', 16, 0, 'butt');
      }, [-67.5, 0, 0], 6.6 * k + 0.6, { alpha: 0.92 }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.4)), [-70, 0, 0], 3.2 + k * 1.6, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.4)), [-72, 0, 9], 2.6 + k * 1.2, { alpha: 0.7 }));
    }
  }`,
`  if (S.id === 'dam') {
    const k = q(smooth(ramp(f, 1184, 1232)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;
    if (k > 0.01) {
      const s = 3.0 + k * 3.3;
      out.push(FX('pl1' + k, plumeDraw(k), [-72.4, wy + s * 1.02, 4.4], s, { alpha: 0.95 }));
      out.push(FX('pl2' + k, plumeDraw(k * 0.8), [-73.6, wy + s * 0.86, 10.6], s * 0.78, { alpha: 0.6 }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.3)), [-75.5, wy + 0.7, 4.4], 3.0 + k * 2.0, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.1)), [-78.0, wy + 0.5, 11.0], 2.4 + k * 1.5, { alpha: 0.65 }));
    }
  }`, 'damFx');

// the plume drawing
rep(S, `const sprayDraw = (k) => (p) => {`,
`const plumeDraw = (k) => (p) => {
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
};
const sprayDraw = (k) => (p) => {`, 'plume');

// loss hat a touch lower/larger
rep(S, `    out.push(FX('hat' + q(Math.sin(f * 0.2)), hatDraw, [6.0, wy - 0.04 + 0.03 * Math.sin(f * 0.2), 26.0], 0.86, { roll: q(Math.sin(f * 0.06) * 7, 1) }));`,
`    out.push(FX('hat' + q(Math.sin(f * 0.2)), hatDraw, [6.0, wy - 0.13 + 0.03 * Math.sin(f * 0.2), 26.0], 1.06, { roll: q(Math.sin(f * 0.06) * 6, 1) }));`, 'lossHat');

// no paper snow in the empty beat
rep(S, `  if (S.id === 'empty' && f > 1766) {
    const k = q(ramp(f, 1766, 1822), 2);
    for (let i = 0; i < 6; i++) {
      const t = (k + i / 6) % 1;
      out.push(FX('pp' + i, (p) => T.fxPaper(p), [46.0 + Math.sin(i * 2.3) * 1.5 + t * 2.2, 1.3 + t * 3.0, 52.4 + Math.cos(i * 1.7) * 1.2], 0.30, { roll: q(t * 260 + i * 31, 1), alpha: 1 - t }));
    }
  }`, '', 'paperSnow');

rep(S, `    case 'empty': return { focus: dist(C.pos, [45.7, 1.3, 50.8]), cinf: 5 };`,
`    case 'empty': return { focus: dist(C.pos, [45.75, 0.12, 52.9]), cinf: 4 };`, 'dofEmpty');

console.log('ok');
