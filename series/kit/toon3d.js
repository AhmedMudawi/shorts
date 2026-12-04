// Real 3D cartoon actors (primitives + toon shading + cast shadows).
// Replaces the 2.5D billboard cards. Outfit colours come from toon.js so the
// series keeps one palette.
import * as THREE from './lib/three.module.js';
import { OUTFITS } from './toon.js';

const grad = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const matCache = new Map();
const M = (c) => {
  const k = c.toLowerCase();
  let m = matCache.get(k);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad, emissive: new THREE.Color(c).multiplyScalar(0.1) });
    m.userData.base = new THREE.Color(c);
    matCache.set(k, m);
  }
  return m;
};
const tint = (base, target, k) => new THREE.Color(base).lerp(new THREE.Color(target), k).getStyle();

const G = {};
const geo = (k, make) => G[k] || (G[k] = make());

const sphere = (r, seg = 16) => geo('s' + r + '_' + seg, () => new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.6)));
const capsule = (r, len, seg = 10) => geo('c' + r + '_' + len + '_' + seg, () => new THREE.CapsuleGeometry(r, len, 4, seg));
const cyl = (rt, rb, h, seg = 12) => geo('cy' + rt + '_' + rb + '_' + h + '_' + seg, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const box = (w, h, d) => geo('b' + w + '_' + h + '_' + d, () => new THREE.BoxGeometry(w, h, d));
const cone = (r, h, seg = 12) => geo('cn' + r + '_' + h, () => new THREE.ConeGeometry(r, h, seg));

const part = (parent, g, color, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(g, M(color));
  m.position.set(x, y, z);
  m.layers.enable(1); // layer 1 = camera-side character fill light
  m.castShadow = true; m.receiveShadow = false;
  parent.add(m);
  return m;
};

/** pivot group whose child hangs down by `len` (for limbs) */
const joint = (parent, x, y, z) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
};

const mixC = (c, target, k) => tint(c, target, k);

export class Actor3D {
  constructor() {
    this.group = new THREE.Group();
    this.group.scale.setScalar(0.9);
    this.root = new THREE.Group();
    this.group.add(this.root);
    this.outfit = null;
    this.parts = {};
    this.build();
  }

  build() {
    const P = this.parts;
    const R = this.root;

    // ---- legs ----
    P.legL = joint(R, 0.115, 0.98, 0);
    P.legR = joint(R, -0.115, 0.98, 0);
    for (const [k, sg] of [['legL', 1], ['legR', -1]]) {
      const hip = P[k];
      const thigh = part(hip, capsule(0.098, 0.24, 10), '#555', 0, -0.22, 0);
      const knee = joint(hip, 0, -0.46, 0);
      P[k + 'Knee'] = knee;
      const shin = part(knee, capsule(0.078, 0.26, 10), '#444', 0, -0.22, 0);
      const foot = part(knee, box(0.165, 0.11, 0.28), '#3b3028', 0, -0.46, 0.06);
      P[k + 'Thigh'] = thigh; P[k + 'Shin'] = shin; P[k + 'Foot'] = foot;
    }

    // ---- skirt (dress outfits) ----
    P.skirt = part(R, cyl(0.21, 0.36, 0.6, 16), '#a04', 0, 0.74, 0);
    P.skirt.visible = false;

    // ---- hip / torso ----
    P.hips = part(R, capsule(0.19, 0.12, 12), '#333', 0, 0.99, 0);
    P.torso = part(R, capsule(0.205, 0.33, 14), '#556', 0, 1.31, 0);
    P.vest = part(R, capsule(0.222, 0.30, 14), '#445', 0, 1.32, 0);
    P.vest.visible = false;
    P.apron = part(R, box(0.30, 0.42, 0.06), '#d8c9a6', 0, 1.16, 0.19);
    P.apron.visible = false;
    P.cape = part(R, box(0.5, 0.72, 0.05), '#833', 0, 1.26, -0.17);
    P.cape.visible = false;

    // ---- arms ----
    P.armL = joint(R, 0.255, 1.53, 0);
    P.armR = joint(R, -0.255, 1.53, 0);
    for (const [k, sg] of [['armL', 1], ['armR', -1]]) {
      const sh = P[k];
      part(sh, sphere(0.105, 12), '#556', 0, 0, 0);
      const upper = part(sh, capsule(0.072, 0.20, 10), '#556', 0, -0.19, 0);
      const elbow = joint(sh, 0, -0.36, 0);
      P[k + 'Elbow'] = elbow;
      const fore = part(elbow, capsule(0.062, 0.18, 10), '#667', 0, -0.16, 0);
      const hand = part(elbow, sphere(0.088, 10), '#f5c9a0', 0, -0.34, 0);
      P[k + 'Upper'] = upper; P[k + 'Fore'] = fore; P[k + 'Hand'] = hand;
    }

    // ---- neck + head ----
    part(R, cyl(0.085, 0.095, 0.10, 10), '#f5c9a0', 0, 1.66, 0);
    P.head = joint(R, 0, 1.86, 0);
    const H = P.head;
    P.skull = part(H, sphere(0.27, 18), '#f5c9a0', 0, 0, 0);
    P.skull.scale.set(1, 1.04, 0.95);
    P.earL = part(H, sphere(0.052, 10), '#f5c9a0', 0.262, 0.0, 0);
    P.earR = part(H, sphere(0.052, 10), '#f5c9a0', -0.262, 0.0, 0);

    // hair: short cap ending above the brows + a soft mass at the back
    P.hair = part(H, new THREE.SphereGeometry(0.281, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), '#3b2a20', 0, 0.015, 0);
    P.hair.scale.set(1, 1.02, 1);
    P.hair.castShadow = true;
    P.hairBack = part(H, sphere(0.215, 14), '#3b2a20', 0, -0.03, -0.10);
    P.hairBack.scale.set(1.14, 1.16, 0.8);
    P.hairBack.castShadow = true;

    // cap
    P.capTop = part(H, cyl(0.27, 0.29, 0.11, 16), '#2b323c', 0, 0.22, 0);
    P.capBrim = part(H, box(0.34, 0.035, 0.24), '#2b323c', 0, 0.175, 0.16);
    P.capTop.visible = P.capBrim.visible = false;

    // helmet
    P.helmet = part(H, new THREE.SphereGeometry(0.30, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.40), '#9aa3ad', 0, 0.02, 0);
    P.helmet.visible = false;
    P.crest = part(H, box(0.05, 0.16, 0.44), '#c0392b', 0, 0.26, 0);
    P.crest.visible = false;

    // eyes
    P.eyeL = part(H, sphere(0.062, 12), '#ffffff', 0.103, 0.015, 0.235);
    P.eyeR = part(H, sphere(0.062, 12), '#ffffff', -0.103, 0.015, 0.235);
    P.eyeL.scale.set(1, 1, 0.5); P.eyeR.scale.set(1, 1, 0.5);
    P.pupL = part(H, sphere(0.031, 10), '#241c18', 0.103, 0.015, 0.272);
    P.pupR = part(H, sphere(0.031, 10), '#241c18', -0.103, 0.015, 0.272);
    P.pupL.scale.set(1, 1, 0.45); P.pupR.scale.set(1, 1, 0.45);

    // brows
    P.browL = part(H, box(0.115, 0.028, 0.035), '#3a2a1e', 0.105, 0.118, 0.25);
    P.browR = part(H, box(0.115, 0.028, 0.035), '#3a2a1e', -0.105, 0.118, 0.25);

    // nose
    P.nose = part(H, cone(0.042, 0.11, 10), '#e3b087', 0, -0.01, 0.255);
    P.nose.rotation.x = Math.PI / 2;

    // mouth
    P.mouth = part(H, sphere(0.06, 12), '#5a1e28', 0, -0.105, 0.245);
    P.mouth.scale.set(1.0, 0.28, 0.35);
    P.moustache = part(H, box(0.15, 0.045, 0.045), '#4a3020', 0, -0.06, 0.255);
    P.moustache.visible = false;
    P.beard = part(H, new THREE.SphereGeometry(0.20, 14, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.45), '#e8e3da', 0, -0.05, 0.06);
    P.beard.visible = false;
    // a small collar / scarf
    P.collar = part(R, cyl(0.14, 0.17, 0.09, 12), '#334', 0, 1.6, 0);
  }

  set(who) {
    const O = OUTFITS[who] || OUTFITS.civA;
    const key = who + '|' + JSON.stringify({ s: O.skin, t: O.tunic });
    if (this.outfit === key) return;
    this.outfit = key;
    const P = this.parts;
    const skin = O.skin || '#f5c9a0';
    const tunic = O.tunic || '#4f7fb8';
    const pants = mixC(tunic, '#22232a', 0.55);
    const hair = O.hair || '#3b2a20';
    const brows = O.brows || hair;
    const dress = !!O.dress;

    for (const k of ['skull', 'earL', 'earR', 'armLHand', 'armRHand']) P[k].material = M(skin);
    P.torso.material = M(tunic);
    P.hips.material = M(pants);
    P.armLUpper.material = P.armRUpper.material = M(tunic);
    P.armLFore.material = P.armRFore.material = M(mixC(tunic, skin, 0.35));
    P.legLThigh.material = P.legRThigh.material = M(pants);
    P.legLShin.material = P.legRShin.material = M(mixC(pants, '#000', 0.18));
    P.legLFoot.material = P.legRFoot.material = M('#332a24');

    // dress instead of legs
    P.skirt.visible = dress;
    if (dress) {
      P.skirt.material = M(O.dress || tunic);
      P.legLThigh.visible = P.legRThigh.visible = false;
      P.legLShin.visible = P.legRShin.visible = false;
      P.legLFoot.visible = P.legRFoot.visible = false;
    } else {
      P.legLThigh.visible = P.legRThigh.visible = true;
      P.legLShin.visible = P.legRShin.visible = true;
      P.legLFoot.visible = P.legRFoot.visible = true;
    }

    // hair / cap / helmet
    const hasHelmet = !!O.helmet;
    P.helmet.visible = hasHelmet;
    P.crest.visible = hasHelmet && !O.old;
    if (hasHelmet) {
      P.helmet.material = M(O.old ? '#8f8a7e' : '#9aa3ad');
      P.crest.material = M(O.old ? '#8d4b3f' : '#d2372f');
      P.hair.visible = P.hairBack.visible = false; P.capTop.visible = P.capBrim.visible = false;
    } else if (O.cap) {
      P.capTop.visible = P.capBrim.visible = true;
      P.capTop.material = P.capBrim.material = M(O.cap);
      P.hair.visible = P.hairBack.visible = true;
    } else {
      P.capTop.visible = P.capBrim.visible = false;
      P.hair.visible = P.hairBack.visible = true;
    }
    P.hair.material = M(hair);
    P.hairBack.material = M(hair);
    P.browL.material = P.browR.material = M(brows);

    P.moustache.visible = !!O.moustache;
    if (O.moustache) P.moustache.material = M(O.moustache);
    P.beard.visible = !!O.beard;
    if (O.beard) P.beard.material = M(O.beard);
    P.vest.visible = !!O.armor;
    if (O.armor) P.vest.material = M(mixC(tunic, '#8a8f96', 0.5));
    P.cape.visible = !!O.cape;
    if (O.cape) P.cape.material = M(O.cape);
    P.apron.visible = !!O.apron;
    if (O.apron) P.apron.material = M(O.apron);
    P.collar.material = M(mixC(tunic, '#000', 0.4));

    const stout = O.stout ? 1.12 : 1.0;
    this.root.scale.set(stout, 1, stout);
  }

  pose(o = {}) {
    const P = this.parts;
    const t = o.phase || 0;
    const walk = o.walk || 0;
    const sw = Math.sin(t * Math.PI * 2);
    const bob = o.bob || 0;

    // legs
    P.legL.rotation.x = sw * 0.55 * walk;
    P.legR.rotation.x = -sw * 0.55 * walk;
    P.legLKnee.rotation.x = Math.max(0, -sw) * 0.8 * walk;
    P.legRKnee.rotation.x = Math.max(0, sw) * 0.8 * walk;

    // arms base
    const arm = (side, name) => {
      const sh = side > 0 ? P.armL : P.armR;
      const el = side > 0 ? P.armLElbow : P.armRElbow;
      let rx = 0, rz = 0.10 * side, ex = -0.12;
      if (name === 'hip') { rz = 0.62 * side; ex = -1.05; }
      else if (name === 'point') { rx = -1.35; rz = 0.10 * side; ex = -0.15; }
      else if (name === 'up') { rx = -2.35; rz = 0.14 * side; ex = -0.1; }
      else if (name === 'cross') { rx = -0.95; rz = -0.42 * side; ex = -1.35; }
      else if (name === 'belly') { rx = -0.55; rz = 0.18 * side; ex = -1.55; }
      else if (name === 'lift') { rx = -1.15; rz = 0.20 * side; ex = -0.45; }
      else if (name === 'swing') { rx = -sw * 0.5 * side * walk; rz = 0.10 * side; ex = -0.2; }
      if (walk > 0 && name === 'hang') rx = -sw * 0.45 * side * walk;
      sh.rotation.set(rx, 0, rz);
      el.rotation.x = ex;
    };
    const L = o.arms ? o.arms[0] : 'hang';
    const R = o.arms ? o.arms[1] : 'hang';
    arm(1, L); arm(-1, R);

    // torso + head
    this.root.position.y = bob + Math.abs(sw) * 0.02 * walk;
    P.torso.rotation.z = (o.tilt || 0) * 0.012;
    P.head.rotation.y = (o.look || 0) * 0.55;
    P.head.rotation.z = (o.tilt || 0) * 0.02;
    P.head.rotation.x = (o.nod || 0) * 0.3;

    // face
    const ex = o.expr || 'neutral';
    const blink = Math.max(0, Math.min(1, o.blink || 0));
    const eyeSy = (1 - blink * 0.92) * (ex === 'laugh' ? 0.35 : ex === 'smile' ? 0.8 : 1);
    for (const e of [P.eyeL, P.eyeR, P.pupL, P.pupR]) e.scale.y = e.scale.y < 0 ? 1 : 1;
    P.eyeL.scale.set(1, eyeSy, 0.5); P.eyeR.scale.set(1, eyeSy, 0.5);
    P.pupL.scale.set(1, eyeSy, 0.45); P.pupR.scale.set(1, eyeSy, 0.45);

    let brow = 0.0, browTilt = 0;
    if (ex === 'stern') { brow = -0.02; browTilt = 0.22; }
    if (ex === 'shock') { brow = 0.035; browTilt = -0.1; }
    if (ex === 'nervous') { brow = 0.01; browTilt = -0.18; }
    if (ex === 'grin' || ex === 'smile' || ex === 'laugh') { brow = 0.015; browTilt = 0.08; }
    P.browL.position.y = 0.118 + brow; P.browR.position.y = 0.118 + brow;
    P.browL.rotation.z = -browTilt; P.browR.rotation.z = browTilt;

    let mx = 1.0, my = 0.28;
    if (ex === 'grin' || ex === 'smile') { mx = 1.45; my = 0.38; }
    if (ex === 'laugh') { mx = 1.3; my = 1.15; }
    if (ex === 'shock') { mx = 0.62; my = 1.5; }
    if (ex === 'nervous') { mx = 0.85; my = 0.42; }
    if (ex === 'stern') { mx = 1.1; my = 0.22; }
    P.mouth.scale.set(mx, my, 0.35);
  }
}
