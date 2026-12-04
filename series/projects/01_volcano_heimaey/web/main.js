import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { Actor3D } from './toon3d.js';
import { WORLD, SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const QS = new URLSearchParams(location.search);
const W = +QS.get('w') || 1080, H = +QS.get('h') || 1920;
const SS = W / 1080; // supersample factor for line weights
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
// camera-side fill that only touches the 3D actors (light layer 1), so faces
// stay readable in night / back-lit shots without brightening the whole set.
const actorFill = new THREE.DirectionalLight('#fff2e0', 1.15);
actorFill.layers.set(1); actorFill.castShadow = false;
scene.add(actorFill); scene.add(actorFill.target);
camera.layers.enable(1);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- generic static world (one of 5 sets) ----------
const gm = (c) => toon({ color: c });
const ground = add(new THREE.PlaneGeometry(900, 900), M.cracked, 0, 0, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const far = add(new THREE.RingGeometry(230, 1240, 72, 1), new THREE.MeshBasicMaterial({ color: WORLD.far || '#c2a778', fog: true }), 0, -0.06, 0, world, { cast: false });
far.rotation.x = -Math.PI / 2;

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
const water = new THREE.Mesh(new THREE.CircleGeometry(WORLD.seaR || 260, 96), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = -3;
water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);
water.visible = !!WORLD.sea;
if (WORLD.seaY !== undefined) water.position.y = WORLD.seaY;

const SITE = { lava: [], smoke: [], dust: [], water: water, ground: ground };
const rngW = P.rng(91);
const setBox = (w, h, d, c, x, y, z, rot = 0, parent = world) => {
  const m = add(tbox(w, h, d, 4), gm(c), x, y, z, parent);
  m.rotation.y = rot; return m;
};
const WALLC = [texM(P.adobe(22), 1, 1), texM(P.adobe(26), 1, 1), texM(P.plaster(8), 1, 1), texM(P.stone(4), 1, 1)];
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
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 8, type: THREE.HalfFloatType });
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
const fillDir = new THREE.Vector3(), fillLeft = new THREE.Vector3();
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

// real 3D actors, one reusable rig per on-screen slot
const actors3d = [];
const getActor3D = (i) => {
  if (!actors3d[i]) {
    const a = new Actor3D();
    a.group.visible = false;
    a.group.name = 'actor3d';
    scene.add(a.group);
    actors3d[i] = a;
  }
  return actors3d[i];
};

function drawActors(list, cam, f) {
  if (window.HIDE_ACTORS) list = list.filter((a) => !a.who);
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  actors3d.forEach((a) => { a.group.visible = false; });
  let slot = 0;
  list.forEach((a) => {
    if (a.who) {
      const A = getActor3D(slot++);
      A.set(a.who);
      A.group.visible = true;
      A.group.position.set(a.x, a.y || 0, a.z);
      const s = a.s || 1;
      A.group.scale.setScalar(0.9 * s);
      A.group.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), 0);
      A.pose({
        expr: a.expr, arms: a.arms, look: a.look, bob: a.bob, tilt: a.tilt,
        blink: blinkAt(f, a.seed || 1), phase: f / 90 + (a.seed || 0), walk: 0
      });
      return;
    }
    // legacy billboard path (fx / flags)
    const c = getCard(slot++);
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

const blinkAt = (f, seed) => {
  const per = 44 + (seed * 13) % 37;
  const ph = (f + seed * 11) % per;
  return ph < 2 ? 0.45 : ph < 4 ? 1 : 0;
};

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
  camera.getWorldDirection(fillDir);
  fillLeft.crossVectors(camera.up, fillDir).normalize();
  actorFill.position.copy(camera.position).addScaledVector(fillLeft, 3).addScaledVector(fillDir, 2);
  actorFill.position.y += 1.6;
  actorFill.target.position.copy(camera.position).addScaledVector(fillDir, 9);
  actorFill.target.updateMatrixWorld();
  const WS = worldAt(f); worldState(WS, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera, f);
  sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  const D = dofAt(f);
  inkU.px.value = 2.0 * SS; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.__scene = scene; window.__camera = camera;
window.ready = true;
