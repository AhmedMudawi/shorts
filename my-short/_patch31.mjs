import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

rep(S, `  dam: [
    { f: 1121, pos: [6.0, 9.60, 36.0], look: [-62.0, 6.0, 4.5], fov: 34 },
    { f: 1185, pos: [0.0, 9.00, 29.0], look: [-62.0, 6.5, 4.5], fov: 32 },
    { f: 1245, pos: [-5.0, 8.50, 23.0], look: [-62.0, 7.0, 4.5], fov: 30 },
  ],`, `  dam: [
    { f: 1121, pos: [-93.0, 8.20, 26.0], look: [-62.0, 7.2, 5.0], fov: 42 },
    { f: 1185, pos: [-89.0, 7.80, 22.0], look: [-62.0, 7.5, 4.8], fov: 41 },
    { f: 1245, pos: [-85.0, 7.40, 18.0], look: [-62.0, 7.8, 4.6], fov: 40 },
  ],`, 'damCamsUp');

// a small spray crown over the crest, not a pile of snowballs
rep(M, `    if (i < 6) {
      const r = 0.8 + kk * (1.15 + (i % 3) * 0.45);
      m.position.set(-64.6 + (i % 3) * 1.5, 9.3 + kk * (1.1 + (i % 4) * 0.75) + i * 0.15,
        1.8 + (i / 6) * 5.4);
      m.scale.set(r, r * 0.86, r);
    } else {
      const r = 0.9 + kk * (1.2 + ((i - 6) % 3) * 0.3);
      m.position.set(-67.4 + kk * 0.6, water.position.y - 0.1 + ((i - 6) % 3) * 0.5,
        2.6 + ((i - 6) / 2) * 3.6);
      m.scale.set(r * 1.4, r * 0.55, r);
    }`,
`    const r = 0.55 + kk * (0.55 + (i % 3) * 0.28);
    m.position.set(-62.5 + (i % 2) * 1.4, 10.5 + kk * (0.5 + (i % 4) * 0.32) + (i % 3) * 0.25,
      2.4 + (i / 8) * 4.6);
    m.scale.set(r, r * 0.9, r);`, 'burstCrest');
console.log('ok');
