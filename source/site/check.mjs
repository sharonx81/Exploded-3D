// opens the static copy at a base url: node site/check.mjs http://localhost:8123/exploded-3d/
import fs from 'fs'; import puppeteer from 'puppeteer-core'; import chromium from '@sparticuz/chromium'; import path from 'path'; import {fileURLToPath} from 'url';
const U=process.argv[2], root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), nm=root+'/node_modules/three/', O=new URL(U).origin;
const b=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:'shell',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage(); await p.setViewport({width:412,height:880,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('ERR',e.message)); p.on('response',r=>{if(r.status()>=400)console.log('BAD',r.status(),r.url())});
await p.setRequestInterception(true); p.on('request',q=>{const u=q.url(),k='https://cdn.jsdelivr.net/npm/three@0.169.0/'; if(u.startsWith(k))return q.respond({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(nm+u.slice(k.length))}); if(!u.startsWith(O)&&!/^(blob|data):/.test(u)){console.log('OUTSIDE',u);return q.abort();} q.continue();});
const sl=t=>new Promise(r=>setTimeout(r,t)); await p.evaluateOnNewDocument(()=>{window.eblStills=2;});
await p.goto(U,{waitUntil:'load'}); await sl(1500); await p.screenshot({path:`${root}/out/shots/site-${process.argv[3]?'p-'+process.argv[3].split(',')[0]:1}.png`});
for(const id of (process.argv[3]||'a1mini,mk4s,aneta3').split(',')){ await p.goto('about:blank'); await p.goto(U+'#'+id,{waitUntil:'load'}); await p.waitForFunction('window.viewer',{timeout:40000}).catch(()=>console.log('no viewer',id)); await sl(2500); console.log(id,await p.evaluate(()=>document.title+' '+document.body.dataset.screen+' '+document.body.dataset.mode)); await p.screenshot({path:`${root}/out/shots/site-${id}.png`}); }
await b.close();
