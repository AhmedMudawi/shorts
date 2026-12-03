import sys
sys.stdout.reconfigure(encoding='utf-8')
P = 'series/kit/main.js'
s = open(P, encoding='utf-8').read()

start = s.index("const house = (x, z, w, h, col, roofc) => {")
end = s.index("// ---------- cards ----------")

NEW = r'''const WALLC = [texM(P.adobe(22), 1, 1), texM(P.adobe(26), 1, 1), texM(P.plaster(8), 1, 1), texM(P.stone(4), 1, 1)];
const ROOFC = [texM(P.roof(9), 2, 2), texM(P.roof(12), 2, 2), texM(P.roof(15), 2, 2)];
const wallM = (i, c) => { const m = WALLC[i % WALLC.length].clone(); m.color.set(c); return m; };
const roofM = (i, c) => { const m = ROOFC[i % ROOFC.length].clone(); m.color.set(c); return m; };
const house = (x, z, w, h, col, roofc, i = 0, tall = 0) => {
  const b = add(tbox(w, h, w * 0.86, 4), wallM(i, col), x, h / 2, z, world);
  const r = add(tbox(w * 1.12, 0.42, w * 0.98, 4), roofM(i, roofc), x, h + 0.16, z, world);
  b.rotation.y = (i % 3 - 1) * 0.05; r.rotation.y = b.rotation.y;
  add(tbox(w * 0.26, 1.0, w * 0.26), gm(roofc), x + w * 0.22, h + 0.86, z - w * 0.08, world);
  add(tbox(w * 0.2, h * 0.4, 0.18), M.woodD, x - w * 0.2, h * 0.22, z + w * 0.44, world);
  for (const sd of [-1, 1]) {
    add(tbox(w * 0.17, h * 0.2, 0.16), M.dark, x + sd * w * 0.25, h * 0.62, z + w * 0.44, world);
    add(tbox(w * 0.19, h * 0.22, 0.1), gm('#c9b79a'), x + sd * w * 0.25, h * 0.62, z + w * 0.47, world).scale.set(1, 1, 0.4);
  }
  if (i % 2 === 0) {
    const aw = add(tbox(w * 0.6, 0.12, 1.2), gm(i % 4 ? '#a8563e' : '#3f6a6f'), x - w * 0.2, h * 0.48, z + w * 0.53, world);
    aw.rotation.x = 0.26;
  }
  if (tall) for (let f = 1; f < tall; f++) {
    for (const sd of [-1, 1]) add(tbox(w * 0.15, 1.2, 0.16), gm('#38404c'), x + sd * w * 0.24, f * (h / tall) + 1.2, z + w * 0.44, world);
  }
};
const hill = (x, z, r, h, c) => {
  const m = add(new THREE.SphereGeometry(r, 14, 9), gm(c), x, h * 0.2, z, world, { cast: false });
  m.scale.set(1.5, h / r, 1.1); return m;
};
const palm = (x, z, h) => {
  const trunk = add(new THREE.CylinderGeometry(0.28, 0.42, h, 7), gm('#7a5a3a'), x, h / 2, z, world);
  trunk.rotation.z = 0.06;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = add(new THREE.ConeGeometry(0.9, 5.6, 4), gm(i % 2 ? '#6f8a48' : '#5d7a3c'), x + Math.cos(a) * 2.0, h + 0.4, z + Math.sin(a) * 2.0, world, { cast: false });
    leaf.rotation.set(Math.PI / 2.9, a, 0.1);
  }
};
const barrel = (x, z, c = '#7a5236') => {
  const b = add(new THREE.CylinderGeometry(0.55, 0.5, 1.3, 10), gm(c), x, 0.65, z, world);
  add(new THREE.TorusGeometry(0.56, 0.05, 6, 12), gm('#3a3430'), x, 0.45, z, world).rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.56, 0.05, 6, 12), gm('#3a3430'), x, 0.9, z, world).rotation.x = Math.PI / 2;
  return b;
};
const crate = (x, z, s = 1, y = 0) => {
  const c = add(tbox(1.4 * s, 1.2 * s, 1.4 * s, 3), gm('#8a6238'), x, y + 0.6 * s, z, world);
  for (const d of [-1, 1]) add(tbox(1.5 * s, 0.1 * s, 0.16), gm('#5e4126'), x, y + 0.6 * s + d * 0.45 * s, z + 0.72 * s, world);
  return c;
};
const lampPost = (x, z) => {
  add(new THREE.CylinderGeometry(0.09, 0.14, 7.2, 6), gm('#33383e'), x, 3.6, z, world);
  add(new THREE.ConeGeometry(0.5, 0.6, 8), gm('#2b2f34'), x, 7.4, z, world);
  add(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), x, 7.0, z, world, { cast: false });
};
const stall = (x, z, c) => {
  for (const [ox, oz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]])
    add(tbox(0.14, 2.6, 0.14, 2), gm('#5a4028'), x + ox, 1.3, z + oz, world);
  const top = add(tbox(3.8, 0.14, 3.0), gm(c), x, 2.7, z, world);
  top.rotation.z = 0.03;
  add(tbox(3.4, 0.8, 0.12), gm('#6b4a30'), x, 0.9, z - 1.3, world);
};

if (WORLD.type === 'volcano') {
  hill(0, -78, 56, 42, '#6d5b4e');
  const cone = add(new THREE.CylinderGeometry(7, 48, 40, 30, 1), M.damEarth, 0, 20, -62, world);
  cone.scale.z = 0.9;
  const rim = add(new THREE.TorusGeometry(7.6, 1.7, 8, 28), gm('#4c3b34'), 0, 40.2, -62, world);
  rim.rotation.x = Math.PI / 2;
  const glow = add(new THREE.CircleGeometry(6.4, 28), new THREE.MeshBasicMaterial({ color: '#ff7b2e' }), 0, 40.4, -62, world, { cast: false });
  glow.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const a = rngW() * Math.PI * 2, x = Math.cos(a) * 20, z = -62 + Math.sin(a) * 15;
    const lava = add(new THREE.PlaneGeometry(2.2 + rngW() * 2.6, 34), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff9a3c' : '#e7532c', side: THREE.DoubleSide }), x, 20, z, world, { cast: false });
    lava.rotation.set(-0.18, a, 0.1); lava.scale.y = 0.18; SITE.lava.push(lava);
  }
  for (let i = 0; i < 8; i++) {
    const sm = add(new THREE.SphereGeometry(4 + rngW() * 6, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#5d5b5b' : '#7b7772', transparent: true, opacity: 0.75 }), (rngW() - 0.5) * 18, 44 + i * 6, -62 + (rngW() - 0.5) * 12, world, { cast: false });
    SITE.smoke.push(sm);
  }
  for (let i = 0; i < 7; i++) house(-38 + i * 12, 28 + rngW() * 7, 6 + rngW() * 3, 4 + rngW() * 2, i % 2 ? '#b6a184' : '#c6b092', '#6b5a49', i);
  for (let i = 0; i < 3; i++) barrel(-14 + i * 4, 22 + rngW() * 3);
  crate(20, 26); crate(21.5, 27, 0.8);
  lampPost(-10, 24); lampPost(16, 24);
} else if (WORLD.type === 'desert') {
  add(new THREE.PlaneGeometry(16, 96), gm('#a08a66'), -1, 0.03, 6, world, { cast: false }).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) house(-40 + i * 10 + rngW() * 3, -12 + rngW() * 16, 6 + rngW() * 4, 4 + rngW() * 3, i % 2 ? '#c9ae83' : '#b89a72', '#7a644c', i);
  for (let i = 0; i < 5; i++) palm(-34 + i * 19, 14 + rngW() * 8, 7 + rngW() * 3);
  for (let i = 0; i < 6; i++) hill(-120 + i * 48, -95 - rngW() * 40, 40 + rngW() * 20, 16 + rngW() * 12, '#b3a383');
  const well = add(new THREE.CylinderGeometry(1.5, 1.6, 1.1, 16), M.stone, 4, 0.55, 12, world);
  add(new THREE.TorusGeometry(1.55, 0.12, 6, 18), gm('#6b5a49'), 4, 1.12, 12, world).rotation.x = Math.PI / 2;
  for (const ox of [-1.7, 1.7]) add(tbox(0.14, 3.4, 0.14, 2), gm('#6b4a30'), 4 + ox, 1.7, 12, world);
  add(tbox(3.8, 0.14, 1.7), gm('#7a5236'), 4, 3.4, 12, world);
  stall(-10, 18, '#b45a44'); stall(12, 16, '#3f6a6f');
  for (let i = 0; i < 4; i++) barrel(-16 + i * 2.2, 20, i % 2 ? '#7a5236' : '#6a4a30');
  crate(18, 20); crate(19.4, 21); crate(18.7, 21.2, 0.8, 1.2);
} else if (WORLD.type === 'room') {
  add(new THREE.PlaneGeometry(46, 40), texM(P.planks(1), 12, 12), 0, 0, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
  add(tbox(46, 20, 0.6), texM(P.plaster(8), 8, 8), 0, 10, -18, world);
  add(tbox(0.6, 20, 40), texM(P.plaster(11), 6, 6), -22, 10, 0, world);
  add(tbox(11, 8, 0.3), gm('#cfe1e6'), 10, 10, -17.6, world);
  for (const [x, y, w, h] of [[10, 10, 0.5, 8.4], [10, 10, 11.4, 0.5], [10, 6.2, 11.4, 0.4], [4.5, 10, 0.4, 8.4], [15.5, 10, 0.4, 8.4]])
    add(tbox(w, h, 0.45), M.woodD, x, y, -17.2, world);
  add(new THREE.PlaneGeometry(14, 9), gm('#7b3c46'), 1, 0.02, 4, world, { cast: false }).rotation.x = -Math.PI / 2;
  add(tbox(14, 0.5, 6), M.wood, 2, 4, 4, world);
  for (const [x, z] of [[-3, 2], [7, 2], [-3, 7], [7, 7]]) add(tbox(0.7, 4, 0.7, 2), M.woodD, x, 2, z, world);
  add(tbox(5, 0.4, 3), M.wood, -13, 3.4, -5, world);
  for (const ox of [-1.6, 1.6]) add(tbox(0.3, 1.4, 0.3, 2), M.woodD, -13 + ox, 1.4, -3.6, world);
  add(tbox(6, 7, 1.6), M.woodD, -13, 4.5, -12, world);
  for (let i = 0; i < 5; i++) add(tbox(0.5, 5.2, 0.5, 0.5), gm(['#7a4a3a', '#3f5a6a', '#7a6a3a', '#5a3a5a', '#3a6a4a'][i]), -15.4 + i * 1.15, 7.8, -11.2, world);
  add(new THREE.ConeGeometry(1.2, 1.0, 10), gm('#3a3430'), -2, 10.4, 2, world, { cast: false });
  add(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe0a8' }), -2, 9.8, 2, world, { cast: false });
  for (const [x, z] of [[-9, -14], [9, -14]]) add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 4), gm('#3a3430'), x, 16.4, z, world, { cast: false });
} else if (WORLD.type === 'harbour') {
  add(tbox(70, 0.6, 34), texM(P.planks(3), 20, 10), 0, -0.3, 12, world);
  add(tbox(60, 0.5, 5), M.plank, 0, 0.3, -4, world);
  for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.32, 0.4, 5, 7), M.woodD, -28 + i * 7, 2.8, -4, world);
  for (let i = 0; i < 10; i++) barrel(-28 + i * 6, 10 + rngW() * 5, i % 2 ? '#9c7b4c' : '#84643e');
  for (let i = 0; i < 5; i++) crate(-22 + i * 8, 16 + rngW() * 3, 1 + rngW() * 0.5);
  for (const [x, z, s] of [[-46, -34, 1.2], [40, -42, 0.9]]) {
    const hull = add(tbox(34 * s, 5 * s, 9 * s), gm('#3b4a52'), x, 1.4, z, world);
    add(tbox(1.2 * s, 26 * s, 1.2 * s), M.woodD, x - 6 * s, 14 * s, z, world);
    const sail = add(new THREE.PlaneGeometry(22 * s, 15 * s), new THREE.MeshBasicMaterial({ color: '#e4dcc8', side: THREE.DoubleSide }), x - 2 * s, 13 * s, z, world);
    sail.rotation.y = 0.06;
    add(tbox(14 * s, 1.2 * s, 6 * s), gm('#2f3b42'), x + 5 * s, 4.6 * s, z, world);
  }
  add(new THREE.CylinderGeometry(2.4, 3.2, 16, 12), gm('#d8d2c0'), 34, 8, -22, world);
  add(new THREE.CylinderGeometry(2.6, 2.6, 1.4, 12), gm('#3a3f45'), 34, 16.6, -22, world);
  add(new THREE.ConeGeometry(3.0, 2.6, 12), gm('#8a3a32'), 34, 18.4, -22, world);
  add(new THREE.SphereGeometry(0.7, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2b0' }), 34, 16.8, -22, world, { cast: false });
  for (let i = 0; i < 5; i++) hill(-100 + i * 50, -115, 45, 13, '#a6a89e');
} else { // street / plaza
  add(new THREE.PlaneGeometry(18, 110), gm('#8f8576'), 0, 0.02, 10, world, { cast: false }).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const x = -42 + i * 12, h = 12 + rngW() * 8;
    house(x, -16, 10, h, i % 2 ? '#b6a184' : '#c6b092', '#6b5a49', i, 4);
  }
  for (let i = 0; i < 10; i++) add(tbox(6 + rngW() * 5, 18 + rngW() * 20, 7), gm(i % 2 ? '#6f7684' : '#7d8490'), -60 + i * 13, 9 + rngW() * 10, -52, world, { cast: false });
  for (let i = 0; i < 6; i++) lampPost(-34 + i * 14, 8);
  add(tbox(8, 1.4, 4), M.wood, 12, 1.7, 10, world);
  for (const x of [9, 15]) add(new THREE.TorusGeometry(1.5, 0.28, 8, 16), gm('#4a3424'), x, 0.9, 10, world);
  stall(-14, 14, '#a8563e'); stall(22, 14, '#3f6a6f');
  for (let i = 0; i < 5; i++) barrel(-20 + i * 2.2, 20, i % 2 ? '#7a5236' : '#6a4a30');
  crate(4, 20); crate(5.4, 21); crate(4.7, 21.2, 0.8, 1.2);
}

'''

s = s[:start] + NEW + s[end:]
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('world dressing patched')
