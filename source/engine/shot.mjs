// Phone-size pictures of one printer in the real page: node engine/shot.mjs <id> [set|jobs.json] [WxH] [dpr]
// Sets: all (default), quick, home. Pictures go to out/shots/<id>-<name>.png and one contact sheet out/shots/<id>.jpg.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
import puppeteer from 'puppeteer-core'; import chromium from '@sparticuz/chromium';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), page=root+'/page', nm=root+'/node_modules/three/', out=root+'/out/shots'; fs.mkdirSync(out,{recursive:true});
const id=process.argv[2]||'a1mini', arg=process.argv[3]||'all', [W,Hh]=(process.argv[4]||'412x915').split('x').map(Number), dsf=+(process.argv[5]||1.2);
const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{ const u=decodeURIComponent(q.url.split('?')[0]); const f=path.join(page,u==='/'?'index.html':u); if(!f.startsWith(page)||!fs.existsSync(f)){r.writeHead(404);return r.end();} r.writeHead(200,{'content-type':ty[path.extname(f)]||'text/plain'}); r.end(fs.readFileSync(f)); }).listen(0);
const m=(mode,o={})=>`viewer.mode('${mode}');viewer.set(${JSON.stringify(o)})`, N='viewer.A.items.length';
const SETS={ all:[['0',m('explode')],['50',m('explode',{e:.5})],['100',m('explode',{e:1})],['build',`viewer.mode('build');viewer.set({t:${N}*.5})`],['cutx',m('section',{ax:0,enter:0})],['cutz',m('section',{ax:2,enter:0})],['cuty',m('section',{ax:1,enter:0})],['back',m('explode',{dir:[.7,.35,-1]})]],
  quick:[['0',m('explode')],['back',m('explode',{dir:[.7,.35,-1]})],['100',m('explode',{e:1})],['cutx',m('section',{ax:0,enter:0})]] };
const jobs=fs.existsSync(arg)?JSON.parse(fs.readFileSync(arg)):arg.startsWith('[')?JSON.parse(arg):SETS[arg];
const b=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:'shell',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(); await p.setViewport({width:W,height:Hh,deviceScaleFactor:dsf,isMobile:W<700,hasTouch:W<700});
p.on('console',c=>{ if(c.type()!=='debug') console.log('[page]',c.text().slice(0,1200)); }); p.on('pageerror',e=>console.log('[err]',e.message));
await p.setRequestInterception(true); p.on('request',q=>{ const u=q.url(); const k='https://cdn.jsdelivr.net/npm/three@0.169.0/'; if(u.startsWith(k)) return q.respond({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(nm+u.slice(k.length))}); if(!/^(http:\/\/localhost|blob:|data:)/.test(u)) return q.abort(); q.continue(); });
await p.evaluateOnNewDocument((n)=>{ window.eblStills=n; },+(process.env.STILLS||7));
if(!process.env.MOTION) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
const home=id==='home'; await p.goto(`http://localhost:${srv.address().port}/${home?'':'#'+id}`,{waitUntil:'load'}); if(!home) await p.waitForFunction('window.viewer',{timeout:120000});
const sleep=(t)=>new Promise(r=>setTimeout(r,t)), files=[];
for(const [n,js,wait] of jobs){ if(js) await p.evaluate(js); await sleep(wait||400); if(!home&&!wait) await p.waitForFunction('!window.viewer||viewer.still()>=eblStills',{timeout:60000,polling:100}).catch(()=>console.log('not at rest',n)); const f=`${out}/${id}-${n}.png`; await p.screenshot({path:f}); files.push(f); }
await b.close(); srv.close();
execFileSync('montage',[...files,'-tile','4x','-geometry','450x+4+4','-background','#888',`${out}/${id}.jpg`]); console.log('sheet',`${out}/${id}.jpg`);
