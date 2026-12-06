// Gera prontos/anuncios/curso-vem-ai.jpg a partir de curso.html: node anuncios/gerar-curso.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/motion-code/estilos/lojinha/anuncios/gerar.mjs")("playwright");
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
await pg.goto("file:///home/user/motion-code/estilos/lojinha/anuncios/curso.html"); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
await pg.screenshot({ path: "/home/user/motion-code/prontos/anuncios/curso-vem-ai.jpg", type: "jpeg", quality: 92 }); await b.close();
