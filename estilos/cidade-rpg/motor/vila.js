// A Vila dos Seguidores: série interativa da Cidade RPG. A população é o número real de seguidores do perfil, quem comenta
// ganha casa com o nome na porta, e o voto nos comentários decide o que a vila constrói. Carregado depois de cena.js:
// reaproveita texto, janelas, bonecos, caixa de diálogo, emotes e o cartão do produto; troca só iniciar(linha) e quadro(t).
"use strict";
const RW = 405, CHAO_V = 146; // rua: 3 telas de largura; pé dos bonecos
let VMAPA, VRUA, VCASA, VLOTES = [];
Object.assign(ICONES, {
  pao: ["..kkkkkk..", ".kooooook.", "kooyoyoyok", "kooooooook", "kmoooooomk", ".kmmmmmmk.", "..kkkkkk.."],
  bola: ["..kkkkk..", ".kwwkwwk.", "kwwkkkwwk", "kwkkkkkwk", "kkwwkwwkk", "kwwwkwwwk", "kwwkkkwwk", ".kwwwwwk.", "..kkkkk.."],
  livro: ["kkkkkkkkkk", "kbbbbbbbbk", "kbwwwwwwbk", "kbbbbbbbbk", "kbwwwwbbbk", "kbbbbbbbbk", "kwwwwwwwwk", "kkkkkkkkkk"],
  casa: ["....k....", "...krk...", "..krrrk..", ".krrrrrk.", "kkkkkkkkk", ".ktttttk.", ".ktyktyk.", ".ktykttk.", ".kkkkkkk."]
});

// ---------- estado no tempo ----------
function vTela(t) { return ult("tela", t) || EV.find(e => e.tipo === "tela"); }
function vPop(t) {
  // a primeira contagem parte de 30% (as luzes já começam com 30% acesas: o primeiro quadro não mostra uma vila vazia)
  const p0 = EV.find(e => e.tipo === "pop"); let v = p0 ? Math.round(p0.valor * 0.3) : 0, ant = v;
  for (const e of EV) {
    if (e.t > t) break; if (e.tipo !== "pop") continue;
    ant = v; v = e.valor; const d = e.dura || 0.5;
    if (t < e.t + d) return Math.round(ant + (v - ant) * clamp((t - e.t) / d));
  }
  return v;
}
function vCam(t) {
  // centro da câmera na rua: anda suave entre os eventos `camera` {x, dura}
  const cs = evs("camera"); if (!cs.length) return 67;
  let x = cs[0].x;
  for (const e of cs) {
    if (t < e.t) break;
    const d = e.dura || 0, k = d ? clamp((t - e.t) / d) : 1, s = k * k * (3 - 2 * k);
    x = x + (e.x - x) * s; if (k < 1) break;
  }
  return clamp(x - LW / 2, 0, RW - LW);
}

// ---------- cenários pré-desenhados ----------
function casaPixel(m, x0, y0, w, tel, par, seed, porta = true) {
  // casinha lateral: telhado em degraus, parede com tábuas, janela acesa, porta, chaminé
  const Rm = (c, x, y, ww = 1, h = 1) => R(c, x, y, ww, h, m), r = rng(seed);
  const hT = 18, hP = 26, yP = y0 + hT;
  Rm(OL, x0 + w - 9, y0 - 2, 6, 10); Rm("#8a5a48", x0 + w - 8, y0 - 1, 4, 9); Rm("#a8705a", x0 + w - 8, y0 - 1, 4, 1);
  for (let j = 0; j < hT; j++) { const ins = Math.round((hT - j) * 0.55); Rm(OL, x0 + ins - 1, y0 + j, w - 2 * ins + 2, 1); Rm(j % 4 === 3 ? escurece(tel, 0.8) : tel, x0 + ins, y0 + j, w - 2 * ins, 1); }
  Rm(escurece(tel, 1.3), x0 + 10, y0 + 1, w - 20, 1);
  Rm(escurece(tel, 0.55), x0 - 2, yP - 1, w + 4, 2);
  Rm(OL, x0, yP, w, hP + 1); Rm(par, x0 + 1, yP + 1, w - 2, hP - 1);
  for (let yy = yP + 4; yy < yP + hP; yy += 5) Rm(escurece(par, 0.92), x0 + 1, yy, w - 2, 1);
  const jx = x0 + 4; Rm(OL, jx - 1, yP + 5, 9, 8); Rm("#ffe7a0", jx, yP + 6, 7, 6); Rm("#ffd05a", jx + 4, yP + 6, 3, 6); Rm(OL, jx + 3, yP + 6, 1, 6); Rm(escurece(par, 0.6), jx - 1, yP + 13, 9, 1);
  if (porta) { const px = x0 + w - 13; Rm(OL, px - 1, yP + hP - 15, 10, 16); Rm("#6b3e1e", px, yP + hP - 14, 8, 15); Rm("#83502a", px + 1, yP + hP - 13, 3, 13); Rm(OURO, px + 6, yP + hP - 7, 1, 1); }
  // placa de madeira acima da porta (o nome vai em alta)
  void r;
}
function desenhaRua() {
  VRUA = document.createElement("canvas"); VRUA.width = RW; VRUA.height = LH; const m = VRUA.getContext("2d"); const r = rng(5);
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m);
  const gr = m.createLinearGradient(0, 0, 0, 100); gr.addColorStop(0, "#5ab4f0"); gr.addColorStop(1, "#bfe6ff");
  m.fillStyle = gr; m.fillRect(0, 0, RW, 100);
  for (let i = 0; i < 9; i++) { const x = r() * RW, y = 40 + r() * 20; for (const [dx, dy, w] of [[0, 2, 16], [3, 0, 9], [8, 1, 7]]) Rm("#ffffff", x + dx, y + dy, w, 3); Rm("#dceefa", x, y + 4, 16, 1); }
  // morros
  m.fillStyle = "#7cc46a"; m.beginPath(); m.moveTo(0, 92); for (let x = 0; x <= RW; x += 3) m.lineTo(x, 80 + Math.sin(x / 23) * 6 + Math.sin(x / 7) * 1.5); m.lineTo(RW, 100); m.lineTo(0, 100); m.fill();
  m.fillStyle = "#5aa04a"; m.fillRect(0, 92, RW, 40);
  // prefeitura (x 2..62)
  Rm(OL, 4, 68, 58, 58); Rm("#e8e0cc", 5, 69, 56, 56); Rm("#c9bfa5", 5, 69, 56, 3);
  for (let i = 0; i < 12; i++) Rm(OL, 4 + i * 2.4 + 2, 60 - i * 0.0, 0, 0);
  for (let j = 0; j < 12; j++) { Rm(OL, 4 + j * 2, 68 - j, 58 - j * 4, 1); Rm("#b85a3a", 5 + j * 2, 68 - j, 56 - j * 4, 1); }
  Rm(OL, 32, 40, 1, 18); Rm("#e23b4a", 33, 40, 9, 5); Rm("#ffd84a", 36, 41, 3, 3); // bandeira
  for (const cx0 of [10, 22, 40, 52]) { Rm(OL, cx0 - 1, 80, 5, 45); Rm("#ffffff", cx0, 80, 3, 45); Rm("#dcd4c0", cx0 + 2, 80, 1, 45); }
  Rm(OL, 27, 103, 13, 23); Rm("#6b3e1e", 28, 104, 11, 22); Rm(OURO, 36, 114, 1, 1);
  Rm(OL, 12, 72, 42, 7); Rm("#4a2a14", 13, 73, 40, 5);
  // casas dos moradores
  const cores = [["#e23b4a", "#fff3e0"], ["#2f7de0", "#f4f1e6"], ["#e8962a", "#fbe9c8"], ["#3f9b4f", "#eef2e0"], ["#b46be0", "#f6ecff"], ["#c0392b", "#f2e2b8"]];
  const xs = [72, 114, 152, 190, 230];
  xs.forEach((x, i) => casaPixel(m, x, 80, 34, cores[i][0], cores[i][1], i + 3));
  // terrenos vazios (o que a vila ainda não tem) e o lote 215
  VLOTES = [276, 306, 336];
  for (const lx of VLOTES) { Rm("#8a6a3a", lx - 12, 122, 26, 4); for (let i = 0; i < 8; i++) Rm("#6b4a2a", lx - 12 + Math.floor(r() * 24), 122 + Math.floor(r() * 4), 2, 1); for (const sx of [lx - 13, lx + 13]) { Rm(OL, sx, 112, 2, 13); Rm("#c9a865", sx, 112, 1, 13); } Rm("#f2e2b8", lx - 13, 113, 28, 1); }
  Rm("#8a6a3a", 364, 122, 26, 4); for (const sx of [363, 389]) { Rm(OL, sx, 112, 2, 13); Rm("#c9a865", sx, 112, 1, 13); }
  // calçada, caminho de terra e grama
  Rm("#cfc6b4", 0, 124, RW, 7); for (let x = 0; x < RW; x += 9) Rm("#b9b09e", x, 124, 1, 7); Rm("#9d947f", 0, 130, RW, 1);
  Rm("#e2d3ae", 0, 131, RW, 24); for (let i = 0; i < 160; i++) Rm("#cbb88d", Math.floor(r() * RW), 131 + Math.floor(r() * 24), 1, 1);
  Rm("#5aa04a", 0, 155, RW, LH - 155); Rm("#3f7f37", 0, 155, RW, 2);
  for (let i = 0; i < 160; i++) { const x = Math.floor(r() * RW), y = 158 + Math.floor(r() * 80); Rm("#4a8f3d", x, y, 1, 2); Rm("#6cb85a", x + 1, y, 1, 1); }
  for (let i = 0; i < 46; i++) { const x = Math.floor(r() * RW), y = 160 + Math.floor(r() * 70); const cor = ["#ffffff", "#ffd84a", "#ff7aa8", "#b46be0"][i % 4]; Rm(cor, x, y, 1, 1); Rm(cor, x - 1, y + 1, 1, 1); Rm(cor, x + 1, y + 1, 1, 1); Rm(cor, x, y + 2, 1, 1); Rm("#ffb02e", x, y + 1, 1, 1); }
  for (const lx of [66, 108, 146, 184, 224, 266, 398]) { Rm(OL, lx - 1, 98, 3, 28); Rm("#3a3f5a", lx, 99, 1, 27); Rm(OL, lx - 3, 95, 7, 5); Rm("#ffe7a0", lx - 2, 96, 5, 3); }
  // a casa nova (desenhada à parte, sobe no evento `constroi`)
  VCASA = document.createElement("canvas"); VCASA.width = 40; VCASA.height = 50; casaPixel(VCASA.getContext("2d"), 3, 4, 34, "#ffcc33", "#ffffff", 9);
}
function desenhaMapaV() {
  // vista de cima, de noite: um lote por seguidor, em quadras de 4x4 com ruas no meio
  VMAPA = { casas: [] };
  const cv = document.createElement("canvas"); cv.width = LW; cv.height = LH; const m = cv.getContext("2d"); const r = rng(3);
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m);
  m.fillStyle = "#102018"; m.fillRect(0, 0, LW, LH);
  for (let i = 0; i < 300; i++) Rm(r() < .5 ? "#14281e" : "#0c1a12", Math.floor(r() * LW), Math.floor(r() * LH), 1, 1);
  // 18 x 12 = 216 lotes (quadras de 6 x 4): cabe a população e o lote livre, e o mapa fica acima da faixa de texto
  const NC = 18, NL = 12, BC = 6, BL = 4, x0 = 3, y0 = 46, cel = 7, rua = 3;
  const pos = (c, l) => [x0 + c * cel + Math.floor(c / BC) * rua, y0 + l * cel + Math.floor(l / BL) * rua];
  m.fillStyle = "#3a3a46";
  for (let c = 1; c < NC / BC; c++) m.fillRect(x0 + c * (BC * cel + rua) - rua - 1, y0 - 3, rua, NL * cel + 2 * rua + 3);
  for (let l = 1; l < NL / BL; l++) m.fillRect(x0 - 3, y0 + l * (BL * cel + rua) - rua - 1, NC * cel + 2 * rua + 3, rua);
  for (let l = 0; l < NL; l++) for (let c = 0; c < NC; c++) { const [x, y] = pos(c, l); VMAPA.casas.push({ x, y, d: Math.hypot(c - 8.5, (l - 5.5) * 1.2) + r() * 1.5 }); }
  // ordem em que as luzes acendem: do centro para fora; o lote 215 é o primeiro livre depois das 214 casas
  const ordem = VMAPA.casas.map((h, i) => i).sort((a, b) => VMAPA.casas[a].d - VMAPA.casas[b].d);
  ordem.forEach((i, k) => { VMAPA.casas[i].n = k; });
  const tetos = ["#a8443a", "#3a6aa8", "#a8743e", "#5a8a3a", "#7a4aa8"];
  for (const h of VMAPA.casas) {
    if (h.n >= C.populacao) { Rm("#1c3a24", h.x, h.y, 5, 5); Rm("#24482c", h.x + 1, h.y + 1, 3, 3); continue; }
    Rm(OL, h.x - 1, h.y - 1, 7, 7); Rm(tetos[h.n % 5], h.x, h.y, 5, 2); Rm(escurece(tetos[h.n % 5], 0.7), h.x, h.y + 2, 5, 1); Rm("#5a5468", h.x, h.y + 3, 5, 2);
  }
  VMAPA.fundo = cv; VMAPA.lote = VMAPA.casas.find(h => h.n === C.populacao);
}

// ---------- telas ----------
function vMapa(t, te) {
  g.drawImage(VMAPA.fundo, 0, 0);
  const lz = ult("luzes", t), k = lz ? clamp((t - lz.t) / (lz.dura || 3)) : 0, acesas = Math.round((0.3 + 0.7 * Math.pow(k, 0.8)) * C.populacao);
  for (const h of VMAPA.casas) {
    if (h.n >= C.populacao) continue;
    if (h.n < acesas) { R("#ffd84a", h.x + 1, h.y + 3, 1, 1); R("#ffe7a0", h.x + 3, h.y + 3, 1, 1); }
  }
  const lo = VMAPA.lote, pis = ult("lote", t) && Math.floor(t * 4) % 2 === 0;
  if (ult("lote", t)) { R(pis ? "#ffffff" : OURO, lo.x - 1, lo.y - 1, 7, 7); R("#1c3a24", lo.x, lo.y, 5, 5); }
  // zoom no lote vazio
  const zm = ult("zoom", t), z = zm ? 1 - 0.42 * (1 - Math.pow(1 - clamp((t - zm.t) / (zm.dura || 1.4)), 3)) : 1;
  const fx = lo.x + 2, fy = lo.y + 2, sw = LW * z, sh = LH * z;
  const sx = clamp(fx - sw / 2, 0, LW - sw), sy = clamp(fy - sh * 0.45, 0, LH - sh);
  cx.imageSmoothingEnabled = false; cx.drawImage(low, sx, sy, sw, sh, 0, 0, W, H);
  // brilho das janelas acesas
  cx.save(); cx.globalCompositeOperation = "lighter";
  for (const h of VMAPA.casas) {
    if (h.n >= acesas || h.n >= C.populacao) continue;
    const X = (h.x + 2.5 - sx) / sw * W, Y = (h.y + 3.5 - sy) / sh * H, rr = 26 / z, fresco = acesas - h.n < 12;
    const gl = cx.createRadialGradient(X, Y, 1, X, Y, rr * (fresco ? 1.8 : 1)); gl.addColorStop(0, `rgba(255,200,90,${fresco ? 0.55 : 0.28})`); gl.addColorStop(1, "rgba(255,200,90,0)");
    cx.fillStyle = gl; cx.fillRect(X - rr * 2, Y - rr * 2, rr * 4, rr * 4);
  }
  cx.restore();
  if (ult("lote", t)) {
    const X = (lo.x + 2.5 - sx) / sw * W, Y = (lo.y - sy) / sh * H, b = Math.round(Math.sin(t * 8) * 2) * 4, JX = clamp(X, 290, W - 290);
    txt("?", X, (lo.y + 5.5 - sy) / sh * H, { f: "P2", tam: Math.round(40 / z), al: "center", cor: Math.floor(t * 4) % 2 ? AMARELO : "#ffffff", contorno: OL, sd: 3 });
    seta(X - 20, Y - 120 + b, 8, AMARELO, "baixo");
    janela(JX - 260, Y - 300 + b, 520, 150, { borda: AMARELO, fundo: "#3a4a9e", fundo2: "#222c6a" });
    txt("LOTE " + (C.populacao + 1), JX, Y - 236 + b, { f: "P2", tam: 34, al: "center", cor: AMARELO, sd: 3 });
    txt("VAZIO: PODE SER SEU", JX, Y - 186 + b, { f: "P2", tam: 22, al: "center", sd: 2 });
  }
  // manchete de abertura: o primeiro quadro já diz o que é (quem vê de fora decide em 1 a 2 s)
  const mc = ult("manchete", t) || (t < 1 && EV.find(e => e.tipo === "manchete")), k0 = mc ? Math.max(0, t - mc.t) : 0;
  if (mc && t < mc.t + (mc.dura || 2.5)) {
    const k = k0, a = clamp(((mc.dura || 2.5) - k) / 0.3), s = 1;
    cx.globalAlpha = a; cx.fillStyle = "rgba(6,8,20,.72)"; cx.fillRect(0, 560, W, 340);
    cx.save(); cx.translate(W / 2, 730); cx.scale(s, s);
    txt(mc.linhas[0], 0, -10, { f: "P2", tam: 92, al: "center", cor: AMARELO, contorno: OL, sd: 8 });
    if (mc.linhas[1]) txt(mc.linhas[1], 0, 90, { f: "P2", tam: 38, al: "center", cor: "#ffffff", contorno: OL, sd: 4 });
    cx.restore(); cx.globalAlpha = 1;
  } else if (!zm || t < zm.t) {
    const a = clamp((t - (lz ? lz.t : 0)) / 0.4);
    cx.globalAlpha = a; txt("CADA LUZ = 1 SEGUIDOR", W / 2, 1196, { f: "P2", tam: 34, al: "center", cor: "#ffe7a0", contorno: OL, sd: 4 }); cx.globalAlpha = 1;
  }
}
function vRua(t, te) {
  const left = vCam(t), L0 = Math.round(left);
  g.drawImage(VRUA, -L0, 0);
  // fumaça das chaminés
  for (const x of [72, 114, 152, 190, 230]) { const r = rng(x); for (let i = 0; i < 4; i++) { const f = (t * 0.35 + i / 4 + r()) % 1; const sz = 2 + Math.round(f * 2); R(f < 0.5 ? "#f4f4f4" : "#d6dde4", x + 27 - L0 + Math.sin(f * 6 + i) * 2 - sz / 2, 76 - f * 26, sz, sz); } }
  // terrenos: a placa "?" sobe quando a fala nomeia o que falta
  const ter = evs("terreno", e => t >= e.t);
  for (const e of ter) { const lx = VLOTES[e.i] - L0, k = clamp((t - e.t) / 0.25); const y = 104 + Math.round((1 - back(k)) * 12); R(OL, lx, y + 6, 2, 14 - Math.round((1 - k) * 8)); R(OL, lx - 12, y - 2, 26, 10); R("#c9a865", lx - 11, y - 1, 24, 8); R("#a8743e", lx - 11, y + 6, 24, 1); }
  // casa 215 subindo
  const co = ult("constroi", t);
  if (co) {
    const k = clamp((t - co.t) / (co.dura || 3)), bx = co.x - 20 - L0, by = 76;
    if (k < 0.85) { for (const sx of [bx + 1, bx + 37]) { R(OL, sx, 74, 2, 52); R("#c9a865", sx, 74, 1, 52); } for (let yy = 80; yy < 124; yy += 11) { R(OL, bx + 1, yy, 38, 2); R("#c9a865", bx + 1, yy, 38, 1); } }
    const sobe = passo(clamp((k - 0.15) / 0.65), 12), hh = Math.round(50 * sobe);
    if (hh > 0) g.drawImage(VCASA, 0, 50 - hh, 40, hh, bx, by + 50 - hh, 40, hh);
    if (k > 0.15 && k < 0.8) { const f = Math.floor(t * 8) % 2; R("#ffe7a0", bx + 10 + f * 16, by + 50 - hh - 2, 2, 2); R("#ffffff", bx + 12 + f * 16, by + 50 - hh - 4, 1, 1); }
    if (k >= 1) { const r = rng(4); for (let i = 0; i < 24; i++) { const kk = (t - co.t - co.dura); if (kk > 1.4) break; const a = r() * 6.28, d = 4 + kk * 40 * r(); R(["#ffd84a", "#ff7aa8", "#4fb6ff", "#3fbf5f"][i % 4], bx + 20 + Math.cos(a) * d, by + 10 + Math.sin(a) * d * 0.7 + kk * kk * 30, 1, 1); } }
  }
  // moradores na frente das casas; o prefeito anda
  const gente = C.personagens.map(p => {
    const q = p.id === "prefeito" ? posicao("prefeito", t) : { x: p.x, anda: false };
    return { p, x: q.x - L0, anda: q.anda };
  }).filter(q => q.x > -12 && q.x < LW + 12);
  for (const q of gente) {
    const id = q.p.id, pulo = puloEm(id, t);
    // bola do craque
    if (id === "craque") {
      const ch = ult("chute", t, e => t - e.t < 1.0); let bx = q.x + 7, by = CHAO_V - 2;
      if (ch) { const k = (t - ch.t) / 1.0; bx += Math.round(Math.sin(k * Math.PI) * 18); by -= Math.round(Math.abs(Math.sin(k * Math.PI * 2)) * 12 * (1 - k * 0.4)); }
      boneco(q.p.ap, q.x, CHAO_V, { t, expr: ch ? "feliz" : "neutro", acena: ch && t - ch.t < 0.2, seed: q.p.seed });
      R(OL, bx - 2, by - 2, 5, 5); R("#ffffff", bx - 1, by - 1, 3, 3); R(OL, bx, by, 1, 1);
      continue;
    }
    if (id === "bravinha") { const yy = CHAO_V - 23 - pulo; R(OL, q.x + 8, yy - 10, 1, 14); R(OL, q.x + 4, yy - 19, 11, 10); R("#ffffff", q.x + 5, yy - 18, 9, 8); R("#e23b4a", q.x + 9, yy - 17, 2, 6); R("#e23b4a", q.x + 8, yy - 16, 1, 1); R("#e23b4a", q.x + 8, yy - 11, 4, 1); }
    boneco(q.p.ap, q.x, CHAO_V, { t, anda: q.anda, frame: Math.floor(t * 6) % 2, pulo, expr: pulo ? "feliz" : exprEm(id, t), acena: id === "bravinha" || (id === "manu" && pulo > 0), falando: falandoEm(id, t), seed: q.p.seed });
  }
  for (const e of evs("emote", e => t >= e.t && t < e.t + (e.dura || 1))) {
    const p = PERS[e.quem], x = (p.id === "prefeito" ? posicao("prefeito", t).x : p.x) - L0;
    emote(e.emote, x + 5, CHAO_V - 36 - puloEm(p.id, t), (t - e.t) / (e.dura || 1));
  }
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  // nomes nas portas (alta): placa de madeira com @ e a profissão
  for (const p of C.personagens) {
    if (p.id === "prefeito") continue;
    const casaX = p.x - 25, X = (casaX + 17 - left) * P; if (X < -300 || X > W + 300) continue;
    placaPorta(X, 610, p.nome, p.classe, t);
  }
  placaPorta((33 - left) * P, 604, "PREFEITURA", null, t, true);
  // comentários reais, com as palavras exatas de quem comentou (o vídeo só mostra o que a pessoa escreveu)
  for (const e of evs("comentario", e => t >= e.t && t < e.t + (e.dura || 3))) {
    const p = PERS[e.quem]; balaoComentario((p.x + 5 - left) * P, e, t - e.t);
  }
  const nomes = ["PADARIA?", "CAMPO?", "BIBLIOTECA?"];
  for (const e of ter) { const X = (VLOTES[e.i] - left) * P, k = clamp((t - e.t) / 0.25); if (k > 0.6) txt(nomes[e.i], X + 8, 866, { f: "P2", tam: 16, al: "center", cor: OL, sombra: false }); }
  if (co) {
    const k = clamp((t - co.t) / (co.dura || 3)), X = (co.x - left) * P;
    if (k > 0.15 && k < 1) { const s = Math.floor(t * 8) % 2 ? 1 : 0.92; cx.save(); cx.translate(X, 500); cx.scale(s, s); txt("CONSTRUINDO...", 0, 0, { f: "P2", tam: 30, al: "center", cor: AMARELO, contorno: OL, sd: 4 }); cx.restore(); }
    if (k >= 1) {
      const kk = t - co.t - co.dura; if (kk < 0.15) { cx.fillStyle = `rgba(255,255,255,${0.6 * (1 - kk / 0.15)})`; cx.fillRect(0, 300, W, 990); }
      const s = 1.35 * back(clamp(kk / 0.3)); cx.save(); cx.translate(X, 650); cx.scale(s, s); placaPorta(0, 0, "@VOCÊ", "MORADOR " + (C.populacao + 1), t, false, true); cx.restore();
      if (kk > 0.4) {
        const pis = Math.floor(t * 2.5) % 2 === 0;
        janela(100, 360, 880, 140, { borda: pis ? "#ffffff" : AMARELO, fundo: "#e8962a", fundo2: "#b85a10" });
        txt("COMENTOU = GANHOU CASA", W / 2, 446, { f: "P2", tam: 32, al: "center", cor: "#ffffff", sd: 4 });
      }
    }
  }
}
function balaoComentario(X, e, k) {
  // balão de comentário: o @ e o texto entre aspas, exatamente como a pessoa escreveu; `vezes` conta quantas vezes
  const d = e.dura || 3, s = back(clamp(k / 0.25)), a = clamp((d - k) / 0.25), nome = PERS[e.quem].nome;
  const fala = "“" + e.texto + "”", tf = e.texto.length > 22 ? 36 : 42;
  const w = Math.max(larg(fala, { tam: tf, peso: 700 }), larg(nome + " comentou", { f: "P2", tam: 18 })) + 64 + (e.vezes ? 150 : 0), h = 128;
  const cxk = clamp(X, w / 2 + 24, W - w / 2 - 24), y0 = 338;
  cx.save(); cx.globalAlpha = a; cx.translate(cxk, y0 + h); cx.scale(s, s); cx.translate(-cxk, -(y0 + h));
  cx.fillStyle = "rgba(0,0,0,.35)"; chanfro(cxk - w / 2 + 8, y0 + 10, w, h, 10);
  cx.fillStyle = OL; chanfro(cxk - w / 2, y0, w, h, 10);
  cx.fillStyle = "#ffffff"; chanfro(cxk - w / 2 + 6, y0 + 6, w - 12, h - 12, 8);
  const tx = clamp(X, cxk - w / 2 + 40, cxk + w / 2 - 40);
  for (let i = 0; i < 5; i++) { cx.fillStyle = OL; cx.fillRect(tx - 24 + i * 6, y0 + h - 2 + i * 6, 48 - i * 12, 8); cx.fillStyle = "#ffffff"; if (i < 4) cx.fillRect(tx - 18 + i * 6, y0 + h - 8 + i * 6, 36 - i * 12, 8); }
  const x0 = cxk - w / 2 + 32;
  txt(nome + " comentou", x0, y0 + 44, { f: "P2", tam: 18, cor: "#5a6aa8", sombra: false });
  txt(fala, x0, y0 + 100, { tam: tf, peso: 700, cor: OL, sombra: false });
  if (e.vezes) {
    const n = Math.round(e.vezes * clamp((k - 0.3) / 1.4)), bx = cxk + w / 2 - 92, pis = n === e.vezes && Math.floor(k * 6) % 2 === 0;
    cx.fillStyle = pis ? AMARELO : "#e23b4a"; chanfro(bx - 66, y0 + 30, 132, 70, 6);
    txt("x" + n, bx, y0 + 80, { f: "P2", tam: 30, al: "center", cor: pis ? OL : "#ffffff", sombra: false });
  }
  cx.restore();
}
function placaPorta(X, Y, nome, sub, t, prefeitura = false, nova = false) {
  // tabuleta de madeira pendurada, com o @ da pessoa (Pixelify) e a profissão
  const tn = nome.length > 13 ? 30 : 36, w = Math.max(larg(nome, { tam: tn }), sub ? larg(sub, { tam: 24, peso: 600 }) : 0) + 48, h = sub ? 108 : 70;
  const x0 = Math.round(X - w / 2), y0 = Math.round(Y - h);
  cx.fillStyle = OL; cx.fillRect(X - w / 2 + 30, y0 - 26, 4, 28); cx.fillRect(X + w / 2 - 34, y0 - 26, 4, 28);
  cx.fillStyle = "rgba(0,0,0,.4)"; chanfro(x0 + 6, y0 + 8, w, h, 8);
  cx.fillStyle = nova ? OURO : OL; chanfro(x0, y0, w, h, 8);
  cx.fillStyle = nova ? "#fff3c0" : "#8a5a30"; chanfro(x0 + 6, y0 + 6, w - 12, h - 12, 6);
  cx.fillStyle = nova ? "#ffe08a" : "#a8743e"; cx.fillRect(x0 + 12, y0 + 10, w - 24, 4);
  txt(nome, X, y0 + (sub ? 48 : 48), { tam: tn, al: "center", cor: nova ? OL : prefeitura ? "#ffe9a8" : "#ffffff", sd: nova ? 0 : 3 });
  if (sub) txt(sub, X, y0 + 88, { tam: 24, peso: 600, al: "center", cor: nova ? "#8a5a30" : "#ffe9a8", sd: nova ? 0 : 2 });
  void t;
}
function vVota(t, te) {
  const left = 314 - LW / 2; g.drawImage(VRUA, -left, 0);
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  cx.fillStyle = "rgba(8,6,20,.68)"; cx.fillRect(0, 0, W, H);
  const k = t - te.t, abre = passo(k / 0.25, 5), x = 60, w = 960, y0 = 330, h0 = 900, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h, { borda: OURO }); if (abre < 1) return;
  txt("VOTAÇÃO DA VILA", W / 2, y0 + 70, { f: "P2", tam: 26, al: "center", cor: "#b9c2e6", sd: 3 });
  txt(te.titulo, W / 2, y0 + 136, { f: "P2", tam: 38, al: "center", cor: AMARELO, sd: 4 });
  const fala = L.falas.find(f => f.t0 <= t && t <= f.t1 + 0.4);
  (te.opcoes || []).forEach((o, i) => {
    const y = y0 + 186 + i * 208, ak = clamp((k - 0.3 - i * 0.25) / 0.2); if (ak <= 0) return;
    const dx = Math.round((1 - easeOut(ak)) * 60) * 8;
    const num = fala && fala.palavras.find(p => p.w.startsWith(String(i + 1)) && t >= p.t0 && t < p.t0 + 0.8);
    janela(x + 36 + dx, y, w - 72, 188, num ? { borda: AMARELO, fundo: "#3a4a9e", fundo2: "#222c6a" } : { fundo: "#222a5e", fundo2: "#161c46" });
    cx.fillStyle = o.cor; chanfro(x + 70 + dx, y + 30, 112, 128, 8);
    txt(String(i + 1), x + 126 + dx, y + 126, { f: "P2", tam: 72, al: "center", cor: "#ffffff", sd: 5 });
    icone(o.icone, x + 206 + dx, y + 60, 8);
    txt(o.texto, x + 310 + dx, y + 90, { f: "P2", tam: o.texto.length > 12 ? 30 : 38 });
    txt(o.sub, x + 310 + dx, y + 148, { tam: 36, peso: 600, cor: "#b9c2e6" });
  });
  if (k > 1.4) {
    const pis = Math.floor(t * 2.5) % 2 === 0;
    janela(190, y0 + 812, 700, 80, { borda: pis ? "#ffffff" : AMARELO, fundo: "#e8962a", fundo2: "#b85a10", b: 4 });
    txt("COMENTA 1, 2 OU 3", W / 2, y0 + 866, { f: "P2", tam: 32, al: "center", cor: "#ffffff", sd: 3 });
  }
}
function vHud(t) {
  janela(24, 112, 1032, 188, { borda: OURO });
  janela(44, 132, 148, 148, { fundo: "#3f9b4f", fundo2: "#1f6a2f", b: 4 });
  icone("casa", 64, 150, 12);
  txt(C.serie, 218, 176, { f: "P2", tam: 28, cor: OURO, sd: 3 });
  const pop = vPop(t), sobe = ult("pop", t), pis = sobe && t - sobe.t < (sobe.dura || 0.5) + 0.6 && sobe.valor > (C.populacao || 0) && Math.floor(t * 8) % 2 === 0;
  txt("POPULAÇÃO", 218, 226, { f: "P2", tam: 18, cor: "#b9c2e6", sd: 2 });
  txt(String(pop), 218, 280, { f: "P2", tam: 44, cor: pis ? "#7cf09a" : "#ffffff", sd: 4 });
  const dia = "DIA " + C.dia; txt(dia, 1028, 176, { f: "P2", tam: 28, al: "right", sd: 3 });
  txt("META " + C.meta, 520, 228, { f: "P2", tam: 18, cor: "#7cf09a", sd: 2 });
  barra(520, 244, 320, 30, pop / C.meta, "#3fbf5f", 10);
  txt("FALTAM " + Math.max(0, C.meta - pop), 1028, 270, { f: "P2", tam: 18, al: "right", cor: "#b9c2e6", sd: 2 });
}

// ---------- contrato ----------
function iniciar(l) {
  L = l; C = l.cena; EV = l.eventos.slice().sort((a, b) => a.t - b.t);
  C.personagens.forEach((p, i) => { PERS[p.id] = p; p.seed = i * 0.77; p.y = CHAO_V; });
  desenhaRua(); desenhaMapaV(); paginar();
}
function quadro(t) {
  const te = vTela(t), v = te.valor;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = ESCURO; cx.fillRect(0, 0, W, H);
  g.clearRect(0, 0, LW, LH); g.imageSmoothingEnabled = false;
  if (v === "mapa") vMapa(t, te);
  else if (v === "rua") vRua(t, te);
  else if (v === "vota3") vVota(t, te);
  else if (v === "produto") produto(t, te);
  vHud(t);
  caixaDialogo(t);
  transicao(t);
}
