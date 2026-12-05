// Gera os anúncios em foto (1080x1350, JPEG) do serviço de vídeos: node anuncios/gerar.mjs [acai mercado restaurante]
// Saída em ../../prontos/anuncios/<segmento>.jpg
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync } from "fs";
import { fileURLToPath, pathToFileURL } from "url";
import path from "path";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.resolve(aqui, "../../../prontos/anuncios");
mkdirSync(saida, { recursive: true });
const lista = process.argv.slice(2).length ? process.argv.slice(2) : ["acai", "mercado", "restaurante"];
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
for (const k of lista) {
  await pg.goto(pathToFileURL(path.join(aqui, "anuncio.html")).href + "#" + k);
  await pg.reload();
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(saida, `${k}.jpg`), type: "jpeg", quality: 92 });
  console.log("ok", k);
}
await b.close();
