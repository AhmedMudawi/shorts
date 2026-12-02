import fs from 'fs';
const p = 'web/main.js';
let s = fs.readFileSync(p, 'utf8');
const rep = (a, b, tag) => { if (!s.includes(a)) throw new Error('miss ' + tag); s = s.replace(a, b); };

// ---- far ground: coplanar skirt so the horizon seam disappears
rep(`const far = add(new THREE.RingGeometry(240, 900, 64, 1), M.crackedFar, 0, -0.35, 0, world, { cast: false });`,
`const far = add(new THREE.RingGeometry(258, 920, 72, 1), M.hillFar, 0, -0.03, 0, world, { cast: false });`, 'far');

// ---- basin ground height helper (dish is dug into the plane)
rep(`// ---------- water ----------`,
`// height of the basin floor at (x,z): the ground plane is dished inside BR
export const basinY = (x, z) => {
  const r = Math.hypot(x, z);
  return r < BR ? -2.2 * Math.pow(1 - r / BR, 1.4) : 0;
};

// ---------- water ----------`, 'basinY');

// ---- dam reads as earth, not concrete
rep(`  const b = add(tbox(7, DAMTOP + 3, 8.5, 3), M.stone, DAMX, (DAMTOP + 3) / 2 - 3, z, world);`,
`  const b = add(tbox(7, DAMTOP + 3, 8.5, 3), M.damEarth, DAMX, (DAMTOP + 3) / 2 - 3, z, world);`, 'damMat');
rep(`// downstream buttresses
for (let i = 0; i < 6; i++) add(tbox(9, 10, 3, 3), M.stone, DAMX + 7, 2.2, -40 + i * 16, world);`,
`// downstream buttresses + rocky apron
for (let i = 0; i < 6; i++) add(tbox(9, 10, 3, 3), M.damEarth, DAMX + 7, 2.2, -40 + i * 16, world);
for (let i = 0; i < 9; i++) { const ap = add(tbox(26, 1.6, 9, 4), M.stone, DAMX + 15, 0.6, -42 + i * 10.6, world); ap.rotation.z = 0.16; }`, 'buttress');
rep(`for (let i = 0; i < 11; i++) add(tbox(0.9, 1.1, 8.4, 2), M.stone, DAMX - 2.8, DAMTOP + 0.55, -44 + i * 8.8, world);`,
`for (let i = 0; i < 11; i++) add(tbox(1.2, 1.1, 8.4, 2), M.stone, DAMX - 2.9, DAMTOP + 0.55, -44 + i * 8.8, world);`, 'parapet');
rep(`  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2),`,
`  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.dirt(31), 1, 1),`, 'damEarthMat');

// ---- boat sits on the mud
rep(`const boat = new THREE.Group(); boat.position.set(-14, 0.32, 12);`,
`const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.30, 12);`, 'boatY');

// ---- kill the 3D smoke spheres (the card puff handles it)
rep(`const smoke = [];
for (let i = 0; i < 4; i++) {
  const s = add(new THREE.SphereGeometry(1.2, 8, 6), toon({ color: '#cfc7b8', transparent: true, opacity: 0.55 }), 0, 12.4 + i * 1.5, 0, tower, { cast: false });
  smoke.push(s);
}`,
`const smoke = [];`, 'smoke');

// ---- pole line moved to the town edge, wires follow
rep(`for (let i = 0; i < 5; i++) {
  const x = 2 + i * 10.5, z = 26;`,
`for (let i = 0; i < 5; i++) {
  const x = 52 + i * 9.5, z = 34;`, 'poles');
rep(`    wirePts.push(a.x + (b.x - a.x) * t0 + o * 0, y0, 26, a.x + (b.x - a.x) * t1, y1, 26);`,
`    wirePts.push(a.x + (b.x - a.x) * t0 + o * 0, y0, 34, a.x + (b.x - a.x) * t1, y1, 34);`, 'wires');

// ---- train: period colours instead of a black slab
rep(`add(tbox(5.2, 1.5, 1.7, 1), M.dark, 0, 0.75, 0, train);
add(tbox(0.9, 2.0, 1.6, 1), M.dark, -2.0, 1.9, 0, train);
add(tbox(1.0, 0.9, 1.69, 1), M.iron, -1.55, 1.2, 0, train);`,
`const trainRed = toon({ color: '#7a2b26' }), trainGrn = toon({ color: '#3c4a3a' });
add(tbox(5.2, 1.5, 1.7, 1), trainRed, 0, 0.75, 0, train);
add(tbox(0.9, 2.0, 1.6, 1), trainGrn, -2.0, 1.9, 0, train);
add(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 12), M.iron, 0.4, 1.7, 0, train).rotation.z = Math.PI / 2;
add(tbox(0.9, 0.7, 1.62, 1), M.iron, 1.4, 1.5, 0, train);
add(tbox(0.6, 0.5, 1.5, 1), toon({ color: '#c9a24a' }), 2.4, 1.3, 0, train);`, 'train');

fs.writeFileSync(p, s);
console.log('main ok');
