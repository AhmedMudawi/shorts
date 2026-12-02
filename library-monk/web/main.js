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
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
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
// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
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

// ---------- world ----------
const DECK = 6;
const world = new THREE.Group(); scene.add(world);
// extra materials for the library-monk world
const barkM = toon({ color: '#4a3322' }), barkDark = toon({ color: '#35251a' });
const leafM = toon({ color: '#2c4a26' }), leafM2 = toon({ color: '#39582c' });
const glassM = toon({ color: '#3d4e73' });      // clerestory glass (night)
const candleM = toon({ color: '#f2e4c8' });
// brook water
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
    void main(){ vec2 p = vW.xz*vec2(.35,.12) + vec2(0., -t*.25);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4; float edge = smoothstep(10., 17., abs(vW.x));
      vec3 c = mix(deep, shal, .35 + .4*n + .4*edge);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6))) * (1.-edge*.5);
      c = mix(c, glint, streak*.75);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});
// arched window shape (extruded glass)
const archShape = (w, h) => { const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); return s; };
const glassArch = (w, h) => { const g = new THREE.ExtrudeGeometry(archShape(w, h), { depth: 0.3, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g; };

// ================= scriptorium (monastery writing room) =================
const scr = new THREE.Group(); world.add(scr);
add(tbox(25, 0.4, 18.6, 2), M.stone, -14, DECK - 0.2, 0, scr);                    // stone floor
add(tbox(25.4, 9, 0.6, 2), M.plaster, -14, DECK + 4.5, -9.3, scr);                // south wall
add(tbox(25.4, 9, 0.6, 2), M.plaster, -14, DECK + 4.5, 9.3, scr);                 // north wall
add(tbox(25.4, 0.5, 18.6, 2), M.beamDark, -14, DECK + 9.2, 0, scr);               // ceiling
// west wall with a doorway (exit to the forest) at z=0
{
  add(tbox(0.6, 9, 4.0, 2), M.plaster2, -26.4, DECK + 4.5, -7.3, scr);            // wall south of door
  add(tbox(0.6, 9, 4.0, 2), M.plaster2, -26.4, DECK + 4.5, 7.3, scr);             // wall north of door
  add(tbox(0.6, 3.4, 10.6, 2), M.plaster2, -26.4, DECK + 8.3, 0, scr);            // above door
  add(tbox(1.1, 5, 0.4, 2), M.door, -26.4, DECK + 2.5, 2.4, scr).rotation.y = 0.5;   // open door leaf
  add(tbox(1.1, 5, 0.4, 2), M.door, -26.4, DECK + 2.5, -2.4, scr).rotation.y = -0.5; // open door leaf
}
// east wall with three clerestory windows (the moths fly out here)
{
  const wx = -1.8;
  add(tbox(0.6, 3.4, 18.6, 2), M.plaster, wx, DECK + 1.7, 0, scr);                // sill below windows
  add(tbox(0.6, 1.4, 18.6, 2), M.plaster, wx, DECK + 8.5, 0, scr);                // lintel above
  for (const z of [-9.3, -3.1, 3.1, 9.3]) add(tbox(0.6, 9, 0.8, 2), M.plaster, wx, DECK + 4.5, z, scr); // mullions/corners
  for (const z of [-6.2, 0, 6.2]) add(glassArch(5.4, 4.8), glassM, wx - 0.15, DECK + 3.3, z, scr, { cast: false });
}
// bookcases along the west + side walls
const bookcase = (x, z, ry, len = 4.5, h = 3.4) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); g.rotation.y = ry; scr.add(g);
  add(tbox(len, h, 0.7, 2), M.beamDark, 0, h / 2, 0, g);
  for (let s = 1; s <= 3; s++) add(tbox(len - 0.2, 0.08, 0.62, 2), M.beam, 0, s * h / 4, 0, g, { cast: false });
  const r = P.rng(100 + Math.abs(Math.round(x * 3 + z * 7)));
  for (let s = 0; s < 3; s++) for (let b = 0; b < 7; b++) {
    const bw = 0.16 + r() * 0.24, bh = 0.45 + r() * 0.55;
    const col = [M.wood, M.door, M.red, M.rotB][Math.floor(r() * 4)];
    const m = add(box(bw, bh, 0.42), col, -len / 2 + 0.45 + b * (len - 0.9) / 7 + r() * 0.08, s * h / 4 + 0.05 + bh / 2, 0.08, g, { cast: false });
    m.rotation.z = r() * 0.06 - 0.03;
  }
  return g;
};
bookcase(-25.4, -4, Math.PI / 2, 6); bookcase(-25.4, 4, Math.PI / 2, 6);
bookcase(-20, -8.4, 0, 5); bookcase(-14, -8.4, 0, 5); bookcase(-8.5, -8.4, 0, 4);
bookcase(-20, 8.4, Math.PI, 5); bookcase(-14, 8.4, Math.PI, 5); bookcase(-8.5, 8.4, Math.PI, 4);
// reading desks with candles
const rdesk = (x, z) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); scr.add(g);
  add(tbox(1.7, 0.12, 1.1, 2), M.beam, 0, 1.0, 0, g);
  for (const s of [-1, 1]) for (const t of [-1, 1]) add(box(0.11, 1.0, 0.11), M.beamDark, s * 0.62, 0.5, t * 0.42, g);
  add(tbox(0.62, 0.06, 0.44, 1), M.plaster, 0, 1.09, 0, g, { cast: false });   // open book
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), candleM, 0.22, 1.2, 0.22, g);
  return g;
};
rdesk(-11.5, -3.5); rdesk(-16, 4); rdesk(-19.5, -0.5); rdesk(-13, 6.5);
// Anselm's lectern (at SOL), facing east toward the room
const lectern = new THREE.Group(); lectern.position.set(-7.25, DECK, 0); scr.add(lectern);
{
  add(tbox(0.7, 0.5, 0.9, 2), M.beamDark, 0, 0.25, 0, lectern);
  add(tbox(0.24, 1.1, 0.24, 2), M.beam, 0, 0.85, 0, lectern);
  const top = add(tbox(0.8, 0.1, 1.3, 2), M.beam, 0.02, 1.4, 0, lectern); top.rotation.z = 0.42;
  const book = add(tbox(0.58, 0.06, 0.72, 1), M.plaster, 0.02, 1.52, 0, lectern, { cast: false }); book.rotation.z = 0.42;
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), candleM, 0.34, 1.42, 0.44, lectern);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 5), M.rotB, 0.06, 1.6, -0.34, lectern).rotation.z = 0.9;
}
// scriptorium point lights
const candleLight = new THREE.PointLight('#ffc880', 0, 14, 1.6); candleLight.position.set(-7.0, DECK + 2.2, 0.5); scr.add(candleLight);
const moonGlow = new THREE.PointLight('#5a6a9a', 0, 24, 1.4); moonGlow.position.set(-2.2, DECK + 6, 0); scr.add(moonGlow);

// ================= forbidden forest =================
// ground (west of the scriptorium) + a bit behind the east windows
add(new THREE.PlaneGeometry(56, 90), M.grass, -53.4, DECK - 0.01, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
add(new THREE.PlaneGeometry(50, 70), M.grass, 26, DECK - 0.01, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
// dirt path from the door to the oak
{ const p = add(new THREE.PlaneGeometry(52, 4.4), M.dirt, -51.5, DECK + 0.02, 0, world, { cast: false }); p.rotation.x = -Math.PI / 2; }
// brook crossing the path
{ const br = new THREE.Mesh(new THREE.PlaneGeometry(5, 24), waterMat); br.rotation.x = -Math.PI / 2; br.position.set(-32, DECK - 0.22, 0); br.userData.nd = waterNd; br.receiveShadow = true; world.add(br);
  for (let i = -2; i <= 2; i++) add(new THREE.CylinderGeometry(0.62, 0.72, 0.5, 8), M.stone, -32, DECK - 0.06, i * 1.4, world); }
// forest trees (kept clear of the path corridor and the camera side)
const fTree = (x, z, h, kind) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); world.add(g);
  add(new THREE.CylinderGeometry(0.24, 0.4, h * 0.5, 7), M.trunk, 0, h * 0.25, 0, g);
  const c1 = add(new THREE.SphereGeometry(1, 12, 9), kind ? leafM : leafM2, 0, h * 0.62, 0, g); c1.scale.set(h * 0.4, h * 0.34, h * 0.4);
  const c2 = add(new THREE.SphereGeometry(1, 10, 8), kind ? leafM2 : leafM, h * 0.15, h * 0.5, h * 0.1, g); c2.scale.set(h * 0.27, h * 0.23, h * 0.27);
  return g;
};
const fr = P.rng(7);
for (let i = 0; i < 78; i++) { const z = (fr() - 0.5) * 66; if (Math.abs(z) < 8) continue; const x = -27 - fr() * 52; fTree(x, z, 7 + fr() * 7, fr() > 0.5); }
for (let i = 0; i < 14; i++) { const z = (fr() - 0.5) * 40; const x = 6 + fr() * 40; fTree(x, z, 6 + fr() * 6, fr() > 0.5); } // east of scriptorium
for (let i = 0; i < 16; i++) { const z = (fr() - 0.5) * 30; if (Math.abs(z) < 5) continue; add(new THREE.SphereGeometry(0.7 + fr() * 0.8, 9, 7), M.bush, -28 - fr() * 45, DECK + 0.3, z, world).scale.y = 0.7; }

// ================= the hollow oak =================
const oak = new THREE.Group(); oak.position.set(-76, DECK, 0); world.add(oak);
const oakTrunk = add(new THREE.CylinderGeometry(2.6, 3.1, 11, 16), barkM, 0, 5.5, 0, oak);
{ const obr = P.rng(88); for (let i = 0; i < 9; i++) { const a = obr() * 6.28, r = 2.6 + obr() * 0.35; add(box(0.32, 6 + obr() * 4, 0.5), barkDark, Math.cos(a) * r, 4.5 + obr() * 2.5, Math.sin(a) * r, oak); } }
// hollow opening facing east (+x): dark disc the pages glow in front of
const hollowM = toon({ color: '#120c08' });
{ const d = add(new THREE.CircleGeometry(1.45, 24), hollowM, 2.95, 1.7, 0, oak, { cast: false }); d.rotation.y = Math.PI / 2; }
// gnarled branches + leaves
const oakBranches = new THREE.Group(); oakBranches.position.set(0, 10, 0); oak.add(oakBranches);
const oBranch = (ry, tilt, len, r) => { const b = new THREE.Group(); b.rotation.y = ry; oakBranches.add(b);
  const m = add(new THREE.CylinderGeometry(r * 0.5, r, len, 8), barkM, 0, len / 2, 0, b); m.rotation.z = tilt;
  const lf = add(new THREE.SphereGeometry(1, 10, 8), leafM, Math.sin(tilt) * len * 0.85, len * Math.cos(tilt) * 0.9 + 0.4, 0, b); lf.scale.set(2.1, 1.3, 2.1); return b; };
oBranch(0, -0.5, 6, 0.8); oBranch(1.6, 0.6, 5, 0.7); oBranch(3.1, -0.6, 5.5, 0.75); oBranch(4.7, 0.5, 4.5, 0.6);
// roots
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.3; add(new THREE.ConeGeometry(0.65, 2.4, 6), barkDark, Math.cos(a) * 2.9, 0.35, Math.sin(a) * 2.9, oak).rotation.z = Math.PI; }
const fireLight = new THREE.PointLight('#ff6622', 0, 22, 1.4); fireLight.position.set(-71.8, DECK + 2.0, 0); world.add(fireLight);

// ================= background hills / mountains / clouds =================
const rt = P.rng(44);
for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 180 + rt() * 180; const h = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -12, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.5 + rt() * 0.3; }
for (let i = 0; i < 14; i++) { const a = rt() * Math.PI * 2, d = 560 + rt() * 220, hh = 120 + rt() * 120, r_ = 110 + rt() * 70; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); world.add(g); add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); }
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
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
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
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
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // scriptorium candle + moon glow (warm inside during night shots, cool moonlight)
  const inNight = S.light === 'night' || S.light === 'moon';
  candleLight.intensity = inNight ? 1.4 : 0.15;
  candleLight.color.set(inNight ? '#ffc880' : '#d8c090');
  moonGlow.intensity = inNight ? 0.7 : 0.1;
  // oak fire light: warm glow through pulsing, ramps hard in burn, dies away in payoff
  const burn = S.fireProgress || 0, ash = S.ashProgress || 0;
  fireLight.intensity = S.id === 'burn' ? 3.0 + burn * 6.0 : (S.id === 'pulsing' ? 1.4 : S.id === 'payoff' ? Math.max(0, 2.0 - ash * 2.4) : 0);
  fireLight.color.set(S.id === 'burn' ? '#ff6622' : '#ff8844');
  // candle flame flicker (subtle)
  const fl = Math.sin(f * 0.9) * 0.06 + Math.sin(f * 2.3) * 0.04;
  candleLight.intensity *= (1 + fl);
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
