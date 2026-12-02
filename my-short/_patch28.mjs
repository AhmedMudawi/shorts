import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js';
rep(M, `    const r = 1.6 + kk * (i % 3 ? 2.4 : 3.4);
    m.position.set(-67.5 + (i % 3) * 1.6 - kk * 1.5, water.position.y - 0.4 + (i % 4) * 0.75 + kk * 0.6,
      0.8 + (i / 8) * 7.6);
    m.scale.set(r, r * 0.72, r);`,
`    const r = 0.9 + kk * (1.25 + (i % 3) * 0.35);
    m.position.set(-67.0 + (i % 2) * 0.9 - kk * 0.7, water.position.y - 0.45 + (i % 4) * 0.55 + kk * 0.5,
      2.2 + (i / 8) * 4.8);
    m.scale.set(r, r * 0.7, r);`, 'burstSize');
console.log('ok');
