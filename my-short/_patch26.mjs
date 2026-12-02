import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
// three-quarter view: the wall recedes, the crest reads, the notch is a notch
rep(S, `  dam: [
    { f: 1121, pos: [-88.0, 7.40, 22.0], look: [-62.0, 7.90, 5.6], fov: 40 },
    { f: 1185, pos: [-85.0, 7.20, 19.0], look: [-62.0, 8.00, 5.0], fov: 40 },
    { f: 1245, pos: [-82.0, 7.00, 16.0], look: [-62.0, 8.20, 4.6], fov: 41 },
  ],`, `  dam: [
    { f: 1121, pos: [-90.0, 9.60, 40.0], look: [-64.0, 5.2, 2.0], fov: 40 },
    { f: 1185, pos: [-87.0, 9.20, 34.0], look: [-63.5, 5.6, 2.0], fov: 40 },
    { f: 1245, pos: [-84.0, 8.80, 28.0], look: [-63.0, 6.0, 2.0], fov: 41 },
  ],`, 'damCams3q');
console.log('ok');
