import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(a)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(a, b));
};
const M = 'web/main.js', S = 'web/story.js', P = 'web/paint.js';

// ============ main.js ============

// dam reads as stone, blocks overlap, no arch-like apron
rep(M, `  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.dirt(31), 1, 1),`,
`  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.stone(11), 3, 2),`, 'damMat');

rep(M, `const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 8.7, bevelEnabled: false });`,
`const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 9.4, bevelEnabled: false });`, 'damDepth');

rep(M, `for (let i = 0; i < 9; i++) { const ap = add(tbox(13, 1.2, 9, 4), M.stone, DAMX + 8.5, 0.5, -42 + i * 10.6, world); ap.rotation.z = 0.18; }`,
``, 'apron');

// fewer, weaker white caps on the flood
rep(M, `      float cap = smoothstep(.82, .96, noise(q*.55 + vec2(0., -t*.35))*.72 + m3*.42);
      c = mix(c, vec3(.90,.93,.90), cap*.30);`,
`      float cap = smoothstep(.90, .99, noise(q*.55 + vec2(0., -t*.35))*.72 + m3*.42);
      c = mix(c, vec3(.90,.93,.90), cap*.16);`, 'caps');

// drop the two backdrop houses that crowd the plaza
rep(M, `[[78, -6], [84, 6], [90, -12], [96, 2], [82, 18], [92, 22], [102, 12], [76, 30], [35, 36], [58, 34]].forEach(([x, z], i) =>`,
`[[78, -6], [84, 6], [90, -12], [96, 2], [82, 18], [92, 22], [102, 12], [76, 30]].forEach(([x, z], i) =>`, 'houses');

// poles clear of the council sightline
rep(M, `  const x = 52 + i * 9.5, z = 34;`, `  const x = 62 + i * 9.0, z = 22;`, 'poles');
rep(M, `    wirePts.push(a.x + (b.x - a.x) * t0 + o * 0, y0, 34, a.x + (b.x - a.x) * t1, y1, 34);`,
`    wirePts.push(a.x + (b.x - a.x) * t0 + o * 0, y0, 22, a.x + (b.x - a.x) * t1, y1, 22);`, 'wires');

// boat: oar stowed, not hovering
rep(M, `{ const oar = add(new THREE.CylinderGeometry(0.05, 0.055, 2.6, 6), M.wood, 2.9, 0.12, 1.4, boat); oar.rotation.set(1.2, 0.4, 0.5); }`,
`{ const oar = add(new THREE.CylinderGeometry(0.05, 0.055, 2.4, 6), M.wood, 0.6, 0.02, 0.42, boat); oar.rotation.set(0, 0.25, 1.52); }`, 'oar');

// council table a touch shorter
rep(M, `add(tbox(6.4, 0.16, 1.7, 1.5), M.plank, 0, 1.02, 0, councilTable);
add(tbox(6.2, 0.08, 1.5, 1), M.woodD, 0, 0.94, 0, councilTable);
for (const sx of [-2.7, 2.7]) for (const sz of [-0.6, 0.6]) add(tbox(0.14, 0.95, 0.14, 1), M.woodD, sx, 0.47, sz, councilTable);
for (const sx of [-2.1, -0.7, 0.7, 2.1]) add(tbox(0.1, 1.0, 0.12, 1), M.woodD, sx, 0.5, 0.75, councilTable);
add(tbox(6.4, 0.06, 0.1, 1), M.woodD, 0, 0.45, 0.75, councilTable);`,
`add(tbox(4.9, 0.16, 1.7, 1.5), M.plank, 0, 1.02, 0, councilTable);
add(tbox(4.7, 0.08, 1.5, 1), M.woodD, 0, 0.94, 0, councilTable);
for (const sx of [-2.0, 2.0]) for (const sz of [-0.6, 0.6]) add(tbox(0.14, 0.95, 0.14, 1), M.woodD, sx, 0.47, sz, councilTable);
for (const sx of [-1.6, -0.55, 0.55, 1.6]) add(tbox(0.1, 1.0, 0.12, 1), M.woodD, sx, 0.5, 0.75, councilTable);
add(tbox(4.9, 0.06, 0.1, 1), M.woodD, 0, 0.45, 0.75, councilTable);`, 'table');

// ============ paint.js ============
rep(P, `  g.fillStyle = '#c2a778'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = hsl(36 + r() * 10, 26, 58 + r() * 18, .55); g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 44, 8 + r() * 28, r() * 3, 0, 7); g.fill(); }`,
`  g.fillStyle = '#b39a6c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = hsl(36 + r() * 10, 26, 54 + r() * 16, .55); g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 44, 8 + r() * 28, r() * 3, 0, 7); g.fill(); }`, 'crackBase');
rep(P, `  g.strokeStyle = 'rgba(78,58,34,.42)'; g.lineWidth = 2.4;`,
`  g.strokeStyle = 'rgba(66,46,26,.60)'; g.lineWidth = 3.6;`, 'crackLines');

// ============ story.js ============

// water holds until the defiant cut, then drains
rep(S, `- smooth(ramp(f, 1246, 1360)) * 1.02;`, `- smooth(ramp(f, 1300, 1400)) * 1.02;`, 'drain');

// loss: calm flooded plain, hat is the subject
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

// defiant: back in the plaza, town behind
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

// court / verdict: head-on but higher, wider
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
    { f: 1756, pos: [47.2, 1.86, 61.0], look: [46.3, 1.22, 50.8], fov: 34 },
    { f: 1835, pos: [47.0, 1.82, 59.6], look: [46.3, 1.20, 50.6], fov: 31 },
    { f: 1912, pos: [46.8, 1.78, 58.4], look: [46.3, 1.18, 50.4], fov: 28 },
  ],`, 'courtCams');

// build: closer to the crew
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

// reservoir: pull back and lift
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

// silent empty table
rep(S, `    case 'empty': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1830 ? 'sad' : 'stubborn', facing: 1, blink: blinkAt(f, 3), L: 'hang', R: 'hang', tilt: q(2.2 * Math.sin(f * 0.22), 1) }, [46.5, DECK, 54.4], { tint }));
      break;
    }`,
`    case 'empty': {
      out.push({ key: 'hat' + q(f * 0.02), draw: (p) => T.fxHat(p), x: 45.7, y: 1.10, z: 50.9, s: 0.36, order: 6, blob: false, shadow: true, tint, roll: -8 });
      break;
    }`, 'emptyActor');

// defiant: in the plaza
rep(S, `      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hip', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [0.6, 0, 68.0], { tint });`,
`      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hip', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [46.2, DECK, 53.9], { tint });`, 'defiantPos');

// court actors on the shorter table
rep(S, `      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.9, DECK, 52.4], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [48.2, DECK, 49.5], { tint }));`,
`      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.8, DECK, 52.2], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.4, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [47.7, DECK, 49.5], { tint }));`, 'courtPos');

rep(S, `      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'cross', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [48.2, DECK, 49.5], { tint }));`,
`      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.4, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [47.7, DECK, 49.5], { tint }));`, 'verdictPos');

// dam burst: white spray instead of the blue crown
rep(S, `      out.push(FX('jet' + k, (p) => { p.g.translate(0, 120); p.g.scale(0.9, 0.9); T.fxSplash(p, k); }, [-56, 10.2, 0], 2.6, { alpha: 0.95 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#e6ecef'), [-54, 3.5, 2], 3.4, { alpha: 0.5 }));`,
`      for (let i = 0; i < 4; i++) out.push(FX('jp' + k + i, (p) => T.fxDust(p, Math.min(1, k * 0.9 + i * 0.1), '#eef3f5'), [-56 + (i % 2) * 3.0, 1.6 + i * 2.2, -4.5 + i * 3.0], 2.2 + i * 0.5, { alpha: 0.6 - i * 0.08 }));`, 'damFx');

// focus
rep(S, `const HERO_P = [0.6, 1.5, 68.0], COUNCIL = [46.9, 1.6, 50.4];`,
`const HERO_P = [46.2, 1.5, 53.9], COUNCIL = [46.4, 1.6, 50.2];`, 'focusConsts');
rep(S, `    case 'verdict': return { focus: dist(C.pos, [47.3, 1.4, 50.6]), cinf: 7 };
    case 'empty': return { focus: dist(C.pos, [46.5, 1.5, 54.0]), cinf: 6 };`,
`    case 'verdict': return { focus: dist(C.pos, [47.0, 1.4, 50.6]), cinf: 7 };
    case 'empty': return { focus: dist(C.pos, [46.2, 1.1, 50.8]), cinf: 7 };`, 'dofTown2');

console.log('ok');
