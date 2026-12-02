import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// nearly head-on, breach in the middle of the frame
rep(S, `  dam: [
    { f: 1121, pos: [-91.0, 8.70, 31.0], look: [-62.0, 6.9, 4.2], fov: 42 },
    { f: 1185, pos: [-88.0, 8.10, 26.0], look: [-62.0, 7.3, 4.4], fov: 41 },
    { f: 1245, pos: [-85.0, 7.70, 21.0], look: [-62.0, 7.7, 4.4], fov: 40 },
  ],`, `  dam: [
    { f: 1121, pos: [-95.0, 8.40, 21.0], look: [-62.0, 7.0, 5.6], fov: 42 },
    { f: 1185, pos: [-91.0, 7.95, 18.0], look: [-62.0, 7.4, 5.3], fov: 41 },
    { f: 1245, pos: [-87.0, 7.55, 15.0], look: [-62.0, 7.8, 5.1], fov: 40 },
  ],`, 'damCamsFront');

// spray bursting over the crest + churn at the mouth
rep(M, `    const r = 0.9 + kk * (1.25 + (i % 3) * 0.35);
    m.position.set(-67.0 + (i % 2) * 0.9 - kk * 0.7, water.position.y - 0.45 + (i % 4) * 0.55 + kk * 0.5,
      2.2 + (i / 8) * 4.8);
    m.scale.set(r, r * 0.7, r);`,
`    if (i < 6) {
      const r = 0.8 + kk * (1.15 + (i % 3) * 0.45);
      m.position.set(-64.6 + (i % 3) * 1.5, 9.3 + kk * (1.1 + (i % 4) * 0.75) + i * 0.15,
        1.8 + (i / 6) * 5.4);
      m.scale.set(r, r * 0.86, r);
    } else {
      const r = 0.9 + kk * (1.2 + ((i - 6) % 3) * 0.3);
      m.position.set(-67.4 + kk * 0.6, water.position.y - 0.1 + ((i - 6) % 3) * 0.5,
        2.6 + ((i - 6) / 2) * 3.6);
      m.scale.set(r * 1.4, r * 0.55, r);
    }`, 'burstPlume');
console.log('ok');
