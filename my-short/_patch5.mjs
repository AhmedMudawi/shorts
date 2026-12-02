import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(a)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(a, b));
};
const M = 'web/main.js', S = 'web/story.js';

// ---------- dam: earth embankment segments ----------
rep(M, `const damBlocks = [];
for (let i = 0; i < 11; i++) {
  const z = -44 + i * 8.8;
  const b = add(tbox(7, DAMTOP + 3, 8.5, 3), M.damEarth, DAMX, (DAMTOP + 3) / 2 - 3, z, world);
  damBlocks.push({ m: b, z0: z, x0: DAMX });
}`,
`const damShape = new THREE.Shape();
damShape.moveTo(-8.5, 0); damShape.lineTo(9.5, 0); damShape.lineTo(3.6, DAMTOP); damShape.lineTo(-4.6, DAMTOP); damShape.closePath();
const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 8.7, bevelEnabled: false });
const damBlocks = [];
for (let i = 0; i < 11; i++) {
  const z = -44 + i * 8.8;
  const b = add(damGeo, M.damEarth, DAMX, 0, z, world);
  damBlocks.push({ m: b, z0: z, x0: DAMX });
}
// white water sheet pouring through the breach
const spill = add(new THREE.PlaneGeometry(15, DAMTOP + 2), M.foam, DAMX + 6.5, DAMTOP / 2, 0, world, { cast: false });
spill.rotation.y = -Math.PI / 2; spill.scale.y = 0.001; spill.visible = false;`, 'damBlocks');

rep(M, `  adobe: texM(P.adobe(22), 1, 1), adobe2: texM(P.adobe(28), 1, 1),`,
`  adobe: texM(P.adobe(22), 1, 1), adobe2: texM(P.adobe(28), 1, 1), foam: toon({ color: '#e4eef0' }),`, 'foamMat');

// dam animation for the new base-origin geometry + spill
rep(M, `  damBlocks.forEach((b, i) => {
    const t = Math.max(0, Math.min(1, S.dam * 1.5 - Math.abs(i - 5) * 0.12));
    const e = t * t;
    b.m.position.set(b.x0 + e * (2 + i * 0.5), (DAMTOP + 3) / 2 - 3 - e * (5 + i * 1.2), b.z0 + e * (i - 5) * 0.9);
    b.m.rotation.set(e * 0.35, 0, e * (0.35 + i * 0.05));
  });`,
`  damBlocks.forEach((b, i) => {
    const t = Math.max(0, Math.min(1, S.dam * 1.6 - Math.abs(i - 5) * 0.18));
    const e = t * t;
    b.m.position.set(b.x0 + e * (2 + i * 0.6), -e * (3 + i * 0.9), b.z0 + e * (i - 5) * 1.1);
    b.m.rotation.set(e * 0.30, 0, e * (0.30 + i * 0.05));
  });
  spill.visible = S.dam > 0.25;
  spill.scale.y = Math.max(0.001, Math.min(1, (S.dam - 0.25) * 1.7));
  spill.position.y = (DAMTOP + 2) * 0.5 * spill.scale.y;`, 'damAnim');

// ---------- water reads as water ----------
rep(M, `      float n = noise(p)*.55 + noise(p*2.7 + 11.)*.30 + noise(p*6.1 - 5.)*.15;
      vec3 c = mix(deep, shal, .28 + .52*n);
      float rip = smoothstep(.58, .96, noise(vW.xz*vec2(1.3,.22) + vec2(t*.2, -t*.85)) + .12);
      c = mix(c, glint, rip*.16);`,
`      float n = noise(p)*.55 + noise(p*2.7 + 11.)*.30 + noise(p*6.1 - 5.)*.15;
      vec3 c = mix(deep, shal, .22 + .62*n);
      float rip = smoothstep(.52, .92, noise(vW.xz*vec2(1.7,.34) + vec2(t*.22, -t*.95)) + .10);
      c = mix(c, glint, rip*.34);`, 'waterFrag');
rep(M, `    void main(){ vec2 p = vW.xz*vec2(.34,.16) + vec2(0., -t*.55);`,
`    void main(){ vec2 p = vW.xz*vec2(.55,.26) + vec2(0., -t*.9);`, 'waterFreq');

// ---------- taller piers, bigger train ----------
rep(M, `  for (const s of [-1, 1]) add(tbox(0.35, 6, 0.35, 1), M.woodD, x, 3, s * 1.9, bridge);
  add(tbox(0.3, 0.3, 4.4, 1), M.woodD, x, 5.4, 0, bridge);`,
`  for (const s of [-1, 1]) add(tbox(0.35, 9, 0.35, 1), M.woodD, x, 4.5, s * 1.9, bridge);
  add(tbox(0.3, 0.3, 4.4, 1), M.woodD, x, 5.4, 0, bridge);
  add(tbox(0.25, 0.25, 3.2, 1), M.woodD, x, 2.6, 0, bridge);`, 'piers');
rep(M, `const train = new THREE.Group(); train.position.set(2.5, 6.35, 0); bridge.add(train);`,
`const train = new THREE.Group(); train.position.set(2.5, 6.35, 0); bridge.add(train); train.scale.setScalar(1.35);`, 'trainScale');

// ---------- tower: cut the bare posts above the platform ----------
rep(M, `  const leg = add(new THREE.CylinderGeometry(0.13, 0.22, 12, 6), M.wood, sx * 1.4, 6, sz * 1.4, tower);`,
`  const leg = add(new THREE.CylinderGeometry(0.13, 0.22, 10.2, 6), M.wood, sx * 1.4, 5.1, sz * 1.4, tower);`, 'legs');

// ---------- day exposure ----------
rep(S, `  day: { az: 118, el: 46, sky: '#cfe0f2', ground: '#b0895a', hemi: 1.10, sun: '#fff0d6', sunI: 2.55,`,
`  day: { az: 118, el: 46, sky: '#cfe0f2', ground: '#b0895a', hemi: 0.95, sun: '#fff0d6', sunI: 1.90,`, 'dayLight');
rep(S, `  dusk: { az: 6, el: 7, sky: '#a094cc', ground: '#6a4c40', hemi: 1.02, sun: '#ffb267', sunI: 2.45,`,
`  dusk: { az: 6, el: 7, sky: '#a094cc', ground: '#6a4c40', hemi: 1.02, sun: '#ffb267', sunI: 2.05,`, 'duskLight');

// ---------- build: keep the crew in frame ----------
rep(S, `  build: [
    { f: 591, pos: [21.0, 3.30, 9.5], look: [10.0, 4.30, -12.5], fov: 43 },
    { f: 670, pos: [19.5, 4.00, 7.0], look: [10.0, 5.10, -12.5], fov: 41 },
    { f: 745, pos: [18.2, 4.70, 5.0], look: [10.0, 5.90, -12.5], fov: 38 },
  ],`,
`  build: [
    { f: 591, pos: [24.0, 4.20, 12.0], look: [10.0, 4.00, -12.0], fov: 44 },
    { f: 670, pos: [22.0, 4.60, 9.5], look: [10.0, 4.30, -12.0], fov: 42 },
    { f: 745, pos: [20.4, 5.00, 7.5], look: [10.0, 4.70, -12.0], fov: 40 },
  ],`, 'buildCams2');

// ---------- flood: look down on the stranded train ----------
rep(S, `  flood: [
    { f: 976,  pos: [34.0, 8.00, 50.0], look: [16.0, 6.20, 12.0], fov: 46 },
    { f: 1050, pos: [31.5, 7.70, 45.0], look: [17.0, 6.20, 12.0], fov: 43 },
    { f: 1120, pos: [29.0, 7.40, 40.5], look: [17.5, 6.20, 12.0], fov: 40 },
  ],`,
`  flood: [
    { f: 976,  pos: [35.0, 10.0, 47.0], look: [16.0, 5.20, 12.0], fov: 45 },
    { f: 1050, pos: [32.5, 9.6, 43.0], look: [17.0, 5.20, 12.0], fov: 42 },
    { f: 1120, pos: [30.0, 9.2, 39.0], look: [17.5, 5.20, 12.0], fov: 39 },
  ],`, 'floodCams2');

// ---------- dam: pull back so the whole wall reads ----------
rep(S, `  dam: [
    { f: 1121, pos: [-26.0, 13.0, 30.0], look: [-58.0, 8.2, 0.0], fov: 36 },
    { f: 1185, pos: [-27.5, 12.2, 26.5], look: [-58.0, 7.6, 0.0], fov: 32 },
    { f: 1245, pos: [-29.0, 11.4, 23.5], look: [-58.0, 7.2, 0.0], fov: 29 },
  ],`,
`  dam: [
    { f: 1121, pos: [-14.0, 15.0, 44.0], look: [-56.0, 8.0, 0.0], fov: 34 },
    { f: 1185, pos: [-16.0, 14.4, 40.0], look: [-56.0, 7.6, 0.0], fov: 32 },
    { f: 1245, pos: [-18.0, 13.8, 36.0], look: [-56.0, 7.2, 0.0], fov: 30 },
  ],`, 'damCams');

// ---------- dam FX: drop the giant cards ----------
rep(S, `  if (S.id === 'dam') {
    const k = q(ramp(f, 1186, 1240), 2);
    if (k > 0) {
      out.push(FX('jet' + k, (p) => { p.g.translate(0, 90); p.g.scale(1.5, 1.5); T.fxSplash(p, k); }, [-56, 9.0, 0], 4.2, { alpha: 0.95 }));
      out.push(FX('jetb' + k, (p) => { p.g.translate(0, 60); p.g.scale(1.1, 1.1); T.fxSplash(p, Math.min(1, k * 1.3)); }, [-52, 4.5, 0], 5.0, { alpha: 0.8 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#dfe6ea'), [-53, 8.5, 0], 3.0, { alpha: 0.55 }));
    }
  }`,
`  if (S.id === 'dam') {
    const k = q(ramp(f, 1188, 1242), 2);
    if (k > 0) {
      out.push(FX('jet' + k, (p) => { p.g.translate(0, 240); p.g.scale(0.5, 0.5); T.fxSplash(p, k); }, [-50, 5.0, 0], 1.5, { alpha: 0.9 }));
      out.push(FX('jete' + k, (p) => T.fxDust(p, k, '#e6ecef'), [-52, 2.0, 2], 2.2, { alpha: 0.45 }));
    }
  }`, 'damFx');

// ---------- court: higher eye line ----------
rep(S, `  court: [
    { f: 1489, pos: [48.4, 1.95, 64.0], look: [46.4, 1.62, 51.0], fov: 35 },
    { f: 1560, pos: [48.0, 1.92, 62.5], look: [46.4, 1.60, 50.6], fov: 32 },
    { f: 1635, pos: [47.7, 1.90, 61.2], look: [46.4, 1.58, 50.2], fov: 30 },
  ],`,
`  court: [
    { f: 1489, pos: [48.4, 2.45, 64.0], look: [46.4, 1.55, 51.0], fov: 35 },
    { f: 1560, pos: [48.0, 2.42, 62.5], look: [46.4, 1.53, 50.6], fov: 32 },
    { f: 1635, pos: [47.7, 2.40, 61.2], look: [46.4, 1.51, 50.2], fov: 30 },
  ],`, 'courtCams2');

// ---------- outro: back to the boat, in the rain ----------
rep(S, `  outro: [
    { f: 1913, pos: [38.0, 12.0, 47.0], look: [2.0, 3.0, -4.0], fov: 55 },
    { f: 2000, pos: [36.0, 18.0, 44.0], look: [1.0, 3.4, -6.0], fov: 56 },
    { f: 2077, pos: [34.0, 24.0, 41.0], look: [0.0, 3.8, -8.0], fov: 57 },
  ],`,
`  outro: [
    { f: 1913, pos: [-2.0, 1.45, 30.0], look: [-13.0, 0.85, 11.0], fov: 46 },
    { f: 2000, pos: [-1.0, 1.60, 27.5], look: [-13.4, 0.80, 10.6], fov: 42 },
    { f: 2077, pos: [0.0, 1.75, 25.5], look: [-13.8, 0.75, 10.2], fov: 39 },
  ],`, 'outroCams2');
rep(S, `    out.push(FX('puddle' + t, (p) => T.fxRing(p, t), [2, 0.06, -2], 3.2, { alpha: 0.45 * (1 - t) }));`,
`    out.push(FX('puddle' + t, (p) => T.fxRing(p, t), [-14, 0.02, 10.5], 3.0, { alpha: 0.4 * (1 - t) }));`, 'puddle');

// ---------- a little water returns at the very end ----------
rep(S, `  const water = smooth(ramp(f, 905, 1075)) * 0.86 + smooth(ramp(f, 1120, 1245)) * 0.14 - smooth(ramp(f, 1246, 1310)) * 1.02;`,
`  const water = smooth(ramp(f, 905, 1075)) * 0.86 + smooth(ramp(f, 1120, 1245)) * 0.14 - smooth(ramp(f, 1246, 1310)) * 1.02 + smooth(ramp(f, 1960, 2077)) * 0.30;`, 'waterEnd');

console.log('ok');
