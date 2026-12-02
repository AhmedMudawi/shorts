import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  cracked: texM(P.cracked(21), 20, 20), crackedFar: texM(P.cracked(23), 40, 40),
  adobe: texM(P.adobe(22), 1, 1), adobe2: texM(P.adobe(28), 1, 1), foam: toon({ color: '#e4eef0' }),
  stone: texM(P.stone(4), 1, 1), plank: texM(P.planks(1), 1, 4), beam: texM(P.beam(2), 1, 2), damEarth: texM(P.stone(11, 34, 8, 58, 170, 85), 2.0, 1.1, '#c6cac6'),
  roof: texM(P.roof(9), 2, 2), plaster: texM(P.plaster(8), 1, 1),
  wood: toon({ color: '#6b4a30' }), woodD: toon({ color: '#4a3424' }),
  iron: toon({ color: '#59606a' }), dark: toon({ color: '#2b2f36' }),
  hill: toon({ color: '#a89a72' }), hillFar: toon({ color: '#bcb096' }),
  mount: toon({ color: '#b7c6d2' }), snow: toon({ color: '#f4f6fa' }),
  bush: toon({ color: '#7c8a4a' }), dead: toon({ color: '#6a5a42' }),
  water: null,
};
// the extruded dam face maps its UVs rotated 90 deg; turn the courses level
M.damEarth.map.center.set(0.5, 0.5);
M.damEarth.map.rotation = Math.PI / 2;
const world = new THREE.Group(); scene.add(world);

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1250, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- ground / basin ----------
const BX = 0, BZ = 0, BR = 66;           // basin centre + radius
const DAMX = -62, DAMTOP = 11;
const ground = add(new THREE.PlaneGeometry(520, 520, 40, 40), M.cracked, 0, 0, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
// shallow dish inside the basin so the water reads as a reservoir
{
  const pos = ground.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const r = Math.hypot(x, y);
    if (r < BR) pos.setZ(i, -2.2 * Math.pow(1 - r / BR, 1.4));
  }
  pos.needsUpdate = true; ground.geometry.computeVertexNormals();
}
// far ground ring (blends into the hills)
const far = add(new THREE.RingGeometry(230, 1240, 72, 1), new THREE.MeshBasicMaterial({ color: '#c2a778', fog: true }), 0, -0.06, 0, world, { cast: false });
far.rotation.x = -Math.PI / 2;

// earth rim around the reservoir
const rimR = P.rng(77);
for (let i = 0; i < 30; i++) {
  const a = rimR() * Math.PI * 2, r = BR + 1.5 + rimR() * 3;
  const s = add(new THREE.SphereGeometry(2 + rimR() * 3.4, 8, 6), M.hill, Math.cos(a) * r, -0.6, Math.sin(a) * r, world, { cast: false });
  s.scale.set(1.5, 0.42 + rimR() * 0.2, 1);
}

// height of the basin floor at (x,z): the ground plane is dished inside BR
export const basinY = (x, z) => {
  const r = Math.hypot(x, z);
  return r < BR ? -2.2 * Math.pow(1 - r / BR, 1.4) : 0;
};

// ---------- water ----------
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec2 q = vW.xz;
      float m1 = noise(q*.09 + vec2(t*.03, -t*.05));
      float m2 = noise(q*.31 - vec2(t*.06,  t*.09));
      float m3 = noise(q*1.10 + vec2(t*.15, -t*.22));
      vec3 c = mix(deep, shal, .18 + .46*m1 + .20*m2);
      c *= .94 + .10*m3;
      float cap = smoothstep(.90, .99, noise(q*.55 + vec2(0., -t*.35))*.72 + m3*.42);
      c = mix(c, vec3(.90,.93,.90), cap*.16);
      c = mix(c, glint, smoothstep(.88, .99, m3)*.09);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.CircleGeometry(66, 96), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = -3;
water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);

// ---------- dam ----------
const damShape = new THREE.Shape();
damShape.moveTo(-8.5, 0); damShape.lineTo(9.5, 0); damShape.lineTo(3.6, DAMTOP); damShape.lineTo(-4.6, DAMTOP); damShape.closePath();
const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 9.4, bevelEnabled: false });
const damBlocks = [];
for (let i = 0; i < 11; i++) {
  const z = -44 + i * 8.8;
  const b = add(damGeo, M.damEarth, DAMX, 0, z, world);
  damBlocks.push({ m: b, z0: z, x0: DAMX });
}
// white water sheet pouring through the breach
const spillMat = new THREE.MeshBasicMaterial({ color: '#eaf4f7', side: THREE.DoubleSide });
const spill = add(new THREE.PlaneGeometry(9.4, DAMTOP + 2), spillMat, DAMX, 6.5, 4.4, world, { cast: false });
spill.rotation.y = Math.PI / 2; spill.scale.y = 0.001; spill.visible = false;
// downstream rocky apron
for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(4 + (i % 3), 8, 6), M.stone, DAMX - 10 - (i % 4), 0.2, -44 + i * 13, world, { cast: false });

// crest is the wall's own top face; nothing else hangs over the breach
const damCrest = [];

// foam streaks racing downstream out of the breach
const gush = [];
for (let i = 0; i < 8; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: '#edf6f8', transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.visible = false; world.add(m); gush.push(m);
}
// foam shock rings on the water at the toe of the dam
const rings = [0, 1].map((i) => {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 72),
    new THREE.MeshBasicMaterial({ color: '#eaf5f6', transparent: true, opacity: 0, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.set(-73, -3, 4.4 + i * 3.2); r.visible = false; world.add(r); return r;
});

// ---------- town (flat-roofed 1915 adobe) ----------
const house = (x, z, w, d, h, rot, mat = M.adobe) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; world.add(g);
  add(tbox(w, h, d, 2.5), mat, 0, h / 2, 0, g);
  add(tbox(w + 0.5, 0.5, d + 0.5, 2), mat, 0, h + 0.2, 0, g);       // parapet band
  for (const s of [-1, 1]) add(box(0.8, 1.6, 0.12), M.dark, s * w * 0.26, 0.8, d / 2 + 0.05, g, { cast: false });
  add(box(0.9, 1.9, 0.12), M.woodD, 0, 0.95, d / 2 + 0.05, g, { cast: false });
  // awning
  const aw = add(box(w * 0.8, 0.12, 1.6), M.plank, 0, 2.3, d / 2 + 0.8, g); aw.rotation.x = 0.12;
  return g;
};
const rh = P.rng(12);
[[78, -6], [84, 6], [90, -12], [96, 2], [82, 18], [92, 22], [102, 12], [76, 30]].forEach(([x, z], i) =>
  house(x, z, 5 + rh() * 3, 4.5 + rh() * 2, 3.4 + rh() * 1.6, -0.15 + rh() * 0.3, i % 2 ? M.adobe : M.adobe2));
// (no porch: the council table stands in the open plaza)

// ---------- rainmaker tower ----------
const TOWER = new THREE.Vector3(10, 0, -14);
const tower = new THREE.Group(); tower.position.set(TOWER.x, basinY(TOWER.x, TOWER.z), TOWER.z); world.add(tower);
for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
  const leg = add(new THREE.CylinderGeometry(0.13, 0.22, 10.2, 6), M.wood, sx * 1.4, 5.1, sz * 1.4, tower);
  leg.rotation.z = -sx * 0.075; leg.rotation.x = sz * 0.075;
}
for (const y of [3.2, 6.4, 9.4]) for (const s of [-1, 1]) {
  add(tbox(3.1, 0.14, 0.14, 1), M.woodD, 0, y, s * 1.2, tower);
  add(tbox(0.14, 0.14, 3.1, 1), M.woodD, s * 1.2, y, 0, tower);
}
add(tbox(2.6, 0.2, 2.6, 1), M.plank, 0, 9.6, 0, tower);
add(new THREE.CylinderGeometry(1.05, 1.05, 1.5, 14), M.iron, 0, 10.6, 0, tower);
add(new THREE.CylinderGeometry(0.55, 1.05, 0.6, 14), M.iron, 0, 11.6, 0, tower);
// smoke puffs
const smoke = [];
// ladder
for (let i = 0; i < 14; i++) add(tbox(0.5, 0.08, 0.08, 1), M.wood, 1.5, 1 + i * 0.7, 1.5, tower);

// ---------- bridge + train + poles (flood shot) ----------
const bridge = new THREE.Group(); bridge.position.set(18, basinY(18, 12), 12); world.add(bridge);
for (let i = 0; i < 3; i++) {
  const x = -8 + i * 8;
  for (const s of [-1, 1]) add(tbox(0.35, 9, 0.35, 1), M.woodD, x, 4.5, s * 1.9, bridge);
  add(tbox(0.3, 0.3, 4.4, 1), M.woodD, x, 5.4, 0, bridge);
  add(tbox(0.25, 0.25, 3.2, 1), M.woodD, x, 2.6, 0, bridge);
}
add(tbox(20, 0.35, 4.2, 1), M.plank, 0, 6.1, 0, bridge);
for (const s of [-1, 1]) add(tbox(20, 0.1, 0.1, 1), M.woodD, 0, 7.0, s * 2.0, bridge);
// toy train stranded on it
const train = new THREE.Group(); train.position.set(2.5, 6.35, 0); bridge.add(train); train.scale.setScalar(1.35);
const trainRed = toon({ color: '#7a2b26' }), trainGrn = toon({ color: '#3c4a3a' });
add(tbox(5.2, 1.5, 1.7, 1), trainRed, 0, 0.75, 0, train);
add(tbox(0.9, 2.0, 1.6, 1), trainGrn, -2.0, 1.9, 0, train);
add(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 12), M.iron, 0.4, 1.7, 0, train).rotation.z = Math.PI / 2;
add(tbox(0.9, 0.7, 1.62, 1), M.iron, 1.4, 1.5, 0, train);
add(tbox(0.6, 0.5, 1.5, 1), toon({ color: '#c9a24a' }), 2.4, 1.3, 0, train);
for (const x of [-1.6, 1.6]) for (const z of [-0.9, 0.9]) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12), M.iron, x, 0.05, z, train); w.rotation.x = Math.PI / 2; }
// telephone poles
const poles = [];
for (let i = 0; i < 5; i++) {
  const x = 62 + i * 9.0, z = 22;
  const pg = new THREE.Group(); pg.position.set(x, 0, z); world.add(pg);
  add(new THREE.CylinderGeometry(0.16, 0.22, 8.2, 7), M.wood, 0, 4.1, 0, pg);
  add(tbox(2.2, 0.14, 0.14, 1), M.woodD, 0, 7.5, 0, pg);
  add(tbox(0.14, 0.5, 0.14, 1), M.woodD, -0.9, 7.85, 0, pg);
  add(tbox(0.14, 0.5, 0.14, 1), M.woodD, 0.9, 7.85, 0, pg);
  poles.push(pg);
}
// wires
const wirePts = [];
for (let i = 0; i < poles.length - 1; i++) for (const o of [-0.9, 0.9]) {
  const a = poles[i].position, b = poles[i + 1].position;
  const steps = 8;
  for (let s = 0; s < steps; s++) {
    const t0 = s / steps, t1 = (s + 1) / steps;
    const y0 = 7.55 - Math.sin(t0 * Math.PI) * 0.5, y1 = 7.55 - Math.sin(t1 * Math.PI) * 0.5;
    wirePts.push(a.x + (b.x - a.x) * t0 + o * 0, y0, 22, a.x + (b.x - a.x) * t1, y1, 22);
  }
}
const wires = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3)), new THREE.LineBasicMaterial({ color: '#3a3630' }));
wires.userData.noNd = true; scene.add(wires);

// ---------- props: boat stranded on the dry bed, council table ----------
const boat = new THREE.Group(); boat.position.set(-14, basinY(-14, 12) + 0.12, 12); boat.rotation.set(0.03, 2.15, 0.05); world.add(boat);
for (const sd of [-1, 1]) { const side = add(tbox(4.4, 0.16, 0.9, 1), M.plank, 0, 0, sd * 0.55, boat); side.rotation.x = -sd * 0.5; }
add(tbox(3.9, 0.14, 1.5, 1), M.plank, 0, -0.34, 0, boat);
for (const x of [-1.5, 0, 1.5]) add(tbox(0.15, 0.52, 1.55, 1), M.woodD, x, 0.02, 0, boat);
add(tbox(1.2, 0.12, 1.45, 1), M.woodD, 0.5, 0.16, 0, boat);
{ const oar = add(new THREE.CylinderGeometry(0.05, 0.055, 2.4, 6), M.wood, 0.6, 0.02, 0.42, boat); oar.rotation.set(0, 0.25, 1.52); }

const councilTable = new THREE.Group(); councilTable.position.set(46, 0, 50.6); world.add(councilTable);
add(tbox(4.9, 0.16, 1.7, 1.5), M.plank, 0, 0.86, 0, councilTable);
add(tbox(4.7, 0.08, 1.5, 1), M.woodD, 0, 0.78, 0, councilTable);
for (const sx of [-2.0, 2.0]) for (const sz of [-0.6, 0.6]) add(tbox(0.14, 0.95, 0.14, 1), M.woodD, sx, 0.47, sz, councilTable);
for (const sx of [-1.6, -0.55, 0.55, 1.6]) add(tbox(0.1, 1.0, 0.12, 1), M.woodD, sx, 0.5, 0.75, councilTable);
add(tbox(4.9, 0.06, 0.1, 1), M.woodD, 0, 0.45, 0.75, councilTable);

// ---------- desert dressing ----------
const rt = P.rng(44);
for (let i = 0; i < 26; i++) {
  const a = rt() * Math.PI * 2, r = BR + 6 + rt() * 40;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (x > 30 && Math.abs(z) < 26) continue;                 // keep the town clear
  if (i % 3 === 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
    add(new THREE.CylinderGeometry(0.16, 0.3, 3.2, 6), M.dead, 0, 1.6, 0, g);
    add(new THREE.CylinderGeometry(0.09, 0.14, 2.0, 5), M.dead, 0.7, 3.3, 0, g).rotation.z = -0.8;
    add(new THREE.CylinderGeometry(0.08, 0.12, 1.6, 5), M.dead, -0.6, 3.5, 0.2, g).rotation.z = 0.9;
  } else {
    const s = add(new THREE.SphereGeometry(0.8 + rt() * 1.4, 8, 6), M.bush, x, 0.3, z, world);
    s.scale.y = 0.55;
  }
}
for (let i = 0; i < 10; i++) { const a = rt() * 6.28, r = 155 + rt() * 130; add(new THREE.SphereGeometry(4 + rt() * 8, 7, 5), M.hill, Math.cos(a) * r, -2, Math.sin(a) * r, world, { cast: false }); }

// ---------- hills + mountains ----------
for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 300 + rt() * 170; const h = add(new THREE.SphereGeometry(70 + rt() * 60, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -16, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.22 + rt() * 0.12; }
for (let i = 0; i < 15; i++) {
  const a = (i / 15) * Math.PI * 2 + rt() * 0.18, d = 420 + rt() * 200;
  const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -14, Math.sin(a) * d); g.rotation.y = -a; world.add(g);
  const m = add(new THREE.SphereGeometry(1, 18, 10), M.mount, 0, 0, 0, g, { cast: false });
  m.scale.set(120 + rt() * 110, 22 + rt() * 20, 55 + rt() * 45);
}

// ---------- floating debris ----------
const debris = [];
for (let i = 0; i < 7; i++) {
  const d = add(tbox(0.7 + rt() * 1.2, 0.14, 0.5 + rt() * 0.8, 1), M.plank, -10 + rt() * 40, 0, -8 + rt() * 30, world, { cast: false });
  d.userData.ph = rt() * 6.28; debris.push(d);
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());


// ---------- rain ----------
const RAIN_N = 900;
const rainGeo = new THREE.PlaneGeometry(0.016, 0.34);
const rainMat = new THREE.MeshBasicMaterial({ color: '#cddbe6', transparent: true, opacity: 0, depthWrite: false, fog: true, side: THREE.DoubleSide });
const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_N);
rainMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
rainMesh.userData.ndSkip = true; rainMesh.frustumCulled = false; rainMesh.renderOrder = 4;
const rainDrops = [];
for (let i = 0; i < RAIN_N; i++) rainDrops.push({ x: (Math.random() - 0.5) * 34, z: (Math.random() - 0.5) * 34, y0: Math.random() * 22, v: 20 + Math.random() * 9, len: 0.7 + Math.random() * 0.7 });
scene.add(rainMesh);
const rainDummy = new THREE.Object3D();
const updateRain = (f, k) => {
  rainMat.opacity = 0.5 * k;
  rainMesh.visible = k > 0.01;
  if (!rainMesh.visible) return;
  rainMesh.position.set(camera.position.x, 0, camera.position.z);
  for (let i = 0; i < RAIN_N; i++) {
    const d = rainDrops[i];
    const y = ((d.y0 - f / 30 * d.v) % 24 + 24) % 24;
    rainDummy.position.set(d.x, y, d.z);
    rainDummy.rotation.set(0, Math.atan2(camera.position.x, camera.position.z), 0.13);
    rainDummy.scale.set(1, d.len, 1);
    rainDummy.updateMatrix();
    rainMesh.setMatrixAt(i, rainDummy.matrix);
  }
  rainMesh.instanceMatrix.needsUpdate = true;
};

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d) * (1. - smoothstep(90., 300., d)));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 90); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  water.position.y = -2.6 + S.water * 8.1 + (S.surge || 0);
  water.scale.setScalar(1 + 12.5 * (S.spread || 0));
  waterU.t.value = f / 30;
  water.visible = S.water > 0.02;
  updateRain(f, S.rain);
  // dam break: chunks tilt downstream and sink
  damBlocks.forEach((b, i) => {
    const k = Math.abs(i - 5);
    const t = Math.max(0, Math.min(1, S.dam * 1.25 - k * 0.22));
    const e = t * t;
    const drop = k === 0 ? 16 : 0.7;
    b.m.position.set(b.x0 + e * (0.5 + (i - 5) * 0.18), -e * drop, b.z0 + e * (i - 5) * 0.5);
    b.m.rotation.set(0, 0, e * (k === 0 ? 0.34 : 0.02 + (i - 5) * 0.008));
  });
  spill.visible = false;
  damCrest.forEach((c, i) => {
    const k = Math.abs(i - 5);
    const t = Math.max(0, Math.min(1, S.dam * 1.25 - k * 0.22));
    const e = t * t;
    c.m.position.y = c.y0 - e * (k === 0 ? 17 : 0.9);
    c.m.rotation.z = e * (k === 0 ? 0.3 : 0.02);
  });
  gush.forEach((m, i) => {
    const k = S.dam;
    m.visible = k > 0.04;
    if (m.visible) {
      const t = ((i / 8) + k * 1.7) % 1;
      m.position.set(-100 + t * 26, water.position.y + 0.10, 4.4 + (i - 3.5) * 2.3 * (1 - t * 0.7));
      m.scale.set(2.6 + t * 7, 1.1 + t * 1.7, 1);
      m.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, t)) * Math.min(1, k * 5);
    }
  });
  rings.forEach((m, i) => {
    const kk = Math.max(0, Math.min(1, S.dam * (i ? 1.4 : 1.2) - i * 0.14));
    m.visible = kk > 0.02;
    if (m.visible) {
      m.position.y = water.position.y + 0.07 + i * 0.02;
      const r = 2.2 + kk * (i ? 15 : 25);
      m.scale.set(r, r, 1);
      m.material.opacity = 0.40 * Math.min(1, kk * 6) * (1 - kk * 0.85);
    }
  });
  // smoke
  smoke.forEach((s, i) => {
    const k = S.towerSmoke;
    s.visible = k > 0.02;
    s.position.y = 12.4 + i * 1.5 + Math.sin(f * 0.05 + i) * 0.2;
    s.material.opacity = 0.5 * k * (1 - i / 5);
    s.scale.setScalar(1 + (f % 60) / 90 + i * 0.15);
  });
  // debris ride the water
  debris.forEach((d, i) => {
    d.visible = S.debris > 0.02;
    d.position.y = water.position.y + 0.06 + Math.sin(f * 0.04 + d.userData.ph) * 0.06;
    d.rotation.y = d.userData.ph + f * 0.004 * (i % 2 ? 1 : -1);
  });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), rx(a.roll || 0));
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < 0.6) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) {
      if (o.userData.noNd) { if (on) { o.userData.vis0 = o.visible; o.visible = false; } else if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } }
      return;
    }
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const WS = worldAt(f); worldState(WS, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
