// Estilo Lojinha: cartum 2D vertical (1080x1920) desenhado em Canvas. Tudo é função do tempo: quadro(t).
const W = 1080, H = 1920, INK = "#2b1b17";
const cv = document.getElementById("c"), g = cv.getContext("2d");
let L = null; // linha do tempo (narrar.py): falas, legendas, eventos absolutos, cena
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c1 = 2.2; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function caixa(x, y, w, h, r, fill, lw = 5, stroke = INK) { rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function texto(s, x, y, size, fill, { weight = 900, align = "center", stroke = null, lw = 0, base = "middle" } = {}) {
  g.font = `${weight} ${size}px "Inter", "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = base;
  if (stroke) { g.lineJoin = "round"; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}

// ---------- cenários ----------
function paredeListrada(y0, y1, c1, c2) {
  g.fillStyle = c1; g.fillRect(0, y0, W, y1 - y0);
  g.fillStyle = c2; for (let x = 0; x < W; x += 72) g.fillRect(x, y0, 36, y1 - y0);
}
function piso(y0, c1, c2) {
  g.fillStyle = c1; g.fillRect(0, y0, W, H - y0);
  // xadrez com perspectiva leve: linhas mais altas perto da câmera
  let y = y0, h = 90, i = 0;
  while (y < H) {
    const n = 7, w = W / n * (1 + (y - y0) / 2200);
    const off = (W - w * n) / 2;
    for (let k = -1; k <= n; k++) if ((k + i) % 2 === 0) { g.fillStyle = c2; g.fillRect(off + k * w, y, w, h); }
    y += h; h *= 1.12; i++;
  }
  g.fillStyle = INK; g.fillRect(0, y0 - 5, W, 8);
}
function planta(x, y) {
  caixa(x - 40, y - 80, 80, 80, 10, "#c3622f");
  [[-60, -140, -0.6], [0, -190, 0], [60, -140, 0.6], [-30, -120, -0.3], [30, -120, 0.3]].forEach(([dx, dy, r]) => {
    g.save(); g.translate(x + dx * 0.6, y + dy * 0.6); g.rotate(r); caixa(-22, -60, 44, 100, 22, "#3aa84a", 4); g.restore();
  });
  g.beginPath(); g.arc(x, y - 170, 34, 0, 7); g.fillStyle = "#ff7bb5"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(x, y - 170, 12, 0, 7); g.fillStyle = "#ffd23a"; g.fill();
}
function placa(x, y, w, s, t) {
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 40, 0); g.lineTo(x + 40, y); g.moveTo(x + w - 40, 0); g.lineTo(x + w - 40, y); g.stroke();
  g.save(); g.translate(x + w / 2, y + 40); g.rotate(Math.sin(t * 1.3) * 0.012);
  caixa(-w / 2, -40, w, 90, 14, "#e8506e", 6); texto(s, 0, 4, s.length > 14 ? 40 : 48, "#fff", { stroke: "#7a1f35", lw: 8 }); g.restore();
}
function cenaLoja(c, t, meio) {
  paredeListrada(0, 1180, "#f6dfa8", "#efcf8a"); piso(1180, "#1f9e94", "#f2efe2");
  // porta
  caixa(-20, 420, 250, 760, 8, "#a8642f"); caixa(20, 470, 170, 330, 8, "#cfe9f4", 5);
  caixa(40, 830, 140, 56, 12, "#35b36a", 4); texto("ABERTO", 110, 859, 30, "#fff", { stroke: "#16502e", lw: 5 });
  // janela
  caixa(290, 430, 230, 420, 8, "#7a4a28", 8); caixa(310, 450, 190, 380, 4, "#9fd8f2", 0);
  if (c.janela === "concorrente") { caixa(330, 520, 150, 130, 6, "#f1f1f1", 4); caixa(340, 530, 130, 36, 4, "#d92b3a", 0); texto("PÃO BARATO", 405, 549, 22, "#fff"); }
  else { g.fillStyle = "#6a6f7a"; g.fillRect(310, 740, 190, 90); [["#e8506e", 330], ["#f4c430", 390], ["#37a1e8", 440]].forEach(([k, x]) => caixa(x, 705, 50, 40, 8, k, 3)); }
  g.strokeStyle = "#7a4a28"; g.lineWidth = 8; g.beginPath(); g.moveTo(405, 450); g.lineTo(405, 830); g.moveTo(310, 640); g.lineTo(500, 640); g.stroke();
  placa(540, 300, 360, c.placa || "MINHA LOJINHA", t);
  // painel de ganchos ou prateleira
  if (c.itens === "paes") {
    caixa(560, 450, 330, 360, 8, "#c78a52", 5);
    [520, 640, 760].forEach(y => { caixa(570, y + 30, 310, 14, 4, "#7a4a28", 3); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(615 + k * 72, y + 4, 34, 22, 0, 0, 7); g.fillStyle = "#e0a24a"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } });
  } else {
    caixa(560, 450, 330, 360, 8, "#d9b98a", 5);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
      const x = 600 + k * 62, y = 500 + r * 110; g.fillStyle = "#6b4a2a"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
      if (c.itens !== "vazio" && (r * 5 + k) % 2 === 0) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 16, 9, 0, 7); g.stroke(); caixa(x - 12, y + 24, 24, 34, 6, ["#e8506e", "#37a1e8", "#f4c430", "#3aa84a"][(r + k) % 4], 3); }
    }
  }
  meio();
  // balcão e caixa registradora
  caixa(690, 960, 440, 340, 10, "#b5703a", 6); caixa(670, 935, 460, 40, 8, "#d79a5e", 6);
  [0, 1, 2].forEach(i => caixa(715 + i * 130, 1010, 115, 260, 8, "#a3602c", 4));
  caixa(690, 840, 170, 100, 10, "#3fae9f", 5); caixa(705, 800, 100, 50, 6, "#1c2b2b", 4); texto(c.caixaTxt || "0,00", 755, 826, 26, "#7cffb2");
  planta(120, 1250 - 40);
}
function cenaRua(c, t, meio) {
  const gr = g.createLinearGradient(0, 0, 0, 1180); gr.addColorStop(0, c.chuva ? "#5d6b82" : "#7fd0ff"); gr.addColorStop(1, c.chuva ? "#9aa7b8" : "#d9f1ff");
  g.fillStyle = gr; g.fillRect(0, 0, W, 1180);
  [[160, 260], [640, 200], [900, 330]].forEach(([x, y], i) => { const xx = (x + t * 12 * (i + 1)) % (W + 300) - 150; g.fillStyle = c.chuva ? "#48546a" : "#fff"; [[0, 0, 90], [70, 20, 70], [-70, 24, 66]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(xx + dx, y + dy, r, 0, 7); g.fill(); }); });
  g.fillStyle = "#7d8ba0"; [[0, 760, 220, 420], [240, 700, 190, 480], [860, 720, 240, 460]].forEach(([x, y, w, h]) => { g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, y, w, h); });
  piso(1180, "#4b5160", "#4b5160");
  g.fillStyle = "#f4c430"; for (let x = 20; x < W; x += 220) g.fillRect(x, 1420, 120, 16);
  // food truck
  caixa(170, 640, 740, 500, 26, "#e8506e", 8); caixa(170, 640, 740, 90, 20, "#fff", 6);
  caixa(240, 760, 430, 230, 10, "#ffe9b0", 6); caixa(710, 760, 150, 200, 10, "#9fd8f2", 5);
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#fff" : "#d92b3a"; g.fillRect(228 + k * 56, 730, 56, 46); }
  texto("HOT DOG DO ZÉ", 540, 686, 52, "#d92b3a", { stroke: INK, lw: 0 });
  [300, 780].forEach(x => { g.beginPath(); g.arc(x, 1140, 70, 0, 7); g.fillStyle = "#222"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, 1140, 28, 0, 7); g.fillStyle = "#bbb"; g.fill(); });
  meio();
  caixa(240, 975, 430, 24, 6, "#b5703a", 5);
}

// ---------- personagens ----------
function personagem(p, t, vis = 1) {
  const { x, v = {}, y = 1560, s = 1.25 } = p, bob = Math.sin(t * 3 + x) * 5 * s, pulo = p._pulo || 0;
  const pele = v.pele || "#f1b98a", cor = v.cor || "#e0503a", calca = v.calca || "#22305a";
  g.save(); g.translate(x, y - pulo); g.scale(s * (p.flip ? -1 : 1), s); g.globalAlpha = vis;
  const piscar = (t * 0.9 + x * 0.013) % 3.1 < 0.12;
  // pernas
  [-24, 24].forEach(dx => { caixa(dx - 16, -90, 32, 80, 12, calca, 5); caixa(dx - 22 + (dx > 0 ? 6 : -6), -22, 44, 22, 11, v.sapato || "#fff", 5); });
  // braços
  const acena = p.acena ? Math.sin(t * 12) * 0.4 : 0;
  g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(-52, -190 + bob); g.lineTo(-66, -120); g.moveTo(52, -190 + bob); g.lineTo(p.aponta ? 120 : 66, p.aponta ? -230 : -120); g.stroke();
  g.strokeStyle = cor; g.lineWidth = 20; g.beginPath(); g.moveTo(-52, -190 + bob); g.lineTo(-66, -120); g.moveTo(52, -190 + bob); g.lineTo(p.aponta ? 120 : 66, p.aponta ? -230 : -120); g.stroke();
  [[-66, -112], [p.aponta ? 120 : 66, p.aponta ? -240 : -112]].forEach(([hx, hy]) => { g.beginPath(); g.arc(hx, hy + bob * 0.5, 17, 0, 7); g.fillStyle = pele; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); });
  // tronco
  caixa(-58, -210 + bob, 116, 130, 28, cor, 6);
  // cabeça
  const hy = -285 + bob;
  g.save(); g.translate(0, hy); g.rotate(Math.sin(t * 2 + x) * 0.03 + acena * 0.1);
  if (v.cabelo === "afro") { g.beginPath(); g.arc(0, -22, 78, 0, 7); g.fillStyle = v.cabCor || "#2a1810"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  if (v.cabelo === "espetado") for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 16 - 11, -48); g.lineTo(k * 17, -112 + Math.abs(k) * 8); g.lineTo(k * 16 + 11, -48); g.fillStyle = v.cabCor || "#2a1810"; g.fill(); g.lineWidth = 4; g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, 64, 62, 0, 0, 7); g.fillStyle = pele; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (v.cabelo === "bone") { g.beginPath(); g.arc(0, -14, 64, Math.PI, 0); g.fillStyle = v.bone || "#2f7de0"; g.fill(); g.lineWidth = 6; g.stroke(); caixa(-12, -22, 88, 20, 10, v.bone || "#2f7de0", 5); }
  if (v.cabelo === "coque") { g.beginPath(); g.arc(0, -66, 30, 0, 7); g.fillStyle = v.cabCor || "#2a1810"; g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.arc(0, -16, 64, Math.PI, 0); g.fill(); g.stroke(); }
  if (v.barba) { g.beginPath(); g.ellipse(0, 28, 50, 36, 0, 0, Math.PI); g.fillStyle = "#2a1810"; g.fill(); g.lineWidth = 5; g.stroke(); }
  // olhos
  [-24, 24].forEach(dx => { if (piscar) { g.lineWidth = 5; g.beginPath(); g.moveTo(dx - 14, 2); g.lineTo(dx + 14, 2); g.stroke(); } else {
    g.beginPath(); g.ellipse(dx, 0, 17, 21, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(dx + (p.olha || 0) * 6, 3, 8, 0, 7); g.fillStyle = INK; g.fill(); } });
  const exp = p.expr || v.expr || "neutro";
  g.lineWidth = 5; g.strokeStyle = INK; g.beginPath();
  if (exp === "feliz") { g.arc(0, 22, 22, 0.15, Math.PI - 0.15); }
  else if (exp === "bravo") { g.moveTo(-18, 40); g.quadraticCurveTo(0, 26, 18, 40); g.moveTo(-42, -24); g.lineTo(-10, -14); g.moveTo(42, -24); g.lineTo(10, -14); }
  else if (exp === "choque") { g.ellipse(0, 38, 12, 16, 0, 0, 7); }
  else if (exp === "cansado") { g.moveTo(-16, 38); g.lineTo(16, 38); g.moveTo(-38, 18); g.lineTo(-12, 18); g.moveTo(12, 18); g.lineTo(38, 18); }
  else { g.moveTo(-14, 38); g.lineTo(14, 38); }
  if (p.fala) { g.stroke(); g.beginPath(); g.ellipse(0, 36, 14, 4 + 11 * Math.abs(Math.sin(t * 14)), 0, 0, 7); g.fillStyle = "#6a1f2a"; g.fill(); g.lineWidth = 5; }
  g.stroke(); g.restore(); g.restore();
}
function dono(p, t, vis = 1) { // o dono(a): atrás do balcão; só o tronco aparece (recorte na linha do balcão)
  const { x, y = 1090, s = 1.12, v = {}, corte = 1000 } = p; g.save();
  g.beginPath(); g.rect(0, 0, W, corte); g.clip();
  personagem({ x, y, s, v: { cabelo: "afro", pele: "#a9633a", cor: "#ff8a2a", ...v }, expr: p.expr, olha: p.olha, acena: p.acena }, t, vis); g.restore();
}

// ---------- HUD, legenda, banner, balão, painel, fim ----------
function icone(tipo, x, y) {
  g.save(); g.translate(x, y); g.lineWidth = 3; g.strokeStyle = INK;
  if (tipo === "nota") { caixa(-18, -11, 36, 22, 4, "#3ac177", 3); g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fillStyle = "#cfffe3"; g.fill(); }
  else if (tipo === "caixa") { caixa(-18, -14, 36, 28, 4, "#e0a24a", 3); g.fillStyle = "#fff"; g.fillRect(-8, -14, 16, 8); }
  else if (tipo === "etiqueta") { g.beginPath(); g.moveTo(-18, -8); g.lineTo(6, -18); g.lineTo(20, 0); g.lineTo(0, 18); g.lineTo(-18, 10); g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); g.stroke(); }
  else if (tipo === "estrela") { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 19, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); g.stroke(); }
  else { g.strokeStyle = "#5de0a0"; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, 10); g.lineTo(-4, -2); g.lineTo(4, 6); g.lineTo(18, -12); g.stroke(); }
  g.restore();
}
function hud(t) {
  const hs = L.cena.hud || [], w = 244, gap = 12, x0 = (W - (hs.length * w + (hs.length - 1) * gap)) / 2;
  hs.forEach((h, i) => {
    let valor = h.valor, tAlt = -9;
    (L.eventos || []).filter(e => e.tipo === "hud" && e.i === i && e.t <= t).forEach(e => { valor = e.valor; tAlt = e.t; });
    const pulso = 1 + 0.16 * Math.max(0, 1 - (t - tAlt) / 0.5) * (t >= tAlt ? 1 : 0), cx = x0 + i * (w + gap) + w / 2;
    g.save(); g.translate(cx, 215); g.scale(pulso, pulso);
    const flash = (t - tAlt) < 0.6 && t >= tAlt;
    caixa(-w / 2, -60, w, 120, 18, flash ? "#3b4fa6" : "#27356b", 6, "#141a3d");
    icone(h.icone, -w / 2 + 38, -26); texto(h.rotulo, -w / 2 + 64, -26, 22, "#d6dcff", { align: "left", weight: 800 });
    texto(valor, 0, 20, valor.length > 7 ? 40 : 48, "#fff", { stroke: "#141a3d", lw: 6 }); g.restore();
  });
}
function legenda(t) {
  const ch = (L.legendas || []).find(c => t >= c.t0 && t < c.t1 + 0.05); if (!ch) return;
  const k = back((t - ch.t0) / 0.18), size = 92;
  g.save(); g.translate(W / 2, 1700); g.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  g.font = `900 ${size}px "Inter", sans-serif`; const sp = 26, ws = ch.palavras.map(p => g.measureText(p.w).width);
  let tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), x = -tot / 2;
  if (tot > 980) { const f = 980 / tot; g.scale(f, f); x = -tot / 2; }
  ch.palavras.forEach((p, i) => { texto(p.w, x, 0, size, p.hl ? "#ffd23a" : "#fff", { align: "left", stroke: "#1a1210", lw: 18 }); x += ws[i] + sp; });
  g.restore();
}
function banner(e, t) {
  const a = t - e.t, dura = e.dura || 2.4; if (a < 0 || a > dura) return;
  const k = a < 0.35 ? back(a / 0.35) : (a > dura - 0.25 ? 1 - easeOut((a - dura + 0.25) / 0.25) : 1);
  g.save(); g.translate(W / 2, e.y || 640); g.rotate(-0.06 + Math.sin(t * 5) * 0.004); g.scale(k, k);
  g.font = "900 100px Inter"; const w = Math.min(980, g.measureText(e.texto).width + 120);
  caixa(-w / 2, -80, w, 160, 22, e.cor || "#e03a3a", 8); caixa(-w / 2 + 12, -70, w - 24, 20, 10, "rgba(255,255,255,.25)", 0);
  texto(e.texto, 0, 6, w >= 980 ? 84 : 100, "#fff", { stroke: "#1a1210", lw: 14 }); g.restore();
}
function balao(e, t, pos) {
  const a = t - e.t, dura = e.dura || 2.2; if (a < 0 || a > dura) return; const k = a < 0.25 ? back(a / 0.25) : (a > dura - 0.2 ? clamp((dura - a) / 0.2) : 1);
  const p = pos[e.quem] || { x: 540 }, px = p.x, py = (e.y || (p.dono ? 700 : 1160));
  g.save(); g.translate(px, py); g.scale(k, k); g.font = "800 44px Inter"; const w = Math.min(560, g.measureText(e.texto).width + 70);
  caixa(-w / 2, -44, w, 88, 28, "#fff", 5); g.beginPath(); g.moveTo(-18, 42); g.lineTo(0, 78); g.lineTo(18, 42); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.moveTo(-18, 44); g.lineTo(0, 78); g.lineTo(18, 44); g.stroke();
  texto(e.texto, 0, 2, 44, INK, { weight: 800 }); g.restore();
}
function painel(e, t) {
  const a = t - e.t; if (a < 0) return; const k = back(a / 0.4), ops = e.opcoes, n = ops.length;
  g.save(); g.fillStyle = `rgba(10,14,40,${0.55 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H); g.translate(W / 2, 1000); g.scale(k, k);
  const h = 190 + n * 190; caixa(-440, -h / 2, 880, h, 36, "#27356b", 8, "#141a3d");
  caixa(-250, -h / 2 - 50, 500, 100, 50, "#e8384f", 7); texto(e.titulo, 0, -h / 2, 54, "#fff", { stroke: "#7a1f35", lw: 9 });
  ops.forEach((o, i) => {
    const y = -h / 2 + 130 + i * 190, ka = back((a - 0.5 - i * 0.25) / 0.35), sel = e.clique != null && t >= e.clique && e.escolha === i;
    g.save(); g.translate(0, y + 80); g.scale(ka, ka); caixa(-380, -80, 760, 160, 28, sel ? "#3d63e0" : "#1d2a5c", 6, "#0d1230");
    g.beginPath(); g.arc(-290, 0, 52, 0, 7); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); texto(String(i + 1), -290, 4, 64, INK);
    texto(o, 70, 4, o.length > 12 ? 62 : 74, "#fff", { stroke: "#0d1230", lw: 10 }); g.restore();
  });
  texto(e.rodape || "", 0, h / 2 - 40, 38, "#ffd23a", { stroke: "#0d1230", lw: 8 });
  if (e.clique == null && a > 1.2) { const m = (Math.sin((a - 1.2) * 1.6) + 1) / 2, y0 = -h / 2 + 130 + 80, y1 = y0 + (n - 1) * 190; g.save(); g.translate(300, y0 + (y1 - y0) * m + 40);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 64); g.lineTo(16, 50); g.lineTo(30, 80); g.lineTo(44, 74); g.lineTo(30, 44); g.lineTo(52, 44); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  if (e.clique != null) { const c = clamp((t - (e.clique - 0.9)) / 0.9), i = e.escolha, y = -h / 2 + 130 + i * 190 + 80;
    const cx = 700 - 420 * (1 - easeOut(c)) + 40, cy = y + 260 * (1 - easeOut(c)); g.translate(cx, cy); g.scale(t > e.clique && t < e.clique + 0.15 ? 0.85 : 1, t > e.clique && t < e.clique + 0.15 ? 0.85 : 1);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 64); g.lineTo(16, 50); g.lineTo(30, 80); g.lineTo(44, 74); g.lineTo(30, 44); g.lineTo(52, 44); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.restore();
}
function fim(e, t) {
  const a = t - e.t; if (a < 0) return; const k = back(a / 0.45);
  g.save(); g.fillStyle = `rgba(10,14,40,${0.5 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H);
  g.translate(W / 2, 520); g.scale(k, k); caixa(-440, -90, 880, 180, 90, "#ee3a7c", 7); g.beginPath(); g.arc(-350, 0, 46, 0, 7); g.fillStyle = "#fff"; g.fill(); texto("+", -350, 4, 76, "#ee3a7c");
  texto("SEGUE O PERFIL", 40, -22, 64, "#fff", { stroke: "#7a1f4a", lw: 9 }); texto("@fora_do_roteiroai", 40, 40, 38, "#ffe3f0", { weight: 700 }); g.restore();
  const k2 = back((a - 0.5) / 0.4); g.save(); g.translate(W / 2, 860); g.scale(k2, k2);
  g.font = "900 96px Inter"; const fw = Math.min(1, 960 / g.measureText(e.titulo || "RESPOSTA AMANHÃ!").width); g.scale(fw, fw);
  texto(e.titulo || "RESPOSTA AMANHÃ!", 0, 0, 96, "#ffd23a", { stroke: INK, lw: 16 }); texto(e.linha || "", 0, 110, 56, "#fff", { stroke: INK, lw: 11 }); g.restore();
}

// ---------- quadro ----------
function iniciar(linha) { L = linha; }
function quadro(t) {
  const c = L.cena, pos = {}; g.clearRect(0, 0, W, H);
  g.save(); const z = 1 + 0.035 * clamp(t / L.dur); g.translate(W / 2, 1000); g.scale(z, z); g.translate(-W / 2, -1000);
  const ev = L.eventos || [];
  const chuva = ev.some(e => e.tipo === "chuva" && e.t <= t), cc = { ...c, chuva };
  const chars = (c.personagens || []).map(p => {
    const e = ev.find(x => x.tipo === "entra" && x.quem === p.id), s = ev.find(x => x.tipo === "sai" && x.quem === p.id);
    const t0 = e ? e.t : (p.desde ?? 0), t1 = s ? s.t : 1e9; return { ...p, t0, t1 };
  });
  chars.forEach(p => pos[p.id] = { x: p.x, dono: p.id === "dono" });
  const desenha = (so) => chars.filter(p => (p.id === "dono") === so).forEach(p => {
    if (t < p.t0 || t > p.t1 + 0.4) return;
    const a = clamp((t - p.t0) / 0.5), sai = t > p.t1 ? clamp((t - p.t1) / 0.4) : 0, q = { ...p };
    if (p.t0 > 0.1) q.x = p.x + (1 - easeOut(a)) * (p.de === "esq" ? -700 : 700);
    if (p.t0 > 0.1 && a < 1) q._pulo = Math.abs(Math.sin(a * 14)) * 30 * (1 - a);
    if (sai) q.x += sai * 700 * (p.de === "esq" ? -1 : 1);
    const mud = ev.filter(x => x.tipo === "expr" && x.quem === p.id && x.t <= t).pop(); if (mud) q.expr = mud.expr;
    q.fala = ev.some(x => x.tipo === "balao" && x.quem === p.id && t >= x.t && t < x.t + (x.dura || 2.2));
    const ac = ev.find(x => x.tipo === "acena" && x.quem === p.id && t >= x.t && t < x.t + (x.dura || 1.5)); q.acena = !!ac;
    (so ? dono : personagem)(q, t, 1 - sai);
  });
  (c.tipo === "rua" ? cenaRua : cenaLoja)(cc, t, () => desenha(true));
  desenha(false);
  if (chuva) { g.strokeStyle = "rgba(190,215,255,.6)"; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 97 + t * 500) % (W + 200) - 100, y = ((i * 211) + t * 1400) % (H + 100) - 50; g.moveTo(x, y); g.lineTo(x - 30, y + 80); } g.stroke(); }
  g.restore();
  hud(t);
  ev.filter(e => e.tipo === "balao").forEach(e => balao(e, t, pos));
  ev.filter(e => e.tipo === "banner").forEach(e => banner(e, t));
  const pn = ev.filter(e => e.tipo === "painel").pop(), fe = ev.find(e => e.tipo === "fim"); if (pn && t >= pn.t && !(fe && t >= fe.t)) painel(pn, t);
  legenda(t);
  const f = ev.find(e => e.tipo === "fim"); if (f && t >= f.t) fim(f, t);
  const fade = clamp((t - (L.dur - 0.3)) / 0.3); if (fade) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
}
window.iniciar = iniciar; window.quadro = quadro;
