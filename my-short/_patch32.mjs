import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js';
// outlined spheres read as bubbles, not spray: no 3D spray here
rep(M, `// churn where the reservoir empties through the notch
const burstMat = new THREE.MeshBasicMaterial({ color: '#f2fbfd', transparent: true, opacity: 0.95, depthWrite: false });
const burst = [];
for (let i = 0; i < 9; i++) {
  const m = add(new THREE.SphereGeometry(1, 12, 9), burstMat, 0, 0, 0, world, { cast: false });
  m.visible = false; burst.push(m);
}
`, ``, 'burstGeoOff');
rep(M, `  burst.forEach((m, i) => {
    const kk = Math.max(0, Math.min(1, S.dam * 1.5 - 0.06 - i * 0.03));
    m.visible = kk > 0.02;
    if (!m.visible) return;
    const r = 0.55 + kk * (0.55 + (i % 3) * 0.28);
    m.position.set(-62.5 + (i % 2) * 1.4, 10.5 + kk * (0.5 + (i % 4) * 0.32) + (i % 3) * 0.25,
      2.4 + (i / 8) * 4.6);
    m.scale.set(r, r * 0.9, r);
    m.rotation.y = i * 0.7;
  });
`, ``, 'burstAnimOff');
console.log('ok');
