import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes(a)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(a, b));
};
const M = 'web/main.js', S = 'web/story.js';

// ---------- 1. shadow frustum big enough to stop the far ground going black ----------
rep(S, `    sat: 1.06, waterDeep: '#4a6b62', waterShal: '#8f9a7e', glint: '#f2fbff', vig: 0.22, shadowExt: 26 },`,
`    sat: 1.06, waterDeep: '#3a5a52', waterShal: '#7d8f76', glint: '#f2fbff', vig: 0.22, shadowExt: 110 },`, 'shadowDay');
rep(S, `    sat: 0.86, waterDeep: '#4a3f30', waterShal: '#6d5c42', glint: '#c9c0a8', vig: 0.34, shadowExt: 22 },`,
`    sat: 0.86, waterDeep: '#36504a', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },`, 'shadowStorm');
rep(S, `    sat: 1.14, gain: '#fff2e2', waterDeep: '#4a5240', waterShal: '#9a7a52', glint: '#ffe2a8', vig: 0.3, shadowExt: 22 },`,
`    sat: 1.14, gain: '#fff2e2', waterDeep: '#3f4a3c', waterShal: '#8a7050', glint: '#ffe2a8', vig: 0.3, shadowExt: 90 },`, 'shadowDusk');
rep(S, `  if (S.id === 'dry') { L.shadowExt = lerp(20, 36, smooth(ramp(f, 20, 120))); L.sat = 1.02; }
  if (S.id === 'dam') L.shadowExt = 34;`,
`  if (S.id === 'dry') { L.shadowExt = lerp(90, 130, smooth(ramp(f, 20, 120))); L.sat = 1.02; }
  if (S.id === 'dam') L.shadowExt = 100;`, 'shadowOverrides');

// ---------- 2. apron slab no longer swallows the camera ----------
rep(M, `for (let i = 0; i < 9; i++) { const ap = add(tbox(26, 1.6, 9, 4), M.stone, DAMX + 15, 0.6, -42 + i * 10.6, world); ap.rotation.z = 0.16; }`,
`for (let i = 0; i < 9; i++) { const ap = add(tbox(13, 1.2, 9, 4), M.stone, DAMX + 8.5, 0.5, -42 + i * 10.6, world); ap.rotation.z = 0.18; }`, 'apron');

// ---------- 3. props sit on the basin floor ----------
rep(M, `const tower = new THREE.Group(); tower.position.copy(TOWER); world.add(tower);`,
`const tower = new THREE.Group(); tower.position.set(TOWER.x, basinY(TOWER.x, TOWER.z), TOWER.z); world.add(tower);`, 'towerY');
rep(M, `const bridge = new THREE.Group(); bridge.position.set(18, 0, 12); world.add(bridge);`,
`const bridge = new THREE.Group(); bridge.position.set(18, basinY(18, 12), 12); world.add(bridge);`, 'bridgeY');

// ---------- 4. reservoir: step back so the dam reads ----------
rep(S, `  reservoir: [
    { f: 141, pos: [-29.0, 1.70, 21.0], look: [-57.0, 8.0, 2.0], fov: 49 },
    { f: 200, pos: [-31.5, 1.95, 18.0], look: [-59.0, 8.6, 2.0], fov: 44 },
    { f: 248, pos: [-33.5, 2.20, 15.5], look: [-60.0, 9.0, 2.0], fov: 40 },
  ],`,
`  reservoir: [
    { f: 141, pos: [-6.0, 2.40, 40.0], look: [-56.0, 7.0, 2.0], fov: 44 },
    { f: 200, pos: [-8.0, 2.70, 36.0], look: [-57.0, 7.6, 2.0], fov: 41 },
    { f: 248, pos: [-10.0, 3.00, 32.0], look: [-58.0, 8.2, 2.0], fov: 38 },
  ],`, 'resCams');

// ---------- 5. dam: wide enough to see the whole wall burst ----------
rep(S, `  dam: [
    { f: 1121, pos: [-14.0, 15.0, 44.0], look: [-56.0, 8.0, 0.0], fov: 34 },
    { f: 1185, pos: [-16.0, 14.4, 40.0], look: [-56.0, 7.6, 0.0], fov: 32 },
    { f: 1245, pos: [-18.0, 13.8, 36.0], look: [-56.0, 7.2, 0.0], fov: 30 },
  ],`,
`  dam: [
    { f: 1121, pos: [6.0, 19.0, 66.0], look: [-54.0, 7.0, 0.0], fov: 30 },
    { f: 1185, pos: [4.0, 18.2, 61.0], look: [-54.0, 6.8, 0.0], fov: 28 },
    { f: 1245, pos: [2.0, 17.4, 56.0], look: [-54.0, 6.6, 0.0], fov: 26 },
  ],`, 'damCams2');

// ---------- 6. flood: closer to the bridge ----------
rep(S, `  flood: [
    { f: 976,  pos: [35.0, 10.0, 47.0], look: [16.0, 5.20, 12.0], fov: 45 },
    { f: 1050, pos: [32.5, 9.6, 43.0], look: [17.0, 5.20, 12.0], fov: 42 },
    { f: 1120, pos: [30.0, 9.2, 39.0], look: [17.5, 5.20, 12.0], fov: 39 },
  ],`,
`  flood: [
    { f: 976,  pos: [30.0, 9.0, 34.0], look: [17.0, 5.60, 12.5], fov: 44 },
    { f: 1050, pos: [28.0, 8.6, 31.0], look: [17.0, 5.60, 12.5], fov: 41 },
    { f: 1120, pos: [26.2, 8.2, 28.5], look: [17.0, 5.60, 12.5], fov: 38 },
  ],`, 'floodCams3');

// ---------- 7. loss: the hat is the subject ----------
rep(S, `  loss: [
    { f: 1246, pos: [27.0, 8.40, 35.0], look: [17.0, 7.30, 22.0], fov: 42 },
    { f: 1275, pos: [25.0, 8.10, 31.0], look: [17.0, 7.15, 22.5], fov: 38 },
    { f: 1305, pos: [23.5, 7.90, 28.0], look: [17.0, 7.05, 23.0], fov: 35 },
  ],`,
`  loss: [
    { f: 1246, pos: [25.0, 8.20, 32.0], look: [19.0, 7.30, 22.0], fov: 38 },
    { f: 1275, pos: [24.0, 8.00, 30.0], look: [19.0, 7.20, 22.5], fov: 34 },
    { f: 1305, pos: [23.2, 7.85, 28.4], look: [19.0, 7.10, 23.0], fov: 31 },
  ],`, 'lossCams2');
rep(S, `[18.0, 6.42 + 0.03 * Math.sin(f * 0.2), 22.5], 0.5`, `[19.0, 6.90 + 0.03 * Math.sin(f * 0.2), 22.5], 0.62`, 'hatY2');
rep(S, `[10 + i * 4.5, 6.40, 16 + (i % 2) * 5], 0.28`, `[12 + i * 4.2, 6.98, 16 + (i % 2) * 5], 0.3`, 'debY2');

// ---------- 8. outro: the boat from the water side, no fake puddle, no refill ----------
rep(S, `  outro: [
    { f: 1913, pos: [-2.0, 1.45, 30.0], look: [-13.0, 0.85, 11.0], fov: 46 },
    { f: 2000, pos: [-1.0, 1.60, 27.5], look: [-13.4, 0.80, 10.6], fov: 42 },
    { f: 2077, pos: [0.0, 1.75, 25.5], look: [-13.8, 0.75, 10.2], fov: 39 },
  ],`,
`  outro: [
    { f: 1913, pos: [-27.0, 1.45, 22.0], look: [-14.0, 0.60, 10.6], fov: 46 },
    { f: 2000, pos: [-26.0, 1.62, 20.2], look: [-14.2, 0.55, 10.4], fov: 42 },
    { f: 2077, pos: [-25.0, 1.80, 18.6], look: [-14.4, 0.50, 10.2], fov: 39 },
  ],`, 'outroCams3');
rep(S, `  if (S.id === 'outro' && f > 1960) {
    const t = q(ramp(f, 1960, 2077), 2);
    out.push(FX('puddle' + t, (p) => T.fxRing(p, t), [-14, 0.02, 10.5], 3.0, { alpha: 0.4 * (1 - t) }));
  }`,
`  if (S.id === 'outro') {
    for (let i = 0; i < 3; i++) {
      const t = q(clamp(ramp(f, 1950 + i * 30, 2040 + i * 30), 0, 1), 2);
      if (t > 0) out.push(FX('rip' + t + i, (p) => T.fxRing(p, t), [-15 + i * 2.6, -1.02, 9 + i * 2.2], 0.5, { alpha: 0.35 * (1 - t), roll: -68 }));
    }
  }`, 'outroFx');
rep(S, ` + smooth(ramp(f, 1960, 2077)) * 0.30;`, `;`, 'noRefill');

// ---------- 9. crew closer to the tower axis so nobody is cropped ----------
rep(S, `      hero({ look: -0.35, L: 'hip', R: 'lift', expr: 'grin', tilt: q(1.5 * Math.sin(f * 0.4), 1) }, [11.0, DECK, -4.0], { tint });
      out.push(R(T, 'workA', { seed: 41, expr: 'neutral', L: 'up', R: 'hip', facing: 1, blink: blinkAt(f, 41) }, [9.2, DECK, -1.6], { tint }));
      out.push(R(T, 'workB', { seed: 42, expr: 'neutral', L: 'hip', R: 'up', facing: -1, blink: blinkAt(f, 42) }, [12.6, DECK, -1.2], { tint }));`,
`      hero({ look: -0.35, L: 'hip', R: 'lift', expr: 'grin', tilt: q(1.5 * Math.sin(f * 0.4), 1) }, [11.6, DECK, -7.6], { tint });
      out.push(R(T, 'workA', { seed: 41, expr: 'neutral', L: 'up', R: 'hip', facing: 1, blink: blinkAt(f, 41) }, [9.6, DECK, -5.2], { tint }));
      out.push(R(T, 'workB', { seed: 42, expr: 'neutral', L: 'hip', R: 'up', facing: -1, blink: blinkAt(f, 42) }, [13.2, DECK, -4.8], { tint }));`, 'crew');

console.log('ok');
