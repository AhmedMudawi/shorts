import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
// keep the hero clear of the left frame edge in the plaza two-shots
rep(S, `        [47.0, DECK, lerp(58.6, 55.6, walk)], { tint });`, `        [47.55, DECK, lerp(58.6, 55.6, walk)], { tint });`, 'arriveX');
rep(S, `tilt: q(1.2 * Math.sin(f * 0.6), 1) }, [47.0, DECK, 55.6], { tint });`, `tilt: q(1.2 * Math.sin(f * 0.6), 1) }, [47.55, DECK, 55.6], { tint });`, 'offerX');
console.log('ok');
