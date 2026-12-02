import fs from 'fs';
const p = 'web/main.js';
let s = fs.readFileSync(p, 'utf8');
const before = s.length;
const rep = (a, b, tag) => { if (!s.includes(a)) throw new Error('miss ' + tag); s = s.replace(a, b); };

rep(`    void main(){ vec2 p = vW.xz*vec2(.35,.12) + vec2(0., -t*.25);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .35 + .4*n);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6)));
      c = mix(c, glint, streak*.55);
      gl_FragColor = vec4(c,1.);`,
`    void main(){ vec2 p = vW.xz*vec2(.34,.16) + vec2(0., -t*.55);
      float n = noise(p)*.55 + noise(p*2.7 + 11.)*.30 + noise(p*6.1 - 5.)*.15;
      vec3 c = mix(deep, shal, .28 + .52*n);
      float rip = smoothstep(.58, .96, noise(vW.xz*vec2(1.3,.22) + vec2(t*.2, -t*.85)) + .12);
      c = mix(c, glint, rip*.16);
      gl_FragColor = vec4(c,1.);`, 'water');

rep(`for (let i = 0; i < 12; i++) { const a = rt() * Math.PI * 2, d = 560 + rt() * 200, hh = 130 + rt() * 120, r_ = 120 + rt() * 70; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -6, Math.sin(a) * d); world.add(g); add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); }`,
`for (let i = 0; i < 15; i++) {
  const a = (i / 15) * Math.PI * 2 + rt() * 0.18, d = 420 + rt() * 200;
  const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -14, Math.sin(a) * d); g.rotation.y = -a; world.add(g);
  const m = add(new THREE.SphereGeometry(1, 18, 10), M.mount, 0, 0, 0, g, { cast: false });
  m.scale.set(120 + rt() * 110, 22 + rt() * 20, 55 + rt() * 45);
}`, 'mount');

rep(`for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 240 + rt() * 200; const h = add(new THREE.SphereGeometry(60 + rt() * 50, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -20, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.5 + rt() * 0.3; }`,
`for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 300 + rt() * 170; const h = add(new THREE.SphereGeometry(70 + rt() * 60, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -16, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.22 + rt() * 0.12; }`, 'hill');

rep(`for (let i = 0; i < 10; i++) { const a = rt() * 6.28, r = 80 + rt() * 120; add(new THREE.SphereGeometry(3 + rt() * 6, 7, 5), M.hill, Math.cos(a) * r, -1.5, Math.sin(a) * r, world, { cast: false }); }`,
`for (let i = 0; i < 10; i++) { const a = rt() * 6.28, r = 155 + rt() * 130; add(new THREE.SphereGeometry(4 + rt() * 8, 7, 5), M.hill, Math.cos(a) * r, -2, Math.sin(a) * r, world, { cast: false }); }`, 'rock');

rep('const RAIN_N = 460;', 'const RAIN_N = 900;', 'rainN');
rep('const rainGeo = new THREE.PlaneGeometry(0.028, 0.62);', 'const rainGeo = new THREE.PlaneGeometry(0.016, 0.34);', 'rainGeo');
rep('rainMat.opacity = 0.62 * k;', 'rainMat.opacity = 0.5 * k;', 'rainOp');
rep(`rainDrops.push({ x: (Math.random() - 0.5) * 44, z: (Math.random() - 0.5) * 44, y0: Math.random() * 24, v: 15 + Math.random() * 10, len: 0.5 + Math.random() * 0.6 });`,
`rainDrops.push({ x: (Math.random() - 0.5) * 34, z: (Math.random() - 0.5) * 34, y0: Math.random() * 22, v: 20 + Math.random() * 9, len: 0.7 + Math.random() * 0.7 });`, 'rainDrop');
rep('rainDummy.rotation.set(0, Math.atan2(camera.position.x, camera.position.z), 0.05);',
  'rainDummy.rotation.set(0, Math.atan2(camera.position.x, camera.position.z), 0.13);', 'rainTilt');

rep(`hill: toon({ color: '#a08a5c' }), hillFar: toon({ color: '#b3a077' }),`, `hill: toon({ color: '#a89a72' }), hillFar: toon({ color: '#bcb096' }),`, 'hillCol');
rep(`mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),`, `mount: toon({ color: '#b7c6d2' }), snow: toon({ color: '#f4f6fa' }),`, 'mountCol');

rep(`const porch = new THREE.Group(); porch.position.set(72, 0, 10); world.add(porch);`,
  `const porch = new THREE.Group(); porch.position.set(46, 0, 44); world.add(porch);`, 'porchPos');

fs.writeFileSync(p, s);
console.log('patched', before, '->', s.length);
