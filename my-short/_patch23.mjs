import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
// reservoir: show the vast dry basin with the dam at its head
rep(S, `  reservoir: [
    { f: 141, pos: [-4.0, 6.50, 54.0], look: [-56.0, 6.4, 2.0], fov: 46 },
    { f: 200, pos: [-6.0, 7.20, 49.0], look: [-57.0, 6.8, 2.0], fov: 43 },
    { f: 248, pos: [-8.0, 7.90, 44.5], look: [-58.0, 7.2, 2.0], fov: 40 },
  ],`, `  reservoir: [
    { f: 141, pos: [20.0, 21.0, 66.0], look: [-30.0, 3.4, 10.0], fov: 47 },
    { f: 200, pos: [16.0, 23.0, 60.0], look: [-34.0, 3.2, 8.0], fov: 44 },
    { f: 248, pos: [12.0, 25.0, 54.0], look: [-38.0, 3.0, 6.0], fov: 42 },
  ],`, 'resCams');
console.log('ok');
