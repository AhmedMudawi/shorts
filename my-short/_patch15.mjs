import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// ---- foam streaks racing away from the breach ----
rep(M, `// foam shock rings on the water at the toe of the dam`,
`// foam streaks racing downstream out of the breach
const gush = [];
for (let i = 0; i < 8; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: '#edf6f8', transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.visible = false; world.add(m); gush.push(m);
}
// foam shock rings on the water at the toe of the dam`, 'gush');

rep(M, `  rings.forEach((m, i) => {`,
`  gush.forEach((m, i) => {
    const k = S.dam;
    m.visible = k > 0.04;
    if (m.visible) {
      const t = ((i / 8) + k * 1.7) % 1;
      m.position.set(-70 - t * 30, water.position.y + 0.10, 4.4 + (i - 3.5) * 2.3);
      m.scale.set(2.6 + t * 7, 1.1 + t * 1.7, 1);
      m.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, t)) * Math.min(1, k * 5);
    }
  });
  rings.forEach((m, i) => {`, 'gushAnim');

// ---- no splash art: the surge and the collapse carry the burst ----
rep(S, `    if (k > 0.01) {
      out.push(FX('gey' + k, (p) => geyserDraw(p, k), [-72.6, wy - 0.55, 4.6], 5.6 + k * 1.0, { alpha: 1 }));
      out.push(FX('gey2' + k, (p) => geyserDraw(p, k * 0.7), [-74.4, wy - 0.45, 12.6], 4.2 + k * 0.7, { alpha: 0.95, tint: '#c9dce4' }));
    }`, ``, 'noGeyser');

rep(S, `const geyserDraw = (p, k) => {
  const b = 900, g = 0.82 + 0.38 * k;
  const lobes = [
    [140, b - 70, 120], [455, b - 70, 118], [300, b - 100, 148],
    [186, b - 230, 112], [415, b - 240, 106], [300, b - 330, 116], [300, b - 430, 88],
  ];
  for (const [x, y, r] of lobes) p.ell(x, y + 40, r * g, r * 0.78 * g, '#dcebf1', 9);
  for (const [x, y, r] of lobes) p.ell(x - r * 0.22, y + 10 - r * 0.30 * g, r * 0.42 * g, r * 0.24 * g, 'rgba(255,255,255,.8)', 0);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.3 + k * 6, d = 130 + (i % 6) * 62;
    p.ell(300 + Math.cos(a) * d * g, b - 380 - Math.abs(Math.sin(a)) * (180 + 120 * k) - (i % 3) * 46, 8, 10, '#e6f1f5', 5);
  }
};
`, '', 'delGeyser');

// ---- court: council clear of the hero ----
rep(S, `      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [45.2, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [46.4, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'stern', facing: -1, blink: blinkAt(f, 83), L: 'hang', R: 'hip' }, [47.6, DECK, 49.45], { tint }));`,
`      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [45.9, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [46.95, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'stern', facing: -1, blink: blinkAt(f, 83), L: 'hang', R: 'hip' }, [47.95, DECK, 49.45], { tint }));`, 'courtCast2');

rep(S, `      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'point' }, [45.2, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [46.4, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'squint', facing: -1, blink: blinkAt(f, 83), L: 'cross', R: 'hip' }, [47.6, DECK, 49.45], { tint }));`,
`      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'point' }, [45.9, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [46.95, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'squint', facing: -1, blink: blinkAt(f, 83), L: 'cross', R: 'hip' }, [47.95, DECK, 49.45], { tint }));`, 'verdictCast2');

rep(S, `tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [45.40, DECK, 53.15], { tint }));`,
`tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [45.15, DECK, 53.15], { tint }));`, 'heroCourt2');

// page settles beside the hat, inside the frame
rep(S, `x: 46.34 - t * 0.12 + 0.08 * Math.sin(f * 0.05), y: 2.10 - t * 1.50, z: 52.32,`,
`x: 46.06 - t * 0.05 + 0.05 * Math.sin(f * 0.05), y: 2.10 - t * 1.50, z: 52.38,`, 'emptyPage2');

// verdict camera recentred on the shifted council
rep(S, `  verdict: [
    { f: 1636, pos: [46.5, 1.72, 58.2], look: [46.4, 1.50, 50.3], fov: 44 },
    { f: 1700, pos: [46.5, 1.69, 57.5], look: [46.4, 1.48, 50.3], fov: 41 },
    { f: 1755, pos: [46.5, 1.66, 56.9], look: [46.4, 1.46, 50.3], fov: 38 },
  ],`,
`  verdict: [
    { f: 1636, pos: [46.9, 1.72, 58.2], look: [46.8, 1.50, 50.3], fov: 44 },
    { f: 1700, pos: [46.9, 1.69, 57.5], look: [46.8, 1.48, 50.3], fov: 41 },
    { f: 1755, pos: [46.9, 1.66, 56.9], look: [46.8, 1.46, 50.3], fov: 38 },
  ],`, 'verdictCam2');

console.log('ok');
