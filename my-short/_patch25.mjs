import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js';
// big ashlar blocks, courses running level across the face
rep(M, `  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.stone(11), 3, 2),`,
`  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.stone(11, 34, 8, 58, 170, 85), 2.0, 1.1, '#c6cac6'),`, 'damMat');
rep(M, `const world = new THREE.Group(); scene.add(world);`,
`// the extruded dam face maps its UVs rotated 90 deg; turn the courses level
M.damEarth.map.center.set(0.5, 0.5);
M.damEarth.map.rotation = Math.PI / 2;
const world = new THREE.Group(); scene.add(world);`, 'damUv');
console.log('ok');
