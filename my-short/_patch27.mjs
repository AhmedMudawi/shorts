import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// cameras: wide enough to hold the crest, close enough to stay physical
rep(S, `  dam: [
    { f: 1121, pos: [-90.0, 9.60, 40.0], look: [-64.0, 5.2, 2.0], fov: 40 },
    { f: 1185, pos: [-87.0, 9.20, 34.0], look: [-63.5, 5.6, 2.0], fov: 40 },
    { f: 1245, pos: [-84.0, 8.80, 28.0], look: [-63.0, 6.0, 2.0], fov: 41 },
  ],`, `  dam: [
    { f: 1121, pos: [-91.0, 8.70, 31.0], look: [-62.0, 6.9, 4.2], fov: 42 },
    { f: 1185, pos: [-88.0, 8.10, 26.0], look: [-62.0, 7.3, 4.4], fov: 41 },
    { f: 1245, pos: [-85.0, 7.70, 21.0], look: [-62.0, 7.7, 4.4], fov: 40 },
  ],`, 'damCamsClose');

// the pilasters read as chimneys standing in the water: drop them
rep(M, `// pilasters give the face scale
for (let i = 0; i < 11; i++) add(tbox(0.7, DAMTOP - 1.2, 1.0, 2), M.stone, DAMX - 8.1, (DAMTOP - 1.2) / 2, -39.5 + i * 8.8, world);
`, ``, 'pilastersOff');

// white churn filling the notch as the block goes
rep(M, `// foam streaks racing downstream out of the breach`,
`// churn where the reservoir empties through the notch
const burstMat = new THREE.MeshBasicMaterial({ color: '#f2fbfd', transparent: true, opacity: 0.95, depthWrite: false });
const burst = [];
for (let i = 0; i < 9; i++) {
  const m = add(new THREE.SphereGeometry(1, 12, 9), burstMat, 0, 0, 0, world, { cast: false });
  m.visible = false; burst.push(m);
}
// foam streaks racing downstream out of the breach`, 'burstGeo');

// streaks should run INTO the breach, not away from it
rep(M, `      const t = ((i / 8) + k * 1.7) % 1;
      m.position.set(-70 - t * 30, water.position.y + 0.10, 4.4 + (i - 3.5) * 2.3);
      m.scale.set(2.6 + t * 7, 1.1 + t * 1.7, 1);`,
`      const t = ((i / 8) + k * 1.7) % 1;
      m.position.set(-100 + t * 26, water.position.y + 0.10, 4.4 + (i - 3.5) * 2.3 * (1 - t * 0.7));
      m.scale.set(2.6 + t * 7, 1.1 + t * 1.7, 1);`, 'gushDir');

// animate the churn
rep(M, `  spill.visible = false;`,
`  spill.visible = false;
  burst.forEach((m, i) => {
    const kk = Math.max(0, Math.min(1, S.dam * 1.5 - 0.06 - i * 0.03));
    m.visible = kk > 0.02;
    if (!m.visible) return;
    const r = 1.6 + kk * (i % 3 ? 2.4 : 3.4);
    m.position.set(-67.5 + (i % 3) * 1.6 - kk * 1.5, water.position.y - 0.4 + (i % 4) * 0.75 + kk * 0.6,
      0.8 + (i / 8) * 7.6);
    m.scale.set(r, r * 0.72, r);
    m.rotation.y = i * 0.7;
  });`, 'burstAnim');

console.log('ok');
