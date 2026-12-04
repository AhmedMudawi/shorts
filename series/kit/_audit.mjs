// local QA helper: node _audit.mjs <frame>  -> frames_test/audit_on.jpg / audit_off.jpg
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const f = +process.argv[2] || 250;
fs.mkdirSync('frames_test', { recursive: true });
for (const hide of [false, true]) {
  await pg.evaluate(([f, hide]) => { window.HIDE_ACTORS = hide; window.renderFrame(f); }, [f, hide]);
  const d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.writeFileSync(`frames_test/audit_${hide ? 'off' : 'on'}.png`, Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close();
