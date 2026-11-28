import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'fs';
// uso: node render.mjs [pasta] [t1,t2,...]   (sem tempos = todos os quadros)
const out=process.argv[2]||'/tmp/s1frames';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/pagina.html');await p.evaluate(()=>window.pronto);
const FPS=30,ts=process.argv[3]?process.argv[3].split(',').map(Number):[...Array(15*FPS).keys()].map(i=>i/FPS);
for(let i=0;i<ts.length;i++){await p.evaluate(t=>window.quadro(t),ts[i]);
 const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',.93).split(',')[1]);
 fs.writeFileSync(`${out}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(d,'base64'));}
await b.close();
