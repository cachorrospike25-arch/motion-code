// Higgsfield, variação cinema: realismo de série (9:16). A Higgsfield pinta as peças fotorrealistas; o código faz o tempo:
// câmera lenta, paralaxe, luz do celular no rosto, chuva no vidro, telas de app, relógio, grão, faixas de cinema e legenda.
// Peça que ainda não foi pintada (ativos/<nome>.png) é desenhada aqui mesmo, em código, no mesmo lugar e na mesma luz.
// Carregado depois de nucleo/2d/base.js; as cenas ficam em cenas.js. iniciar(tempo) uma vez, quadro(t) por quadro, eventos() para o som.

const ATV = {};                       // peças pintadas que existem
let GRAOS, VINHETA, TELA_C, OFF = [];  // camadas prontas
const FONTE = "Inter, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', Menlo, 'Courier New', monospace";
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const fase = (u, a, b) => ease(clamp((u - a) / (b - a)));
const sai = (x) => 1 - Math.pow(1 - clamp(x), 3);               // ease-out
const mola = (x) => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); }; // passa um pouco e volta
const imagem = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

// ruído suave (soma de senos): tremido de câmera na mão, cintilação
const ruido = (t, s = 0) => Math.sin(t * 1.3 + s) * 0.5 + Math.sin(t * 2.7 + s * 1.7) * 0.3 + Math.sin(t * 5.9 + s * 3.1) * 0.2;

function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function texto(c, s, x, y, o = {}) {
  c.save();
  c.font = `${o.peso || 700} ${o.tam || 40}px ${o.fonte || FONTE}`;
  c.textAlign = o.alinha || "left"; c.textBaseline = o.base || "alphabetic";
  if (o.espaco) c.letterSpacing = `${o.espaco}px`;
  c.globalAlpha *= o.alpha ?? 1;
  if (o.sombra) { c.shadowColor = o.sombra; c.shadowBlur = o.sombraBlur ?? 18; c.shadowOffsetY = o.sombraY ?? 2; }
  if (o.contorno) { c.lineJoin = "round"; c.lineWidth = o.contornoLarg || 8; c.strokeStyle = o.contorno; c.strokeText(s, x, y); }
  c.fillStyle = o.cor || "#fff"; c.fillText(s, x, y);
  const w = c.measureText(s).width;
  c.restore();
  return w;
}

// câmera: zoom em volta de (cx, cy) em fração da tela, com tremido de mão
function camera(c, u, o = {}) {
  const z = o.zoom ?? 1, cx = (o.cx ?? 0.5) * W, cy = (o.cy ?? 0.5) * H, m = o.mao ?? 1;
  const dx = ruido(u * 0.9, 1) * 6 * m, dy = ruido(u * 0.8, 4) * 6 * m, r = ruido(u * 0.6, 9) * 0.0025 * m;
  c.translate(W / 2 + dx, H / 2 + dy); c.rotate(r); c.scale(z, z); c.translate(-cx, -cy);
}

// peça pintada: cobre a tela como fundo ("cover") com folga para a câmera andar
function cobrir(c, img, folga = 1.08) {
  const s = Math.max(W / img.width, H / img.height) * folga;
  c.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
}

// ---------- grão de filme, vinheta, faixas ----------
function fazerGraos() {
  const out = [], w = W >> 1, h = H >> 1;
  for (let k = 0; k < 6; k++) {
    const g = tela(w, h), c = g.getContext("2d"), im = c.createImageData(w, h), r = rng(31 + k);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = 128 + ((r() + r() + r() - 1.5) * 150);
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0); out.push(g);
  }
  return out;
}
function fazerVinheta() {
  const v = tela(W, H), c = v.getContext("2d");
  const g = c.createRadialGradient(W / 2, H * 0.48, W * 0.25, W / 2, H * 0.5, H * 0.62);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.6, "rgba(0,0,0,0.25)"); g.addColorStop(1, "rgba(0,0,0,0.85)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  return v;
}
function acabamento(c, t, o) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = o.vinheta ?? 1; c.drawImage(VINHETA, 0, 0); c.globalAlpha = 1;
  // grão a 24 poses por segundo, como película
  c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.16 * (o.grao ?? 1) * tw("grao");
  c.drawImage(GRAOS[Math.floor(t * 24) % GRAOS.length], 0, 0, W, H);
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  // cintilação de exposição, bem leve
  const fl = ruido(t * 7, 2) * 0.025;
  if (fl > 0) { c.fillStyle = `rgba(0,0,0,${fl})`; c.fillRect(0, 0, W, H); }
}
const FAIXA = 0.062; // faixas pretas de cinema (fração da altura, em cima e embaixo)
function faixas(c, k = 1) {
  if (k <= 0) return;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#000";
  const h = H * FAIXA * k;
  c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h);
}
function letreiro(c, s, u) { // hora/lugar no canto, digitado como em série policial
  const n = Math.floor(clamp((u - 0.15) / 0.5) * s.length);
  if (n <= 0) return;
  const cursor = Math.floor(u * 2.5) % 2 && n >= s.length ? "" : "▌";
  texto(c, s.slice(0, n) + (n < s.length ? cursor : ""), W * 0.06, H * FAIXA * 0.62, { fonte: MONO, peso: 500, tam: 34, cor: "rgba(235,240,245,0.82)", espaco: 3 });
}

// ---------- legenda: uma frase curta por vez, troca seca ----------
function legenda(c, t, y = 0.73) {
  const L = (TEMPO.legenda || []).find((l) => t >= l.t0 && t < l.t1);
  if (!L) return;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const nando = L.voz === "nando" || L.voz === "primo", tam = 62; // fala do outro personagem: legenda azul-clara
  c.font = `800 ${tam}px ${FONTE}`;
  const palavras = L.texto.split(" "), linhas = [];
  let atual = "";
  for (const p of palavras) { // quebra em até 2 linhas, ~ 85% da largura
    const tente = atual ? atual + " " + p : p;
    if (c.measureText(tente).width > W * 0.84 && atual) { linhas.push(atual); atual = p; } else atual = tente;
  }
  linhas.push(atual);
  const k = 1 + 0.06 * (1 - sai((t - L.t0) / 0.12)); // um soco mínimo na entrada
  linhas.forEach((ln, i) => {
    c.save(); c.translate(W / 2, H * y + i * tam * 1.12); c.scale(k, k);
    const lw = c.measureText(ln).width; // tarja escura atrás: lê em cima de qualquer tela
    c.fillStyle = "rgba(0,0,0,0.42)"; rrect(c, -lw / 2 - 26, -tam * 0.86, lw + 52, tam * 1.16, 18); c.fill();
    texto(c, ln, 0, 0, { tam, peso: 800, alinha: "center", cor: nando ? "#bcd4ff" : "#fff", contorno: "rgba(0,0,0,0.85)", contornoLarg: 10,
      sombra: "rgba(0,0,0,0.7)", sombraBlur: 24, sombraY: 4 });
    c.restore();
  });
}

// ---------- tempo das palavras (para o desenho seguir a fala) ----------
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
function contexto(i) {
  const a = TEMPO.atos[i], dura = a.t1 - a.t0;
  const fala = a.fala ? { t0: a.fala.t0 - a.t0, t1: a.fala.t1 - a.t0 } : { t0: 0.3, t1: dura - 0.3 };
  const pals = (a.palavras || []).map((p) => ({ w: norm(p.w), t0: p.t0 - a.t0, t1: p.t1 - a.t0 }));
  // pal("oito") = quando a palavra começa (segundos desde o começo do ato); "oito#2" = a segunda vez; sem achar, usa a fração dada
  const pal = (w, reserva = 0.5) => {
    const [alvo, n] = w.split("#"), lista = pals.filter((p) => p.w === norm(alvo));
    const p = lista[(+n || 1) - 1];
    return p ? p.t0 : fala.t0 + (fala.t1 - fala.t0) * reserva;
  };
  return { i, dura, fala, pal, tempo: a, prox: TEMPO.atos[i + 1], ant: TEMPO.atos[i - 1] };
}

// ---------- ciclo ----------
async function iniciar(tempo) {
  TEMPO = tempo;
  [W, H] = TAM[tempo.formato];
  const el = document.getElementById("c");
  el.width = W; el.height = H;
  ctx = el.getContext("2d");
  const fonte = (n) => (self.DADOS && DADOS[`ativos/${n}.png`]) || (tempo.ativos ? `file://${tempo.ativos}/${n}.png` : null);
  await Promise.all((tempo.pecas || []).map(async (n) => { const s = fonte(n); const i = s && (await imagem(s)); if (i) ATV[n] = i; }));
  await Promise.all([`800 60px Inter`, `500 30px 'JetBrains Mono'`, `600 30px Inter`].map((f) => document.fonts.load(f).catch(() => 0)));
  GRAOS = fazerGraos(); VINHETA = fazerVinheta();
  OFF = [tela(W, H), tela(W, H)];
  preparar();
}
function idx(t) { const i = TEMPO.atos.findIndex((a) => t >= a.t0 && t < a.t1); return i < 0 ? TEMPO.atos.length - 1 : i; }
function desenharCena(c, nome, u, d) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none";
  c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  return CENAS[nome].desenha(c, u, d) || {};
}
function quadro(t) {
  const i = idx(t), a = TEMPO.atos[i], d = contexto(i), u = t - a.t0;
  const o = desenharCena(ctx, a.cena, u, d);
  acabamento(ctx, t, o);
  faixas(ctx, o.faixas ?? 1);
  if (o.letreiro) letreiro(ctx, o.letreiro, u);
  if (o.depois) o.depois(ctx);                 // grafismo por cima do grão (cartões da escolha, fecho)
  if (o.legenda !== false) legenda(ctx, t, o.legendaY);
  // passagens: clarão branco para a lembrança, clarão frio na volta, mergulho no preto
  const tr = CENAS[a.cena].entrada, k = u;
  if (tr === "clarao-branco" || tr === "clarao-frio") {
    const f = Math.max(0, 1 - k / 0.45);
    if (f > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = tr === "clarao-branco" ? `rgba(238,242,250,${f * 0.95})` : `rgba(170,205,255,${f * 0.8})`;
      ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
    }
  }
  const fim = TEMPO.total - t;
  const preto = Math.max(i === 0 ? 1 - u / 0.35 : 0, tr === "preto" ? 1 - u / 0.3 : 0, fim < 0.6 ? 1 - fim / 0.6 : 0);
  if (preto > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${clamp(preto)})`; ctx.fillRect(0, 0, W, H); }
}
// sons sincronizados ao desenho: o capturar.mjs grava em eventos.json, o som.py lê
function eventos() {
  const ev = [];
  TEMPO.atos.forEach((a, i) => {
    const d = contexto(i), cn = CENAS[a.cena];
    if (cn.sons) for (const e of cn.sons(d)) ev.push({ ...e, t: +(a.t0 + e.t).toFixed(3), ato: i, cena: a.cena });
    ev.push({ t: a.t0, som: "ambiente", ambiente: CENAS[a.cena].ambiente || "silencio", trilha: CENAS[a.cena].trilha || "toca", ato: i, cena: a.cena });
  });
  return ev.sort((x, y) => x.t - y.t);
}
