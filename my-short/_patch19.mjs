import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---- a real sheet of water through the breach ----
rep(M, `// white water sheet pouring through the breach
const spill = add(new THREE.PlaneGeometry(15, DAMTOP + 2), M.foam, DAMX + 6.5, DAMTOP / 2, 0, world, { cast: false });
spill.rotation.y = -Math.PI / 2; spill.scale.y = 0.001; spill.visible = false;`,
`// white water sheet pouring through the breach
const spillMat = new THREE.MeshBasicMaterial({ color: '#eaf4f7', side: THREE.DoubleSide });
const spill = add(new THREE.PlaneGeometry(9.4, DAMTOP + 2), spillMat, DAMX, 6.5, 4.4, world, { cast: false });
spill.rotation.y = Math.PI / 2; spill.scale.y = 0.001; spill.visible = false;`, 'spill');

rep(M, `  spill.visible = false;`, `  {
    const gk = Math.max(0, Math.min(1, S.dam * 1.55 - 0.10));
    spill.visible = gk > 0.02;
    spill.scale.set(0.30 + 0.70 * gk, 0.02 + 0.98 * gk, 1);
    spill.position.y = 6.5 * spill.scale.y - 1.0;
    spill.position.x = DAMX + 1.2 + gk * 1.4;
  }`, 'spillAnim');

// ---- cloud: tighter base, no saucer ----
rep(S, `  p.ell(300, b, 300 * g, 34 * g, '#b9c9d7', 8);`, `  p.ell(300, b - 6, 214 * g, 30 * g, '#b9c9d7', 8);`, 'cloudBase');
rep(S, `  p.ell(300, b - 12, 286 * g, 24 * g, '#f2f8fb', 0);`, `  p.ell(300, b - 16, 196 * g, 20 * g, '#f2f8fb', 0);`, 'cloudBaseLit');

console.log('ok');
