// Packs page/ into one stand-alone HTML file. usage: node one.mjs <page dir> <out.html>
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { build } from 'esbuild';
const [,, SRC, OUT] = process.argv, rd = (f) => fs.readFileSync(path.join(SRC, f)), tx = (f) => rd(f).toString();
const must = (s, a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 60)); return s.replaceAll(a, () => b); };
fs.rmSync('src', { recursive: true, force: true }); fs.mkdirSync('src');
for (const f of ['laser.js', 'meshopt.js', 'care.js']) fs.writeFileSync('src/' + f, rd(f));
const list = JSON.parse(tx('printers.json'));
let app = tx('app.js');
app = must(app, "await fetch('printers.json').then((r) => r.json())", JSON.stringify(list));
app = must(app, '`thumbs/${id}.webp`', 'window.PIC(id)');
let v = tx('viewer.js');
v = must(v, '`thumbs/${p.id}.webp`', 'window.PIC(p.id)');
v = must(v, "const raw = Uint8Array.from(atob(d.bin), (c) => c.charCodeAt(0)); d.bin = null;", 'const raw = d.bin; d.bin = null;');
const i = v.indexOf('async function load(p, signal, tick) {'), j = v.indexOf('\n}\n', i); if (i < 0) throw 1;
v = v.slice(0, i) + `async function load(p, signal, tick) {
  const get = async (k) => { const s = document.getElementById(k).textContent.trim(), n = s.length, st = 4 << 18, out = [];
    for (let a = 0; a < n; a += st) { out.push(Uint8Array.from(atob(s.slice(a, a + st)), (c) => c.charCodeAt(0))); await new Promise((r) => setTimeout(r)); if (signal?.aborted) throw new DOMException('', 'AbortError'); }
    return new Response(new Blob(out).stream().pipeThrough(new DecompressionStream('gzip'))); };
  tick(.1); const d = await (await get('m-' + p.id)).json(); tick(.4); d.bin = new Uint8Array(await (await get('b-' + p.id)).arrayBuffer()); tick(.97); return d;
}
` + v.slice(j + 3);
fs.writeFileSync('src/app.js', app); fs.writeFileSync('src/viewer.js', v);
const r = await build({ entryPoints: ['src/app.js'], bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', write: false, alias: { 'three/addons': 'three/examples/jsm' }, minify: true, legalComments: 'inline' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const css = tx('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${rd(f).toString('base64')})`);
const pics = {}; for (const p of list) pics[p.id] = rd(`thumbs/${p.id}.webp`).toString('base64');
let h = tx('index.html');
h = h.replace(/<link rel="(artifact-thumbnail|preload)"[^>]*>\n?/g, '').replace(/<meta name="claude:search"[^>]*>\n?/, '').replace(/<script type="importmap">.*?<\/script>\n?/, '');
h = must(h, '<link rel="stylesheet" href="style.css">', `<style>${css}</style>`);
h = must(h, '<script type="module" src="app.js"></script>', '@@');
const [a, z] = h.split('@@'), w = fs.createWriteStream(OUT), b64 = (b) => zlib.gzipSync(b, { level: 9 }).toString('base64');
w.write(a + `<script>const P=${JSON.stringify(pics)};window.PIC=(i)=>'data:image/webp;base64,'+P[i]</script>\n`);
for (const p of list) { const d = JSON.parse(tx(`data/${p.id}.json`)), bin = Buffer.from(d.bin, 'base64'); d.bin = 0;
  w.write(`<script type="text/plain" id="m-${p.id}">${b64(JSON.stringify(d))}</script>\n<script type="text/plain" id="b-${p.id}">${b64(bin)}</script>\n`); }
w.write(`<script type="module">${js}</script>` + z); w.end(() => console.log(OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB', list.length, 'printers', 'ext refs:', [...new Set((js + css + a).match(/(src|href)="https?:[^"]+|import\("[^"]+/g) || [])]));
