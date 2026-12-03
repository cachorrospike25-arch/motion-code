// Renderiza episodios/<slug>/audio/linha.json em MP4 vertical 1080x1920, 30 fps (Chromium headless via Playwright).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const aqui = path.dirname(fileURLToPath(import.meta.url));
const [pasta, saida, ...resto] = process.argv.slice(2);
const stills = resto.includes("--still") ? resto[resto.indexOf("--still") + 1].split(",").map(Number) : null;
const linha = JSON.parse(readFileSync(path.join(pasta, "audio", "linha.json"), "utf8"));
const FPS = 30, N = Math.ceil(linha.dur * FPS);
const b = await chromium.launch({ args: ["--no-sandbox", "--font-render-hinting=none"] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto("file://" + path.join(aqui, "motor", "pagina.html")); await pg.evaluate(async () => { await document.fonts.load("80px Lilita"); await document.fonts.load("700 40px Fredoka"); await document.fonts.load("600 40px Fredoka"); await document.fonts.ready; });
await pg.evaluate(l => iniciar(l), linha);
const frame = async t => { await pg.evaluate(t => quadro(t), t); return pg.screenshot({ type: "jpeg", quality: 93 }); };
if (stills) { for (const t of stills) (await import("node:fs")).writeFileSync(`${saida}/q_${t}.jpg`, await frame(t)); await b.close(); process.exit(0); }
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", path.join(pasta, "audio", "narracao.wav"),
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-shortest", saida], { stdio: ["pipe", "inherit", "inherit"] });
for (let i = 0; i < N; i++) { const buf = await frame(i / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); if (i % 150 === 0) console.log(`  quadro ${i}/${N}`); }
ff.stdin.end(); await new Promise(r => ff.on("close", r)); await b.close(); console.log("pronto:", saida);
