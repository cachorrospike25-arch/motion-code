import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'fs';
const out=process.argv[2]||'saida';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/pecas.html');await p.evaluate(()=>window.pronto);
for(const k of await p.evaluate(()=>Object.keys(window.PECAS))){const d=await p.evaluate(k=>{PECAS[k]();return document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]},k);fs.writeFileSync(`${out}/${k}.jpg`,Buffer.from(d,'base64'))}
await b.close();
