import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(a)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(a, b));
};
const M = 'web/main.js', S = 'web/story.js';

// ================= main.js =================

// 0. dam a touch lower so a full reservoir can read
rep(M, `const DAMX = -62, DAMTOP = 15;`, `const DAMX = -62, DAMTOP = 11;`, 'damTop');

// 1. far ground: unlit, fogged, large (kills the dark horizon strip)
rep(M, `const far = add(new THREE.RingGeometry(258, 920, 72, 1), M.hillFar, 0, -0.03, 0, world, { cast: false });`,
`const far = add(new THREE.RingGeometry(230, 1240, 72, 1), new THREE.MeshBasicMaterial({ color: '#c2a778', fog: true }), 0, -0.06, 0, world, { cast: false });`, 'farRing');

// 2. drop the porch: it roofed the council shots and read as a garage
rep(M, `// the porch where the council sits
const porch = new THREE.Group(); porch.position.set(46, 0, 44); world.add(porch);
for (const [x, z] of [[-3.6, 3.4], [3.6, 3.4], [-3.6, -3.4], [3.6, -3.4]]) add(new THREE.CylinderGeometry(0.16, 0.18, 3.4, 8), M.wood, x, 1.7, z, porch);
add(tbox(9, 0.3, 8.4, 2), M.plank, 0, 3.55, 0, porch);
const table = add(tbox(4.2, 0.16, 1.5, 1.5), M.wood, 0, 1.18, 0.4, porch);
for (const s of [-1, 1]) add(tbox(0.16, 1.1, 1.3, 1), M.woodD, s * 1.9, 0.55, 0.4, porch);
for (const z of [-1.4, 0.4, 2.2]) add(tbox(1.0, 0.55, 1.0, 1), M.woodD, -2.4, 0.28, z, porch);
// back wall of the porch
add(tbox(9, 3.2, 0.3, 2), M.plaster, 0, 1.6, -3.9, porch);`,
`// (no porch: the council table stands in the open plaza)`, 'porch');

// 3. dam: no tower-like buttresses
rep(M, `for (let i = 0; i < 6; i++) add(tbox(9, 10, 3, 3), M.damEarth, DAMX + 7, 2.2, -40 + i * 16, world);`,
`for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(4 + rt() * 3, 8, 6), M.stone, DAMX + 10 + rt() * 3, 0.2, -44 + i * 13, world, { cast: false });`, 'buttress');

// 4. water: isotropic mottled surface, no corduroy stripes
rep(M, `    void main(){ vec2 p = vW.xz*vec2(.55,.26) + vec2(0., -t*.9);
      float n = noise(p)*.55 + noise(p*2.7 + 11.)*.30 + noise(p*6.1 - 5.)*.15;
      vec3 c = mix(deep, shal, .22 + .62*n);
      float rip = smoothstep(.52, .92, noise(vW.xz*vec2(1.7,.34) + vec2(t*.22, -t*.95)) + .10);
      c = mix(c, glint, rip*.34);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
`    void main(){
      vec2 q = vW.xz;
      float m1 = noise(q*.09 + vec2(t*.03, -t*.05));
      float m2 = noise(q*.31 - vec2(t*.06,  t*.09));
      float m3 = noise(q*1.10 + vec2(t*.15, -t*.22));
      vec3 c = mix(deep, shal, .18 + .46*m1 + .20*m2);
      c *= .94 + .10*m3;
      float cap = smoothstep(.82, .96, noise(q*.55 + vec2(0., -t*.35))*.72 + m3*.42);
      c = mix(c, vec3(.90,.93,.90), cap*.30);
      c = mix(c, glint, smoothstep(.88, .99, m3)*.09);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`, 'waterFrag');

// 5. bigger water disc so a flood can spread, normally just the basin
rep(M, `const water = new THREE.Mesh(new THREE.CircleGeometry(60, 72), waterMat);`,
`const water = new THREE.Mesh(new THREE.CircleGeometry(66, 96), waterMat);`, 'waterGeo');

// 6. lower peak, and spread the sheet during the flood only
rep(M, `  water.position.y = -2.6 + S.water * 10.2;`,
`  water.position.y = -2.6 + S.water * 8.1;
  water.scale.setScalar(1 + 12.5 * (S.spread || 0));`, 'waterY');

// 7. dam break: centre blocks settle instead of the whole wall cartwheeling
rep(M, `  damBlocks.forEach((b, i) => {
    const t = Math.max(0, Math.min(1, S.dam * 1.6 - Math.abs(i - 5) * 0.18));
    const e = t * t;
    b.m.position.set(b.x0 + e * (2 + i * 0.6), -e * (3 + i * 0.9), b.z0 + e * (i - 5) * 1.1);
    b.m.rotation.set(e * 0.30, 0, e * (0.30 + i * 0.05));
  });`,
`  damBlocks.forEach((b, i) => {
    const t = Math.max(0, Math.min(1, S.dam * 1.30 - Math.abs(i - 5) * 0.28));
    const e = t * t;
    b.m.position.set(b.x0 + e * (0.9 + (i - 5) * 0.22), -e * (6.0 + Math.abs(i - 5) * 0.7), b.z0 + e * (i - 5) * 0.6);
    b.m.rotation.set(0, 0, e * (0.10 + (i - 5) * 0.022));
  });`, 'damAnim');

// 8. no white slab at the breach
rep(M, `  spill.visible = S.dam > 0.25;
  spill.scale.y = Math.max(0.001, Math.min(1, (S.dam - 0.25) * 1.7));
  spill.position.y = (DAMTOP + 2) * 0.5 * spill.scale.y;`,
`  spill.visible = false;`, 'spillAnim');

// 9. boat presents its side to the outro camera
rep(M, `const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.30, 12); boat.rotation.set(0.10, 0.55, 0.30); world.add(boat);`,
`const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.30, 12); boat.rotation.set(0.06, 2.10, 0.17); world.add(boat);`, 'boatRot');

// ================= story.js =================

// 10. flood water spreads over the plain, drains back to the basin
rep(S, `    cloud: smooth(ramp(f, 851, 910)),`,
`    cloud: smooth(ramp(f, 851, 910)),
    spread: smooth(ramp(f, 995, 1105)) * (1 - smooth(ramp(f, 1246, 1300))),`, 'spread');

// 11. drain slower than the burst so the loss shot can ride it down
rep(S, `- smooth(ramp(f, 1246, 1310)) * 1.02;`, `- smooth(ramp(f, 1246, 1360)) * 1.02;`, 'drain');

// 12. loss: hat and planks ride the dropping surface
rep(S, `  if (S.id === 'loss') {
    out.push(FX('hat' + q(Math.sin(f * 0.2)), (p) => T.fxHat(p), [19.0, 6.90 + 0.03 * Math.sin(f * 0.2), 22.5], 0.62, { roll: q(Math.sin(f * 0.06) * 12, 1) }));
    for (let i = 0; i < 4; i++) out.push(FX('deb' + i, (p) => T.fxPlank(p), [12 + i * 4.2, 6.98, 16 + (i % 2) * 5], 0.3, { roll: q(20 + i * 37 + f * 0.1, 1) }));
  }`,
`  if (S.id === 'loss') {
    const wy = -2.6 + worldAt(f).water * 8.1;
    out.push(FX('hat' + q(Math.sin(f * 0.2)), (p) => T.fxHat(p), [6.0, wy + 0.16 + 0.03 * Math.sin(f * 0.2), 26.0], 0.55, { roll: q(Math.sin(f * 0.06) * 10, 1) }));
    for (let i = 0; i < 4; i++) out.push(FX('deb' + i, (p) => T.fxPlank(p), [3.4 + i * 2.7, wy + 0.04, 22.0 + i * 1.6], 0.22, { roll: q(18 + i * 41 + f * 0.1, 1) }));
  }`, 'lossFx');

// 12b. flood splashes ride the water
rep(S, `if (kk > 0) out.push(FX('sp' + kk + i, (p) => { p.g.translate(0, 150); p.g.scale(0.34, 0.34); T.fxSplash(p, kk); }, [13 + i * 4.0, 3.4, 11.5 + (i % 2) * 1.6], 0.9, { alpha: 0.85 }));`,
`if (kk > 0) out.push(FX('sp' + kk + i, (p) => { p.g.translate(0, 150); p.g.scale(0.34, 0.34); T.fxSplash(p, kk); }, [13 + i * 4.0, -2.6 + worldAt(f).water * 8.1 + 0.15, 11.5 + (i % 2) * 1.6], 0.9, { alpha: 0.85 }));`, 'floodFx');

// 12c. dam burst: spray at the crest
rep(S, `  if (S.id === 'dam') {
    const k = q(ramp(f, 1188, 1242), 2);
    if (k > 0) {
      out.push(FX('jet' + k, (p) => { p.g.translate(0, 240); p.g.scale(0.5, 0.5); T.fxSplash(p, k); }, [-50, 5.0, 0], 1.5, { alpha: 0.9 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#e6ecef'), [-52, 2.0, 2], 2.2, { alpha: 0.45 }));
    }
  }`,
`  if (S.id === 'dam') {
    const k = q(ramp(f, 1188, 1242), 2);
    if (k > 0) {
      out.push(FX('jet' + k, (p) => { p.g.translate(0, 120); p.g.scale(0.9, 0.9); T.fxSplash(p, k); }, [-56, 10.2, 0], 2.6, { alpha: 0.95 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#e6ecef'), [-54, 3.5, 2], 3.4, { alpha: 0.5 }));
    }
  }`, 'damFx');

// 13. empty: the man, the recipe, no water
rep(S, `  if (S.id === 'empty' && f > 1766) {`,
`  if (S.id === 'empty' && f > 1840) {
    const t = q(ramp(f, 1866, 1912), 2);
    out.push(FX('rec' + t, (p) => T.fxPaper(p), [47.2 + t * 2.4 + 0.2 * Math.sin(f * 0.1), 1.44 + t * 2.8, 54.4 - t * 1.6], 0.34, { roll: q(t * 300, 1), alpha: 1 - t * 0.9 }));
  }
  if (S.id === 'empty' && f > 1766) {`, 'recipe');

// 14. no fake puddles in the outro
rep(S, `  if (S.id === 'outro') {
    for (let i = 0; i < 3; i++) {
      const t = q(clamp(ramp(f, 1950 + i * 30, 2040 + i * 30), 0, 1), 2);
      if (t > 0) out.push(FX('rip' + t + i, (p) => T.fxRing(p, t), [-15 + i * 2.6, -1.02, 9 + i * 2.2], 0.5, { alpha: 0.35 * (1 - t), roll: -68 }));
    }
  }`, ``, 'outroFx');

// 15. court / verdict / empty staging
rep(S, `    case 'court': {
      council('stern', 80);
      break;
    }
    case 'verdict': {
      out.push(R(T, 'judge', { seed: 83, expr: 'squint', facing: 1, L: 'reach', R: 'point', blink: 0 }, [46.2, DECK, 51.4], { tint, s: 1.02 }));
      out.push({ key: 'blank' + q(Math.sin(f * 0.2)), draw: (p) => T.fxPaper(p), x: 46.2, y: 1.28, z: 53.4, s: 0.34, order: 6, blob: false, shadow: true, tint, roll: 2 });
      break;
    }
    case 'empty': {
      const old = f > 1795;
      out.push(R(T, old ? 'elder' : 'wood', { seed: 3, expr: old ? 'sad' : 'stubborn', facing: 1, blink: blinkAt(f, 3), L: 'hang', R: 'hang', tilt: q(1.5 * Math.sin(f * 0.25), 1) }, [46.7, DECK, 53.0], { tint }));
      break;
    }`,
`    case 'court': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [44.9, DECK, 52.4], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [48.2, DECK, 49.5], { tint }));
      break;
    }
    case 'verdict': {
      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'cross', R: 'hip' }, [46.6, DECK, 49.3], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [48.2, DECK, 49.5], { tint }));
      break;
    }
    case 'empty': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1830 ? 'sad' : 'stubborn', facing: 1, blink: blinkAt(f, 3), L: 'hang', R: 'hang', tilt: q(2.2 * Math.sin(f * 0.22), 1) }, [46.5, DECK, 54.4], { tint }));
      break;
    }`, 'townActors');

// 16. cameras
rep(S, `  defiant: [
    { f: 1306, pos: [2.6, 1.72, 67.5], look: [0.4, 1.62, 59.0], fov: 32 },
    { f: 1400, pos: [1.9, 1.70, 66.0], look: [0.2, 1.60, 58.6], fov: 30 },
    { f: 1488, pos: [1.2, 1.68, 64.8], look: [0.0, 1.58, 58.2], fov: 28, roll: -2 },
  ],`,
`  defiant: [
    { f: 1306, pos: [2.6, 2.55, 75.0], look: [0.6, 1.55, 68.2], fov: 33 },
    { f: 1400, pos: [2.2, 2.35, 73.4], look: [0.6, 1.53, 67.8], fov: 30 },
    { f: 1488, pos: [1.8, 2.15, 72.0], look: [0.6, 1.51, 67.4], fov: 27, roll: -2 },
  ],`, 'defiantCams');

rep(S, `  court: [
    { f: 1489, pos: [48.4, 2.45, 64.0], look: [46.4, 1.55, 51.0], fov: 35 },
    { f: 1560, pos: [48.0, 2.42, 62.5], look: [46.4, 1.53, 50.6], fov: 32 },
    { f: 1635, pos: [47.7, 2.40, 61.2], look: [46.4, 1.51, 50.2], fov: 30 },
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
  ],
  outro: [
    { f: 1913, pos: [-27.0, 1.45, 22.0], look: [-14.0, 0.60, 10.6], fov: 46 },
    { f: 2000, pos: [-26.0, 1.62, 20.2], look: [-14.2, 0.55, 10.4], fov: 42 },
    { f: 2077, pos: [-25.0, 1.80, 18.6], look: [-14.4, 0.50, 10.2], fov: 39 },
  ],`,
`  court: [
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
  ],
  outro: [
    { f: 1913, pos: [-27.0, 1.75, 21.6], look: [-14.2, 0.62, 10.8], fov: 40 },
    { f: 2000, pos: [-26.2, 1.90, 20.4], look: [-14.3, 0.56, 10.6], fov: 36 },
    { f: 2077, pos: [-25.6, 2.05, 19.4], look: [-14.4, 0.50, 10.4], fov: 33 },
  ],`, 'townCams');

// 17. flood / dam / loss cameras
rep(S, `  flood: [
    { f: 976,  pos: [30.0, 9.0, 34.0], look: [17.0, 5.60, 12.5], fov: 44 },
    { f: 1050, pos: [28.0, 8.6, 31.0], look: [17.0, 5.60, 12.5], fov: 41 },
    { f: 1120, pos: [26.2, 8.2, 28.5], look: [17.0, 5.60, 12.5], fov: 38 },
  ],`,
`  flood: [
    { f: 976,  pos: [40.0, 13.5, 40.0], look: [17.5, 5.20, 11.5], fov: 44 },
    { f: 1050, pos: [36.0, 12.6, 36.0], look: [17.5, 5.20, 11.5], fov: 41 },
    { f: 1120, pos: [32.5, 11.8, 32.5], look: [17.5, 5.20, 11.5], fov: 38 },
  ],`, 'floodCams');

rep(S, `  dam: [
    { f: 1121, pos: [6.0, 19.0, 66.0], look: [-54.0, 7.0, 0.0], fov: 30 },
    { f: 1185, pos: [4.0, 18.2, 61.0], look: [-54.0, 6.8, 0.0], fov: 28 },
    { f: 1245, pos: [2.0, 17.4, 56.0], look: [-54.0, 6.6, 0.0], fov: 26 },
  ],`,
`  dam: [
    { f: 1121, pos: [-30.0, 11.5, 34.0], look: [-57.0, 7.2, 0.0], fov: 40 },
    { f: 1185, pos: [-32.0, 11.2, 31.0], look: [-57.0, 7.0, 0.0], fov: 37 },
    { f: 1245, pos: [-34.0, 10.9, 28.5], look: [-57.0, 6.8, 0.0], fov: 34 },
  ],`, 'damCams');

rep(S, `  loss: [
    { f: 1246, pos: [25.0, 8.20, 32.0], look: [19.0, 7.30, 22.0], fov: 38 },
    { f: 1275, pos: [24.0, 8.00, 30.0], look: [19.0, 7.20, 22.5], fov: 34 },
    { f: 1305, pos: [23.2, 7.85, 28.4], look: [19.0, 7.10, 23.0], fov: 31 },
  ],`,
`  loss: [
    { f: 1246, pos: [7.2, 7.05, 35.0], look: [6.0, 5.65, 26.0], fov: 34 },
    { f: 1275, pos: [7.0, 5.90, 34.4], look: [6.0, 4.45, 26.0], fov: 31 },
    { f: 1305, pos: [6.8, 2.75, 34.0], look: [6.0, 1.30, 26.0], fov: 28 },
  ],`, 'lossCams');

// 18. focus targets
rep(S, `const HERO_P = [0.4, 1.75, 59.0], COUNCIL = [46.5, 1.6, 51.5];`,
`const HERO_P = [0.6, 1.5, 68.0], COUNCIL = [46.9, 1.6, 50.4];`, 'focusConsts');
rep(S, `    case 'loss': return { focus: dist(C.pos, [17, 5.6, 22.5]), cinf: 5 };`,
`    case 'loss': return { focus: dist(C.pos, [6, Math.max(-2, -2.6 + worldAt(f).water * 8.1), 26]), cinf: 4.5 };`, 'dofLoss');
rep(S, `    case 'defiant': return { focus: dist(C.pos, HERO_P), cinf: 11 };
    case 'court': return { focus: dist(C.pos, COUNCIL), cinf: 11 };
    case 'verdict': return { focus: dist(C.pos, [46.2, 1.4, 51.6]), cinf: 13 };
    case 'empty': return { focus: dist(C.pos, [46.7, 1.6, 52.6]), cinf: 12 };
    case 'outro': return { focus: dist(C.pos, [0, 7, 4]), cinf: lerp(7, 2.5, smooth(ramp(f, 1940, 2077))) };`,
`    case 'defiant': return { focus: dist(C.pos, HERO_P), cinf: 9 };
    case 'court': return { focus: dist(C.pos, COUNCIL), cinf: 9 };
    case 'verdict': return { focus: dist(C.pos, [47.3, 1.4, 50.6]), cinf: 7 };
    case 'empty': return { focus: dist(C.pos, [46.5, 1.5, 54.0]), cinf: 6 };
    case 'outro': return { focus: dist(C.pos, [-14.3, 0.3, 10.8]), cinf: lerp(7, 3, smooth(ramp(f, 1940, 2077))) };`, 'dofTown');

// 19. defiant man waits at the reservoir rim
rep(S, `    case 'defiant': {
      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hip', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [0.4, DECK, 59.0], { tint });
      break;
    }`,
`    case 'defiant': {
      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hip', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [0.6, 0, 68.0], { tint });
      break;
    }`, 'defiantActor');

console.log('ok');
