import fs from 'fs';
const rep = (file, a, b, tag) => {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const A = a.replace(/\r\n/g, '\n'), B = b.replace(/\r\n/g, '\n');
  if (!s.includes(A)) throw new Error('miss ' + tag);
  fs.writeFileSync(file, s.replace(A, B));
};
const M = 'web/main.js', S = 'web/story.js';

// the breach card reads as furniture: the split wall carries the beat
rep(S, `    if (k > 0.01) out.push(FX('fall' + k, fallDraw(k), [-61.4, wy - 5.6, 4.4], 5.6, { alpha: 1 }));`, ``, 'fallOff');

// cloud: drop the hanging rain fringe (scene rain already sells it)
rep(S, `  // rain under it
  for (let i = 0; i < 12; i++) {
    const x = 84 + i * 38 + 6 * Math.sin(i * 1.7);
    const len = 70 + (i % 3) * 34;
    p.band([[x, b + 26], [x - 9, b + 26 + len]], 'rgba(110,136,160,.6)', 4, 0, 'round');
  }
`, ``, 'cloudRainOff');

// debug hooks out
rep(M, `window.__cards = cards; window.__cam = camera; window.__THREE = THREE;`, ``, 'debugHooks');

console.log('ok');
