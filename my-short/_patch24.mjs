import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const S = 'web/story.js';
// the tower sits inside the basin: frame the men from their own floor level
rep(S, `  nothing: [
    { f: 746, pos: [16.2, 1.95, 7.6], look: [11.4, 1.90, -0.6], fov: 37 },
    { f: 800, pos: [15.4, 1.90, 6.6], look: [11.4, 1.88, -0.4], fov: 35 },
    { f: 850, pos: [14.8, 1.86, 5.8], look: [11.4, 1.86, -0.2], fov: 33 },
  ],`, `  nothing: [
    { f: 746, pos: [16.6, 1.28, 8.0], look: [11.2, -0.44, -0.6], fov: 38 },
    { f: 800, pos: [15.7, 1.22, 6.9], look: [11.2, -0.48, -0.4], fov: 36 },
    { f: 850, pos: [15.0, 1.16, 6.0], look: [11.2, -0.52, -0.2], fov: 34 },
  ],`, 'nothingCams');
// and give the cloud shot a footing in the frame
rep(S, `  cloud: [
    { f: 851, pos: [26.0, 3.00, 9.0], look: [6.0, 10.4, -20.0], fov: 54 },
    { f: 915, pos: [25.0, 3.10, 8.0], look: [5.0, 11.6, -21.0], fov: 55 },
    { f: 975, pos: [24.2, 3.20, 7.2], look: [4.0, 12.6, -22.0], fov: 56 },
  ],`, `  cloud: [
    { f: 851, pos: [26.0, 2.60, 9.0], look: [6.0, 9.0, -20.0], fov: 54 },
    { f: 915, pos: [25.0, 2.70, 8.0], look: [5.0, 10.2, -21.0], fov: 55 },
    { f: 975, pos: [24.2, 2.80, 7.2], look: [4.0, 11.2, -22.0], fov: 56 },
  ],`, 'cloudCams2');
console.log('ok');
