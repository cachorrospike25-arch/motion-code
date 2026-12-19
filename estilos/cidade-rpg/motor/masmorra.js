// Sem Classe: série medieval da Cidade RPG (salão da guilda com o cristal, balcão de missões, porão da taverna, escada).
// Carregado depois de cena.js: reaproveita texto, janelas, bonecos, caixa de diálogo, placas, level up e o cartão do produto;
// troca só iniciar(linha) e quadro(t). HUD de RPG (HP, MP, XP), batalha de ação no porão (golpes, farinha, crítico em câmera lenta,
// a alma que entra na sombra), painéis do "sistema" com falha de imagem.
"use strict";
const ROXO = "#b46be0", LILAS = "#e6d6ff", VERDE = "#3fbf5f";
let SALAO, PORAO, ESCADA;
const TMP2 = document.createElement("canvas"); TMP2.width = 32; TMP2.height = 32; const t2 = TMP2.getContext("2d");

// ---------- estado no tempo ----------
function telaM(t) { return ult("tela", t) || EV.find(e => e.tipo === "tela"); }
// valor que muda por evento e anda até o novo em 0,4 s (HP, XP); campo "max" para o teto
function anima(tipo, t, base, campo = "valor") {
  let v = base, ant = base;
  for (const e of EV) {
    if (e.t > t) break; if (e.tipo !== tipo || e[campo] == null) continue;
    ant = v; v = e[campo]; if (t < e.t + 0.4) return ant + (v - ant) * easeOut((t - e.t) / 0.4);
  }
  return v;
}
const hpEm = t => anima("hp", t, C.hud.hp), hpMaxEm = t => anima("hp", t, C.hud.hpMax, "max");
const mpEm = t => anima("mp", t, C.hud.mp || 0), mpMaxEm = t => anima("mp", t, C.hud.mpMax || 0, "max");
function classeDe(id, t) { const e = ult("classe", t, e => e.quem === id); return e ? e.valor : PERS[id].classe; }
const xpEm = t => anima("xp", t, C.hud.xp), xpMaxEm = t => { const e = ult("xp", t, e => e.max != null); return e ? e.max : C.hud.xpMax; };
function hpGoblin(t, id) {
  let v = MONS[id].hp;
  for (const e of EV) {
    if (e.t > t) break;
    if (e.tipo === "golpe" && e.em_quem === id && t >= e.t + 0.3) v -= e.dano;
    if (e.tipo === "critico" && e.em_quem === id && t >= e.t + 0.5) v -= e.dano;
  }
  return Math.max(0, v);
}

// ---------- cenários (pré-desenhados) ----------
function tijolos(m, x0, y0, w, h, base, junta, luz, seed) {
  const r = rng(seed); m.fillStyle = junta; m.fillRect(x0, y0, w, h);
  for (let y = y0, j = 0; y < y0 + h; y += 6, j++) for (let x = x0 - (j % 2) * 5; x < x0 + w; x += 10) {
    const c = r() < 0.18 ? escurece(base, 0.88) : r() < 0.1 ? escurece(base, 1.1) : base;
    m.fillStyle = c; m.fillRect(Math.max(x0, x + 1), y + 1, Math.min(9, x0 + w - x - 1), 5);
    m.fillStyle = luz; m.fillRect(Math.max(x0, x + 1), y + 1, Math.min(9, x0 + w - x - 1), 1);
  }
}
function tabuas(m, x0, y0, w, h, base, seed) {
  const r = rng(seed); m.fillStyle = base; m.fillRect(x0, y0, w, h);
  for (let y = y0; y < y0 + h; y += 6) {
    m.fillStyle = escurece(base, 0.7); m.fillRect(x0, y, w, 1);
    m.fillStyle = escurece(base, 1.15); m.fillRect(x0, y + 1, w, 1);
    for (let x = x0 + Math.floor(r() * 20); x < x0 + w; x += 18 + Math.floor(r() * 14)) { m.fillStyle = escurece(base, 0.7); m.fillRect(x, y, 1, 6); }
    for (let i = 0; i < 4; i++) { m.fillStyle = escurece(base, 0.85); m.fillRect(x0 + Math.floor(r() * w), y + 2 + Math.floor(r() * 3), 2, 1); }
  }
}
function estandarte(m, x, y) {
  const Rm = (c, a, b, w = 1, h = 1) => R(c, a, b, w, h, m);
  Rm("#5a3a22", x - 2, y - 2, 17, 2); Rm(OURO, x - 3, y - 2, 1, 2); Rm(OURO, x + 15, y - 2, 1, 2);
  Rm(OL, x - 1, y, 15, 40); Rm("#a8202e", x, y, 13, 38); Rm("#c9303e", x, y, 2, 38);
  Rm(OL, x, y + 38, 6, 6); Rm("#a8202e", x + 1, y + 38, 4, 5); Rm(OL, x + 7, y + 38, 6, 6); Rm("#a8202e", x + 8, y + 38, 4, 5);
  // cabeça de leão dourada
  Rm(OURO, x + 3, y + 10, 7, 7); Rm("#e8962a", x + 2, y + 11, 1, 5); Rm("#e8962a", x + 10, y + 11, 1, 5); Rm("#e8962a", x + 4, y + 9, 5, 1);
  Rm(OL, x + 4, y + 12, 1, 1); Rm(OL, x + 8, y + 12, 1, 1); Rm("#c06a1a", x + 5, y + 14, 3, 1); Rm(OURO, x + 4, y + 17, 5, 1);
  Rm(OURO, x + 1, y + 26, 11, 1); Rm(OURO, x + 1, y + 30, 11, 1);
}
function desenhaSalao() {
  SALAO = document.createElement("canvas"); SALAO.width = LW; SALAO.height = LH; const m = SALAO.getContext("2d");
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m);
  tijolos(m, 0, 0, LW, 120, "#55474f", "#3a3038", "#655760", 3);
  // janelão em arco atrás do cristal: céu de madrugada
  Rm(OL, 49, 20, 37, 60); for (let i = 0; i < 9; i++) Rm(OL, 49 + i, 20 - Math.round(Math.sqrt(81 - (i - 9) ** 2) * 1.3) + 12, 37 - 2 * i, 1);
  const gr = m.createLinearGradient(0, 10, 0, 80); gr.addColorStop(0, "#1b2a5e"); gr.addColorStop(1, "#5a7ac8");
  m.fillStyle = gr; m.fillRect(51, 22, 33, 58); for (let i = 1; i < 9; i++) m.fillRect(50 + i, 22 - Math.round(Math.sqrt(81 - (i - 9) ** 2) * 1.3) + 12, 35 - 2 * i, 1);
  Rm("#3a3038", 66, 12, 3, 68); Rm("#3a3038", 51, 46, 33, 2);
  for (const [x, y] of [[55, 28], [78, 34], [60, 60], [74, 66], [57, 40]]) Rm("#ffffff", x, y);
  Rm("#6a5a62", 47, 80, 41, 3); Rm("#7a6a72", 47, 80, 41, 1);
  // vigas
  Rm("#4a2e1a", 0, 0, LW, 6); Rm("#5a3a22", 0, 1, LW, 3); Rm("#4a2e1a", 0, 112, LW, 8); Rm("#6b4a2a", 0, 113, LW, 2);
  for (const x of [0, 131]) { Rm("#4a2e1a", x, 0, 4, 120); Rm("#5a3a22", x + 1, 0, 2, 120); }
  estandarte(m, 16, 14); estandarte(m, 106, 14);
  // suportes das tochas
  for (const x of [38, 96]) { Rm(OL, x, 58, 3, 8); Rm("#6b6f80", x + 1, 59, 1, 6); Rm(OL, x - 1, 54, 5, 4); Rm("#5a3a22", x, 55, 3, 2); }
  // chão de tábuas e o tapete vermelho até o cristal
  tabuas(m, 0, 120, LW, LH - 120, "#6b4a2a", 5);
  Rm(OL, 50, 120, 35, LH - 120); Rm("#8a2a2a", 51, 120, 33, LH - 120); Rm(OURO, 52, 120, 1, LH - 120); Rm(OURO, 82, 120, 1, LH - 120);
  for (let y = 126; y < LH; y += 10) Rm("#a83a3a", 58, y, 19, 1);
  // pedestal
  Rm(OL, 57, 118, 21, 30); Rm("#8a8f9e", 58, 119, 19, 28); Rm("#a8adba", 58, 119, 19, 2); Rm("#6b7080", 58, 132, 19, 1); Rm("#6b7080", 58, 140, 19, 1);
  Rm(OL, 55, 146, 25, 4); Rm("#6b7080", 56, 147, 23, 2);
  Rm(OL, 59, 114, 17, 5); Rm("#a8adba", 60, 115, 15, 3);
}
function desenhaPorao() {
  PORAO = document.createElement("canvas"); PORAO.width = LW; PORAO.height = LH; const m = PORAO.getContext("2d");
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m); const r = rng(17);
  tijolos(m, 0, 0, LW, 134, "#3a3442", "#24202c", "#4a4452", 9);
  Rm("#2a1a10", 0, 0, LW, 7); Rm("#3a2616", 0, 1, LW, 4); for (const x of [20, 66, 112]) { Rm("#2a1a10", x, 0, 5, 14); Rm("#3a2616", x + 1, 0, 3, 13); }
  // teias
  for (let i = 0; i < 6; i++) { Rm("#8a8a9a", 5 + i, 7 + i); Rm("#8a8a9a", 5, 7 + i * 2); Rm("#8a8a9a", 5 + i * 2, 7); Rm("#8a8a9a", 129 - i, 7 + i); }
  // chão de terra batida
  Rm("#3a2e26", 0, 134, LW, LH - 134); Rm("#2a201a", 0, 134, LW, 2);
  for (let i = 0; i < 120; i++) { const x = Math.floor(r() * LW), y = 136 + Math.floor(r() * (LH - 136)); Rm(r() < .5 ? "#4a3c30" : "#2e241c", x, y, 1 + Math.floor(r() * 2), 1); }
  // barris e caixotes à direita
  for (const [bx, by] of [[112, 112], [124, 116]]) {
    Rm(OL, bx - 1, by - 1, 12, 22); Rm("#7a4a2a", bx, by, 10, 20); Rm("#8a5a30", bx + 2, by, 3, 20);
    Rm("#4a4f5a", bx, by + 3, 10, 2); Rm("#4a4f5a", bx, by + 15, 10, 2); Rm("#5a3418", bx, by, 10, 1);
  }
  Rm(OL, 104, 124, 12, 12); Rm("#8a5a30", 105, 125, 10, 10); Rm("#6b3e1e", 105, 129, 10, 1); Rm("#6b3e1e", 109, 125, 1, 10);
  // sacos de farinha à esquerda
  for (const [sx, sy] of [[3, 120], [12, 124]]) {
    Rm(OL, sx - 1, sy - 1, 11, 15); Rm("#e8e0cc", sx, sy, 9, 13); Rm("#cfc5ad", sx, sy + 10, 9, 3); Rm("#c9a865", sx + 3, sy - 2, 3, 2); Rm("#b8ac90", sx + 2, sy + 5, 4, 1);
  }
  // suporte da tocha
  Rm(OL, 66, 60, 3, 9); Rm("#6b6f80", 67, 61, 1, 7); Rm(OL, 65, 56, 5, 4); Rm("#5a3a22", 66, 57, 3, 2);
}
function desenhaEscada() {
  ESCADA = document.createElement("canvas"); ESCADA.width = LW; ESCADA.height = LH; const m = ESCADA.getContext("2d");
  const Rm = (c, x, y, w = 1, h = 1) => R(c, x, y, w, h, m);
  tijolos(m, 0, 0, LW, LH, "#2e2a36", "#1c1a24", "#3a3644", 21);
  // porta no alto, acesa por trás
  Rm(OL, 95, 30, 30, 46); Rm("#5a3a22", 96, 31, 28, 44);
  const gr = m.createLinearGradient(0, 34, 0, 74); gr.addColorStop(0, "#fff3c0"); gr.addColorStop(1, "#ffb84a");
  m.fillStyle = gr; m.fillRect(100, 35, 20, 40);
  // degraus descendo até o porão
  for (let i = 0; i < 13; i++) {
    const x = 98 - i * 6, y = 74 + i * 7;
    Rm(OL, x - 1, y, 34, 8); Rm("#5a5262", x, y + 1, 32, 6); Rm("#7a7282", x, y + 1, 32, 1); Rm("#433c4c", x, y + 5, 32, 2);
  }
  Rm("#3a2e26", 0, 165, LW, LH - 165);
}

// ---------- peças em pixel ----------
function chama(x, y, t, s = 1) {
  const f = Math.floor(t * 10) % 3;
  R("#e8432a", x - 2, y - 4 - f, 5, 5 + f); R("#ff9a2a", x - 1, y - 5 - (f === 1 ? 1 : 0), 3, 5); R("#ffe08a", x, y - 3, 1, 3);
  if (s > 1) R("#ff9a2a", x - 3 + f, y - 7, 1, 2);
}
function luzTocha(x, y, t, raio, forca = 0.22) {
  const fl = 1 + Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.03;
  const gr = cx.createRadialGradient(x, y, 10, x, y, raio * fl);
  gr.addColorStop(0, `rgba(255,170,80,${forca})`); gr.addColorStop(1, "rgba(255,140,60,0)");
  cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = gr; cx.fillRect(x - raio * 1.2, y - raio * 1.2, raio * 2.4, raio * 2.4); cx.restore();
}
function vinhetaEscura(forca = 0.75) {
  const gr = cx.createRadialGradient(W / 2, 760, 200, W / 2, 760, 980);
  gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(4,2,10,${forca})`);
  cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
}
function cristal(t, estado, cor, kFlash) {
  // losango com facetas, centro em (67, 104)
  const cx0 = 67, cy0 = 104, base = estado === "cinza" ? "#7a7f8a" : cor || "#9fe8ff";
  const claro = estado === "cinza" ? "#9aa0ab" : "#ffffff", esc = escurece(base, 0.62);
  for (let j = -16; j <= 16; j++) {
    const w = Math.round((16 - Math.abs(j)) * 0.5) ; const y = cy0 + j;
    R(OL, cx0 - w - 1, y, 2 * w + 3, 1);
  }
  for (let j = -15; j <= 15; j++) {
    const w = Math.round((15 - Math.abs(j)) * 0.5), y = cy0 + j;
    R(base, cx0 - w, y, 2 * w + 1, 1); R(esc, cx0 + 1, y, w, 1); if (j < 0) R(claro, cx0 - Math.max(0, w - 1), y, 1, 1);
  }
  R(claro, cx0 - 2, cy0 - 9, 1, 4); R(claro, cx0 - 3, cy0 - 5, 1, 2);
  if (estado === "cinza") { // rachadura
    const pts = [[67, 89], [66, 94], [69, 98], [66, 103], [68, 108], [65, 113], [67, 118]];
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c2, d] = pts[i + 1]; for (let s = 0; s <= 4; s++) R("#1a1424", Math.round(a + (c2 - a) * s / 4), Math.round(b + (d - b) * s / 4)); }
    R("#1a1424", 69, 99, 3, 1); R("#1a1424", 63, 109, 2, 1);
  }
  void t; void kFlash;
}
function goblinPartes(o) {
  const pele = "#5fa040", ps = "#4a8a30", pc = "#7ab850";
  const L = [];
  const lamina = o.salto ? [["#5a3418", -1, -27, 2, 3], ["#b8642a", -1, -35, 2, 8], ["#d8a070", -1, -35, 1, 8, 1]]
    : o.ataque ? [["#5a3418", -12, -12, 3, 2], ["#b8642a", -21, -12, 9, 2], ["#d8a070", -21, -12, 9, 1, 1]]
      : [["#5a3418", -11, -14, 2, 3], ["#b8642a", -12, -22, 2, 8], ["#d8a070", -12, -22, 1, 8, 1], ["#b8642a", -11, -23, 1, 1]];
  L.push(...lamina);
  L.push([ps, -5, -6, 3, 6], [ps, 2, -6, 3, 6], ["#3a6a24", -6, -1, 4, 1], ["#3a6a24", 2, -1, 4, 1]);
  L.push(["#7a4a2a", -6, -9, 12, 4], ["#5a3418", -6, -6, 3, 1, 1], ["#5a3418", -1, -6, 2, 1, 1], ["#5a3418", 4, -6, 2, 1, 1]);
  L.push([pele, -6, -14, 12, 6], [pc, -4, -13, 8, 3, 1]);
  if (o.salto) L.push([pele, -4, -27, 3, 13], [pele, 2, -26, 3, 12]);
  else L.push([pele, -9, -14, 3, 5], [pele, 6, -14, 3, 5]);
  L.push([pele, -7, -24, 14, 10], [pele, -12, -22, 5, 2], [pele, -14, -23, 2, 1], [pele, 7, -22, 5, 2], [pele, 12, -23, 2, 1], [ps, -11, -21, 3, 1, 1], [ps, 8, -21, 3, 1, 1]);
  if (o.cego) {
    L.push([OL, -5, -21, 1, 1, 1], [OL, -3, -21, 1, 1, 1], [OL, -4, -20, 1, 1, 1], [OL, -5, -19, 1, 1, 1], [OL, -3, -19, 1, 1, 1]);
    L.push([OL, 1, -21, 1, 1, 1], [OL, 3, -21, 1, 1, 1], [OL, 2, -20, 1, 1, 1], [OL, 1, -19, 1, 1, 1], [OL, 3, -19, 1, 1, 1]);
    L.push(["#f4f1e6", -7, -24, 9, 3, 1], ["#f4f1e6", 3, -23, 4, 2, 1], ["#f4f1e6", -6, -14, 5, 2, 1], ["#e8e0cc", -2, -18, 6, 1, 1]);
  } else {
    L.push(["#ffd84a", -5, -21, 3, 2, 1], ["#ffd84a", 1, -21, 3, 2, 1], ["#d1283a", -5, -21, 1, 2, 1], ["#d1283a", 1, -21, 1, 2, 1]);
    L.push([OL, -6, -23, 1, 1, 1], [OL, -5, -22, 2, 1, 1], [OL, 3, -23, 1, 1, 1], [OL, 1, -22, 2, 1, 1]);
  }
  L.push([ps, -1, -19, 2, 2, 1], [OL, -5, -16, 9, 2, 1], ["#ffffff", -4, -16, 1, 1, 1], ["#ffffff", -1, -16, 1, 1, 1], ["#ffffff", 2, -16, 1, 1, 1]);
  return L;
}
function goblin(x, y, o) {
  let L = goblinPartes(o);
  if (o.silhueta) L = L.map(p => [p[0] === "#ffd84a" ? "#ff3040" : p[0] === "#d1283a" ? "#ff3040" : "#0d0a12", ...p.slice(1)]);
  if (o.branco) L = L.map(p => ["#ffffff", ...p.slice(1)]);
  if (o.fantasma) L = L.map(p => [p[0] === "#ffd84a" ? "#ffffff" : p[0] === "#d1283a" ? "#e6d6ff" : ["#4a8a30", "#3a6a24", "#5a3418", OL].includes(p[0]) ? "#5a2a7a" : p[0] === "#ffffff" ? "#e6d6ff" : ROXO, ...p.slice(1)]);
  if (o.espelho) L = L.map(p => [p[0], -p[1] - p[3], ...p.slice(2)]);
  if (o.sombra !== false && !o.silhueta) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(Math.round(x - 8), Math.round(o.chao ?? y), 16, 2); }
  partes(L, Math.round(x), Math.round(y), g, o.silhueta ? "#0d0a12" : o.branco ? "#ffffff" : o.fantasma ? "#2a1438" : OL);
}
function bonecoDeitado(ap, x, y, o) {
  t2.clearRect(0, 0, 32, 32); boneco(ap, 16, 28, { ...o, sombra: false, anda: false }, t2);
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(-Math.PI / 2); g.drawImage(TMP2, -16, -28); g.restore();
}
function fumaca(x, y, t, n, raio, seed, cor = "#2a1438") {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28 + t * (0.8 + r()), d = r() * raio, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.6 - r() * 4;
    const s = 1 + Math.floor(r() * 3); R(r() < 0.25 ? "#5a2a7a" : cor, px - s / 2, py - s / 2, s, s);
  }
}
function emoteRiso(x, y, k) {
  const sube = Math.round((1 - easeOut(k * 4)) * 3), X = Math.round(x), Y = Math.round(y + sube);
  R(OL, X, Y, 13, 9); R("#ffffff", X + 1, Y + 1, 11, 7); R(OL, X + 1, Y + 9, 2, 2); R("#ffffff", X + 2, Y + 8, 1, 1);
  const c = "#e23b4a", b = Math.floor(k * 10) % 2;
  R(c, X + 2, Y + 2 - b, 1, 5); R(c, X + 4, Y + 2 - b, 1, 5); R(c, X + 3, Y + 4 - b, 1, 1);
  R(c, X + 7, Y + 3 - b, 1, 4); R(c, X + 9, Y + 3 - b, 1, 4); R(c, X + 8, Y + 2 - b, 1, 1); R(c, X + 8, Y + 4 - b, 1, 1);
}

// ---------- interface ----------
function hudRPG(t) {
  const h = C.hud, eu = PERS[h.quem];
  janela(24, 112, 1032, 188);
  janela(44, 132, 148, 148, { fundo: "#4a5aa0", fundo2: "#2a356e", b: 4 });
  retrato(eu.ap, 52, 140, 132, { t, expr: exprEm(eu.id, t), seed: 2 });
  const nv = nivelDe(eu.id, t), lv = "LV " + nv;
  txt(eu.nome, 218, 172, { f: "P2", tam: 32 });
  const bx = 218 + larg(eu.nome, { f: "P2", tam: 32 }) + 20, wl = larg(lv, { f: "P2", tam: 22 }) + 24;
  const sobe = ult("nivel", t), pisca = sobe && t - sobe.t < 1.2 && Math.floor(t * 8) % 2 === 0;
  cx.fillStyle = pisca ? "#ffffff" : OURO; chanfro(bx, 140, wl, 40, 4);
  txt(lv, bx + 12, 171, { f: "P2", tam: 22, cor: OL, sombra: false });
  const gl = Math.floor(t * 7) % 9 === 0;
  txt("CLASSE " + classeDe(eu.id, t), bx + wl + 22 + (gl ? 6 : 0), 172, { f: "P2", tam: 20, cor: gl ? "#7cf0ff" : "#d9b3ff", sd: 2 });
  // HP
  const hp = hpEm(t), hm = hpMaxEm(t), k = hp / hm, baixo = k <= 0.2, pis = baixo && Math.floor(t * 4) % 2 === 0;
  txt("HP", 218, 222, { f: "P2", tam: 20, cor: "#ff8a96", sd: 2 });
  barra(272, 196, 380, 28, k, baixo ? VERMELHO : VERDE, 15);
  txt(Math.round(hp) + "/" + Math.round(hm), 672, 223, { f: "P2", tam: 22, cor: pis ? VERMELHO : BRANCO });
  // XP
  const xp = xpEm(t), xm = xpMaxEm(t);
  txt("XP", 218, 272, { f: "P2", tam: 20, cor: OURO, sd: 2 });
  barra(272, 252, 380, 20, xp / xm, OURO, 10);
  txt(Math.round(xp) + "/" + xm, 672, 272, { f: "P2", tam: 18 });
  // MP (vazio: ainda sem classe)
  txt("MP", 862, 222, { f: "P2", tam: 20, cor: "#8ad0ff", sd: 2 });
  const mp = mpEm(t), mpm = mpMaxEm(t);
  barra(916, 196, 112, 28, mp / Math.max(1, mpm), AZUL, 4);
  txt(Math.round(mp) + "/" + Math.round(mpm), 1028, 272, { f: "P2", tam: 18, al: "right", cor: "#8a94c8" });
}
function painelSistema(t, e) {
  const k = t - e.t, fimK = (e.dura || 2) - k;
  const abre = (e.pronto ? 1 : passo(k / 0.2, 4)) * (fimK < 0.2 ? passo(fimK / 0.2, 4) : 1); if (abre <= 0) return;
  const n = (e.linhas || []).length, w = 940, h0 = 140 + n * 66, x = (W - w) / 2, y0 = e.y || 360, h = Math.round(h0 * abre);
  const gl = e.glitch && Math.floor(t * 14) % 4 === 0, dx = gl ? Math.round((rng(Math.floor(t * 30))() * 2 - 1) * 3) * 8 : 0;
  const perigo = e.cor === VERMELHO, pisc = perigo && Math.floor(t * 5) % 2 === 0;
  janela(x + dx, y0 + (h0 - h) / 2, w, h, { borda: pisc ? "#ffffff" : e.cor, fundo: perigo ? "#4a0e18" : "#2a1240", fundo2: perigo ? "#22060c" : "#120820" });
  if (abre < 1) return;
  const ty = y0 + 92;
  if (e.glitch) {
    txt(e.titulo, W / 2 + dx - 7, ty, { f: "P2", tam: 46, al: "center", cor: "rgba(255,60,110,.75)", sombra: false });
    txt(e.titulo, W / 2 + dx + 7, ty, { f: "P2", tam: 46, al: "center", cor: "rgba(80,230,255,.75)", sombra: false });
  }
  txt(e.titulo, W / 2 + dx, ty, { f: "P2", tam: 46, al: "center", cor: perigo ? "#ffd6da" : "#ffffff", sd: 4 });
  if (perigo) { triangulo(x + 70, ty - 40, pisc); triangulo(x + w - 126, ty - 40, pisc); }
  (e.linhas || []).forEach((s, i) => {
    if (k < 0.35 + i * 0.35) return;
    const custo = /CUSTO/.test(s);
    txt(s, W / 2 + dx, y0 + 160 + i * 64, { f: "P2", tam: s.length > 26 ? 22 : 26, al: "center", cor: custo ? "#ff8a96" : LILAS, sd: 3 });
  });
}
function triangulo(x, y, cheio) {
  for (let i = 0; i < 7; i++) { cx.fillStyle = OL; cx.fillRect(x + 24 - i * 4 - 4, y + i * 8, i * 8 + 8 + 8, 8); }
  for (let i = 0; i < 6; i++) { cx.fillStyle = cheio ? "#ffffff" : OURO; cx.fillRect(x + 24 - i * 4, y + 4 + i * 8, i * 8 + 8, 8); }
  cx.fillStyle = OL; cx.fillRect(x + 24, y + 16, 8, 20); cx.fillRect(x + 24, y + 42, 8, 6);
}
function faixasGlitch(t, forca) {
  const r = rng(Math.floor(t * 20) + 3);
  for (let i = 0; i < 5 * forca; i++) {
    const y = 300 + Math.floor(r() * 120) * 8, h = 8 + Math.floor(r() * 3) * 8;
    cx.fillStyle = r() < 0.5 ? "rgba(180,107,224,.28)" : "rgba(80,230,255,.2)"; cx.fillRect(0, y, W, h);
  }
}
function fichaRPG(t) {
  const e = ult("ficha", t); if (!e) return; const fe = ult("fecha", t);
  if (fe && fe.t > e.t && t - fe.t > 0.2) return;
  const fechando = fe && fe.t > e.t ? 1 - passo((t - fe.t) / 0.2, 4) : 1;
  const abre = passo((t - e.t) / 0.25, 5) * fechando; if (abre <= 0) return;
  const p = PERS[e.quem], x = 60, w = 960, y0 = 330, h0 = 880, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h); if (abre < 1) return;
  txt("STATUS", W / 2, y0 + 66, { f: "P2", tam: 28, al: "center", cor: "#b9c2e6", sd: 3 });
  janela(x + 44, y0 + 96, 240, 240, { fundo: "#4a5aa0", fundo2: "#2a356e" });
  retrato(p.ap, x + 60, y0 + 112, 208, { t, expr: exprEm(p.id, t), seed: 3 });
  txt(p.nome, x + 320, y0 + 162, { f: "P2", tam: 50 });
  cx.fillStyle = OURO; chanfro(x + 320, y0 + 192, 150, 52, 4);
  txt("LV " + nivelDe(p.id, t), x + 395, y0 + 231, { f: "P2", tam: 28, al: "center", cor: OL, sombra: false });
  txt("CLASSE", x + 500, y0 + 232, { f: "P2", tam: 20, cor: "#8a94c8", sd: 2 });
  const gl = Math.floor(t * 9) % 6 === 0;
  txt(classeDe(p.id, t), x + 640 + (gl ? 8 : 0), y0 + 240, { f: "P2", tam: 40, cor: gl ? "#7cf0ff" : "#d9b3ff", sd: 4 });
  txt("HP 30/30   MP 0/0", x + 320, y0 + 312, { f: "P2", tam: 24, cor: "#b9c2e6", sd: 3 });
  const al = ult("alerta", t, a => a.t >= e.t), cmp = e.compara;
  const linhas = [...(e.atributos || []), ["ARMA"]];
  linhas.forEach((ln, i) => {
    const y = y0 + 430 + i * 96, kk = clamp((t - e.t - 0.3 - i * 0.15) / 0.35); if (kk <= 0) return;
    const alerta = al && al.linha === i, pisca = alerta && Math.floor((t - al.t) * 6) % 2 === 0;
    const dx = alerta && t - al.t < 0.4 ? Math.round(Math.sin((t - al.t) * 60) * 2) * 4 : 0;
    if (alerta) { cx.fillStyle = pisca ? "rgba(255,77,94,.35)" : "rgba(255,77,94,.15)"; cx.fillRect(x + 30, y - 56, w - 60, 80); }
    if (ln[0] === "ARMA") {
      icone("faca", x + 60 + dx, y - 50, 7);
      txt(e.arma, x + 140 + dx, y, { tam: 46, cor: alerta ? "#ffb3bb" : BRANCO });
      txt("ATQ " + e.atq, x + 900 + dx, y, { f: "P2", tam: 32, al: "right", cor: alerta ? VERMELHO : OURO });
      return;
    }
    const [nome, v] = ln, mx = 30;
    txt(nome, x + 60 + dx, y, { f: "P2", tam: 32, cor: alerta ? "#ffb3bb" : BRANCO });
    barra(x + 260 + dx, y - 34, 520, 34, (v / mx) * kk, alerta ? VERMELHO : v >= 10 ? VERDE : OURO, 15);
    txt(String(v), x + 900 + dx, y, { f: "P2", tam: 36, al: "right", cor: alerta ? VERMELHO : BRANCO });
    if (cmp && cmp.linha === i && t - e.t > 0.6) {
      const mxX = x + 260 + 520 * (cmp.valor / mx);
      cx.fillStyle = OURO; cx.fillRect(Math.round(mxX) - 4, y - 46, 8, 58);
      txt(cmp.nome + " " + cmp.valor, mxX, y - 56, { f: "P2", tam: 16, al: "center", cor: OURO, sd: 2 });
    }
  });
}
function pergaminho(t) {
  const e = ult("missao", t); if (!e || t - e.t > (e.dura || 3)) return;
  const k = t - e.t, fimK = (e.dura || 3) - k;
  const abre = passo(k / 0.3, 6) * (fimK < 0.25 ? passo(fimK / 0.25, 4) : 1); if (abre <= 0) return;
  const x = 130, w = 820, y0 = 336, h0 = 430, h = Math.round(h0 * abre), yy = y0 + (h0 - h) / 2;
  cx.fillStyle = "rgba(0,0,0,.45)"; cx.fillRect(x + 14, yy + 16, w, h);
  cx.fillStyle = "#4a2a14"; cx.fillRect(x, yy, w, h);
  cx.fillStyle = "#f2e2b8"; cx.fillRect(x + 8, yy + 8, w - 16, h - 16);
  cx.fillStyle = "#e2cc98"; for (let i = 0; i < 18; i++) { const r = rng(i + 4); cx.fillRect(x + 20 + Math.floor(r() * (w - 60) / 8) * 8, yy + 20 + Math.floor(r() * Math.max(1, (h - 60)) / 8) * 8, 16, 8); }
  // rolos em cima e embaixo
  for (const ry of [yy - 18, yy + h - 18]) { cx.fillStyle = "#4a2a14"; cx.fillRect(x - 24, ry, w + 48, 36); cx.fillStyle = "#c9a865"; cx.fillRect(x - 18, ry + 6, w + 36, 24); cx.fillStyle = "#e0c88a"; cx.fillRect(x - 18, ry + 6, w + 36, 6); }
  if (abre < 1) return;
  const c = "#4a2a14";
  cx.fillStyle = "#a8202e"; chanfro(x + 60, y0 + 36, 92, 92, 8); txt(e.rank, x + 106, y0 + 110, { f: "P2", tam: 54, al: "center", cor: "#ffffff", sd: 4 });
  txt("MISSÃO", x + 180, y0 + 74, { f: "P2", tam: 30, cor: c, sombra: false });
  txt("RANK " + e.rank + " · SEM CLASSE", x + 180, y0 + 118, { f: "P2", tam: 20, cor: "#8a5a30", sombra: false });
  cx.fillStyle = "#c9a865"; cx.fillRect(x + 60, y0 + 152, w - 120, 6);
  txt(e.titulo, W / 2, y0 + 222, { tam: 56, peso: 700, al: "center", cor: c, sombra: false });
  icone("moeda", x + 70, y0 + 256, 7);
  txt("RECOMPENSA: " + e.recompensa, x + 150, y0 + 300, { f: "P2", tam: 26, cor: c, sombra: false });
  const gl = Math.floor(t * 10) % 3 === 0, dx = gl ? 8 : 0;
  if (gl) txt("RECOMPENSA SECRETA: ???", x + 70 - 6, y0 + 370, { f: "P2", tam: 24, cor: "rgba(80,230,255,.8)", sombra: false });
  txt("RECOMPENSA SECRETA: ???", x + 70 + dx, y0 + 370, { f: "P2", tam: 24, cor: gl ? "#b46be0" : "#7a3aa0", sombra: false });
  if (k > 2.1) { // carimbo
    const s = back((k - 2.1) / 0.25);
    cx.save(); cx.translate(x + w - 170, y0 + 300); cx.rotate(-0.2); cx.scale(s, s);
    cx.strokeStyle = "#c0202e"; cx.lineWidth = 8; cx.strokeRect(-130, -46, 260, 92);
    txt("ACEITA", 0, 20, { f: "P2", tam: 40, al: "center", cor: "#c0202e", sombra: false }); cx.restore();
  }
}
function cartaMonstro(t, te) {
  const e = ult("monstro", t, m => m.t >= te.t); if (!e) return;
  const m = MONS[e.id], k = t - e.t, der = ult("derrota", t);
  let x = 60 + Math.round((1 - easeOut(k / 0.3)) * 125) * 8;
  if (der && t > der.t + 1.2) x += Math.round(easeOut((t - der.t - 1.2) / 0.3) * 125) * 8;
  if (x > W) return;
  janela(x, 330, 960, 196, { borda: "#ff9a3a", fundo: "#3a1420", fundo2: "#1c0a12" });
  txt(m.nome, x + 40, 400, { f: "P2", tam: 32 });
  cx.fillStyle = "#8a94b0"; chanfro(x + 40, 422, 150, 40, 4); txt(m.raridade, x + 115, 452, { f: "P2", tam: 20, al: "center", cor: OL, sombra: false });
  cx.fillStyle = "#ff9a3a"; chanfro(x + 204, 422, 110, 40, 4); txt("LV " + m.nivel, x + 259, 452, { f: "P2", tam: 20, al: "center", cor: OL, sombra: false });
  const hp = hpGoblin(t, e.id);
  txt("HP", x + 340, 452, { f: "P2", tam: 20, cor: "#ff8a96", sd: 2 });
  barra(x + 400, 428, 380, 28, hp / m.hp, hp / m.hp < 0.3 ? VERMELHO : "#ff9a3a", 10);
  txt(hp + "/" + m.hp, x + 920, 456, { f: "P2", tam: 22, al: "right" });
  const fa = ult("farinha", t, f => f.t >= te.t);
  if (fa && t > fa.t + 0.45) { cx.fillStyle = Math.floor(t * 4) % 2 ? "#e6d6ff" : "#ffffff"; chanfro(x + 760, 362, 160, 44, 4); txt("CEGO", x + 840, 395, { f: "P2", tam: 22, al: "center", cor: OL, sombra: false }); }
}
function numeroDano(s, x, y, k, o = {}) {
  if (k < 0 || k > 1.6) return;
  const pulo = k < 0.35 ? Math.round(Math.sin(k / 0.35 * Math.PI) * 6) * 8 : 0, sobe = k > 1.1 ? (k - 1.1) * 100 : 0;
  cx.globalAlpha = k > 1.3 ? clamp(1 - (k - 1.3) / 0.3) : 1;
  txt(s, x, y - pulo - sobe, { f: "P2", tam: o.tam || 52, al: "center", cor: o.cor || "#ff6b7a", contorno: OL, sd: 5 });
  cx.globalAlpha = 1;
}

// ---------- telas ----------
const POS = { kael: 38, goblin: 96, chao: 150 };
function salao(t, te) {
  g.drawImage(SALAO, 0, 0);
  for (const x of [39, 97]) chama(x, 54, t + x);
  // cristal: aceso, cor do despertar, ou cinza depois da falha
  const ds = evs("desperta", d => d.t >= te.t && d.t <= t), ultimo = ds[ds.length - 1];
  const falhou = ds.find(d => d.falha);
  let estado = "aceso", cor = null;
  if (falhou && t > falhou.t + 0.5) estado = "cinza";
  else if (ultimo && ultimo.fica && !ultimo.falha && t - ultimo.t >= 1.4) cor = ultimo.cor;
  else if (ultimo && t - ultimo.t < 1.4) cor = ultimo.falha ? (Math.floor(t * 12) % 2 ? "#ffffff" : "#7a7f8a") : ultimo.cor;
  cristal(t, estado, cor);
  // estilhaços caindo na falha
  if (falhou && t > falhou.t + 0.5 && t < falhou.t + 1.4) { const kk = t - falhou.t - 0.5; for (let i = 0; i < 6; i++) R("#9aa0ab", 60 + i * 3, 100 + Math.round(kk * kk * 60) + i % 3, 1, 1); }
  // gente: os dois jovens, o Kael, o Dante entrando
  const bl = ult("bloqueio", t, b => b.t >= te.t), inv = ult("invoca", t, v => v.t >= te.t);
  const ord = (te.gente || ["j1", "j2", "kael", "dante"]).map(id => {
    const p = PERS[id], q = id === "kael" ? { x: 50, y: 152, anda: false } : posicao(id, t);
    return { p, ...q, y: id === "kael" ? 152 : (p.y ?? 150) };
  }).filter(q => q.x > -12 && q.x < LW + 12).sort((a, b) => a.y - b.y);
  for (const q of ord) {
    const dk = ds.find(d => d.quem === "kael"), ex = exprEm(q.p.id, t);
    const toca = (q.p.id === "kael" && dk && t > dk.t - 0.4 && t < dk.t + 0.6) || (q.p.id === "dante" && bl && t > bl.t - 0.35 && t < bl.t + 0.15);
    if (q.p.id === "kael" && inv && t > inv.t) { const pul = Math.floor(t * 6) % 2; g.fillStyle = "#1a0a26"; g.fillRect(q.x - 9 - pul, q.y - 1, 18 + 2 * pul, 4); g.fillStyle = "#5a2a7a"; g.fillRect(q.x - 7, q.y, 14, 1); }
    boneco(q.p.ap, q.x, q.y, { t, anda: q.anda, frame: Math.floor(t * 6) % 2, expr: ex, falando: falandoEm(q.p.id, t), acena: toca, seed: q.p.seed });
  }
  // a alma do goblin sobe da sombra do Kael e fica entre ele e o Dante
  if (inv && t > inv.t) {
    const k = t - inv.t, sobe = easeOut(clamp(k / 0.7)), gx = 50 + Math.round(easeOut(clamp(k / 0.7)) * 14), gy = 152 + Math.round((1 - sobe) * 10) + Math.round(Math.sin(t * 5));
    g.save(); g.globalAlpha = (0.35 + 0.55 * sobe) * (Math.floor(t * 10) % 7 === 0 ? 0.7 : 1);
    goblin(gx, gy, { fantasma: true, espelho: true, ataque: bl && t > bl.t - 0.2 && t < bl.t + 0.4, sombra: false });
    g.restore();
    fumaca(gx, 150, t, 22, 8, 11, "#2a1438");
  }
  for (const e of evs("emote", e => t >= e.t && t < e.t + (e.dura || 1))) { const q = posicao(e.quem, t); emoteRiso(q.x + 2, q.y - 52, (t - e.t) / (e.dura || 1)); }
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  for (const x of [39, 97]) luzTocha(x * P, 50 * P, t, 260);
  // brilho do cristal e coluna de luz no despertar
  const glow = estado === "cinza" ? 0 : 0.18 + Math.sin(t * 3) * 0.05;
  if (glow) { const gr = cx.createRadialGradient(536, 832, 20, 536, 832, 300); gr.addColorStop(0, `rgba(160,232,255,${glow})`); gr.addColorStop(1, "rgba(160,232,255,0)"); cx.fillStyle = gr; cx.fillRect(200, 500, 680, 680); }
  if (ultimo && !ultimo.falha && t - ultimo.t < 1.2) {
    const k = t - ultimo.t, a = (1 - k / 1.2) * 0.55;
    cx.fillStyle = ultimo.cor; cx.globalAlpha = a; cx.fillRect(536 - 60 + Math.round(k * 8) * 4, 300, 120 - Math.round(k * 8) * 8, 600); cx.globalAlpha = 1;
  }
  if (falhou && t > falhou.t && t < falhou.t + 0.3) { cx.fillStyle = "rgba(255,255,255,.6)"; cx.fillRect(0, 300, W, 990); }
  if (inv && t > inv.t) { const a = 0.16 + Math.sin(t * 4) * 0.05; const gr = cx.createRadialGradient(57 * P, 140 * P, 20, 57 * P, 140 * P, 420); gr.addColorStop(0, `rgba(180,107,224,${a})`); gr.addColorStop(1, "rgba(180,107,224,0)"); cx.fillStyle = gr; cx.fillRect(0, 300, W, 990); }
  if (bl && t > bl.t && t < bl.t + 1.5) {
    const k = t - bl.t;
    if (k < 0.12) { cx.fillStyle = "rgba(230,214,255,.75)"; cx.fillRect(0, 300, W, 990); }
    const s = back(clamp(k / 0.22)); cx.globalAlpha = k > 1.2 ? clamp((1.5 - k) / 0.3) : 1;
    cx.save(); cx.translate(W / 2, 600); cx.scale(s, s);
    txt("BLOQUEADO!", 0, 0, { f: "P2", tam: 84, al: "center", cor: LILAS, contorno: OL, sd: 7 }); cx.restore();
    cx.globalAlpha = 1;
  }
  // placas: classe de quem despertou; o Kael ganha "???"; o Dante, a dele
  const placas = [];
  for (const d of ds) placas.push([d.quem, d.falha ? "???" : d.classe, d.t]);
  const dEnt = evs("anda", a => a.quem === "dante")[0];
  if (dEnt && t > dEnt.t + (dEnt.dura || 1)) placas.push(["dante", "GUERREIRO", dEnt.t + (dEnt.dura || 1)]);
  for (const [id, classe, t0] of placas) {
    const p = PERS[id], q = id === "kael" ? { x: 50, y: 152 } : posicao(id, t);
    placa({ ...p, classe, npc: id !== "dante" && id !== "kael" ? true : p.npc }, q.x * P, (q.y - (id === "dante" ? 36 : 27)) * P, t, (t - t0 - 0.3) / 0.3, id === "dante" ? 1 : 0.8);
  }
  // rebobinando: "12 HORAS ANTES" e o nome da série
  if (te.rebobina) {
    const k = t - te.t;
    if (k < 1.3) {
      const r = rng(Math.floor(t * 24)); cx.fillStyle = "rgba(20,30,60,.35)"; cx.fillRect(0, 300, W, 990);
      for (let i = 0; i < 9; i++) { cx.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.1})`; cx.fillRect(0, 300 + Math.floor(r() * 120) * 8, W, 8 + Math.floor(r() * 3) * 8); }
      txt("<< 12 HORAS ANTES", W / 2, 760, { f: "P2", tam: 48, al: "center", cor: "#ffffff", contorno: OL, sd: 5 });
    } else if (k < 3.6) {
      const a = passo(clamp((k - 1.3) / 0.25), 4) * (k > 3.3 ? passo(clamp((3.6 - k) / 0.3), 4) : 1);
      cx.globalAlpha = a;
      txt("SEM", W / 2, 470, { f: "P2", tam: 96, al: "center", cor: "#d9b3ff", contorno: OL, sd: 7 });
      txt("CLASSE", W / 2, 590, { f: "P2", tam: 110, al: "center", cor: "#ffffff", contorno: OL, sd: 8 });
      janela(250, 630, 580, 86, { fundo: "#5a2a7a", fundo2: "#2a1240" });
      txt(C.episodio, W / 2, 688, { f: "P2", tam: 30, al: "center", cor: "#ffffff", sd: 3 });
      cx.globalAlpha = 1;
    }
  }
}
function balcao(t, te) {
  // parede de tábuas, quadro de missões, prateleiras; a Lia atrás do balcão, o Kael na frente
  tabuas(g, 0, 0, LW, 120, "#4a3020", 8);
  R("#2a1a10", 0, 0, LW, 5); R(OL, 8, 14, 54, 50); R("#a8743e", 9, 15, 52, 48);
  const r = rng(6); for (let i = 0; i < 6; i++) { const x = 12 + (i % 3) * 16 + Math.floor(r() * 3), y = 19 + Math.floor(i / 3) * 22 + Math.floor(r() * 3); R(OL, x - 1, y - 1, 12, 17); R("#f2e2b8", x, y, 10, 15); R("#c9a865", x + 1, y + 4, 8, 1); R("#c9a865", x + 1, y + 7, 6, 1); R("#c9a865", x + 1, y + 10, 7, 1); R("#e23b4a", x + 4, y, 2, 1); }
  for (const y of [34, 60]) { R(OL, 74, y, 56, 4); R("#6b3e1e", 75, y + 1, 54, 2); for (let i = 0; i < 6; i++) { const c = ["#e23b4a", "#3f9b4f", "#4fb6ff", OURO, ROXO, "#e8962a"][i]; R(OL, 77 + i * 9, y - 10, 7, 10); R(c, 78 + i * 9, y - 9, 5, 9); R("#ffffff", 78 + i * 9, y - 8, 1, 3); } }
  // candeeiro pendurado
  R(OL, 66, 0, 1, 70); R(OL, 63, 70, 7, 5); R("#ffd84a", 64, 71, 5, 3);
  boneco(PERS.lia.ap, 96, 124, { t, expr: "neutro", falando: falandoEm("lia", t), seed: 3, sombra: false });
  R(OL, 0, 117, LW, 24); R("#8a5a30", 0, 118, LW, 5); R("#a8743e", 0, 118, LW, 1); R("#6b3e1e", 0, 123, LW, 17);
  for (let x = 4; x < LW; x += 22) { R("#5a3418", x, 126, 18, 11); R("#7a4a2a", x + 1, 127, 16, 1); }
  R(OL, 104, 112, 12, 6); R("#c9a865", 105, 113, 10, 4); R("#4a2a14", 106, 114, 8, 1); // o livro de registro
  tabuas(g, 0, 141, LW, LH - 141, "#5a3a22", 9);
  boneco(PERS.kael.ap, 38, 154, { t, expr: exprEm("kael", t), seed: 1 });
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  luzTocha(536, 580, t, 520, 0.14);
}
function porao(t, te) {
  g.drawImage(PORAO, 0, 0); chama(67, 55, t, 2);
  const gancho = te.gancho, depois = te.depois;
  const fa = ult("farinha", t, f => f.t >= te.t), cr = ult("critico", t, c => c.t >= te.t), der = ult("derrota", t, d => d.t >= te.t);
  const mo = ult("monstro", t, m => m.t >= te.t);
  // câmera lenta do crítico
  // ---- Kael ----
  let kx = POS.kael, kExpr = exprEm("kael", t), kAcena = false, kBranco = false;
  const golpes = evs("golpe", e => e.t >= te.t && t >= e.t && t < e.t + 0.9);
  for (const gp of golpes) {
    const k = t - gp.t;
    if (gp.de === "kael") { kAcena = k < 0.5; kx += k < 0.2 ? Math.round(passo(k / 0.2, 4) * 40) : k < 0.5 ? 40 : Math.round((1 - passo((k - 0.5) / 0.3, 4)) * 40); }
    if (gp.em_quem === "kael" && k > 0.3 && k < 0.75) { kx -= Math.round(passo((k - 0.3) / 0.15, 3) * 4); kBranco = Math.floor(k * 20) % 2 === 0; kExpr = "choque"; }
  }
  if (cr) { const k = t - cr.t; if (k < 0.5) { kx += Math.round(passo(k / 0.5, 6) * 46); kAcena = true; } else if (k < 2.6) { kx += 46; kAcena = k < 1.2; } else kx += Math.round((1 - passo((k - 2.6) / 0.4, 4)) * 46); }
  if (fa && t - fa.t < 0.45) kAcena = true;
  const alma = ult("alma", t, a => a.t >= te.t);
  if (gancho) {
    bonecoDeitado(PERS.kael.ap, 50, 143, { t, expr: "choque", seed: 1 });
    R(OL, 56, 148, 9, 3); R("#c8ccd8", 57, 149, 6, 1); R("#5a3418", 63, 149, 2, 1); // a faca caída
  } else {
    // sombra do Kael: cresce e escurece depois que a alma entra
    const ka = alma ? clamp((t - alma.t - (alma.dura || 1.5) * 0.7) / 0.5) : 0;
    if (ka > 0) { const pul = Math.floor(t * 6) % 2; g.fillStyle = "#1a0a26"; g.fillRect(kx - 9 - pul, POS.chao - 1, 18 + 2 * pul, 4); g.fillStyle = "#5a2a7a"; g.fillRect(kx - 7, POS.chao, 14, 1); }
    boneco(PERS.kael.ap, kx, POS.chao, { t, expr: kExpr, acena: kAcena, falando: falandoEm("kael", t), seed: 1 });
    if (kBranco) partes(bonecoPartes(PERS.kael.ap, { t, expr: "choque" }).map(p => ["#ffffff", ...p.slice(1)]), kx - 7, POS.chao - 23, g, "#ffffff");
    if (!kAcena) { R(OL, kx + 5, POS.chao - 9, 2, 6); R("#c8ccd8", kx + 5, POS.chao - 13, 1, 5); }
    else { R(OL, kx - 9, POS.chao - 16, 2, 7); R("#c8ccd8", kx - 9, POS.chao - 21, 1, 5); }
  }
  // ---- goblin ----
  if (gancho) {
    const k = t - te.t, gx = 82 - Math.round(k * 2), gy = 126 - Math.round(k * 1.2);
    goblin(gx, gy, { salto: true, chao: POS.chao });
  } else if (!depois) {
    let gx = POS.goblin, gy = POS.chao, ataque = false, branco = false;
    const visto = mo && t >= mo.t;
    for (const gp of golpes) {
      const k = t - gp.t;
      if (gp.de === "goblin") { ataque = k > 0.1 && k < 0.55; gx -= k < 0.15 ? -Math.round(passo(k / 0.15, 2) * 3) : k < 0.3 ? Math.round(passo((k - 0.15) / 0.15, 3) * 40) : k < 0.55 ? 40 : Math.round((1 - passo((k - 0.55) / 0.3, 4)) * 40); }
      if (gp.em_quem === "goblin" && k > 0.18 && k < 0.4) branco = Math.floor(k * 20) % 2 === 0;
    }
    if (cr && t > cr.t + 0.5) { const k = t - cr.t - 0.5; gx += Math.round(passo(clamp(k / 0.3), 3) * 6); branco = k < 0.8 && Math.floor(k * 14) % 2 === 0; gy -= k < 0.3 ? Math.round(Math.sin(k / 0.3 * Math.PI) * 6) : 0; }
    const morto = der && t > der.t + 0.6;
    if (!morto) {
      const bob = Math.round(Math.sin(t * 6) * 1);
      const pisca = der && t > der.t && Math.floor((t - der.t) * 16) % 2 === 0;
      if (!pisca) goblin(gx, gy + (visto ? bob : 0), { silhueta: !visto, ataque, branco, cego: fa && t > fa.t + 0.45, chao: POS.chao });
      if (!visto && Math.floor(t * 3) % 4 === 0) R("#0d0a12", gx - 6, gy - 21, 11, 3); // pisca no escuro
      if (der && t > der.t) fumaca(gx, gy - 12, t, Math.round(clamp((t - der.t) / 0.6) * 40), 9, 5);
    } else fumaca(POS.goblin, POS.chao - 10, t, 44, 10, 5);
    // risada do goblin quando o golpe do Kael tira 2
    for (const gp of evs("golpe", e => e.de === "kael" && e.t >= te.t && t > e.t + 0.45 && t < e.t + 1.6)) emoteRiso(POS.goblin + 6, POS.chao - 36, (t - gp.t - 0.45) / 1.15);
  } else {
    // depois da luta: a fumaça fica, e depois escorre pelo chão até a sombra do Kael
    const k = alma ? clamp((t - alma.t) / (alma.dura || 1.5)) : 0;
    const fx = POS.goblin + (POS.kael - POS.goblin) * easeOut(k), fy = POS.chao - 10 + 9 * easeOut(Math.min(1, k * 2));
    if (k < 1) fumaca(fx, fy, t, Math.round(44 * (1 - k * 0.6)), 10 - k * 4, 5);
    if (alma && k > 0 && k < 1) for (let i = 0; i < 18; i++) { const kk = clamp(k - i * 0.03); const x = POS.goblin + (POS.kael - POS.goblin) * easeOut(kk); R(i % 3 ? "#2a1438" : "#5a2a7a", x, POS.chao - 1 + (i % 2), 2, 1); }
  }
  // saco de farinha voando
  if (fa && t > fa.t && t < fa.t + 0.45) {
    const k = (t - fa.t) / 0.45, x = POS.kael + (POS.goblin - POS.kael) * k, y = POS.chao - 18 - Math.sin(k * Math.PI) * 26;
    R(OL, x - 4, y - 4, 9, 9); R("#e8e0cc", x - 3, y - 3, 7, 7); R("#c9a865", x - 1, y - 5, 3, 2);
  }
  if (fa && t > fa.t + 0.45 && t < fa.t + 1.8) { const k = t - fa.t - 0.45; fumaca(POS.goblin - 2, POS.chao - 16 - k * 6, k * 0.4, Math.round(60 * (1 - k / 1.35)), 10 + k * 10, 8, "#f4f1e6"); }
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  luzTocha(67 * P, 52 * P, t, 520, 0.2);
  vinhetaEscura(depois ? 0.85 : 0.7);
  // gancho: câmera lenta vermelha e congelamento no fim
  if (gancho) {
    const pul = 0.12 + (Math.floor(t * 3) % 2) * 0.08; cx.fillStyle = `rgba(200,20,40,${pul})`; cx.fillRect(0, 300, W, 990);
    const fimG = L.falas[1].t0 - t; if (fimG < 0.25) { cx.fillStyle = `rgba(255,255,255,${clamp(1 - fimG / 0.25) * 0.8})`; cx.fillRect(0, 0, W, H); }
  }
  // HP baixo: bordas vermelhas
  if (!gancho && hpEm(t) / hpMaxEm(t) <= 0.2) { const a = 0.18 + (Math.floor(t * 4) % 2) * 0.14; const gr = cx.createRadialGradient(W / 2, 760, 300, W / 2, 760, 900); gr.addColorStop(0, "rgba(255,0,30,0)"); gr.addColorStop(1, `rgba(255,0,30,${a})`); cx.fillStyle = gr; cx.fillRect(0, 300, W, 990); }
  if (!gancho && !depois && !(cr && t >= cr.t && t < cr.t + 2.6)) cartaMonstro(t, te);
  // números de dano
  for (const gp of evs("golpe", e => e.t >= te.t)) {
    const k = t - gp.t - 0.3; if (k < 0) continue;
    const alvoKael = gp.em_quem === "kael";
    numeroDano("-" + gp.dano, (alvoKael ? POS.kael : POS.goblin) * P, (alvoKael ? 1000 : 1010), k, { tam: alvoKael ? 56 : 40, cor: alvoKael ? "#ff6b7a" : "#ffffff" });
  }
  // crítico: barras de cinema, linhas de velocidade, CRÍTICO!
  if (cr && t >= cr.t && t < cr.t + 2.6) {
    const k = t - cr.t, barK = passo(clamp(k / 0.2), 4) * (k > 2.3 ? passo(clamp((2.6 - k) / 0.3), 4) : 1);
    cx.fillStyle = "#000"; cx.fillRect(0, 300, W, Math.round(barK * 90 / 8) * 8); cx.fillRect(0, 1290 - Math.round(barK * 90 / 8) * 8, W, Math.round(barK * 90 / 8) * 8);
    if (k < 0.6) { const r = rng(Math.floor(t * 30)); cx.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 14; i++) cx.fillRect(0, 420 + Math.floor(r() * 90) * 8, 300 + Math.floor(r() * 60) * 8, 8); }
    if (k > 0.5 && k < 0.62) { cx.fillStyle = "rgba(255,255,255,.85)"; cx.fillRect(0, 300, W, 990); }
    if (k > 0.5) {
      const s = back((k - 0.5) / 0.25);
      cx.save(); cx.translate(W / 2, 560); cx.scale(s, s);
      txt("CRÍTICO!", 0, 0, { f: "P2", tam: 92, al: "center", cor: AMARELO, contorno: OL, sd: 7 });
      txt("x3", 0, 110, { f: "P2", tam: 64, al: "center", cor: VERMELHO, contorno: OL, sd: 6 });
      cx.restore();
      if (k > 0.9) txt("CHANCE: 0,5%", W / 2, 800, { f: "P2", tam: 34, al: "center", cor: "#ffffff", contorno: OL, sd: 4 });
      numeroDano("-" + cr.dano, POS.goblin * P, 1000, k - 0.5, { tam: 76, cor: AMARELO });
    }
  }
  if (der && t > der.t + 0.4 && t < der.t + 2.0) {
    const k = t - der.t - 0.4, ab = passo(clamp(k / 0.2), 4) * (k > 1.4 ? passo(clamp((1.6 - k) / 0.2), 4) : 1);
    janela(140, 330 + (1 - ab) * 60, 800, 120 * ab, { borda: OURO, fundo: "#5a3a10", fundo2: "#2a1a06" });
    if (ab >= 1) txt("INIMIGO DERROTADO", W / 2, 408, { f: "P2", tam: 36, al: "center", cor: OURO, sd: 4 });
  }
  // XP ganho e a recompensa secreta
  for (const e of evs("ganho", e => t >= e.t && t < e.t + 1.7)) {
    const k = t - e.t;
    if (!e.secreta) numeroDano(e.texto, POS.goblin * P, 1000, k, { tam: 64, cor: OURO });
    else {
      const ab = passo(clamp(k / 0.2), 4);
      janela(110, 560, 860, 300 * ab, { borda: OURO, fundo: "#4a2a7a", fundo2: "#22103e" }); if (ab < 1) continue;
      icone("estrela", 150, 600, 6); icone("estrela", 870, 600, 6);
      txt("RECOMPENSA SECRETA", W / 2, 650, { f: "P2", tam: 34, al: "center", cor: OURO, sd: 4 });
      txt(e.sub, W / 2, 740, { tam: 46, peso: 700, al: "center", cor: "#ffffff" });
      txt(e.texto, W / 2, 822, { f: "P2", tam: 44, al: "center", cor: AMARELO, contorno: OL, sd: 4 });
    }
  }
  if (gancho) evs("sistema", e => e.t >= te.t && t >= e.t && t < e.t + (e.dura || 2)).forEach(e => painelSistema(t, e));
}
function escada(t, te) {
  g.drawImage(ESCADA, 0, 0);
  const k = t - te.t;
  // a figura no alto da escada, contra a luz da porta
  const ap = PERS.mascara.ap;
  boneco(ap, 110, 74, { t, seed: 4, sombra: false });
  // poeira no feixe de luz
  const r = rng(13); for (let i = 0; i < 26; i++) { const fx = 70 + r() * 50, fy = 60 + ((r() * 100 + k * 8 * (0.5 + r())) % 100); if (fy - 60 < (fx - 70) * 1.4 + 20) R("#ffe7a0", fx, fy, 1, 1); }
  boneco(PERS.kael.ap, 24, 151, { t, expr: "choque", seed: 1 });
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  // feixe de luz da porta
  cx.save(); cx.globalCompositeOperation = "lighter";
  const gr = cx.createLinearGradient(880, 360, 300, 1200); gr.addColorStop(0, "rgba(255,200,110,.28)"); gr.addColorStop(1, "rgba(255,200,110,0)");
  cx.fillStyle = gr; cx.beginPath(); cx.moveTo(800, 300); cx.lineTo(960, 300); cx.lineTo(560, 1290); cx.lineTo(120, 1290); cx.fill(); cx.restore();
  vinhetaEscura(0.8);
  // aparece do escuro; os olhos acendem
  const ap1 = clamp(k / 0.5); if (ap1 < 1) { cx.fillStyle = `rgba(4,2,10,${1 - passo(ap1, 5)})`; cx.fillRect(0, 300, W, 990); }
  if (k > 0.5) {
    const a = 0.45 + Math.sin(t * 9) * 0.1;
    for (const ex of [110 - 7 + 5, 110 - 7 + 9]) { const gx = ex * P, gy = (74 - 23 + 6) * P + 4; const gl = cx.createRadialGradient(gx, gy, 2, gx, gy, 60); gl.addColorStop(0, `rgba(230,184,255,${a})`); gl.addColorStop(1, "rgba(180,107,224,0)"); cx.fillStyle = gl; cx.fillRect(gx - 60, gy - 60, 120, 120); }
  }
  if (k > 0.45 && k < 0.6) { cx.fillStyle = "rgba(180,107,224,.35)"; cx.fillRect(0, 300, W, 990); }
}
function escolha3(t, te) {
  g.drawImage(PORAO, 0, 0); chama(67, 55, t, 2);
  boneco(PERS.kael.ap, POS.kael, POS.chao, { t, expr: "neutro", seed: 1 });
  cx.imageSmoothingEnabled = false; cx.drawImage(low, 0, 0, W, H);
  cx.fillStyle = "rgba(8,6,20,.7)"; cx.fillRect(0, 0, W, H);
  const k = t - te.t, abre = passo(k / 0.25, 5), x = 60, w = 960, y0 = 330, h0 = 900, h = Math.round(h0 * abre);
  janela(x, y0 + (h0 - h) / 2, w, h); if (abre < 1) return;
  const [t1, t2] = (te.titulo || "QUAL CLASSE|O KAEL DESPERTA?").split("|");
  txt(t1, W / 2, y0 + 82, { f: "P2", tam: 40, al: "center", cor: AMARELO, sd: 4 });
  if (t2) txt(t2, W / 2, y0 + 140, { f: "P2", tam: 40, al: "center", cor: AMARELO, sd: 4 });
  (te.opcoes || []).forEach((o, i) => {
    const y = y0 + 190 + i * 230, ak = clamp((k - 0.3 - i * 0.25) / 0.2); if (ak <= 0) return;
    const fala = L.falas.find(f => f.t0 <= t && t <= f.t1 + 0.4);
    const num = fala && fala.palavras.find(p => p.w.startsWith(String(i + 1)) && t >= p.t0 && t < p.t0 + 0.8);
    janela(x + 36, y, w - 72, 200, num ? { borda: AMARELO, fundo: "#3a4a9e", fundo2: "#222c6a" } : { fundo: "#222a5e", fundo2: "#161c46" });
    cx.fillStyle = o.cor; chanfro(x + 70, y + 36, 112, 128, 8);
    txt(String(i + 1), x + 126, y + 132, { f: "P2", tam: 72, al: "center", cor: "#ffffff", sd: 5 });
    icone(o.icone, x + 210, y + 56, o.icone === "caveira" ? 9 : 9);
    txt(o.texto, x + 320, y + 96, { f: "P2", tam: 38, cor: o.cor === ROXO ? "#e0b8ff" : "#ffffff" });
    txt(o.sub, x + 320, y + 158, { tam: 38, peso: 600, cor: "#b9c2e6" });
  });
}

// ---------- tremor e transição ----------
function tremorM(t) {
  let a = 0;
  for (const e of EV) {
    if (e.t > t) break; const d = t - e.t;
    if (e.tipo === "golpe" && e.em_quem === "kael" && d > 0.3 && d < 0.6) a = Math.max(a, 24 * (1 - (d - 0.3) / 0.3));
    if (e.tipo === "critico" && d > 0.5 && d < 0.9) a = Math.max(a, 32 * (1 - (d - 0.5) / 0.4));
    if (e.tipo === "tela" && e.valor === "escada" && d > 0.45 && d < 0.8) a = Math.max(a, 16 * (1 - (d - 0.45) / 0.35));
    if (e.tipo === "bloqueio" && d > 0 && d < 0.35) a = Math.max(a, 28 * (1 - d / 0.35));
    if (e.tipo === "desperta" && !e.falha && d > 0 && d < 0.5) a = Math.max(a, 12 * (1 - d / 0.5));
    if (e.tipo === "desperta" && e.falha && d > 0 && d < 0.4) a = Math.max(a, 14 * (1 - d / 0.4));
  }
  if (!a) return [0, 0];
  const r = rng(Math.floor(t * 30) + 7); return [Math.round((r() * 2 - 1) * a / 8) * 8, Math.round((r() * 2 - 1) * a / 8) * 8];
}
function transicaoM(t) {
  const TR = 0.3;
  for (const e of evs("tela")) {
    const d = t - e.t; if (Math.abs(d) >= TR || e.t < 0.35 || e.rebobina) continue;
    const p = 1 - Math.abs(d) / TR; cx.fillStyle = ESCURO;
    const c = 120; for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) if ((i + j) / 23 < p * 1.12 - 0.06) cx.fillRect(i * c, j * c, c, c);
  }
}

// ---------- contrato ----------
function iniciar(l) {
  L = l; C = l.cena; EV = l.eventos.slice().sort((a, b) => a.t - b.t);
  C.personagens.forEach((p, i) => { PERS[p.id] = p; p.seed = i * 0.77; });
  C.monstros.forEach((m, i) => { MONS[m.id] = m; m.seed = i * 0.9; });
  desenhaSalao(); desenhaPorao(); desenhaEscada(); paginar();
}
function quadro(t) {
  const te = telaM(t); const [sx, sy] = tremorM(t);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = ESCURO; cx.fillRect(0, 0, W, H);
  cx.setTransform(1, 0, 0, 1, sx, sy);
  g.clearRect(0, 0, LW, LH); g.imageSmoothingEnabled = false;
  const v = te.valor;
  if (v === "salao") salao(t, te);
  else if (v === "balcao") { balcao(t, te); pergaminho(t); }
  else if (v === "porao") porao(t, te);
  else if (v === "escada") escada(t, te);
  else if (v === "levelup") levelup(t, te);
  else if (v === "escolha3") escolha3(t, te);
  else if (v === "produto") produto(t, te);
  if (v === "salao") fichaRPG(t);
  // painéis do sistema (menos o do gancho, desenhado na própria cena) e as faixas de falha de imagem
  const sis = evs("sistema", e => t >= e.t && t < e.t + (e.dura || 2) && e.t >= te.t && !te.gancho);
  if (sis.some(e => e.glitch)) faixasGlitch(t, 1);
  sis.forEach(e => painelSistema(t, e));
  if (v !== "levelup") hudRPG(t);
  caixaDialogo(t);
  cx.setTransform(1, 0, 0, 1, 0, 0);
  transicaoM(t);
}
