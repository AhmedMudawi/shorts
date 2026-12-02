import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
// from the valley: the dam is the head of the basin, water bursting toward us
rep(S, `  dam: [
    { f: 1121, pos: [-95.0, 8.40, 21.0], look: [-62.0, 7.0, 5.6], fov: 42 },
    { f: 1185, pos: [-91.0, 7.95, 18.0], look: [-62.0, 7.4, 5.3], fov: 41 },
    { f: 1245, pos: [-87.0, 7.55, 15.0], look: [-62.0, 7.8, 5.1], fov: 40 },
  ],`, `  dam: [
    { f: 1121, pos: [6.0, 9.60, 36.0], look: [-62.0, 6.0, 4.5], fov: 34 },
    { f: 1185, pos: [0.0, 9.00, 29.0], look: [-62.0, 6.5, 4.5], fov: 32 },
    { f: 1245, pos: [-5.0, 8.50, 23.0], look: [-62.0, 7.0, 4.5], fov: 30 },
  ],`, 'damCamsValley');
console.log('ok');
