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
  const cam = window.__cam;
  const c = window.__cards[0];
  const pos = c.mesh.position.clone().project(cam);
  const box = new window.__THREE.Box3().setFromObject(c.mesh);
  return { cam: cam.position.toArray().map(n => +n.toFixed(2)), fov: cam.fov,
    ndc: pos.toArray().map(n => +n.toFixed(3)), scale: c.mesh.scale.x,
    min: box.min.toArray().map(n => +n.toFixed(2)), max: box.max.toArray().map(n => +n.toFixed(2)),
    px: [Math.round((pos.x * 0.5 + 0.5) * 1080), Math.round((-pos.y * 0.5 + 0.5) * 1920)] };
});
console.log(JSON.stringify(info));
await b.close(); srv.close();
