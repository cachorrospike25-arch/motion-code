import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'fs';
const b=await chromium.launch();const p=await b.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto('file://'+process.cwd()+'/arte.html');
const d=await p.evaluate(()=>window.gerar());fs.writeFileSync(process.argv[2],Buffer.from(d.split(',')[1],'base64'));console.log('erros',e);await b.close();
