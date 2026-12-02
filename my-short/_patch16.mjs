import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// the lake surges against the dam as it gives way
rep(S, `    dam: smooth(ramp(f, 1180, 1240)),`,
`    dam: smooth(ramp(f, 1180, 1240)),
    surge: smooth(ramp(f, 1188, 1240)) * (1 - smooth(ramp(f, 1240, 1252))) * 1.25,`, 'surge');

rep(M, `  water.position.y = -2.6 + S.water * 8.1;`,
`  water.position.y = -2.6 + S.water * 8.1 + (S.surge || 0);`, 'surgeY');

// recipe page lands on the dirt in front of the hat
rep(S, `x: 46.06 - t * 0.05 + 0.05 * Math.sin(f * 0.05), y: 2.10 - t * 1.50, z: 52.38,`,
`x: 45.34 + t * 0.10 + 0.05 * Math.sin(f * 0.05), y: 2.05 - t * 1.62, z: 53.42,`, 'pagePos');

console.log('ok');
