import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
await pg.evaluate(() => window.renderFrame(1800));
const info = await pg.evaluate(() => {
  const TH = window.__THREE, cam = window.__cam;
  const c = window.__cards.find(x => x.key.startsWith('hat'));
  const g = c.mesh.geometry;
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const box = new TH.Box3().setFromObject(c.mesh);
  const p0 = new TH.Vector3(0, 0, 0).applyMatrix4(c.mesh.matrixWorld).project(cam);
  return { key: c.key, pos: c.mesh.position.toArray(), scale: c.mesh.scale.toArray(), rot: c.mesh.rotation.toArray().slice(0, 3),
    geo: [bb.min.toArray(), bb.max.toArray()],
    world: [box.min.toArray().map(n => +n.toFixed(2)), box.max.toArray().map(n => +n.toFixed(2))],
    originPx: [Math.round((p0.x * .5 + .5) * 1080), Math.round((-p0.y * .5 + .5) * 1920)] };
});
console.log(JSON.stringify(info));
await b.close(); srv.close();
