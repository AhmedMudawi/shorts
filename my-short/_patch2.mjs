import fs from 'fs';
const p = 'web/main.js';
let s = fs.readFileSync(p, 'utf8');
const rep = (a, b, tag) => { if (!s.includes(a)) throw new Error('miss ' + tag); s = s.replace(a, b); };

// water depth scale: peak ~5.6 m instead of 12
rep(`water.position.y = -2.6 + S.water * 15.5;`, `water.position.y = -2.6 + S.water * 8.5;`, 'waterY');

// strand boat on the dry lake bed
rep(`// ---------- desert dressing ----------`,
`// ---------- props: boat stranded on the dry bed, council table ----------
const boat = new THREE.Group(); boat.position.set(-14, 0.32, 12); boat.rotation.set(0.10, 0.55, 0.30); world.add(boat);
for (const sd of [-1, 1]) { const side = add(tbox(4.4, 0.16, 0.9, 1), M.plank, 0, 0, sd * 0.55, boat); side.rotation.x = -sd * 0.5; }
add(tbox(3.9, 0.14, 1.5, 1), M.plank, 0, -0.34, 0, boat);
for (const x of [-1.5, 0, 1.5]) add(tbox(0.15, 0.52, 1.55, 1), M.woodD, x, 0.02, 0, boat);
add(tbox(1.2, 0.12, 1.45, 1), M.woodD, 0.5, 0.16, 0, boat);
{ const oar = add(new THREE.CylinderGeometry(0.05, 0.055, 2.6, 6), M.wood, 2.9, 0.12, 1.4, boat); oar.rotation.set(1.2, 0.4, 0.5); }

const councilTable = new THREE.Group(); councilTable.position.set(46, 0, 51.8); world.add(councilTable);
add(tbox(6.4, 0.16, 1.7, 1.5), M.plank, 0, 1.02, 0, councilTable);
add(tbox(6.2, 0.08, 1.5, 1), M.woodD, 0, 0.94, 0, councilTable);
for (const sx of [-2.7, 2.7]) for (const sz of [-0.6, 0.6]) add(tbox(0.14, 0.95, 0.14, 1), M.woodD, sx, 0.47, sz, councilTable);
for (const sx of [-2.1, -0.7, 0.7, 2.1]) add(tbox(0.1, 1.0, 0.12, 1), M.woodD, sx, 0.5, 0.75, councilTable);
add(tbox(6.4, 0.06, 0.1, 1), M.woodD, 0, 0.45, 0.75, councilTable);

// ---------- desert dressing ----------`, 'props');

// a couple of buildings framing the plaza
rep(`[[78, -6], [84, 6], [90, -12], [96, 2], [82, 18], [92, 22], [102, 12], [76, 30]].forEach(([x, z], i) =>`,
`[[78, -6], [84, 6], [90, -12], [96, 2], [82, 18], [92, 22], [102, 12], [76, 30], [35, 36], [58, 34]].forEach(([x, z], i) =>`, 'houses');

fs.writeFileSync(p, s);
console.log('ok');
