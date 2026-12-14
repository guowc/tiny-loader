// Visual check for one or more categories, isolated from other categories' files.
// Usage: node scripts/sheet.mjs <cat>[,<cat2>] [--times=500,1500,3000] [--size=96] [--bg=#0b0b10]
// Writes /tmp/sheets/<key>/t<ms>.png (contact sheet: each loader in a tile with its id) and prints console errors.
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const cats = (args.find((a) => !a.startsWith('--')) || '').split(',').filter(Boolean);
if (!cats.length) { console.error('give category ids'); process.exit(1); }
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const times = opt('times', '500,1500,3000').split(',').map(Number);
const size = Number(opt('size', '96'));
const bg = opt('bg', '#0b0b10');
const key = cats.join('+');
const root = resolve('.sheets', key);
const out = resolve('/tmp/sheet-build', key);
const shots = resolve('/tmp/sheets', key);
rmSync(root, { recursive: true, force: true });
mkdirSync(root, { recursive: true });
mkdirSync(shots, { recursive: true });
const imports = cats.map((c, i) => `import * as m${i} from '../../src/loaders/${c}/index.ts';`).join('\n');
writeFileSync(join(root, 'index.html'), `<!doctype html><html><body style="margin:0;background:${bg}"><div id="root"></div><script type="module" src="./main.tsx"></script></body></html>`);
writeFileSync(join(root, 'main.tsx'), `${imports}
import { createRoot } from 'react-dom/client';
const all = [${cats.map((_, i) => `...Object.values(m${i}).filter((v: any) => Array.isArray(v)).flat()`).join(',')}] as any[];
function App() {
  return <div style={{ color: '#e5e7eb', padding: 12, display: 'flex', flexWrap: 'wrap', gap: 10, fontFamily: 'sans-serif' }}>
    {all.map((l) => <div key={l.id} data-loader={l.id} style={{ width: ${size + 34}, textAlign: 'center' }}>
      <div style={{ display: 'grid', placeItems: 'center', height: ${size + 14}, background: '#15151d', borderRadius: 10 }}><l.component size={${size}} /></div>
      <div style={{ fontSize: 10, marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden' }}>{l.id}</div></div>)}
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
`);
await build({ root, configFile: false, plugins: [react()], logLevel: 'error', build: { outDir: out, emptyOutDir: true } });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = createServer((req, res) => {
  let p = join(out, req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = readFileSync(p); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
const errs = [];
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(`http://localhost:${srv.address().port}/`);
let prev = 0;
for (const ms of times) { await page.waitForTimeout(ms - prev); prev = ms; await page.screenshot({ path: `${shots}/t${ms}.png`, fullPage: true }); }
const count = await page.locator('[data-loader]').count();
console.log(JSON.stringify({ shots: times.map((t) => `${shots}/t${t}.png`), count, errors: errs.slice(0, 20) }, null, 1));
await browser.close(); srv.close();
rmSync(root, { recursive: true, force: true });
