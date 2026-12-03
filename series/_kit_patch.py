import sys
sys.stdout.reconfigure(encoding='utf-8')
P = 'series/kit/main.js'
s = open(P, encoding='utf-8').read()

# import WORLD
s = s.replace("import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';",
              "import { WORLD, SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';")

a = s.index('// ---------- ground / basin ----------')
b = s.index('// ---------- cards ----------')
mat_start = s.index('const waterMat = new THREE.ShaderMaterial({', a)
mat_end = s.index('scene.add(water);', mat_start) + len('scene.add(water);')
water_code = s[mat_start:mat_end]
water_code = water_code.replace('new THREE.CircleGeometry(66, 96)', 'new THREE.CircleGeometry(WORLD.seaR || 260, 96)')

NEW = r'''// ---------- generic static world (one of 5 sets) ----------
const gm = (c) => toon({ color: c });
const ground = add(new THREE.PlaneGeometry(900, 900), M.cracked, 0, 0, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const far = add(new THREE.RingGeometry(230, 1240, 72, 1), new THREE.MeshBasicMaterial({ color: WORLD.far || '#c2a778', fog: true }), 0, -0.06, 0, world, { cast: false });
far.rotation.x = -Math.PI / 2;

const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
''' + water_code + r'''
water.visible = !!WORLD.sea;
if (WORLD.seaY !== undefined) water.position.y = WORLD.seaY;

const SITE = { lava: [], smoke: [], dust: [], water: water, ground: ground };
const rngW = P.rng(91);
const setBox = (w, h, d, c, x, y, z, rot = 0, parent = world) => {
  const m = add(tbox(w, h, d, 4), gm(c), x, y, z, parent);
  m.rotation.y = rot; return m;
};
const house = (x, z, w, h, col, roofc) => {
  setBox(w, h, w * 0.86, col, x, h / 2, z);
  setBox(w * 1.1, 0.45, w * 0.95, roofc, x, h + 0.12, z);
  setBox(w * 0.22, h * 0.42, 0.12, '#3a2b24', x - w * 0.22, h * 0.28, z + w * 0.44);
};
const hill = (x, z, r, h, c) => {
  const m = add(new THREE.SphereGeometry(r, 12, 8), gm(c), x, h * 0.2, z, world, { cast: false });
  m.scale.set(1.5, h / r, 1.1); return m;
};
const palm = (x, z, h) => {
  setBox(0.55, h, 0.55, '#7a5a3a', x, h / 2, z);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = add(new THREE.ConeGeometry(0.85, 5.2, 4), gm('#6f8a48'), x + Math.cos(a) * 1.9, h + 0.5, z + Math.sin(a) * 1.9, world, { cast: false });
    leaf.rotation.set(Math.PI / 2.7, a, 0);
  }
};

if (WORLD.type === 'volcano') {
  hill(0, -78, 56, 42, '#6d5b4e');
  const cone = add(new THREE.CylinderGeometry(7, 48, 40, 28, 1), M.damEarth, 0, 20, -62, world);
  cone.scale.z = 0.9;
  const rim = add(new THREE.TorusGeometry(7.6, 1.7, 8, 28), gm('#4c3b34'), 0, 40.2, -62, world);
  rim.rotation.x = Math.PI / 2;
  const glow = add(new THREE.CircleGeometry(6.4, 28), new THREE.MeshBasicMaterial({ color: '#ff7b2e' }), 0, 40.4, -62, world, { cast: false });
  glow.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const a = rngW() * Math.PI * 2, x = Math.cos(a) * 20, z = -62 + Math.sin(a) * 15;
    const lava = add(new THREE.PlaneGeometry(2.2 + rngW() * 2.6, 34), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff9a3c' : '#e7532c', side: THREE.DoubleSide }), x, 20, z, world, { cast: false });
    lava.rotation.set(-0.18, a, 0.1); lava.scale.y = 0.18; SITE.lava.push(lava);
  }
  for (let i = 0; i < 7; i++) {
    const s = add(new THREE.SphereGeometry(4 + rngW() * 6, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#5d5b5b' : '#7b7772', transparent: true, opacity: 0.75 }), (rngW() - 0.5) * 18, 44 + i * 6, -62 + (rngW() - 0.5) * 12, world, { cast: false });
    SITE.smoke.push(s);
  }
  for (let i = 0; i < 6; i++) house(-34 + i * 13, 26 + rngW() * 8, 6 + rngW() * 3, 4 + rngW() * 2, '#b6a184', '#6b5a49');
} else if (WORLD.type === 'desert') {
  for (let i = 0; i < 9; i++) house(-40 + i * 10 + rngW() * 3, -12 + rngW() * 16, 6 + rngW() * 4, 4 + rngW() * 3, i % 2 ? '#c9ae83' : '#b89a72', '#7a644c');
  for (let i = 0; i < 4; i++) palm(-32 + i * 22, 14 + rngW() * 8, 7 + rngW() * 3);
  for (let i = 0; i < 6; i++) hill(-120 + i * 48, -90 - rngW() * 40, 40 + rngW() * 20, 14 + rngW() * 10, '#b3a383');
  setBox(5, 1.2, 5, '#9c8767', 4, 0.6, 12);
} else if (WORLD.type === 'room') {
  setBox(46, 0.4, 40, '#6b4a30', 0, -0.2, 0);
  setBox(46, 20, 0.6, '#c9b79a', 0, 10, -18);
  setBox(0.6, 20, 40, '#bda98d', -22, 10, 0);
  setBox(11, 8, 0.3, '#cfe1e6', 10, 10, -17.6);
  for (const [x, y, w, h] of [[10, 10, 0.5, 8.4], [10, 10, 11.4, 0.5], [10, 6.2, 11.4, 0.4], [4.5, 10, 0.4, 8.4], [15.5, 10, 0.4, 8.4]])
    setBox(w, h, 0.45, '#5a4636', x, y, -17.2);
  setBox(14, 0.5, 6, '#7b5536', 2, 4, 4);
  for (const [x, z] of [[-3, 2], [7, 2], [-3, 7], [7, 7]]) setBox(0.7, 4, 0.7, '#63452f', x, 2, z);
  setBox(5, 0.4, 3, '#8c6a45', -13, 3.4, -5);
  setBox(6, 7, 1.6, '#54402f', -13, 4.5, -12);
} else if (WORLD.type === 'harbour') {
  setBox(70, 0.6, 34, '#8a806d', 0, -0.3, 12);
  setBox(60, 0.5, 5, '#6b4a30', 0, 0.3, -4);
  for (let i = 0; i < 8; i++) setBox(0.8, 5, 0.8, '#5a3f2a', -26 + i * 7, 2.8, -4);
  for (let i = 0; i < 10; i++) setBox(3, 2.2, 3, i % 2 ? '#9c7b4c' : '#84643e', -28 + i * 6, 1.2, 10 + rngW() * 5, rngW());
  for (const [x, z, s] of [[-46, -34, 1.2], [40, -42, 0.9]]) {
    setBox(34 * s, 5 * s, 9 * s, '#3b4a52', x, 1.4, z);
    setBox(1.2 * s, 26 * s, 1.2 * s, '#6b4a30', x - 6 * s, 14 * s, z);
    setBox(22 * s, 15 * s, 0.2, '#d8d2c0', x - 2 * s, 13 * s, z, 0.04);
  }
  for (let i = 0; i < 5; i++) hill(-100 + i * 50, -110, 45, 12, '#a6a89e');
} else { // street / plaza
  for (let i = 0; i < 8; i++) {
    const x = -42 + i * 12;
    setBox(10, 12 + rngW() * 8, 11, i % 2 ? '#b6a184' : '#c6b092', x, (12 + rngW() * 8) / 2, -16, 0.02 * rngW());
    setBox(10.6, 0.5, 11.6, '#6b5a49', x, 12.5 + rngW() * 4, -16);
    setBox(2.4, 3.2, 0.2, '#3b4a52', x + 2, 6, -10.3);
  }
  for (let i = 0; i < 6; i++) {
    const x = -34 + i * 14;
    setBox(0.5, 9, 0.5, '#3e4248', x, 4.5, 8);
    setBox(2, 1.6, 2, '#f3dca2', x, 9.3, 8);
  }
  setBox(8, 1.4, 4, '#7a5236', 12, 1.7, 10);
  for (const x of [9, 15]) add(new THREE.TorusGeometry(1.5, 0.28, 8, 16), gm('#4a3424'), x, 0.9, 10, world);
}

'''
s = s[:a] + NEW + s[b:]

# replace worldState body
wa = s.index('function worldState(S, f) {')
wb = s.index('function drawActors(list, cam) {', wa)
NEW2 = r'''function worldState(S, f) {
  waterU.t.value = f / 30;
  water.position.y = (WORLD.seaY === undefined ? -3 : WORLD.seaY) + (S.surge || 0);
  water.visible = !!WORLD.sea;
  updateRain(f, S.rain);
  for (const [i, m] of SITE.lava.entries()) {
    const k = Math.max(0.08, Math.min(1, (S.erupt ?? 0.6) * (0.7 + 0.3 * Math.sin(f * 0.06 + i))));
    m.scale.y = k; m.material.opacity = 0.85;
  }
  for (const [i, m] of SITE.smoke.entries()) {
    const k = S.smoke ?? 0.6;
    m.visible = k > 0.03;
    m.position.y = 44 + i * 6 + Math.sin(f * 0.03 + i) * 1.4 + ((f * 0.11 + i * 17) % 30);
    m.material.opacity = 0.55 * k * (1 - i / 8);
    m.scale.setScalar(1 + ((f * 0.02 + i * 0.3) % 1) * 0.55);
  }
}

'''
s = s[:wa] + NEW2 + s[wb:]
open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('patched kit/main.js')
