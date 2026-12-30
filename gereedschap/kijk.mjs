// Maakt schermafbeeldingen in map beelden/. Voorbeeld:
// npm run kijk -- '[{"n":"markt","m":"loop","uur":14.5,"weer":"wolken"}]' 1280x720
// Chrome staat ergens anders? Zet dan de omgevingsvariabele CHROME.
import puppeteer from 'puppeteer-core'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const W=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'), mt={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg'};
fs.mkdirSync(path.join(W,'beelden'),{recursive:true});
http.createServer((q,r)=>{let u=q.url.split('?')[0]; if(u==='/')u='/index.html'; const f=path.join(W,path.normalize(u)); try{const d=fs.readFileSync(f); r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain'}); r.end(d);}catch{r.writeHead(404);r.end();}}).listen(8123,'127.0.0.1');
const shots=JSON.parse(process.argv[2]||'[]'), [w,h]=(process.argv[3]||'1280x720').split('x').map(Number);
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],protocolTimeout:280000});
const p=await b.newPage(); await p.setViewport({width:w,height:h}); p.on('console',m=>{const t=m.text(); if(m.type()==='error'||/doorvaart/.test(t)||/warn/i.test(m.type()))console.log(m.type(),t.slice(0,3000));}); p.on('pageerror',e=>console.log('FOUT',String(e.stack||e).slice(0,700)));
await p.goto('http://localhost:8123/'); const t0=Date.now(); await p.waitForFunction(()=>document.body.classList.contains('klaar')||/kon niet/.test(document.getElementById('stand').textContent),{timeout:200000,polling:300}); console.log('opgebouwd in',((Date.now()-t0)/1000).toFixed(1),'s',await p.evaluate(()=>document.getElementById('stand').textContent));
console.log(await p.evaluate(()=>JSON.stringify(window.GRO.telling?.())));
for(const s of shots){ const st=await p.evaluate(async s=>{const G=window.GRO; if(!G.L)return 'geen wereld'; G.S.vast=true; if(s.weer)G.kiesWeer(s.weer); if(s.uur!=null)G.S.uur=s.uur; if(s.m){G.zetModus(s.m);} if(s.derde!=null)G.S.derde=s.derde; Object.assign(G.speler,s.p||{}); if(s.titel){document.getElementById('titel').hidden=false;document.getElementById('scherm').hidden=true;}
  G.zetTijd(true); G.U.uT.value=30; if(s.cam)G.cam.position.set(...s.cam); const sp=G.speler; if(s.cam){G.cam.position.set(...s.cam);G.cam.lookAt(...s.naar);} else {await new Promise(r=>{G.S.vast=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{G.S.vast=true;r();}));});}
  G.detail(60000); G.teken(.016,G.U.uT.value+Math.random()); G.teken(.016,99); if(s.js) eval(s.js); return JSON.stringify({calls:G.renderer.info.render.calls,tri:G.renderer.info.render.triangles,st:document.getElementById('straat').textContent});},s); console.log(s.n,st); if(s.wacht)await new Promise(r=>setTimeout(r,s.wacht)); await p.screenshot({path:path.join(W,'beelden',s.n+'.jpg'),type:'jpeg',quality:86}); }
await b.close(); process.exit(0);
