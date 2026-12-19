// Cidade RPG: reels em pixel art de jogo (1080x1920). O mundo é desenhado numa tela pequena (135x240) e ampliado 8x sem suavizar;
// a interface (HUD, caixa de diálogo, janelas, placas de nível) é desenhada por cima em alta, com fonte pixelada.
// Contrato do render comum (nucleo/reels/render.mjs): iniciar(linha) e quadro(t).
"use strict";
const W = 1080, H = 1920, P = 8, LW = 135, LH = 240;
const cv = document.getElementById("c"), cx = cv.getContext("2d");
const low = document.createElement("canvas"); low.width = LW; low.height = LH;
const g = low.getContext("2d");
const OL = "#1a1424", ESCURO = "#0b0d1c", OURO = "#ffcc33", BRANCO = "#f4f1e6", AMARELO = "#ffd84a", VERMELHO = "#ff4d5e", AZUL = "#4fb6ff";
let L, C, EV = [], PERS = {}, MONS = {}, MAPA, PAGINAS = [];

// ---------- utilidades ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const passo = (x, n) => Math.floor(clamp(x) * n) / n;            // animação em degraus, cara de jogo
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const evs = (tipo, f) => EV.filter(e => e.tipo === tipo && (!f || f(e)));
function ult(tipo, t, f) { let r = null; for (const e of EV) { if (e.t > t) break; if (e.tipo === tipo && (!f || f(e))) r = e; } return r; }
const fmt = v => "R$ " + Math.round(v).toLocaleString("pt-BR");

// pixel no mundo pequeno
function R(c, x, y, w = 1, h = 1, ctx = g) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
// partes [cor, x, y, w, h]: contorno de 1 px em volta de tudo, depois as cores (sem contorno entre partes)
function partes(lista, ox, oy, ctx = g, contorno = OL) {
  if (contorno) for (const p of lista) if (p[0] && !p[5]) R(contorno, ox + p[1] - 1, oy + p[2] - 1, p[3] + 2, p[4] + 2, ctx);
  for (const p of lista) if (p[0]) R(p[0], ox + p[1], oy + p[2], p[3], p[4], ctx);
}
function escurece(hex, k) {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return "#" + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1);
}

// ---------- texto e janelas (alta) ----------
function fonte(o) { return o.f === "P2" ? `${o.tam || 32}px P2` : `${o.peso || 700} ${o.tam || 40}px Pix`; }
function larg(s, o = {}) { cx.font = fonte(o); return cx.measureText(s).width; }
// a Press Start 2P não acentua bem as maiúsculas: a letra sai sem acento e o acento é desenhado em pixel (grade de 8)
const ACENTO = { "\u0301": [[4, -10, 2, 1], [3, -9, 2, 1]], "\u0300": [[2, -10, 2, 1], [3, -9, 2, 1]], "\u0302": [[3, -10, 2, 1], [2, -9, 1, 1], [5, -9, 1, 1]],
  "\u0303": [[1, -9, 1, 1], [2, -10, 2, 1], [4, -9, 2, 1], [6, -10, 1, 1]] };
function escreve(s, x, y, o) {
  if (o.f !== "P2" || !/[À-ÿ]/.test(s)) { cx.fillText(s, x, y); return; }
  const tam = o.tam || 32, u = tam / 8, al = cx.textAlign; let x0 = x;
  const w = cx.measureText(s).width; if (al === "center") x0 = x - w / 2; else if (al === "right") x0 = x - w;
  cx.textAlign = "left";
  for (const ch of s) {
    const d = ch.normalize("NFD"), base = ch === "Ç" || ch === "ç" ? ch : d[0], ac = d.length > 1 && base !== ch ? d.slice(1) : "";
    cx.fillText(base, x0, y);
    for (const r of ACENTO[ac] || []) cx.fillRect(Math.round(x0 + r[0] * u), Math.round(y + r[1] * u), Math.ceil(r[2] * u), Math.ceil(r[3] * u));
    x0 += cx.measureText(base).width;
  }
  cx.textAlign = al;
}
function txt(s, x, y, o = {}) {
  cx.font = fonte(o); cx.textAlign = o.al || "left"; cx.textBaseline = o.base || "alphabetic";
  const sd = o.sd ?? Math.max(3, Math.round((o.tam || 40) / 12));
  if (o.contorno) { cx.fillStyle = o.contorno; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) escreve(s, x + dx * sd, y + dy * sd, o); }
  if (sd && o.sombra !== false) { cx.fillStyle = o.sc || "rgba(5,6,16,.85)"; escreve(s, x + sd, y + sd + (o.contorno ? sd : 0), o); }
  cx.fillStyle = o.cor || BRANCO; escreve(s, x, y, o);
}
function chanfro(x, y, w, h, n) { cx.fillRect(x + n, y, w - 2 * n, h); cx.fillRect(x, y + n, w, h - 2 * n); }
// janela de jogo: sombra, borda clara de 6 px com cantos chanfrados, fundo em degradê azul-noite, fio de luz
function janela(x, y, w, h, o = {}) {
  const b = o.b || 6;
  cx.fillStyle = "rgba(0,0,0,.45)"; chanfro(x + 10, y + 12, w, h, b * 2);
  cx.fillStyle = o.borda || BRANCO; chanfro(x, y, w, h, b * 2);
  cx.fillStyle = OL; chanfro(x + b, y + b, w - 2 * b, h - 2 * b, b);
  const gr = cx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, o.fundo || "#28336e"); gr.addColorStop(1, o.fundo2 || "#141a42");
  cx.fillStyle = gr; chanfro(x + b + 4, y + b + 4, w - 2 * b - 8, h - 2 * b - 8, b);
  cx.fillStyle = "rgba(255,255,255,.10)"; cx.fillRect(x + b + 12, y + b + 10, w - 2 * b - 24, 4);
}
// ícones em pixel (grade de letras -> cores)
const PAL = { k: OL, w: "#ffffff", y: OURO, o: "#e8962a", r: "#e23b4a", d: "#9a1f2c", b: AZUL, n: "#2563b0", g: "#3fbf5f", e: "#1f7a3f", c: "#cfd6e6", s: "#8a94b0", p: "#b46be0", m: "#7a4a2a", t: "#f2e2b8" };
const ICONES = {
  sol: ["...y..y...", "....yy....", ".y.yyyy.y.", "..yyyyyy..", "yyyyyyyyyy", "yyyyyyyyyy", "..yyyyyy..", ".y.yyyy.y.", "....yy....", "...y..y..."],
  moeda: ["..kkkk..", ".kyyyyk.", "kyywyyyk", "kywyyyok", "kyyyyyok", "kyyyyook", ".kyoook.", "..kkkk.."],
  escudo: ["kkkkkkkkkk", "kbbbbwbbbk", "kbbbwwwbbk", "kbbbbwbbbk", "kbnbbbbbnk", "kbnnbbbnnk", ".kbnnnnnk.", ".kbbnnnbk.", "..kbbnbk..", "...kbbk...", "....kk...."],
  tenis: [".......kkk..", "......kwwrk.", "...kkkkwwrk.", "..kwwwwwwrrk", ".krrwkwkwrrk", "krrrrrrrrrrk", "kwwwwwwwwwwk", ".kkkkkkkkkk."],
  estrela: ["....kk....", "...kyyk...", "kkkkyykkkk", "kyyyyyyyyk", ".kyyyyyyk.", "..kyyyyk..", ".kyykkyyk.", ".kyk..kyk.", ".kk....kk."],
  coracao: [".kk..kk.", "krrkkrrk", "krwrrrrk", "krrrrrrk", ".krrrrk.", "..krrk..", "...kk..."],
  espada: [".......kk", "......kck", ".....kck.", "....kck..", ".k.kck...", "..kmk....", "..kmmk...", ".kmk.kk..", "kmk......", "kk......."],
  pocao: ["..kkk..", "..kck..", "..kck..", ".kpppk.", "kpwpppk", "kpppppk", "kppppdk", ".kkkkk."],
  bau: [".kkkkkkkk.", "kmmmmmmmmk", "kmyyyyyymk", "kkkkyykkkk", "kmmmyymmmk", "kmmmmmmmmk", "kkkkkkkkkk"],
  faca: ["......kk", ".....kck", "....kck.", "...kck..", "..kck...", ".kmk....", "kmmk....", "kkk....."],
  adaga: [".......kk", "......kck", ".....kck.", "....kck..", ".k.kck...", "..kyk....", "..kmyk...", ".kmk.kk..", "kmk......", "kk......."],
  caveira: ["..kkkkk..", ".kwwwwwk.", "kwwwwwwwk", "kwkkwkkwk", "kwkkwkkwk", "kwwwkwwwk", ".kwwwwwk.", "..kwkwk..", "..kkkkk.."],
  check: ["......kk", ".....kgk", "kk..kgk.", "kgkkgk..", ".kggk...", "..kk...."],
  caixa: ["kkkkkkkk", "kccccccк", "kc....ck", "kc....ck", "kc....ck", "kc....ck", "kccccccк", "kkkkkkkk"].map(s => s.replace(/к/g, "k"))
};
function icone(nome, x, y, k, ctx = cx) {
  const m = ICONES[nome]; if (!m) return;
  for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) {
    const c = PAL[m[j][i]]; if (!c) continue; ctx.fillStyle = c; ctx.fillRect(Math.round(x + i * k), Math.round(y + j * k), k, k);
  }
}
const iconeL = (nome, k) => ICONES[nome] ? ICONES[nome][0].length * k : 0;
// setinhas em pixel
function seta(x, y, k, cor = BRANCO, dir = "dir") {
  cx.fillStyle = cor;
  for (let i = 0; i < 4; i++) {
    if (dir === "dir") cx.fillRect(x + i * k, y + i * k, k, (7 - 2 * i) * k);
    else cx.fillRect(x + i * k, y + i * k, (7 - 2 * i) * k, k);
  }
}

// ---------- bonecos (modelos novos, 14x23 px, pés no ponto x,y) ----------
function bonecoPartes(ap, o) {
  const pele = ap.pele, ps = escurece(pele, 0.82), cab = ap.cabCor || "#3a2416", cl = escurece(cab, 1.6);
  const roupa = ap.roupa, r2 = ap.roupa2 || escurece(roupa, 0.75), calca = ap.calca || "#2c3e6b", sap = ap.sapato || "#2a2230";
  const L = [];
  if (ap.extra === "capuz") return capuzPartes(ap, roupa, r2);
  // capa atrás do corpo
  if (ap.extra === "capa_escudo") L.push([r2, 1, 11, 12, 10], [OURO, 1, 20, 12, 1]);
  if (ap.extra === "armadura") L.push(["#b52a3a", 1, 11, 12, 11], ["#7a1a26", 1, 21, 12, 1, 1]);
  if (ap.extra === "aljava") L.push(["#7a4a2a", 10, 7, 3, 10], ["#f4f1e6", 10, 5, 1, 2], ["#e23b4a", 12, 5, 1, 2], ["#f4f1e6", 11, 4, 1, 3]);
  // pernas e sapatos (andar: uma perna sobe)
  const f = o.anda ? o.frame : -1;
  L.push([calca, 4, 18, 2, f === 0 ? 3 : 4], [calca, 8, 18, 2, f === 1 ? 3 : 4]);
  L.push([sap, 3, f === 0 ? 21 : 22, 3, 1], [sap, 8, f === 1 ? 21 : 22, 3, 1]);
  // tronco, braços, mãos
  const bracoE = o.acena ? [roupa, 0, 9, 2, 4] : [roupa, 1, 12, 2, 5];
  const maoE = o.acena ? [pele, 0, 8, 2, 1] : [pele, 1, 17, 2, 1];
  L.push([roupa, 3, 11, 8, 7], [r2, 3, 16, 8, 2], bracoE, [roupa, 11, 12, 2, 5], maoE, [pele, 11, 17, 2, 1], [ps, 5, 11, 4, 1]);
  if (ap.extra === "moletom") L.push(["#ffffff", 5, 12, 1, 3, 1], ["#ffffff", 8, 12, 1, 3, 1], [r2, 4, 15, 6, 1, 1]);
  if (ap.extra === "avental") L.push(["#ffffff", 4, 13, 6, 5, 1], ["#e0e0e0", 4, 17, 6, 1, 1]);
  if (ap.extra === "tunica") L.push(["#d8b48a", 6, 11, 2, 2, 1], ["#c9a865", 3, 15, 8, 1, 1], ["#e0c080", 6, 15, 2, 1, 1]);
  if (ap.extra === "armadura") L.push(["#eef2f8", 1, 11, 3, 2], ["#eef2f8", 10, 11, 3, 2], ["#ffffff", 4, 12, 1, 3, 1], [OURO, 6, 13, 2, 2, 1], ["#8a94b0", 3, 15, 8, 1, 1]);
  if (ap.extra === "aljava") L.push(["#5a3a1a", 9, 11, 1, 1, 1], ["#5a3a1a", 8, 12, 1, 1, 1], ["#5a3a1a", 7, 13, 1, 1, 1], ["#5a3a1a", 6, 14, 1, 1, 1], ["#5a3a1a", 5, 15, 1, 1, 1]);
  if (ap.extra === "mochila") L.push(["#7a4a2a", 3, 11, 1, 6, 1], ["#7a4a2a", 10, 11, 1, 6, 1]);
  if (ap.extra === "capa_escudo") L.push([OURO, 6, 11, 2, 1, 1], [OURO, 3, 17, 8, 1, 1]);
  if (ap.extra === "sacolas") L.push(["#f4f1e6", -2, 16, 4, 5], ["#e23b4a", -2, 16, 4, 1], [OURO, 12, 16, 4, 5], ["#e8962a", 12, 16, 4, 1]);
  if (ap.extra === "capa_escudo") L.push(["#2f7de0", 11, 12, 4, 7], [AZUL, 12, 13, 2, 5], ["#ffffff", 12, 14, 1, 2], [OURO, 11, 12, 4, 1]);
  // cabeça
  L.push([pele, 1, 1, 12, 9], [pele, 2, 0, 10, 1], [pele, 2, 10, 10, 1], [ps, 2, 10, 10, 1, 1]);
  // cabelo
  const c = ap.cabelo;
  if (c === "espetado") L.push([cab, 1, 0, 12, 4], [cab, 1, -2, 2, 2], [cab, 4, -3, 2, 3], [cab, 7, -3, 2, 3], [cab, 10, -2, 2, 2], [cab, 1, 4, 2, 3], [cab, 11, 4, 2, 2], [cab, 4, 4, 2, 1, 1], [cab, 8, 4, 1, 1, 1], [cl, 4, -2, 1, 2, 1], [cl, 3, 1, 3, 1, 1]);
  if (c === "bone") { const bn = ap.bone || "#e23b4a"; L.push([cab, 1, 4, 1, 3], [cab, 12, 4, 1, 3], [bn, 1, 0, 12, 3], [bn, 2, -1, 10, 1], [escurece(bn, 0.7), 0, 3, 14, 1], ["#ffffff", 6, 0, 2, 1, 1]); }
  if (c === "coque") L.push([cab, 1, 0, 12, 3], [cab, 1, 3, 2, 4], [cab, 11, 3, 2, 4], [cab, 4, -3, 6, 3], [cab, 5, -4, 4, 1], ["#ffffff", 5, -3, 2, 1, 1], [escurece(cab, 0.8), 7, 0, 1, 2, 1]);
  if (c === "curto") L.push([cab, 1, 0, 12, 3], [cab, 1, 3, 1, 3], [cab, 12, 3, 1, 3], [cab, 2, 3, 4, 1], [cab, 8, 3, 3, 1], [cl, 3, 0, 3, 1, 1]);
  if (c === "trancas") L.push([cab, 1, 0, 12, 3], [cab, 1, 3, 2, 5], [cab, 11, 3, 2, 5], [cab, -1, 7, 2, 6], [cab, 13, 7, 2, 6], ["#e23b4a", -1, 12, 2, 1, 1], ["#e23b4a", 13, 12, 2, 1, 1]);
  if (ap.extra === "avental") L.push(["#ffffff", 2, -4, 10, 4], ["#ffffff", 1, -6, 5, 3], ["#ffffff", 8, -6, 5, 3], ["#d8d8d8", 2, -1, 10, 1, 1]);
  // rosto
  const e = o.expr || "neutro", pisca = !o.semPiscar && ((o.t + (o.seed || 0)) % 3.3) < 0.13;
  if (e === "feliz") L.push([OL, 3, 6, 1, 1, 1], [OL, 4, 5, 1, 1, 1], [OL, 5, 6, 1, 1, 1], [OL, 8, 6, 1, 1, 1], [OL, 9, 5, 1, 1, 1], [OL, 10, 6, 1, 1, 1]);
  else if (e === "choque") L.push(["#ffffff", 3, 4, 2, 3, 1], [OL, 4, 5, 1, 1, 1], ["#ffffff", 9, 4, 2, 3, 1], [OL, 9, 5, 1, 1, 1]);
  else if (e === "cansado") L.push([OL, 3, 6, 3, 1, 1], [OL, 8, 6, 3, 1, 1], [AZUL, 12, 2, 1, 2, 1]);
  else if (pisca) L.push([OL, 3, 6, 2, 1, 1], [OL, 9, 6, 2, 1, 1]);
  else L.push([OL, 4, 5, 1, 2, 1], [OL, 9, 5, 1, 2, 1], ["#ffffff", 4, 5, 1, 1, 1], ["#ffffff", 9, 5, 1, 1, 1]);
  L.push(["#f08a8a", 2, 7, 1, 1, 1], ["#f08a8a", 11, 7, 1, 1, 1]);
  if (ap.oculos) L.push([OL, 2, 4, 4, 1, 1], [OL, 8, 4, 4, 1, 1], [OL, 2, 7, 4, 1, 1], [OL, 8, 7, 4, 1, 1], [OL, 2, 4, 1, 4, 1], [OL, 5, 4, 1, 4, 1], [OL, 8, 4, 1, 4, 1], [OL, 11, 4, 1, 4, 1], [OL, 6, 5, 2, 1, 1]);
  const fala = o.falando && Math.floor(o.t * 9) % 2 === 0;
  if (fala || e === "choque") L.push([OL, 6, 8, 2, 2, 1], ["#c0392b", 6, 9, 2, 1, 1]);
  else if (e === "feliz") L.push([OL, 5, 8, 4, 1, 1], ["#c0392b", 6, 9, 2, 1, 1]);
  else L.push([escurece(pele, 0.55), 6, 8, 2, 1, 1]);
  return L;
}
// encapuzado: manto inteiro e máscara de prata com olhos acesos (sem rosto, sem cabelo)
function capuzPartes(ap, roupa, r2) {
  const masc = ap.pele, ms = escurece(masc, 0.75), olho = "#e6b8ff";
  return [[roupa, 1, 11, 12, 11], [r2, 2, 19, 10, 3, 1], [roupa, 0, 12, 2, 8], [roupa, 12, 12, 2, 8], [r2, 4, 12, 1, 9, 1], [r2, 9, 12, 1, 9, 1],
    [roupa, 0, -1, 14, 13], [roupa, 2, -3, 10, 2], [roupa, 4, -4, 6, 1],
    ["#0c0a12", 2, 2, 10, 9, 1], [masc, 3, 3, 8, 7, 1], [ms, 3, 9, 8, 1, 1], [ms, 7, 3, 1, 4, 1], ["#ffffff", 4, 3, 2, 1, 1],
    ["#140a1e", 4, 5, 2, 2, 1], ["#140a1e", 8, 5, 2, 2, 1], [olho, 4, 6, 2, 1, 1], [olho, 8, 6, 2, 1, 1], [ms, 5, 8, 4, 1, 1]];
}
function boneco(ap, x, y, o, ctx = g) {
  const sombra = o.sombra !== false;
  if (sombra) { ctx.fillStyle = "rgba(20,12,30,.28)"; ctx.fillRect(Math.round(x - 6), Math.round(y), 12, 2); ctx.fillRect(Math.round(x - 4), Math.round(y + 2), 8, 1); }
  const bob = o.anda ? (o.frame === 0 ? -1 : 0) : 0;
  partes(bonecoPartes(ap, o), Math.round(x - 7), Math.round(y - 23 + bob - (o.pulo || 0)), ctx);
}
// retrato: cabeça e ombros ampliados
const TMP = document.createElement("canvas"); TMP.width = 24; TMP.height = 24; const tg = TMP.getContext("2d");
function retrato(ap, x, y, lado, o) {
  tg.clearRect(0, 0, 24, 24);
  boneco(ap, 12, 30, { ...o, sombra: false, anda: false, pulo: 0 }, tg);
  cx.imageSmoothingEnabled = false;
  cx.drawImage(TMP, 2, 2, 20, 20, x, y, lado, lado);
}
function spriteGrande(ap, x, y, k, o) {
  tg.clearRect(0, 0, 24, 24);
  boneco(ap, 12, 23 + 0, { ...o, sombra: false }, tg);
  cx.imageSmoothingEnabled = false;
  cx.drawImage(TMP, 0, 0, 24, 24, Math.round(x - 12 * k), Math.round(y - 23 * k), 24 * k, 24 * k);
}

// ---------- monstros-conta ----------
function monstroPartes(tipo, t, seed, chefe) {
  const asa = Math.floor(t * 5 + seed) % 2, pisca = ((t + seed) % 2.7) < 0.12;
  if (tipo === "boleto") {
    const L = [["#f7e2a8", -12, -30, 24, 26], ["#e8a23a", -12, -30, 18, 5], ["#d9b566", 6, -30, 6, 5], ["#fff3cf", 7, -30, 4, 1, 1]];
    L.push(["#c9a865", -9, -22, 10, 1, 1], ["#c9a865", -9, -20, 16, 1, 1]);
    if (pisca) L.push([OL, -8, -15, 5, 1, 1], [OL, 3, -15, 5, 1, 1]);
    else L.push(["#ffffff", -8, -17, 5, 4, 1], ["#ffffff", 3, -17, 5, 4, 1], ["#d1283a", -6, -16, 2, 2, 1], ["#d1283a", 4, -16, 2, 2, 1]);
    L.push([OL, -9, -19, 2, 1, 1], [OL, -7, -18, 3, 1, 1], [OL, 4, -18, 3, 1, 1], [OL, 7, -19, 2, 1, 1]);
    L.push([OL, -6, -11, 12, 4, 1], ["#ffffff", -5, -11, 2, 2, 1], ["#ffffff", -1, -11, 2, 2, 1], ["#ffffff", 3, -11, 2, 2, 1], ["#ffffff", -3, -9, 2, 2, 1], ["#ffffff", 1, -9, 2, 2, 1]);
    for (let i = -9; i <= 9; i += 2) L.push([OL, i, -7, (i % 4 === 1 || i % 4 === -3) ? 1 : 1, 2, 1]);
    L.push(["#5a3a1a", -7, -4, 3, 4], ["#5a3a1a", 4, -4, 3, 4], ["#5a3a1a", -9, -1, 5, 1], ["#5a3a1a", 4, -1, 5, 1]);
    L.push(["#5a3a1a", -15, -20 - asa, 3, 2], ["#5a3a1a", 12, -20 - (1 - asa), 3, 2]);
    return L;
  }
  if (tipo === "cartao") {
    const L = [];
    const wy = asa ? 0 : 4;
    for (const sx of [-1, 1]) {
      const X = (a, w) => sx < 0 ? a : -a - w; // espelha
      L.push(["#5b2a86", X(-29, 12), -27 + wy, 12, 5], ["#5b2a86", X(-31, 3), -29 + wy, 3, 3], ["#5b2a86", X(-28, 3), -22 + wy, 3, 4], ["#5b2a86", X(-24, 3), -22 + wy, 3, 5], ["#5b2a86", X(-20, 3), -22 + wy, 3, 6]);
      L.push(["#7a44b0", X(-28, 10), -26 + wy, 10, 1, 1], ["#3a1a5a", X(-25, 1), -26 + wy, 1, 5, 1], ["#3a1a5a", X(-21, 1), -26 + wy, 1, 6, 1]);
    }
    L.push(["#e23b4a", -17, -26, 34, 22], ["#b52a3a", -17, -7, 34, 3, 1], ["#ff7080", -16, -25, 32, 1, 1]);
    L.push([OURO, -14, -21, 8, 6, 1], ["#c9962a", -14, -19, 8, 1, 1], ["#c9962a", -11, -21, 1, 6, 1]);
    for (let i = 0; i < 4; i++) L.push(["#ffd6da", -14 + i * 6, -10, 4, 1, 1]);
    L.push([OURO, 8, -13, 4, 4, 1], ["#ff8a3a", 10, -13, 4, 4, 1]);
    if (pisca) L.push([OL, -2, -21, 5, 1, 1], [OL, 7, -21, 5, 1, 1]);
    else L.push(["#ffffff", -2, -23, 5, 5, 1], ["#ffffff", 7, -23, 5, 5, 1], [OL, 0, -21, 2, 2, 1], [OL, 8, -21, 2, 2, 1]);
    L.push([OL, -3, -25, 2, 1, 1], [OL, -1, -24, 3, 1, 1], [OL, 8, -24, 3, 1, 1], [OL, 11, -25, 2, 1, 1]);
    L.push([OL, -2, -16, 14, 3, 1], ["#ffffff", -1, -16, 2, 1, 1], ["#ffffff", 3, -16, 2, 1, 1], ["#ffffff", 7, -16, 2, 1, 1], ["#ffffff", 1, -14, 2, 1, 1], ["#ffffff", 5, -14, 2, 1, 1]);
    if (chefe) L.push([OURO, -6, -31, 12, 3], [OURO, -6, -34, 2, 3], [OURO, -1, -35, 2, 4], [OURO, 4, -34, 2, 3], ["#e23b4a", -1, -30, 2, 1, 1]);
    return L;
  }
  // sacola de delivery
  const L = [["#8a5a30", -4, -22, 8, 1], ["#8a5a30", -5, -21, 1, 3], ["#8a5a30", 4, -21, 1, 3]];
  L.push(["#c8935a", -8, -18, 16, 17], ["#b07a45", -8, -18, 16, 2, 1], ["#dcae78", -7, -16, 1, 13, 1]);
  for (let i = -8; i < 8; i += 4) L.push(["#8a5a30", i + 1, -18, 2, 1, 1]);
  L.push(["#e23b4a", -5, -7, 10, 3, 1], ["#ffffff", -3, -6, 6, 1, 1]);
  if (pisca) L.push([OL, -5, -13, 3, 1, 1], [OL, 2, -13, 3, 1, 1]);
  else L.push([OL, -5, -13, 3, 1, 1], [OL, 2, -13, 3, 1, 1], ["#ffffff", -4, -14, 2, 1, 1], ["#ffffff", 3, -14, 2, 1, 1]);
  L.push([OL, -3, -10, 6, 1, 1], [OL, 3, -11, 1, 1, 1], [OL, -4, -11, 1, 1, 1]);
  L.push([OL, -5, -1, 3, 1], [OL, 2, -1, 3, 1]);
  return L;
}
function monstro(m, x, y, t, o = {}) {
  if (o.sombra !== false) { g.fillStyle = "rgba(0,0,0,.35)"; const sw = m.tipo === "cartao" ? 26 : m.tipo === "boleto" ? 20 : 14; g.fillRect(Math.round(x - sw / 2), Math.round(o.chao ?? y), sw, 2); g.fillRect(Math.round(x - sw / 2 + 3), Math.round((o.chao ?? y) + 2), sw - 6, 1); }
  const L = monstroPartes(m.tipo, t, m.seed || 0, m.chefe);
  if (o.branco) partes(L.map(p => ["#ffffff", ...p.slice(1)]), Math.round(x), Math.round(y), g, "#ffffff");
  else partes(L, Math.round(x), Math.round(y));
}
function topoMonstro(m) { return m.tipo === "cartao" ? (m.chefe ? -36 : -30) : m.tipo === "boleto" ? -31 : -23; }

// ---------- mapa da cidade (pré-desenhado uma vez) ----------
const Y_TELHADO = 38, Y_PAREDE = 62, Y_CALCADA = 92, Y_PRACA = 108, Y_GRAMA = 160, Y_PE = 150;
function desenhaMapa() {
  MAPA = document.createElement("canvas"); MAPA.width = LW; MAPA.height = LH; const m = MAPA.getContext("2d"); const r = rng(11);
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m);
  // fundo: bosque atrás das casas
  Rm("#2f6b3a", 0, 0, LW, Y_TELHADO + 4);
  for (let i = 0; i < 26; i++) { const x = r() * LW, y = r() * 30 + 2, s = 5 + r() * 5; m.fillStyle = r() < .5 ? "#3f8a45" : "#357a3d"; m.beginPath(); m.arc(Math.round(x), Math.round(y), Math.round(s), 0, 7); m.fill(); }
  for (let i = 0; i < 40; i++) Rm("#58a85a", r() * LW, r() * 34, 1, 1);
  // prédios
  const pr = C.predios || [];
  for (let k = 0; k < 3; k++) {
    const p = pr[k] || { telhado: "#888", parede: "#ddd" }, x0 = k * 45, tel = p.telhado, par = p.parede;
    // telhado com fileiras de telha
    Rm(escurece(tel, 0.6), x0 + 1, Y_TELHADO, 43, Y_PAREDE - Y_TELHADO + 2);
    Rm(tel, x0 + 2, Y_TELHADO + 1, 41, Y_PAREDE - Y_TELHADO - 1);
    for (let yy = Y_TELHADO + 4; yy < Y_PAREDE; yy += 4) { Rm(escurece(tel, 0.8), x0 + 2, yy, 41, 1); for (let xx = x0 + 3 + ((yy / 4) % 2) * 3; xx < x0 + 43; xx += 6) Rm(escurece(tel, 0.8), xx, yy - 3, 1, 3); }
    Rm(escurece(tel, 1.25), x0 + 2, Y_TELHADO + 1, 41, 1);
    Rm(escurece(tel, 0.5), x0, Y_PAREDE - 1, 45, 2); // beiral
    // parede
    Rm(par, x0 + 2, Y_PAREDE + 1, 41, Y_CALCADA - Y_PAREDE - 1);
    for (let yy = Y_PAREDE + 4; yy < Y_CALCADA; yy += 5) Rm(escurece(par, 0.93), x0 + 2, yy, 41, 1);
    Rm(escurece(par, 0.75), x0 + 2, Y_PAREDE + 1, 41, 1); Rm(escurece(par, 0.7), x0 + 1, Y_PAREDE, 1, Y_CALCADA - Y_PAREDE); Rm(escurece(par, 0.7), x0 + 43, Y_PAREDE, 1, Y_CALCADA - Y_PAREDE);
    // placa de madeira (o nome vai em alta, depois)
    Rm("#4a2a14", x0 + 5, Y_PAREDE + 2, 35, 9); Rm("#8a5a30", x0 + 6, Y_PAREDE + 3, 33, 7); Rm("#a8743e", x0 + 6, Y_PAREDE + 3, 33, 1);
    // porta
    const px = x0 + 18;
    Rm(OL, px - 1, Y_CALCADA - 15, 11, 15); Rm("#6b3e1e", px, Y_CALCADA - 14, 9, 14); Rm("#83502a", px + 1, Y_CALCADA - 13, 3, 12); Rm("#83502a", px + 5, Y_CALCADA - 13, 3, 12); Rm(OURO, px + 7, Y_CALCADA - 7, 1, 1);
    // janelas
    for (const wx of [x0 + 5, x0 + 31]) {
      Rm(OL, wx - 1, Y_PAREDE + 14, 11, 10); Rm("#ffffff", wx, Y_PAREDE + 15, 9, 8); Rm("#5aa7e0", wx + 1, Y_PAREDE + 16, 7, 6); Rm("#9fd4f5", wx + 1, Y_PAREDE + 16, 2, 2); Rm("#ffffff", wx + 4, Y_PAREDE + 15, 1, 8); Rm(escurece(par, 0.6), wx - 1, Y_PAREDE + 24, 11, 1);
    }
    // detalhes de cada loja
    if (k === 0) { for (const cxx of [x0 + 3, x0 + 40]) { Rm("#d8d8e0", cxx, Y_PAREDE + 12, 2, Y_CALCADA - Y_PAREDE - 12); Rm("#ffffff", cxx, Y_PAREDE + 12, 1, Y_CALCADA - Y_PAREDE - 12); } Rm(OURO, x0 + 21, Y_TELHADO + 8, 3, 3); }
    if (k === 1 || k === 2) { // toldo listrado sobre as janelas
      const c1 = k === 1 ? "#e23b4a" : "#3f9b4f";
      for (const wx of [x0 + 4, x0 + 30]) { for (let i = 0; i < 11; i++) Rm(i % 2 ? "#ffffff" : c1, wx + i, Y_PAREDE + 11, 1, 3); Rm(escurece(c1, 0.7), wx, Y_PAREDE + 14, 11, 1); }
    }
    if (k === 2) { // caixotes de fruta na calçada
      for (const [bx, cor] of [[x0 + 3, "#e23b4a"], [x0 + 33, "#ffb02e"]]) { Rm(OL, bx - 1, Y_CALCADA - 1, 11, 7); Rm("#a8743e", bx, Y_CALCADA, 9, 5); Rm("#7a4a2a", bx, Y_CALCADA + 2, 9, 1); for (let i = 0; i < 4; i++) Rm(cor, bx + 1 + i * 2, Y_CALCADA - 1, 2, 2); }
    }
  }
  // calçada de pedra
  Rm("#cfc6b4", 0, Y_CALCADA, LW, Y_PRACA - Y_CALCADA);
  for (let x = 0; x < LW; x += 9) Rm("#b9b09e", x, Y_CALCADA, 1, Y_PRACA - Y_CALCADA);
  Rm("#b9b09e", 0, Y_CALCADA + 8, LW, 1); Rm("#9d947f", 0, Y_PRACA - 2, LW, 2);
  // praça
  Rm("#e2d3ae", 0, Y_PRACA, LW, Y_GRAMA - Y_PRACA);
  for (let y = Y_PRACA; y < Y_GRAMA; y += 8) for (let x = ((y - Y_PRACA) / 8) % 2 ? 0 : 8; x < LW; x += 16) Rm("#d6c59c", x, y, 8, 8);
  for (let i = 0; i < 60; i++) Rm("#cbb88d", Math.floor(r() * LW), Y_PRACA + Math.floor(r() * (Y_GRAMA - Y_PRACA)), 1, 1);
  // postes
  for (const lx of [5, 129]) { Rm(OL, lx - 1, Y_PRACA + 4, 3, 32); Rm("#3a3f5a", lx, Y_PRACA + 5, 1, 31); Rm(OL, lx - 3, Y_PRACA + 1, 7, 5); Rm("#ffe7a0", lx - 2, Y_PRACA + 2, 5, 3); Rm(OL, lx - 2, Y_PRACA + 36, 5, 2); }
  // grama, flores e cerca
  Rm("#5aa04a", 0, Y_GRAMA, LW, LH - Y_GRAMA); Rm("#3f7f37", 0, Y_GRAMA, LW, 2);
  for (let i = 0; i < 90; i++) { const x = Math.floor(r() * LW), y = Y_GRAMA + 3 + Math.floor(r() * (LH - Y_GRAMA - 3)); Rm("#4a8f3d", x, y, 1, 2); Rm("#6cb85a", x + 1, y, 1, 1); }
  for (let i = 0; i < 22; i++) { const x = Math.floor(r() * LW), y = Y_GRAMA + 5 + Math.floor(r() * 60); const cor = ["#ffffff", "#ffd84a", "#ff7aa8", "#b46be0"][i % 4]; Rm(cor, x, y, 1, 1); Rm(cor, x - 1, y + 1, 1, 1); Rm(cor, x + 1, y + 1, 1, 1); Rm(cor, x, y + 2, 1, 1); Rm("#ffb02e", x, y + 1, 1, 1); }
  for (let x = 0; x < LW; x += 6) { Rm(OL, x, Y_GRAMA + 48, 3, 12); Rm("#f2e2b8", x + 1, Y_GRAMA + 49, 1, 10); }
  Rm(OL, 0, Y_GRAMA + 51, LW, 3); Rm("#f2e2b8", 0, Y_GRAMA + 52, LW, 1);
}

// ---------- estado no tempo ----------
function telaEm(t) { const e = ult("tela", t); return e || { valor: "titulo", t: 0 }; }
function posicao(id, t) {
  const p = PERS[id]; let x = p.x, anda = false;
  for (const e of evs("anda", e => e.quem === id)) {
    if (t < e.t) break;
    const d = e.dura || 1, k = (t - e.t) / d;
    if (k < 1) { x = x + (e.x - x) * k; anda = true; break; }
    x = e.x;
  }
  return { x, y: p.y ?? Y_PE, anda };
}
function exprEm(id, t) { const e = ult("expr", t, e => e.quem === id); return e ? e.expr : "neutro"; }
function falandoEm(id, t) { return L.falas.some(f => f.quem === id && t >= f.t0 && t <= f.t1); }
function puloEm(id, t) {
  const e = ult("pula", t, e => e.quem === id); if (!e) return 0;
  const k = t - e.t; if (k > (e.dura || 1)) return 0;
  return Math.round(Math.abs(Math.sin(k * Math.PI / 0.45)) * 5);
}
function valorOuro(t) {
  const mud = [];
  for (const e of EV) { if (e.tipo === "ouro") mud.push([e.t + 0.3, e.valor]); if (e.tipo === "ataque" && e.valor != null) mud.push([e.t + 0.35, e.valor]); }
  let v = C.hud.ouro, ant = v;
  for (const [tm, val] of mud) { if (t < tm) break; ant = v; v = val; if (t < tm + 0.6) return ant + (v - ant) * easeOut((t - tm) / 0.6); }
  return v;
}
function hudValor(campo, t, base) { const e = ult(campo, t); return e ? e.valor : base; }
function nivelDe(id, t) { if (id === C.hud.quem) { const e = ult("nivel", t); if (e) return e.valor; } return PERS[id].nivel; }
function tremor(t) {
  let a = 0;
  for (const e of EV) {
    if (e.t > t) break;
    if (e.tipo === "alarme" && t - e.t < 0.7) a = Math.max(a, 18 * (1 - (t - e.t) / 0.7));
    if (e.tipo === "ataque" && t - e.t > 0.33 && t - e.t < 0.65) a = Math.max(a, (e.bloqueado ? 10 : 22) * (1 - (t - e.t - 0.33) / 0.32));
  }
  if (!a) return [0, 0];
  const r = rng(Math.floor(t * 30) + 7); return [Math.round((r() * 2 - 1) * a / 8) * 8, Math.round((r() * 2 - 1) * a / 8) * 8];
}

// ---------- caixa de diálogo: páginas com a fala inteira, máquina de escrever ----------
const CAIXA = { x: 36, y: 1290, w: 1008, h: 320 }, TAM = 58, ENTRE = 78;
function paginar() {
  PAGINAS = L.falas.map(f => {
    const comRetrato = f.quem && PERS[f.quem];
    const x0 = CAIXA.x + (comRetrato ? 290 : 60), lim = CAIXA.x + CAIXA.w - 60 - x0;
    cx.font = fonte({ tam: TAM, peso: 600 });
    const esp = cx.measureText(" ").width, pags = []; let linhas = [[]], lx = 0;
    for (const p of f.palavras || []) {
      const w = cx.measureText(p.w).width;
      if (lx > 0 && lx + w > lim) { if (linhas.length === 3) { pags.push(linhas); linhas = [[]]; } else linhas.push([]); lx = 0; }
      linhas[linhas.length - 1].push({ ...p, x: lx, larg: w }); lx += w + esp;
    }
    pags.push(linhas);
    return { fala: f, x0, pags: pags.map(ls => ({ linhas: ls, t0: ls[0][0].t0, t1: ls[ls.length - 1].slice(-1)[0].t1 })) };
  });
}
function caixaDialogo(t) {
  let k = -1; for (let i = 0; i < L.falas.length; i++) if (L.falas[i].t0 - 0.05 <= t) k = i;
  if (k < 0) return;
  const pg = PAGINAS[k], f = pg.fala, quem = f.quem && PERS[f.quem];
  // abre com um degrau na primeira fala
  const abre = passo((t - L.falas[0].t0 + 0.1) / 0.25, 4); if (abre <= 0) return;
  const { x, y, w, h } = CAIXA; const hh = Math.round(h * abre);
  janela(x, y + (h - hh) / 2, w, hh);
  if (abre < 1) return;
  // aba com o nome de quem fala
  const nome = quem ? quem.nome : "NARRADOR", cor = quem ? (quem.lenda ? OURO : AZUL) : "#b9c2e6";
  const lw = larg(nome, { f: "P2", tam: 26 }) + 56;
  janela(x + 28, y - 62, lw, 70, { fundo: "#3a2a6e", fundo2: "#241a4a" });
  txt(nome, x + 28 + 28, y - 16, { f: "P2", tam: 26, cor, sd: 3 });
  if (quem) {
    janela(x + 34, y + 40, 220, 220, { fundo: "#4a5aa0", fundo2: "#2a356e" });
    retrato(quem.ap, x + 50, y + 56, 188, { t, expr: exprEm(quem.id, t), falando: t <= f.t1, seed: 1 });
  }
  // página atual
  let pi = 0; for (let i = 0; i < pg.pags.length; i++) if (pg.pags[i].t0 - 0.02 <= t) pi = i;
  const pag = pg.pags[pi];
  cx.font = fonte({ tam: TAM, peso: 600 }); cx.textAlign = "left"; cx.textBaseline = "alphabetic";
  pag.linhas.forEach((ln, j) => {
    const by = y + 96 + j * ENTRE;
    for (const p of ln) {
      if (t < p.t0) continue;
      const n = Math.max(1, Math.ceil(p.w.length * clamp((t - p.t0) / Math.max(0.05, (p.t1 - p.t0) * 0.6))));
      const s = p.w.slice(0, n);
      cx.fillStyle = "rgba(5,6,16,.9)"; cx.fillText(s, pg.x0 + p.x + 4, by + 4);
      cx.fillStyle = p.hl ? AMARELO : BRANCO; cx.fillText(s, pg.x0 + p.x, by);
    }
  });
  // ▼ piscando quando a página acabou
  const fimPag = pi < pg.pags.length - 1 ? pg.pags[pi + 1].t0 : f.t1;
  if (t > pag.t1 + 0.05 && Math.floor(t * 3) % 2 === 0 && (pi < pg.pags.length - 1 || k < L.falas.length - 1)) seta(x + w - 80, y + h - 52 + (Math.floor(t * 6) % 2) * 4, 5, AMARELO, "baixo");
  void fimPag;
}

// ---------- HUD ----------
function hud(t) {
  const h = C.hud, eu = PERS[h.quem];
  janela(24, 112, 1032, 188);
  janela(44, 132, 148, 148, { fundo: "#4a5aa0", fundo2: "#2a356e", b: 4 });
  retrato(eu.ap, 52, 140, 132, { t, expr: exprEm(eu.id, t), seed: 2 });
  const nv = nivelDe(eu.id, t);
  txt(eu.nome, 218, 182, { f: "P2", tam: 34 });
  const bx = 218 + larg(eu.nome, { f: "P2", tam: 34 }) + 20;
  const sobe = ult("nivel", t); const pisca = sobe && t - sobe.t < 1.2 && Math.floor(t * 8) % 2 === 0;
  cx.fillStyle = pisca ? "#ffffff" : OURO; chanfro(bx, 148, larg("LV " + nv, { f: "P2", tam: 24 }) + 24, 40, 4);
  txt("LV " + nv, bx + 12, 180, { f: "P2", tam: 24, cor: OL, sombra: false });
  txt(eu.classe, bx + larg("LV " + nv, { f: "P2", tam: 24 }) + 44, 180, { tam: 34, peso: 600, cor: "#b9c2e6" });
  // ouro: barra em segmentos e valor
  const ouro = valorOuro(t), max = eu.batalha?.max || 2000;
  txt("OURO", 218, 250, { f: "P2", tam: 20, cor: OURO, sd: 2 });
  barra(320, 226, 320, 30, ouro / max, OURO, 10);
  txt(fmt(ouro), 664, 254, { f: "P2", tam: 24, sd: 3 });
  // dia e xp à direita
  const dia = hudValor("dia", t, h.dia), xp = hudValor("xp", t, h.xp);
  const wd = larg("DIA " + dia, { f: "P2", tam: 30 });
  icone("sol", 1028 - wd - 56, 142, 4);
  txt("DIA " + dia, 1028, 182, { f: "P2", tam: 30, al: "right" });
  txt("XP", 888, 252, { f: "P2", tam: 20, cor: "#7cf09a", sd: 2 });
  barra(938, 230, 90, 24, xp / (h.xpMax || 100), "#3fbf5f", 4);
}
function barra(x, y, w, h, k, cor, n) {
  cx.fillStyle = OL; cx.fillRect(x - 4, y - 4, w + 8, h + 8);
  cx.fillStyle = "#2a2f55"; cx.fillRect(x, y, w, h);
  const seg = w / n, cheios = k * n;
  for (let i = 0; i < n; i++) {
    const q = clamp(cheios - i); if (q <= 0) continue;
    cx.fillStyle = cor; cx.fillRect(Math.round(x + i * seg + 2), y + 2, Math.round((seg - 4) * q), h - 4);
    cx.fillStyle = "rgba(255,255,255,.35)"; cx.fillRect(Math.round(x + i * seg + 2), y + 2, Math.round((seg - 4) * q), 4);
  }
}

// ---------- placas de nível (alta), emotes e efeitos do mundo ----------
function placa(p, x, y, t, k, escala = 1) {
  // x, y em alta: centro e base da placa
  const nv = nivelDe(p.id, t), lv = "LV " + nv, s = escala;
  const tn = 34 * s, tc = 25 * s, tl = 22 * s;
  const wn = Math.max(larg(p.nome, { tam: tn }), larg(p.classe, { tam: tc, peso: 600 }));
  const wb = larg(lv, { f: "P2", tam: tl }) + 20 * s, w = Math.round(wb + wn + 40 * s), h = Math.round(80 * s);
  const pop = back(k); if (pop <= 0.01) return;
  cx.save(); cx.translate(x, y); cx.scale(pop, pop); cx.translate(-x, -y);
  const x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
  const borda = p.lenda ? OURO : p.npc ? "#b9c2e6" : BRANCO;
  cx.fillStyle = "rgba(0,0,0,.4)"; chanfro(x0 + 6, y0 + 8, w, h, 8);
  cx.fillStyle = borda; chanfro(x0, y0, w, h, 8);
  cx.fillStyle = p.lenda ? "#3a2a10" : "#1b2150"; chanfro(x0 + 4, y0 + 4, w - 8, h - 8, 6);
  const cb = p.lenda ? OURO : p.npc ? "#6b7bb8" : AZUL;
  cx.fillStyle = cb; chanfro(x0 + 10 * s, y0 + 10 * s, wb, h - 20 * s, 4);
  txt(lv, x0 + 10 * s + wb / 2, y0 + h / 2 + tl / 2, { f: "P2", tam: tl, al: "center", cor: OL, sombra: false });
  txt(p.nome, x0 + wb + 22 * s, y0 + 38 * s, { tam: tn, cor: p.lenda ? OURO : BRANCO, sd: 3 });
  txt(p.classe, x0 + wb + 22 * s, y0 + 66 * s, { tam: tc, peso: 600, cor: p.lenda ? "#ffe9a8" : "#b9c2e6", sd: 2 });
  // seta para baixo, apontando a cabeça
  cx.fillStyle = borda; cx.fillRect(x - 8, y - 2, 16, 4); cx.fillRect(x - 4, y + 2, 8, 4);
  cx.restore();
}
function emote(tipo, x, y, k) {
  // balãozinho em pixel ao lado da cabeça (mundo pequeno)
  const sube = Math.round((1 - easeOut(k * 4)) * 3);
  const X = Math.round(x), Y = Math.round(y + sube);
  R(OL, X, Y, 11, 10); R("#ffffff", X + 1, Y + 1, 9, 8); R(OL, X + 1, Y + 10, 2, 2); R("#ffffff", X + 2, Y + 9, 1, 1);
  if (tipo === "!") { R(VERMELHO, X + 5, Y + 2, 1, 4); R(VERMELHO, X + 5, Y + 7, 1, 1); }
  else if (tipo === "?") { R(AZUL, X + 4, Y + 2, 3, 1); R(AZUL, X + 6, Y + 3, 1, 2); R(AZUL, X + 5, Y + 5, 1, 1); R(AZUL, X + 5, Y + 7, 1, 1); }
  else if (tipo === "...") { const n = 1 + Math.floor(k * 9) % 3; for (let i = 0; i < n; i++) R(OL, X + 2 + i * 3, Y + 6, 1, 1); }
  else if (tipo === "nota") { R("#b46be0", X + 4, Y + 6, 2, 2); R("#b46be0", X + 5, Y + 2, 1, 5); R("#b46be0", X + 6, Y + 2, 2, 1); }
  else { R(VERMELHO, X + 3, Y + 3, 2, 3); R(VERMELHO, X + 6, Y + 3, 2, 3); R(VERMELHO, X + 4, Y + 5, 3, 2); R(VERMELHO, X + 5, Y + 7, 1, 1); }
}
function brilhos(x, y, t, n, cor, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const fase = (t * 1.6 + r()) % 1, px = x + (r() * 2 - 1) * 12, py = y - r() * 26 - fase * 8;
    const s = fase < 0.5 ? 1 : 0; R(cor, px, py, 1, 1); if (s) { R(cor, px - 1, py, 1, 1); R(cor, px + 1, py, 1, 1); R(cor, px, py - 1, 1, 1); R(cor, px, py + 1, 1, 1); }
  }
}

// ---------- telas ----------
function mundo(t, o = {}) {
  g.drawImage(MAPA, 0, 0);
  // flores balançando: 2 quadros
  if (Math.floor(t * 2) % 2) for (const [x, y] of [[12, 172], [60, 178], [100, 170], [124, 185]]) R("#ffd84a", x, y, 1, 1);
  const vivos = C.personagens.map(p => ({ p, ...posicao(p.id, t) })).filter(q => q.x > -12 && q.x < LW + 12).sort((a, b) => a.y - b.y);
  for (const q of vivos) {
    const p = q.p, e = ult("brilho", t, e => e.quem === p.id);
    if (p.lenda && e) brilhos(q.x, q.y, t, 7, OURO, 5);
    boneco(p.ap, q.x, q.y, { t, anda: q.anda, frame: Math.floor(t * 6) % 2, expr: exprEm(p.id, t), falando: falandoEm(p.id, t), pulo: puloEm(p.id, t), seed: p.seed });
  }
  // moedas caindo no Léo
  for (const e of evs("ouro", e => t >= e.t && t < e.t + 1.4)) {
    const q = posicao(e.quem, t), r = rng(3);
    for (let i = 0; i < 14; i++) {
      const d = i * 0.04, k = clamp((t - e.t - d) / 0.55); if (k <= 0 || k >= 1) continue;
      const sx = q.x + (r() * 2 - 1) * 30, sy = 40 + r() * 10;
      const x = sx + (q.x - sx) * k, y = sy + (q.y - 16 - sy) * k * k;
      R(OL, x - 1, y - 1, 4, 4); R(OURO, x, y, 2, 2); R("#ffffff", x, y, 1, 1);
    }
  }
  // emotes
  for (const e of evs("emote", e => t >= e.t && t < e.t + (e.dura || 1))) {
    const q = posicao(e.quem, t); emote(e.emote, q.x + 8, q.y - 33 - puloEm(e.quem, t), (t - e.t) / (e.dura || 1));
  }
  // alarme: o céu fica vermelho
  const al = ult("alarme", t); const tAl = al ? t - al.t : 99;
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  if (tAl < 3) { cx.fillStyle = `rgba(200,20,40,${(Math.floor(tAl * 6) % 2 ? 0.28 : 0.14) * clamp(1 - (tAl - 2) / 1)})`; cx.fillRect(0, 0, W, H); }
  // nomes das lojas nas placas de madeira
  (C.predios || []).forEach((p, k) => txt(p.nome, k * 360 + 180, Y_PAREDE * P + 62, { f: "P2", tam: p.nome.length > 6 ? 20 : 24, al: "center", cor: "#fff3cf", sd: 3 }));
  if (o.semPlacas) return;
  // placas de nível
  const pl = ult("placas", t);
  if (pl) {
    let ordem = 0;
    for (const q of vivos) {
      const p = q.p; const k = (t - pl.t - (ordem++) * 0.12) / 0.3;
      const fora = p.x < -10 || p.x > LW + 10, entrou = evs("anda", e => e.quem === p.id)[0];
      const kk = fora ? (entrou ? (t - entrou.t) / 0.3 : 0) : k;
      if (p.npc && t > L.falas[1].t0) continue; // os figurantes saem de cena depois da abertura
      placa(p, q.x * P, (q.y - 26 - puloEm(p.id, t)) * P, t, kk, p.npc ? 0.82 : 1);
    }
  }
  // número que sobe da cabeça ao ganhar ouro
  for (const e of evs("ouro", e => t >= e.t + 0.3 && t < e.t + 2.2)) {
    const q = posicao(e.quem, t), k = (t - e.t - 0.3) / 1.9;
    txt("+" + fmt(e.delta), q.x * P, (q.y - 40) * P - 60 - easeOut(k) * 120, { f: "P2", tam: 44, al: "center", cor: OURO, contorno: OL, sd: 4 });
  }
}
function bandeiraDia(t) {
  const e = ult("dia", t); if (!e || t - e.t > 1.7) return;
  const k = t - e.t, y = 360 + Math.round((1 - passo(k / 0.25, 5)) * -200) + (k > 1.45 ? Math.round(-passo((k - 1.45) / 0.25, 5) * 260) : 0);
  janela(330, y, 420, 150, { fundo: "#ffb02e", fundo2: "#e8742a" });
  icone("sol", 372, y + 35, 8);
  txt("DIA " + e.valor, 720, y + 102, { f: "P2", tam: 56, al: "right", cor: "#ffffff", contorno: OL, sd: 4 });
}
function ficha(t) {
  const e = ult("ficha", t); if (!e) return; const fe = ult("fecha", t); if (fe && fe.t > e.t) { if (t - fe.t > 0.2) return; }
  const fechando = fe && fe.t > e.t ? 1 - passo((t - fe.t) / 0.2, 4) : 1;
  const abre = passo((t - e.t) / 0.25, 5) * fechando; if (abre <= 0) return;
  const p = PERS[e.quem], x = 60, w = 960, h0 = 860, y0 = 340, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h);
  if (abre < 1) return;
  txt("STATUS", x + w / 2, y0 + 70, { f: "P2", tam: 30, al: "center", cor: "#b9c2e6", sd: 3 });
  janela(x + 50, y0 + 100, 260, 260, { fundo: "#4a5aa0", fundo2: "#2a356e" });
  retrato(p.ap, x + 66, y0 + 116, 228, { t, expr: exprEm(p.id, t), seed: 3 });
  txt(p.nome, x + 350, y0 + 170, { f: "P2", tam: 52 });
  cx.fillStyle = OURO; chanfro(x + 350, y0 + 205, 150, 52, 4); txt("LV " + nivelDe(p.id, t), x + 425, y0 + 244, { f: "P2", tam: 28, al: "center", cor: OL, sombra: false });
  txt(p.classe, x + 520, y0 + 248, { tam: 46, peso: 700, cor: "#ff9a6b" });
  txt("CLASSE", x + 520, y0 + 200, { f: "P2", tam: 16, cor: "#8a94c8", sd: 2 });
  const al = ult("alerta", t, a => a.t >= e.t);
  (e.atributos || []).forEach(([nome, v, mx = 10], i) => {
    const y = y0 + 400 + i * 84, k = clamp((t - e.t - 0.3 - i * 0.18) / 0.4);
    const alerta = al && al.linha === i, pisca = alerta && Math.floor((t - al.t) * 6) % 2 === 0;
    const dx = alerta && t - al.t < 0.4 ? Math.round(Math.sin((t - al.t) * 60) * 8) : 0;
    if (alerta) { cx.fillStyle = pisca ? "rgba(255,77,94,.35)" : "rgba(255,77,94,.15)"; cx.fillRect(x + 36, y - 52, w - 72, 78); }
    txt(nome, x + 60 + dx, y, { tam: 46, cor: alerta ? "#ffb3bb" : BRANCO });
    barra(x + 400 + dx, y - 34, 400, 36, (v / mx) * k, alerta ? VERMELHO : v >= 7 ? "#3fbf5f" : v >= 3 ? OURO : VERMELHO, 10);
    txt(String(Math.round(v * k)), x + 880 + dx, y, { f: "P2", tam: 36, al: "right", cor: alerta ? VERMELHO : BRANCO });
    if (alerta && t > al.t) { txt("!", x + 905, y, { f: "P2", tam: 40, cor: VERMELHO, contorno: OL, sd: 3 }); }
  });
  if (e.habilidade) {
    const y = y0 + 400 + (e.atributos || []).length * 84 + 6;
    cx.fillStyle = "rgba(180,107,224,.25)"; cx.fillRect(x + 36, y - 10, w - 72, 74);
    icone("estrela", x + 60, y + 2, 5);
    txt("ESPECIAL:", x + 130, y + 44, { f: "P2", tam: 20, cor: "#d9b3ff", sd: 2 });
    txt(e.habilidade, x + 330, y + 46, { tam: 42, cor: "#ffffff" });
  }
}
function itemCarta(t) {
  const e = ult("item", t); if (!e || t - e.t > (e.dura || 3)) return;
  const k = t - e.t, fim = (e.dura || 3) - k; const abre = passo(k / 0.25, 5) * (fim < 0.2 ? passo(fim / 0.2, 4) : 1);
  if (abre <= 0) return;
  const x = 120, w = 840, y0 = 350, h0 = 500, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h, { borda: OURO, fundo: "#2a3a7e", fundo2: "#151d4a" });
  if (abre < 1) return;
  // raios atrás do ícone
  cx.save(); cx.translate(x + w / 2, y0 + 170); cx.rotate(k * 0.6);
  for (let i = 0; i < 12; i++) { cx.rotate(Math.PI / 6); cx.fillStyle = "rgba(255,216,74,.16)"; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-24, -170); cx.lineTo(24, -170); cx.fill(); }
  cx.restore();
  janela(x + w / 2 - 150, y0 - 30, 300, 66, { borda: OURO, fundo: "#e8962a", fundo2: "#c06a1a", b: 4 });
  txt("ITEM RARO", x + w / 2, y0 + 16, { f: "P2", tam: 26, al: "center", cor: "#ffffff", sd: 3 });
  const bob = Math.round(Math.sin(k * 4) * 2) * 4;
  icone("escudo", x + w / 2 - iconeL("escudo", 16) / 2, y0 + 70 + bob, 16);
  txt(e.nome, x + w / 2, y0 + 340, { f: "P2", tam: 34, al: "center", cor: OURO, sd: 4 });
  (e.linhas || []).forEach((s, i) => { icone("check", x + 150, y0 + 378 + i * 56, 5); txt(s, x + 210, y0 + 410 + i * 56, { tam: 40, peso: 600 }); });
}

// batalha
const LAYOUT = { 4: { aluguel: [26, 104], cartao: [67, 92], d1: [104, 104], d2: [123, 100] }, 1: {} };
function posInimigo(id, n, idx) {
  const L4 = LAYOUT[4][id]; if (n === 4 && L4) return L4;
  if (n === 1) return [67, 96];
  return [20 + idx * (95 / Math.max(1, n - 1)), 102];
}
function batalha(t, te) {
  // fundo: céu do fim de tarde, prédios ao longe, chão de pedra
  const gr = g.createLinearGradient(0, 0, 0, 80); gr.addColorStop(0, "#1b1440"); gr.addColorStop(0.6, "#5a2a6e"); gr.addColorStop(1, "#c8506a");
  g.fillStyle = gr; g.fillRect(0, 0, LW, 80);
  const r = rng(4);
  for (let i = 0; i < 30; i++) R(Math.floor(t * 2 + i) % 5 ? "#ffffff" : "#8a94c8", Math.floor(r() * LW), Math.floor(r() * 40), 1, 1);
  for (let x = 0, k = 0; x < LW; k++) { const w = 8 + Math.floor(r() * 10), h = 14 + Math.floor(r() * 26); R("#2a1a40", x, 80 - h, w, h); for (let j = 0; j < 6; j++) if (r() < .6) R("#ffcc66", x + 2 + Math.floor(r() * (w - 4)), 80 - h + 3 + Math.floor(r() * (h - 6)), 1, 1); x += w + 1; }
  R("#3a2f4a", 0, 80, LW, 30); for (let y = 82; y < 110; y += 6) R("#463a58", 0, y, LW, 1);
  for (let x = -60; x < LW + 60; x += 14) { g.strokeStyle = "#463a58"; g.beginPath(); g.moveTo(67 + (x - 67) * 0.3, 80); g.lineTo(x, 110); g.stroke(); }
  R(ESCURO, 0, 110, LW, LH - 110); for (let y = 112; y < LH; y += 4) R("#10132a", 0, y, LW, 1);
  // inimigos
  const ids = te.inimigos || [], n = ids.length;
  const tags = [];
  ids.forEach((id, i) => {
    const m = MONS[id]; const [mx, my] = posInimigo(id, n, i);
    const nasce = te.t + 0.35 + i * 0.12; if (t < nasce) return;
    const fg = ult("foge", t, f => (f.quem === id || f.quem === "todos") && f.t >= te.t);
    let dx = 0, dy = 0, branco = false;
    if (fg) { const k = (t - fg.t) / 0.6; if (k >= 1) return; dy = -Math.round(passo(k, 6) * 40); dx = (mx < 67 ? -1 : 1) * Math.round(passo(k, 6) * 50); }
    const kn = (t - nasce) / 0.3; if (kn < 1) { dy += Math.round((1 - passo(kn, 4)) * 16); branco = Math.floor(kn * 6) % 2 === 0; }
    const at = ult("ataque", t, a => a.quem === id && a.t >= te.t);
    if (at) {
      const k = t - at.t;
      if (k < 0.3) { dy -= Math.round(passo(k / 0.3, 3) * 4); branco = branco || (k > 0.18 && Math.floor(k * 20) % 2 === 0); }
      else if (k < 0.45) dy += Math.round(passo((k - 0.3) / 0.15, 3) * 14);
      else if (k < 0.8) dy += at.bloqueado ? -Math.round((1 - passo((k - 0.45) / 0.35, 4)) * 10) : Math.round((1 - passo((k - 0.45) / 0.35, 4)) * 14);
      if (at.bloqueado && k > 0.35 && k < 1.1) branco = branco || Math.floor(k * 14) % 2 === 0;
    }
    const flutua = m.tipo === "cartao" ? Math.round(Math.sin(t * 3 + i) * 1.5) - 6 : (m.tipo === "sacola" ? -Math.abs(Math.round(Math.sin(t * 5 + i) * 2)) : 0);
    monstro(m, mx + dx, my + dy + flutua, t, { branco, chao: my + (fg ? -999 : 0) });
    tags.push({ m, x: mx + dx, top: my + dy + flutua + topoMonstro(m), id, k: clamp((t - nasce - 0.2) / 0.25) });
  });
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  // etiquetas dos inimigos (mesmo nome = uma etiqueta só)
  const grupos = {};
  for (const q of tags) (grupos[q.m.nome] = grupos[q.m.nome] || []).push(q);
  for (const nome in grupos) {
    const gq = grupos[nome], m = gq[0].m, x = gq.reduce((s, q) => s + q.x, 0) / gq.length, top = Math.min(...gq.map(q => q.top));
    const rot = nome + (gq.length > 1 ? " x" + gq.length : "");
    tagInimigo(rot, m, x * P, top * P - 18, gq[0].k);
  }
  // janelas: grupo e comandos
  const heroi = PERS[te.heroi], hb = heroi.batalha || {};
  janela(24, 860, 616, 370);
  janela(40 + 12, 880 + 12, 196, 196, { fundo: "#4a5aa0", fundo2: "#2a356e", b: 4 });
  const atq = ult("ataque", t, a => a.t >= te.t);
  const ferido = atq && !atq.bloqueado && t - atq.t > 0.35 && t - atq.t < 0.9;
  retrato(heroi.ap, 60 + 12, 900 + 12, 164, { t, expr: ferido ? "choque" : exprEm(heroi.id, t), seed: 4 });
  if (ferido && Math.floor((t - atq.t) * 16) % 2 === 0) { cx.fillStyle = "rgba(255,60,80,.45)"; cx.fillRect(64, 904, 180, 180); }
  txt(heroi.nome, 276, 946, { f: "P2", tam: heroi.nome.length > 6 ? 28 : 34 });
  cx.fillStyle = heroi.lenda ? OURO : AZUL; chanfro(276, 968, larg("LV " + nivelDe(heroi.id, t), { f: "P2", tam: 22 }) + 24, 40, 4);
  txt("LV " + nivelDe(heroi.id, t), 288, 999, { f: "P2", tam: 22, cor: OL, sombra: false });
  txt(heroi.classe, 276, 1056, { tam: 34, peso: 600, cor: heroi.lenda ? "#ffe9a8" : "#b9c2e6" });
  const vb = hb.cheio ? 1 : valorOuro(t) / (hb.max || 2000);
  txt(hb.barra || "OURO", 60, 1142, { f: "P2", tam: 22, cor: hb.cor || OURO, sd: 2 });
  barra(220, 1116, 380, 34, vb, (!hb.cheio && vb < 0.3) ? VERMELHO : (hb.cor || OURO), 12);
  txt(hb.texto || fmt(valorOuro(t)), 600, 1196, { f: "P2", tam: 26, al: "right", cor: (!hb.cheio && vb < 0.3) ? "#ff9aa4" : BRANCO });
  // comandos
  janela(656, 860, 400, 370);
  const ops = ["LUTAR", "ESCUDO", "ITEM", "FUGIR"], cur = ult("cursor", t, c => c.t >= te.t);
  const sel = cur ? cur.opcao : 0;
  ops.forEach((s, i) => {
    const y = 940 + i * 76, bloqueada = i === 1 && !hb.escudo;
    const nega = cur && cur.nega && i === 1 && t - cur.t > 0.3 && t - cur.t < 1.6;
    const dx = nega && t - cur.t < 0.7 ? Math.round(Math.sin((t - cur.t) * 50) * 10) : 0;
    if (nega) {
      cx.fillStyle = Math.floor((t - cur.t) * 8) % 2 ? "rgba(255,77,94,.55)" : "rgba(255,77,94,.3)"; cx.fillRect(676, y - 50, 360, 70);
      txt("SEM RESERVA", 740 + dx, y - 4, { f: "P2", tam: 26, cor: "#ffffff", sd: 3 });
      return;
    }
    txt(s, 740 + dx, y, { f: "P2", tam: 32, cor: bloqueada ? "#5a6090" : (i === sel ? AMARELO : BRANCO) });
    if (bloqueada) { cx.fillStyle = "#5a6090"; cx.fillRect(736, y - 16, larg(s, { f: "P2", tam: 32 }) + 8, 5); }
  });
  if (Math.floor(t * 4) % 2 === 0 || (cur && t - cur.t < 0.5)) seta(690, 940 + sel * 76 - 30, 5, AMARELO);
  // escudo do herói
  const es = ult("escudo", t, e => e.t >= te.t);
  if (es && t - es.t < (es.dura || 2)) escudoHex(150, 990, t - es.t, es.dura || 2, atq && atq.bloqueado ? t - atq.t - 0.35 : -1);
  // golpes: corte, dano, moedas
  for (const a of evs("ataque", a => a.t >= te.t && t >= a.t + 0.35 && t < a.t + 2.2)) {
    const k = t - a.t - 0.35;
    if (!a.bloqueado && k < 0.25) corte(150, 990, k / 0.25);
    const dano = a.bloqueado ? "BLOQUEADO!" : "-" + Math.round(a.dano).toLocaleString("pt-BR");
    const pulo = k < 0.35 ? Math.round(Math.sin(k / 0.35 * Math.PI) * 50) : 0;
    const sobe = k > 1.2 ? (k - 1.2) * 80 : 0, alfa = k > 1.5 ? clamp(1 - (k - 1.5) / 0.35) : 1;
    cx.globalAlpha = alfa;
    txt(dano, a.bloqueado ? 330 : 152, (a.bloqueado ? 860 : 1012) - pulo - sobe, { f: "P2", tam: a.bloqueado ? 46 : 52, al: "center", cor: a.bloqueado ? "#9fe0ff" : "#ff6b7a", contorno: OL, sd: 5 });
    cx.globalAlpha = 1;
    if (!a.bloqueado) {
      const ix = ids.indexOf(a.quem), [mx, my] = posInimigo(a.quem, n, ix), r2 = rng(9);
      for (let i = 0; i < 10; i++) {
        const kk = clamp((k - 0.1 - i * 0.04) / 0.6); if (kk <= 0 || kk >= 1) continue;
        const sx = 150 + (r2() * 2 - 1) * 70, sy = 990 + (r2() * 2 - 1) * 40, ex = mx * P, ey = (my - 12) * P;
        const x = sx + (ex - sx) * kk, y = sy + (ey - sy) * kk - Math.sin(kk * Math.PI) * 220;
        icone("moeda", Math.round(x / 4) * 4 - 16, Math.round(y / 4) * 4 - 16, 4);
      }
    }
  }
}
function tagInimigo(nome, m, x, y, k) {
  if (k <= 0) return;
  const lv = "LV " + m.nivel, wn = larg(nome, { f: "P2", tam: 24 }), wl = larg(lv, { f: "P2", tam: 20 }) + 20;
  const w = wn + wl + 44, h = 58, x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
  cx.globalAlpha = k;
  const cor = m.chefe ? VERMELHO : "#ff9a3a";
  cx.fillStyle = "rgba(0,0,0,.45)"; chanfro(x0 + 6, y0 + 6, w, h, 6);
  cx.fillStyle = cor; chanfro(x0, y0, w, h, 6); cx.fillStyle = "#2a0f1a"; chanfro(x0 + 4, y0 + 4, w - 8, h - 8, 4);
  txt(nome, x0 + 16, y0 + 42, { f: "P2", tam: 24, cor: "#ffffff", sd: 3 });
  cx.fillStyle = cor; chanfro(x0 + wn + 26, y0 + 12, wl, h - 24, 3);
  txt(lv, x0 + wn + 26 + wl / 2, y0 + 40, { f: "P2", tam: 20, al: "center", cor: OL, sombra: false });
  if (m.chefe) { janela(x - 70, y0 - 50, 140, 46, { borda: VERMELHO, fundo: "#e23b4a", fundo2: "#a01a2a", b: 3 }); txt("CHEFE", x, y0 - 16, { f: "P2", tam: 20, al: "center", cor: "#ffffff", sd: 2 }); }
  cx.globalAlpha = 1;
}
function corte(x, y, k) {
  cx.fillStyle = "#ffffff";
  for (let j = 0; j < 3; j++) {
    const kk = clamp(k * 1.4 - j * 0.15); if (kk <= 0) continue;
    for (let i = 0; i < 12 * kk; i++) cx.fillRect(Math.round(x - 110 + i * 18 + j * 30), Math.round(y - 100 + i * 16 - j * 20), 16, 16);
  }
}
function escudoHex(x, y, k, dura, impacto) {
  const ab = back(k / 0.3), fim = dura - k < 0.3 ? clamp((dura - k) / 0.3) : 1, r = 122 * ab;
  if (r <= 1) return;
  const flash = impacto >= 0 && impacto < 0.4;
  cx.save(); cx.globalAlpha = fim;
  cx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; cx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } cx.closePath();
  cx.fillStyle = flash ? "rgba(255,255,255,.5)" : "rgba(79,182,255,.22)"; cx.fill();
  cx.lineWidth = 12; cx.strokeStyle = flash ? "#ffffff" : AZUL; cx.lineJoin = "miter"; cx.stroke();
  cx.lineWidth = 4; cx.strokeStyle = "#cfeeff"; cx.stroke();
  // favo interno
  cx.globalAlpha = fim * 0.35; cx.lineWidth = 3; cx.strokeStyle = "#cfeeff";
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const hx = x + i * 52 + (j % 2 ? 26 : 0), hy = y + j * 45; if (Math.hypot(hx - x, hy - y) > r - 40) continue;
    cx.beginPath(); for (let q = 0; q < 6; q++) { const a = Math.PI / 6 + q * Math.PI / 3; cx.lineTo(hx + Math.cos(a) * 24, hy + Math.sin(a) * 24); } cx.closePath(); cx.stroke();
  }
  cx.restore();
}

function titulo(t, te) {
  const gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, "#1b1440"); gr.addColorStop(0.55, "#7a3a8e"); gr.addColorStop(1, "#ff9a5a");
  g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
  const r = rng(8);
  for (let i = 0; i < 40; i++) R(Math.floor(t * 3 + i) % 4 ? "#ffffff" : "#ffd84a", Math.floor(r() * LW), Math.floor(r() * 110), 1, 1);
  for (let x = 0; x < LW;) { const w = 8 + Math.floor(r() * 12), h = 30 + Math.floor(r() * 60); R("#2a1a40", x, 200 - h, w, h + 40); for (let j = 0; j < 10; j++) if (r() < .6) R("#ffcc66", x + 2 + Math.floor(r() * (w - 4)), 200 - h + 3 + Math.floor(r() * (h - 6)), 1, 1); x += w + 1; }
  R("#1b1030", 0, 200, LW, 40);
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  const k = t - te.t, cai = 1 - passo(k / 0.4, 6);
  const sel = C.episodio || "EPISÓDIO 1";
  txt("CIDADE", W / 2, 560 - cai * 300, { f: "P2", tam: 120, al: "center", cor: OURO, contorno: OL, sd: 8 });
  txt("RPG", W / 2, 720 - cai * 300, { f: "P2", tam: 150, al: "center", cor: "#ffffff", contorno: OL, sd: 9 });
  if (k > 0.4) {
    janela(220, 800, 640, 110, { fundo: "#e23b4a", fundo2: "#a01a2a" });
    txt(sel + ": " + (C.subtitulo || ""), W / 2, 872, { f: "P2", tam: 30, al: "center", cor: "#ffffff", sd: 3 });
  }
  if (k > 0.6 && Math.floor(t * 3) % 2 === 0) txt("APERTE START", W / 2, 1060, { f: "P2", tam: 34, al: "center", cor: BRANCO, contorno: OL, sd: 3 });
}

function levelup(t, te) {
  const k = t - te.t, p = PERS[te.quem];
  // fundo: raios girando em degraus
  g.fillStyle = "#120c30"; g.fillRect(0, 0, LW, LH);
  g.save(); g.translate(67, 100); g.rotate(Math.floor(k * 8) * 0.06);
  for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.fillStyle = i % 2 ? "#2a1e6a" : "#1c1450"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -200); g.lineTo(30, -200); g.fill(); }
  g.restore();
  // coluna de luz
  const lk = clamp(k / 0.3);
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,232,140,${0.08 * lk})`; g.fillRect(67 - 3 - i, 0, 6 + 2 * i, 150); }
  brilhos(67, 130, k, 16, "#ffffff", 6); brilhos(67, 110, k + 0.5, 10, OURO, 9);
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  const pulo = Math.round(Math.abs(Math.sin(k * Math.PI / 0.5)) * 6) * 4;
  const linhas = [["NÍVEL", te.de, te.para], ...(te.ganhos || [])];
  const hj = 40 + linhas.length * 60 + (te.habilidade ? 80 : 0) + (te.item ? 80 : 0), y0 = Math.min(905, 1212 - hj);
  spriteGrande(p.ap, W / 2, y0 - pulo, y0 < 905 ? 11 : 14, { t, expr: "feliz", acena: Math.floor(k * 4) % 2 === 0, seed: 1 });
  // LEVEL UP! em onda
  const s = "LEVEL UP!", tam = 92; cx.font = fonte({ f: "P2", tam }); const tw = cx.measureText(s).width; let x = W / 2 - tw / 2;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], wch = cx.measureText(ch).width, apar = clamp((k - i * 0.04) / 0.15);
    if (apar > 0) txt(ch, x, 470 + Math.round(Math.sin(k * 6 + i * 0.7) * 3) * 4 - (1 - apar) * 80, { f: "P2", tam, cor: i % 2 ? "#ffe066" : OURO, contorno: OL, sd: 7 });
    x += wch;
  }
  // ganhos
  if (k > 0.25) {
    janela(110, y0, 860, hj);
    linhas.forEach(([nome, a, b], i) => {
      if (k < 0.35 + i * 0.25) return;
      const y = y0 + 70 + i * 60;
      txt(nome, 160, y, { f: "P2", tam: 30 });
      txt(String(a), 690, y, { f: "P2", tam: 30, al: "right", cor: "#b9c2e6" });
      seta(712, y - 28, 4, AMARELO);
      txt(String(b), 820, y, { f: "P2", tam: 34, al: "right", cor: "#7cf09a" });
      txt("+" + (b - a), 920, y, { f: "P2", tam: 22, al: "right", cor: "#7cf09a", sd: 2 });
    });
    if (te.habilidade && k > 0.35 + linhas.length * 0.25) {
      const y = y0 + 70 + linhas.length * 60 + 14;
      cx.fillStyle = Math.floor(k * 4) % 2 ? "rgba(79,182,255,.3)" : "rgba(79,182,255,.18)"; cx.fillRect(140, y - 46, 800, 68);
      icone(te.iconeHab || "escudo", 160, y - 40, 5);
      txt("NOVA HABILIDADE: " + te.habilidade, 230, y, { f: "P2", tam: 26, cor: "#9fe0ff", sd: 3 });
    }
    if (te.item && k > 0.35 + linhas.length * 0.25 + (te.habilidade ? 0.3 : 0)) {
      const y = y0 + 70 + linhas.length * 60 + (te.habilidade ? 80 : 0) + 14;
      cx.fillStyle = "rgba(255,204,51,.18)"; cx.fillRect(140, y - 46, 800, 68);
      icone("adaga", 158, y - 42, 6);
      txt("ITEM: " + te.item, 236, y, { f: "P2", tam: 26, cor: OURO, sd: 3 });
    }
  }
}

function escolha(t, te) {
  mundo(t, { semPlacas: true });
  cx.fillStyle = "rgba(8,8,24,.62)"; cx.fillRect(0, 0, W, H);
  const k = t - te.t, abre = passo(k / 0.25, 5), x = 60, w = 960, y0 = 360, h0 = 820, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h);
  if (abre < 1) return;
  txt(te.titulo, W / 2, y0 + 100, { f: "P2", tam: 42, al: "center", cor: AMARELO, sd: 4 });
  const marca = ult("marca", t, m => m.t >= te.t);
  const sel = marca ? marca.opcao : -1;
  (te.opcoes || []).forEach((o, i) => {
    const y = y0 + 170 + i * 290, ak = clamp((k - 0.3 - i * 0.3) / 0.2); if (ak <= 0) return;
    const ativo = sel === i;
    janela(x + 40, y, w - 80, 250, ativo ? { borda: AMARELO, fundo: "#3a4a9e", fundo2: "#222c6a" } : { fundo: "#222a5e", fundo2: "#161c46" });
    // número grande
    cx.fillStyle = i === 0 ? "#e8962a" : "#2f7de0"; chanfro(x + 74, y + 44, 120, 160, 8);
    txt(String(i + 1), x + 134, y + 156, { f: "P2", tam: 84, al: "center", cor: "#ffffff", sd: 5 });
    icone(o.icone, x + 226, y + 56, o.icone === "tenis" ? 9 : 8);
    txt(o.texto, x + 350, y + 112, { f: "P2", tam: o.texto.length > 13 ? 30 : 36 });
    txt(o.sub, x + 350, y + 180, { tam: 38, peso: 600, cor: "#b9c2e6" });
    if (ativo && Math.floor(t * 4) % 2 === 0) seta(x + 14, y + 100, 6, AMARELO);
  });
  if (k > 1.2) txt("COMENTA 1 OU 2", W / 2, y0 + h0 - 34, { f: "P2", tam: 30, al: "center", cor: Math.floor(t * 2) % 2 ? BRANCO : AMARELO, sd: 3 });
}

function ceuEstrelado(t, seed) {
  const gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, "#120c30"); gr.addColorStop(1, "#3a1a5a");
  g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
  const r = rng(seed); for (let i = 0; i < 60; i++) R(Math.floor(t * 2 + i) % 5 ? "#ffffff" : "#ffd84a", Math.floor(r() * LW), Math.floor(r() * LH), 1, 1);
}
function fim(t, te) {
  ceuEstrelado(t, 12);
  const p = PERS[C.hud.quem]; boneco(p.ap, 67, 150, { t, expr: "neutro", seed: 1 });
  emote("?", 75, 117, ((t - te.t) % 1.5) / 1.5);
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  const k = t - te.t, abre = passo(k / 0.25, 5);
  janela(60, 330, 960, 440 * abre); if (abre < 1) return;
  txt(te.titulo, W / 2, 440, { f: "P2", tam: 38, al: "center", cor: AMARELO, sd: 4 });
  const esc = ult("tela", t, e => e.valor === "escolha"); const ops = esc ? esc.opcoes : [];
  ops.forEach((o, i) => {
    const y = 500 + i * 110;
    cx.fillStyle = i === 0 ? "#e8962a" : "#2f7de0"; chanfro(110, y, 80, 80, 6);
    txt(String(i + 1), 150, y + 64, { f: "P2", tam: 44, al: "center", cor: "#ffffff", sd: 3 });
    txt(o.texto, 220, y + 60, { f: "P2", tam: 32 });
  });
  if (k > 0.5) {
    janela(120, 790, 840, 120, { borda: AMARELO, fundo: "#e8962a", fundo2: "#b85a10" });
    txt(te.linha, W / 2, 868, { f: "P2", tam: 30, al: "center", cor: "#ffffff", sd: 3 });
  }
}
function produto(t, te) {
  ceuEstrelado(t, 21);
  const eu = PERS[C.hud.quem], nd = C.personagens.find(p => p.lenda);
  boneco(eu.ap, 52, 150, { t, expr: "feliz", seed: 1 });
  if (nd) { boneco(nd.ap, 84, 150, { t, expr: "feliz", seed: 2 }); brilhos(84, 150, t, 6, OURO, 3); }
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  const k = t - te.t, abre = passo(k / 0.25, 5), x = 60, w = 960, y0 = 330, h0 = 700;
  janela(x, y0, w, h0 * abre, { borda: OURO, fundo: "#2a3a7e", fundo2: "#151d4a" }); if (abre < 1) return;
  janela(W / 2 - 190, y0 - 34, 380, 70, { borda: OURO, fundo: "#e8962a", fundo2: "#c06a1a", b: 4 });
  txt("NOVA MISSÃO", W / 2, y0 + 14, { f: "P2", tam: 28, al: "center", cor: "#ffffff", sd: 3 });
  txt(te.titulo, W / 2, y0 + 140, { f: "P2", tam: 56, al: "center", cor: OURO, sd: 5 });
  (te.itens || []).forEach((s, i) => {
    const y = y0 + 230 + i * 110; if (k < 0.4 + i * 0.3) return;
    icone("caixa", x + 70, y, 8);
    if (k > 0.7 + i * 0.3) icone("check", x + 78, y + 10, 7);
    txt(s, x + 160, y + 52, { f: "P2", tam: s.length > 22 ? 24 : 28 });
  });
  if (k > 1.6) {
    const pisca = Math.floor(t * 2.5) % 2 === 0;
    janela(240, y0 + 580, 600, 100, { borda: pisca ? "#ffffff" : AMARELO, fundo: pisca ? "#ffd84a" : "#ffcc33", fundo2: "#e8962a" });
    seta(290, y0 + 612, 5, OL);
    txt(te.linha, W / 2 + 20, y0 + 650, { f: "P2", tam: 36, al: "center", cor: OL, sombra: false });
  }
}

// ---------- transição em blocos ----------
function transicao(t) {
  const TR = 0.32;
  for (const e of evs("tela")) {
    const d = t - e.t; if (Math.abs(d) >= TR || e.t < 0.35) continue;
    const p = 1 - Math.abs(d) / TR; // 1 no instante da troca
    cx.fillStyle = ESCURO;
    if (e.valor === "batalha") { // faixas que fecham dos dois lados
      for (let j = 0; j < 16; j++) { const wv = Math.round(passo(p, 8) * W); if (j % 2) cx.fillRect(W - wv, j * 120, wv, 120); else cx.fillRect(0, j * 120, wv, 120); }
    } else {
      const c = 120; for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) { if ((i + j) / 23 < p * 1.12 - 0.06) cx.fillRect(i * c, j * c, c, c); }
    }
  }
}

// ---------- contrato ----------
function iniciar(l) {
  L = l; C = l.cena; EV = l.eventos.slice().sort((a, b) => a.t - b.t);
  C.personagens.forEach((p, i) => { PERS[p.id] = p; p.seed = i * 0.77; });
  C.monstros.forEach((m, i) => { MONS[m.id] = m; m.seed = i * 0.9; });
  desenhaMapa(); paginar();
}
function quadro(t) {
  const te = telaEm(t); const [sx, sy] = tremor(t);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = ESCURO; cx.fillRect(0, 0, W, H);
  cx.setTransform(1, 0, 0, 1, sx, sy);
  g.clearRect(0, 0, LW, LH);
  const v = te.valor;
  if (v === "titulo") titulo(t, te);
  else if (v === "mundo") { mundo(t); bandeiraDia(t); itemCarta(t); }
  else if (v === "batalha") batalha(t, te);
  else if (v === "levelup") levelup(t, te);
  else if (v === "escolha") escolha(t, te);
  else if (v === "fim") fim(t, te);
  else if (v === "produto") produto(t, te);
  if (v !== "titulo" && v !== "levelup") hud(t);
  if (v === "mundo") ficha(t);
  caixaDialogo(t);
  cx.setTransform(1, 0, 0, 1, 0, 0);
  transicao(t);
}
