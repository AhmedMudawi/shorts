import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
rep(S, `    sat: 0.86, waterDeep: '#36504a', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },`,
`    sat: 0.86, lift: '#1d262e', waterDeep: '#36504a', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },`, 'stormLift');
rep(S, `  const water = smooth(ramp(f, 905, 1075)) * 0.86 + smooth(ramp(f, 1120, 1245)) * 0.14 - smooth(ramp(f, 1300, 1400)) * 1.02;`,
`  const water = smooth(ramp(f, 900, 1010)) * 0.86 + smooth(ramp(f, 1070, 1210)) * 0.14 - smooth(ramp(f, 1300, 1400)) * 1.02;`, 'waterCurve');
rep(S, `    case 'empty': return { focus: dist(C.pos, [45.8, 0.4, 52.8]), cinf: 4 };`,
`    case 'empty': return { focus: dist(C.pos, [45.7, 1.3, 50.8]), cinf: 5 };`, 'dofEmpty');
console.log('ok');
