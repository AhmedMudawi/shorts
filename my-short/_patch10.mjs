import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---------- main.js ----------
// water rises sooner: the train is already drowning when the flood cut lands
rep(M, `  water.position.y = -2.6 + S.water * 8.1;`, `  water.position.y = -2.6 + S.water * 8.1;`, 'waterNoop');

// dam rupture: only the centre blocks drop out of the wall
rep(M, `  damBlocks.forEach((b, i) => {
    const t = Math.max(0, Math.min(1, S.dam * 1.30 - Math.abs(i - 5) * 0.28));
    const e = t * t;
    b.m.position.set(b.x0 + e * (0.9 + (i - 5) * 0.22), -e * (6.0 + Math.abs(i - 5) * 0.7), b.z0 + e * (i - 5) * 0.6);
    b.m.rotation.set(0, 0, e * (0.10 + (i - 5) * 0.022));
  });`,
`  damBlocks.forEach((b, i) => {
    const k = Math.abs(i - 5);
    const t = Math.max(0, Math.min(1, S.dam * 1.25 - k * 0.22));
    const e = t * t;
    const drop = k <= 1 ? 17 : 1.2;
    b.m.position.set(b.x0 + e * (0.5 + (i - 5) * 0.18), -e * drop, b.z0 + e * (i - 5) * 0.5);
    b.m.rotation.set(0, 0, e * (0.06 + (i - 5) * 0.015));
  });`, 'damBreak');

// boat sits flat on the mud
rep(M, `const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.30, 12); boat.rotation.set(0.06, 2.10, 0.17); world.add(boat);`,
`const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.12, 12); boat.rotation.set(0.03, 2.15, 0.05); world.add(boat);`, 'boat');

// ---------- story.js ----------
// cleaner bowler, drawn at the foot of the card
rep(S, `const hatDraw = (p) => {
  p.ell(300, 930, 212, 44, '#2f2a26', 11);
  p.poly([[250, 918], [268, 842], [332, 842], [350, 918]], '#3a332d', 11);
  p.band([[256, 900], [344, 900]], '#191716', 17, 5, 'round');
};`,
`const hatDraw = (p) => {
  p.ell(300, 916, 198, 50, '#2f2a26', 10);
  p.poly([[212, 906], [220, 850], [244, 822], [356, 822], [380, 850], [388, 906]], '#3a332d', 10);
  p.band([[224, 898], [376, 898]], '#191716', 16, 4, 'round');
  p.ell(300, 826, 46, 10, '#4b423a', 0);
};
const sprayDraw = (k) => (p) => {
  for (let i = 0; i < 8; i++) {
    const a = i * 0.79, r = 90 + 120 * k;
    p.ell(300 + Math.cos(a) * r, 800 + Math.sin(a) * r * 0.4, 150 + 45 * k, 115 + 30 * k, \`rgba(238,245,247,\${(0.55 - 0.36 * k).toFixed(3)})\`, 0);
  }
};`, 'hatDraw');

// flood: bridges and the drowned train, seen across the water
rep(S, `  flood: [
    { f: 976,  pos: [30.0, 12.5, 47.0], look: [80.0, 3.6, 16.0], fov: 47 },
    { f: 1050, pos: [27.0, 11.8, 43.0], look: [80.0, 3.4, 16.0], fov: 44 },
    { f: 1120, pos: [24.5, 11.2, 39.5], look: [80.0, 3.2, 16.0], fov: 41 },
  ],`,
`  flood: [
    { f: 976,  pos: [33.5, 8.6, 2.5], look: [14.0, 4.9, 15.0], fov: 47 },
    { f: 1050, pos: [31.0, 8.2, 3.6], look: [14.0, 4.8, 14.4], fov: 44 },
    { f: 1120, pos: [28.6, 7.8, 4.6], look: [14.0, 4.7, 13.9], fov: 41 },
  ],`, 'floodCams');

// dam: from downstream, under the wall, as the middle gives way
rep(S, `  dam: [
    { f: 1121, pos: [-14.0, 14.6, 15.0], look: [-60.0, 5.4, -2.0], fov: 44 },
    { f: 1185, pos: [-16.5, 14.0, 12.0], look: [-60.0, 5.4, -2.0], fov: 40 },
    { f: 1245, pos: [-19.0, 13.4, 9.0], look: [-60.0, 5.4, -2.0], fov: 36 },
  ],`,
`  dam: [
    { f: 1121, pos: [-97.0, 6.6, 17.0], look: [-64.0, 5.2, 0.0], fov: 47 },
    { f: 1185, pos: [-92.5, 6.2, 13.5], look: [-64.0, 5.4, 0.0], fov: 43 },
    { f: 1245, pos: [-88.5, 5.8, 10.5], look: [-64.0, 5.6, 0.0], fov: 39 },
  ],`, 'damCams');

// court / verdict: closer on the faces, table stays a foreground edge
rep(S, `  court: [
    { f: 1489, pos: [45.9, 1.66, 63.4], look: [46.6, 1.62, 50.4], fov: 44 },
    { f: 1560, pos: [45.9, 1.63, 61.6], look: [46.6, 1.60, 50.3], fov: 41 },
    { f: 1635, pos: [45.9, 1.60, 60.0], look: [46.6, 1.58, 50.2], fov: 38 },
  ],
  verdict: [
    { f: 1636, pos: [47.2, 1.68, 60.2], look: [47.2, 1.60, 50.3], fov: 40 },
    { f: 1700, pos: [47.2, 1.65, 58.4], look: [47.2, 1.58, 50.2], fov: 37 },
    { f: 1755, pos: [47.2, 1.62, 57.0], look: [47.2, 1.56, 50.2], fov: 34 },
  ],
  empty: [
    { f: 1756, pos: [46.6, 1.18, 57.8], look: [45.62, 0.52, 52.6], fov: 30 },
    { f: 1835, pos: [46.4, 1.12, 56.8], look: [45.60, 0.48, 52.5], fov: 27 },
    { f: 1912, pos: [46.2, 1.06, 56.0], look: [45.58, 0.45, 52.4], fov: 24, roll: 1.5 },
  ],`,
`  court: [
    { f: 1489, pos: [46.3, 1.70, 60.0], look: [46.4, 1.64, 50.4], fov: 43 },
    { f: 1560, pos: [46.3, 1.67, 58.8], look: [46.4, 1.62, 50.3], fov: 40 },
    { f: 1635, pos: [46.3, 1.64, 57.8], look: [46.4, 1.60, 50.2], fov: 37 },
  ],
  verdict: [
    { f: 1636, pos: [47.2, 1.70, 56.4], look: [47.2, 1.62, 50.3], fov: 39 },
    { f: 1700, pos: [47.2, 1.67, 55.4], look: [47.2, 1.60, 50.2], fov: 36 },
    { f: 1755, pos: [47.2, 1.64, 54.6], look: [47.2, 1.58, 50.2], fov: 33 },
  ],
  empty: [
    { f: 1756, pos: [49.3, 2.48, 56.2], look: [45.7, 1.34, 50.7], fov: 37 },
    { f: 1835, pos: [48.9, 2.38, 55.4], look: [45.7, 1.32, 50.7], fov: 34 },
    { f: 1912, pos: [48.6, 2.30, 54.8], look: [45.7, 1.30, 50.7], fov: 31, roll: 1.5 },
  ],`, 'townCams');

// empty: hat and recipe left on the table
rep(S, `      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: 0.02, z: 52.90, s: 0.34, order: 6, blob: false, shadow: true, tint, roll: -9 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.30 + t * 1.45, y: 0.04 + t * 1.55, z: 52.35 - t * 0.65, s: 0.19, order: 6, blob: false, shadow: true, tint, roll: 14 + t * 300, alpha: 1 - t * 0.85 });`,
`      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.62, y: 1.12, z: 50.72, s: 0.32, order: 6, blob: false, shadow: true, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 46.10 + t * 0.9, y: 1.14 + t * 1.5, z: 51.02 - t * 0.5, s: 0.17, order: 6, blob: false, shadow: true, tint, roll: 8 + t * 260, alpha: 1 - t * 0.85 });`, 'emptyActor');

// dam burst visuals: a sheet of water through the breach + spray
rep(S, `  if (S.id === 'dam') {
    const k = q(ramp(f, 1188, 1242), 2);
    if (k > 0) {
      for (let i = 0; i < 4; i++) out.push(FX('jp' + k + i, (p) => T.fxDust(p, Math.min(1, k * 0.9 + i * 0.1), '#eef3f5'), [-56 + (i % 2) * 3.0, 1.4 + i * 2.1, -4.5 + i * 3.0], 2.2 + i * 0.5, { alpha: 0.62 - i * 0.09 }));
    }
  }`,
`  if (S.id === 'dam') {
    const k = q(ramp(f, 1178, 1244), 2);
    if (k > 0.02) {
      out.push(FX('falls' + k, (p) => {
        p.poly([[54, 150], [300, 120], [546, 150], [566, 900], [470, 934], [392, 872], [300, 940], [206, 874], [128, 936], [36, 900]], '#e7eff1', 9);
        for (let i = 0; i < 5; i++) p.band([[110 + i * 96, 200], [104 + i * 96, 880]], 'rgba(255,255,255,.75)', 16, 0, 'butt');
      }, [-67.5, 0, 0], 6.6 * k + 0.6, { alpha: 0.92 }));
      out.push(FX('sp' + k, sprayDraw(Math.min(1, k * 1.4)), [-70, 0, 0], 3.2 + k * 1.6, { alpha: 0.9 }));
      out.push(FX('sp2' + k, sprayDraw(Math.min(1, k * 1.4)), [-72, 0, 9], 2.6 + k * 1.2, { alpha: 0.7 }));
    }
  }`, 'damFx');

// dusk / storm: lift the blacks so the far bank stops reading as a black bar
rep(S, `    sat: 1.14, gain: '#fff2e2', waterDeep: '#3f4a3c', waterShal: '#8a7050', glint: '#ffe2a8', vig: 0.3, shadowExt: 90 },`,
`    sat: 1.14, gain: '#fff2e2', lift: '#3a2a20', waterDeep: '#3f4a3c', waterShal: '#8a7050', glint: '#ffe2a8', vig: 0.3, shadowExt: 90 },`, 'duskLift');
rep(S, `    sat: 0.92, gain: '#e8eef4', waterDeep: '#2c4046', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },`,
`    sat: 0.92, gain: '#e8eef4', lift: '#1d262e', waterDeep: '#2c4046', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },`, 'stormLift');

// water arrives while the flood cut is on screen
rep(S, `  const water = smooth(ramp(f, 905, 1075)) * 0.86 + smooth(ramp(f, 1120, 1245)) * 0.14 - smooth(ramp(f, 1300, 1400)) * 1.02;`,
`  const water = smooth(ramp(f, 900, 1010)) * 0.86 + smooth(ramp(f, 1070, 1210)) * 0.14 - smooth(ramp(f, 1300, 1400)) * 1.02;`, 'waterCurve');

// focus
rep(S, `    case 'empty': return { focus: dist(C.pos, [45.8, 0.4, 52.8]), cinf: 4 };`,
`    case 'empty': return { focus: dist(C.pos, [45.7, 1.3, 50.8]), cinf: 5 };`, 'dofEmpty');

console.log('ok');
