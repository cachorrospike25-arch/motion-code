// Estilo Lojinha: cartum 2D vertical (1080x1920) em Canvas. Tudo é função do tempo: quadro(t).
const W = 1080, H = 1920, INK = "#2a1a14";
const cv = document.getElementById("c"), g = cv.getContext("2d");
let L = null;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c1 = 2.2; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const mix = (a, b, k) => a + (b - a) * k;

// ---------- primitivas ----------
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function forma(fill, lw = 5, stroke = INK) { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } }
function caixa(x, y, w, h, r, fill, lw = 5, stroke = INK) { rr(x, y, w, h, r); forma(fill, lw, stroke); }
function circ(x, y, r, fill, lw = 5) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); forma(fill, lw); }
function elip(x, y, rx, ry, fill, lw = 5) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); forma(fill, lw); }
function grad(y0, y1, c0, c1) { const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, c0); k.addColorStop(1, c1); return k; }
function brilho(x, y, w, h, r, a = 0.28) { rr(x + 6, y + 5, w - 12, Math.min(h * 0.32, 26), r); g.fillStyle = `rgba(255,255,255,${a})`; g.fill(); }
function fonte(size, fam = "Titan", peso = "") { return `${peso} ${size}px ${fam}, "Inter", sans-serif`; }
function texto(s, x, y, size, fill, { fam = "Titan", peso = "", align = "center", stroke = null, lw = 0, sombra = 0, base = "middle" } = {}) {
  g.font = fonte(size, fam, peso); g.textAlign = align; g.textBaseline = base; g.lineJoin = "round";
  if (sombra) { g.fillStyle = "rgba(20,10,5,.55)"; if (stroke) { g.lineWidth = lw; g.strokeStyle = "rgba(20,10,5,.55)"; g.strokeText(s, x, y + sombra); } g.fillText(s, x, y + sombra); }
  if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
function largura(s, size, fam = "Titan", peso = "") { g.font = fonte(size, fam, peso); return g.measureText(s).width; }

// ---------- cenário: peças ----------
function parede(y1) {
  g.fillStyle = "#f8dda6"; g.fillRect(0, 0, W, y1);
  for (let x = 0; x < W; x += 80) { g.fillStyle = "#f1cd8c"; g.fillRect(x, 0, 30, y1); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 30, 0, 6, y1); }
  g.fillStyle = grad(y1 - 260, y1, "rgba(120,60,20,0)", "rgba(120,60,20,.22)"); g.fillRect(0, y1 - 260, W, 260);
  g.fillStyle = "#8e4f22"; g.fillRect(0, y1 - 34, W, 34); g.fillStyle = "#a8622e"; g.fillRect(0, y1 - 34, W, 8);
  g.fillStyle = INK; g.fillRect(0, y1 - 38, W, 5);
}
function pisoPerspectiva(y0, c1, c2) {
  g.fillStyle = c1; g.fillRect(0, y0, W, H - y0);
  let ya = y0, h = 62, k = 0;
  const larg = y => 150 * (0.78 + (y - y0) / 820), xc = (j, y) => W / 2 + (j - 0.5) * larg(y);
  while (ya < H) {
    const yb = ya + h;
    for (let j = -8; j <= 8; j++) if ((j + k) % 2 === 0) {
      g.beginPath(); g.moveTo(xc(j, ya), ya); g.lineTo(xc(j + 1, ya), ya); g.lineTo(xc(j + 1, yb), yb); g.lineTo(xc(j, yb), yb); g.closePath(); g.fillStyle = c2; g.fill();
    }
    ya = yb; h *= 1.2; k++;
  }
  g.fillStyle = grad(y0, y0 + 220, "rgba(60,30,10,.28)", "rgba(60,30,10,0)"); g.fillRect(0, y0, W, 220);
  g.fillStyle = grad(y0 + 200, H, "rgba(255,255,255,.10)", "rgba(255,255,255,0)"); g.fillRect(0, y0 + 200, W, H - y0 - 200);
}
function sombraChao(x, y, rx, ry, a = 0.22) { g.save(); g.fillStyle = `rgba(50,25,10,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); }
function relogio(x, y, r, t) {
  circ(x + 4, y + 6, r, "rgba(60,30,10,.25)", 0); circ(x, y, r, "#fffaf0", 6); circ(x, y, r - 10, null, 3);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.lineWidth = k % 3 ? 3 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); g.lineTo(x + Math.cos(a) * (r - 22), y + Math.sin(a) * (r - 22)); g.stroke(); }
  const am = -Math.PI / 2 + t * 0.9, ah = -Math.PI / 2 + 2.1 + t * 0.075; g.lineCap = "round";
  g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ah) * r * 0.45, y + Math.sin(ah) * r * 0.45); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(am) * r * 0.68, y + Math.sin(am) * r * 0.68); g.stroke(); circ(x, y, 5, INK, 0);
}
function sino(x, y, t) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2.2) * 0.06);
  g.beginPath(); g.moveTo(-26, 30); g.quadraticCurveTo(-24, -22, 0, -24); g.quadraticCurveTo(24, -22, 26, 30); g.closePath(); forma("#f6c22d", 5);
  caixa(-32, 26, 64, 12, 6, "#e0a91c", 5); circ(0, 44, 7, "#e0a91c", 4); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(-14, -12, 7, 30); g.restore();
}
function porta(t) {
  caixa(-30, 430, 262, 730, 10, "#c67b3d", 7); caixa(-10, 450, 222, 690, 8, null, 4, "#8e4f22");
  caixa(16, 478, 172, 310, 10, grad(478, 788, "#d9f1fb", "#9fd3ea"), 5); g.lineWidth = 5; g.beginPath(); g.moveTo(60, 540); g.lineTo(102, 512); g.lineTo(144, 540); g.stroke();
  g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.moveTo(40, 760); g.lineTo(80, 500); g.lineTo(104, 500); g.lineTo(64, 760); g.fill();
  caixa(16, 830, 172, 270, 10, "#b56c32", 4); circ(200, 900, 12, "#f6c22d", 4);
  g.lineWidth = 3; g.beginPath(); g.moveTo(70, 788); g.lineTo(55, 840); g.moveTo(134, 788); g.lineTo(150, 840); g.stroke();
  caixa(-2, 836, 206, 76, 18, grad(836, 912, "#46c97c", "#2f9e5c"), 5); brilho(-2, 836, 206, 76, 16, 0.3);
  texto("ABERTO", 101, 876, 46, "#fff", { stroke: "#1d5c36", lw: 9 });
  sino(102, 392, t);
}
function janela(c, t) {
  const x = 286, y = 430, w = 240, h = 420;
  caixa(x - 6, y - 6, w + 12, h + 12, 12, "#b56c32", 7);
  g.save(); rr(x + 16, y + 16, w - 32, h - 32, 6); g.clip();
  g.fillStyle = grad(y, y + 200, "#8fd3ff", "#d8f2ff"); g.fillRect(x, y, w, h);
  // prédio do outro lado da rua
  const pb = c.janela === "concorrente";
  caixa(x + 26, y + 100, w - 52, 230, 4, pb ? "#fff3dd" : "#f6efe6", 4);
  caixa(x + 34, y + 112, w - 68, 46, 6, pb ? "#e3343f" : "#e8506e", 4);
  texto(pb ? "PÃO BARATO" : "MEGA LOJA", x + w / 2, y + 137, 26, "#fff", { stroke: "#7a1520", lw: 4 });
  for (let k = 0; k < 3; k++) caixa(x + 44 + k * 52, y + 180, 40, 60, 4, "#7cc6ef", 3);
  if (pb) { g.fillStyle = "#e3343f"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 46 + k * 30, y + 168, 15, 0, Math.PI); g.fill(); } }
  g.fillStyle = "#9aa1ad"; g.fillRect(x, y + 330, w, 24); g.fillStyle = "#565c68"; g.fillRect(x, y + 354, w, 70);
  g.fillStyle = "#f6c22d"; for (let k = 0; k < 5; k++) g.fillRect(x + ((k * 70 - t * 40) % (w + 70) + w + 70) % (w + 70) - 40, y + 386, 34, 6);
  [["#e8506e", 0], ["#3b8be0", 150], ["#f6c22d", 290]].forEach(([cor, d]) => {
    const cx = x + ((d + t * 70) % (w + 260)) - 120, cy = y + 360;
    caixa(cx, cy, 86, 30, 12, cor, 4); caixa(cx + 16, cy - 20, 50, 26, 10, "#bfe6fb", 4); circ(cx + 20, cy + 32, 10, "#333", 3); circ(cx + 66, cy + 32, 10, "#333", 3);
  });
  g.restore();
  g.lineWidth = 9; g.strokeStyle = "#b56c32"; g.beginPath(); g.moveTo(x + w / 2, y + 16); g.lineTo(x + w / 2, y + h - 16); g.moveTo(x + 16, y + 210); g.lineTo(x + w - 16, y + 210); g.stroke();
  caixa(x + 16, y + 16, w - 32, h - 32, 6, null, 5);
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(x + 40, y + 190); g.lineTo(x + 80, y + 30); g.lineTo(x + 100, y + 30); g.lineTo(x + 60, y + 190); g.fill();
  caixa(x - 20, y + h - 6, w + 40, 26, 6, "#c67b3d", 6);
}
function placa(x, y, w, s, t) {
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 50, 0); g.lineTo(x + 50, y); g.moveTo(x + w - 50, 0); g.lineTo(x + w - 50, y); g.stroke();
  g.save(); g.translate(x + w / 2, y + 45); g.rotate(Math.sin(t * 1.3) * 0.012 - 0.015);
  caixa(-w / 2 + 6, -38, w, 96, 18, "rgba(60,20,10,.3)", 0);
  caixa(-w / 2, -46, w, 96, 18, grad(-46, 50, "#ff6f8c", "#d9365c"), 6); brilho(-w / 2, -46, w, 96, 16, 0.3);
  texto(s, 0, 4, s.length > 14 ? 50 : 58, "#fff", { stroke: "#7a1830", lw: 10 }); g.restore();
}
function pegboard(c) {
  const x = 556, y = 440, w = 336, h = 374;
  caixa(x + 8, y + 10, w, h, 14, "rgba(80,40,10,.2)", 0); caixa(x, y, w, h, 14, grad(y, y + h, "#e8c796", "#d7b07a"), 6);
  g.fillStyle = "rgba(110,70,30,.55)"; for (let r = 0; r < 12; r++) for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(x + 26 + k * 32, y + 24 + r * 30, 3.2, 0, 7); g.fill(); }
  if (c.itens === "paes") {
    [y + 110, y + 230, y + 350].forEach(py => {
      for (let k = 0; k < 4; k++) { const bx = x + 52 + k * 78; elip(bx, py - 30, 36, 24, grad(py - 54, py - 6, "#f2b765", "#c9782e"), 4); g.lineWidth = 3; g.beginPath(); [-14, 0, 14].forEach(d => { g.moveTo(bx + d - 6, py - 42); g.lineTo(bx + d + 6, py - 20); }); g.stroke(); }
      caixa(x + 10, py - 6, w - 20, 16, 4, "#a8622e", 4);
    });
    return;
  }
  const cores = ["#e8506e", "#3b8be0", "#f6c22d", "#3fb560", "#9b6be0"];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
    const hx = x + 50 + k * 60, hy = y + 70 + r * 112;
    caixa(hx - 4, hy - 4, 8, 24, 4, "#5b5b66", 3);
    if (c.itens === "vazio" || (r * 5 + k) % 3 === 2) continue;
    g.lineWidth = 3; g.beginPath(); g.arc(hx, hy + 30, 9, 0, 7); g.strokeStyle = "#8a8a99"; g.stroke(); g.strokeStyle = INK;
    caixa(hx - 15, hy + 38, 30, 42, 10, cores[(r * 2 + k) % 5], 4); circ(hx, hy + 56, 6, "rgba(255,255,255,.7)", 0);
  }
}
function prateleira(t) {
  caixa(898, 620, 200, 22, 6, "#c67b3d", 5); g.fillStyle = "#8e4f22"; g.fillRect(920, 642, 14, 30); g.fillRect(1050, 642, 14, 30);
  caixa(912, 548, 64, 72, 8, "#3b8be0", 4); caixa(912, 548, 64, 20, 6, "#2f6fc0", 4);
  caixa(990, 568, 54, 52, 8, "#f6c22d", 4); texto("$", 1017, 596, 34, "#a5730c");
}
function balcao(c) {
  sombraChao(905, 1306, 270, 26, 0.25);
  caixa(686, 960, 460, 346, 12, grad(960, 1306, "#c97d3d", "#a7612b"), 7);
  [0, 1, 2].forEach(i => { caixa(712 + i * 132, 1000, 112, 270, 10, "#b2692f", 5); caixa(724 + i * 132, 1012, 88, 246, 8, null, 3, "rgba(60,30,10,.45)"); });
  caixa(664, 922, 480, 50, 12, grad(922, 972, "#e3a565", "#c27a3a"), 7); brilho(664, 922, 480, 50, 10, 0.35);
  // caixa registradora
  const rx = 690, ry = 806; caixa(rx + 8, ry + 8, 180, 118, 14, "rgba(60,30,10,.25)", 0);
  caixa(rx - 10, ry + 96, 200, 26, 8, "#2f8f83", 5);
  g.beginPath(); g.moveTo(rx, ry + 100); g.lineTo(rx + 20, ry + 20); g.lineTo(rx + 160, ry + 20); g.lineTo(rx + 180, ry + 100); g.closePath(); forma(grad(ry, ry + 100, "#5fd3c2", "#36a596"), 6);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) caixa(rx + 36 + k * 28 - r * 4, ry + 36 + r * 20, 22, 14, 4, "#e9fffb", 3);
  caixa(rx + 30, ry - 34, 120, 50, 8, "#1b2a2a", 5); texto(c.caixaTxt || "0,00", rx + 90, ry - 8, 30, "#7dffb6", { fam: "Titan" });
  g.fillStyle = "rgba(125,255,182,.12)"; g.fillRect(rx + 34, ry - 30, 112, 42);
}
function planta(x, y, t) {
  sombraChao(x, y + 4, 62, 12);
  const folhas = [[-1.0, 110], [-0.55, 140], [-0.15, 165], [0.25, 150], [0.7, 125], [1.05, 100]];
  folhas.forEach(([a, len], i) => {
    g.save(); g.translate(x, y - 78); g.rotate(a + Math.sin(t * 1.8 + i) * 0.03);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-34, -len * 0.55, 0, -len); g.quadraticCurveTo(34, -len * 0.55, 0, 0); forma(i % 2 ? "#3fb560" : "#4fcb6d", 5);
    g.lineWidth = 3; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, -len + 14); g.strokeStyle = "#2c8a45"; g.stroke(); g.restore();
  });
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 + t * 0.3; elip(x + Math.cos(a) * 20, y - 236 + Math.sin(a) * 20, 18, 18, "#ff86b9", 4); }
  circ(x, y - 236, 13, "#ffd43b", 4);
  g.beginPath(); g.moveTo(x - 58, y - 86); g.lineTo(x + 58, y - 86); g.lineTo(x + 44, y); g.lineTo(x - 44, y); g.closePath(); forma(grad(y - 86, y, "#e0743a", "#b9552a"), 6);
  caixa(x - 66, y - 100, 132, 26, 8, "#e88850", 6);
}

// ---------- cenários ----------
function cenaLoja(c, t, meio) {
  parede(1180); pisoPerspectiva(1180, "#f3ecd8", "#23a597");
  relogio(452, 352, 40, t);
  porta(t); janela(c, t); placa(560, 300, 380, c.placa || "MINHA LOJINHA", t); pegboard(c); prateleira(t);
  meio();
  balcao(c); planta(118, 1236, t);
}
function cenaRua(c, t, meio) {
  const chuva = c.chuva;
  g.fillStyle = grad(0, 1180, chuva ? "#59667d" : "#69c4ff", chuva ? "#a9b4c4" : "#dff4ff"); g.fillRect(0, 0, W, 1180);
  if (!chuva) { g.save(); g.globalAlpha = 0.9; circ(880, 420, 70, "#ffe27a", 0); g.restore(); }
  [[120, 330, 1], [560, 270, 1.3], [930, 380, 0.9]].forEach(([x, y, s], i) => {
    const xx = ((x + t * 14 * (i + 1)) % (W + 360)) - 180; g.fillStyle = chuva ? "#4a566b" : "#ffffff";
    [[0, 0, 70], [60, 16, 54], [-60, 18, 52], [24, -30, 50]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(xx + dx * s, y + dy * s, r * s, 0, 7); g.fill(); });
  });
  // prédios
  [[-20, 640, 260, 540, "#c98f6a"], [230, 720, 220, 460, "#9db3c9"], [840, 600, 260, 580, "#d4a373"]].forEach(([x, y, w, h, cor]) => {
    caixa(x, y, w, h, 6, cor, 6); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { const wx = x + 30 + k * (w - 60) / 3, wy = y + 40 + r * 80; if (wy < 1120) caixa(wx, wy, 44, 50, 4, chuva ? "#8fa0b8" : "#bfe6fb", 3); }
  });
  // bandeirinhas
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(540, 660, W, 560); g.stroke();
  for (let k = 0; k < 14; k++) { const x = 40 + k * 76, y = 560 + 100 * (1 - Math.pow((x - 540) / 540, 2)) * 0.95 + Math.sin(t * 3 + k) * 2; g.beginPath(); g.moveTo(x - 22, y - 4); g.lineTo(x + 22, y - 4); g.lineTo(x, y + 38); g.closePath(); forma(["#e8506e", "#f6c22d", "#3b8be0", "#3fb560"][k % 4], 3); }
  // calçada e rua
  g.fillStyle = "#c9c2b5"; g.fillRect(0, 1140, W, 60); g.fillStyle = INK; g.fillRect(0, 1196, W, 6);
  g.fillStyle = chuva ? "#3d424f" : "#4b5160"; g.fillRect(0, 1200, W, H - 1200);
  g.fillStyle = "#f6c22d"; for (let x = 20; x < W; x += 220) g.fillRect(x, 1470, 130, 18);
  if (chuva) { g.fillStyle = "rgba(255,255,255,.08)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(120 + k * 180, 1330 + (k % 2) * 140, 90, 12, 0, 0, 7); g.fill(); } }
  // food truck
  sombraChao(540, 1214, 420, 30, 0.3);
  caixa(150, 620, 780, 560, 34, grad(620, 1180, "#ff6f8c", "#d9365c"), 8); brilho(150, 620, 780, 560, 30, 0.22);
  caixa(150, 620, 780, 96, 30, "#fff8ee", 7);
  texto("HOT DOG DO ZÉ", 540, 670, 64, "#e3343f", { stroke: "#fff", lw: 0 });
  caixa(232, 760, 450, 240, 14, "#ffe6a8", 7);
  meio();
  for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(222 + k * 52, 738); g.lineTo(274 + k * 52, 738); g.lineTo(274 + k * 52, 784); g.arc(248 + k * 52, 784, 26, 0, Math.PI); g.closePath(); forma(k % 2 ? "#fff" : "#e3343f", 4); }
  caixa(212, 990, 490, 30, 8, grad(990, 1020, "#e3a565", "#c27a3a"), 6);
  caixa(720, 770, 160, 210, 14, grad(770, 980, "#d6f0fb", "#9fd3ea"), 6);
  caixa(250, 1040, 360, 90, 12, "#fff3d6", 5); texto("R$ 15", 430, 1086, 56, "#e3343f");
  [300, 790].forEach(x => { circ(x, 1176, 72, "#2b2b30", 7); circ(x, 1176, 32, "#c9c9d3", 5); circ(x, 1176, 9, INK, 0); });
}


function predio(x, y, w, h, cor, nome, toldo) {
  caixa(x, y, w, h, 8, cor, 6);
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#fff" : toldo; g.beginPath(); g.moveTo(x + 10 + k * (w - 20) / 4, y + 120); g.lineTo(x + 10 + (k + 1) * (w - 20) / 4, y + 120); g.lineTo(x + 10 + (k + 1) * (w - 20) / 4, y + 160); g.arc(x + 10 + (k + 0.5) * (w - 20) / 4, y + 160, (w - 20) / 8, 0, Math.PI); g.closePath(); forma(k % 2 ? "#fff" : toldo, 4); }
  caixa(x + 20, y + 24, w - 40, 70, 10, "#fff8ee", 5); texto(nome, x + w / 2, y + 60, 40, toldo, {});
  caixa(x + 30, y + 220, w - 60, h - 250, 10, grad(y + 220, y + h, "#bfe6fb", "#8cc9ea"), 5);
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(x + 60, y + h - 40); g.lineTo(x + 100, y + 230); g.lineTo(x + 130, y + 230); g.lineTo(x + 90, y + h - 40); g.fill();
}
function cenaCalcada(c, t, meio) {
  g.fillStyle = grad(0, 1100, "#69c4ff", "#dff4ff"); g.fillRect(0, 0, W, 1180); circ(900, 360, 70, "#ffe27a", 0);
  [[140, 300, 1], [600, 240, 1.2]].forEach(([x, y, k], i) => { const xx = ((x + t * 12 * (i + 1)) % (W + 360)) - 180; g.fillStyle = "#fff"; [[0, 0, 70], [60, 16, 54], [-60, 18, 52]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(xx + dx * k, y + dy * k, r * k, 0, 7); g.fill(); }); });
  const pn = c.predios || ["FARMÁCIA", "PADARIA", "MERCADO"]; predio(-30, 520, 360, 620, "#e3b58a", pn[0], "#2fae5c"); predio(330, 470, 380, 670, "#a9c0d6", pn[1], "#e3343f"); predio(700, 560, 400, 580, "#e8a9a9", pn[2], "#3b8be0");
  g.fillStyle = "#cfc8bb"; g.fillRect(0, 1136, W, H - 1136); g.fillStyle = "#8f887a"; g.fillRect(0, 1136, W, 12); g.fillStyle = INK; g.fillRect(0, 1130, W, 6);
  g.strokeStyle = "rgba(90,80,65,.35)"; g.lineWidth = 3; let yy = 1160, hh = 40; while (yy < H) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); yy += hh; hh *= 1.18; }
  for (let j = -6; j <= 6; j++) { g.beginPath(); g.moveTo(W / 2 + j * 70, 1148); g.lineTo(W / 2 + j * 330, H); g.stroke(); }
  g.fillStyle = grad(1136, 1500, "rgba(60,40,20,.25)", "rgba(60,40,20,0)"); g.fillRect(0, 1136, W, 360);
  // poste
  caixa(1030, 560, 22, 580, 6, "#4b5160", 5); caixa(960, 530, 120, 36, 16, "#4b5160", 5); circ(980, 570, 14, "#ffe27a", 4);
  // mesa dobrável com toalha e guarda-sol
  const mx = 40, mw = 440; sombraChao(mx + mw / 2, 1480, 250, 28, 0.28);
  [mx + 30, mx + mw - 30].forEach(x => { g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, 1300); g.lineTo(x + (x < mx + mw / 2 ? -26 : 26), 1480); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#9aa1ad"; g.beginPath(); g.moveTo(x, 1300); g.lineTo(x + (x < mx + mw / 2 ? -26 : 26), 1480); g.stroke(); });
  g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(mx + mw / 2, 1300); g.lineTo(mx + mw / 2, 760); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#cfd5df"; g.beginPath(); g.moveTo(mx + mw / 2, 1300); g.lineTo(mx + mw / 2, 760); g.stroke();
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(mx + mw / 2, 760); g.arc(mx + mw / 2, 900, 260, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); g.closePath(); forma(k % 2 ? "#fff" : "#ff5fa0", 5); }
  caixa(mx, 1290, mw, 150, 14, "#fff", 6); for (let k = 0; k < 11; k++) if (k % 2 === 0) { g.fillStyle = "#ff8cbd"; g.fillRect(mx + 8 + k * 38, 1330, 38, 100); }
  caixa(mx, 1290, mw, 50, 14, "#ffe3ef", 6); caixa(mx, 1290, mw, 150, 14, null, 6);
  caixa(mx + 40, 1245, 360, 46, 12, "#d9d9e2", 5);
  for (let k = 0; k < 9; k++) { const bx = mx + 76 + k * 36; circ(bx, 1235, 17, grad(1218, 1252, "#7a4326", "#4a2713"), 4); for (let q = 0; q < 4; q++) { g.fillStyle = ["#ff5fa0", "#ffd43b", "#fff", "#3b8be0"][q]; g.fillRect(bx - 8 + q * 4, 1225 + (q % 2) * 6, 3, 3); } }
  caixa(mx + 100, 1340, 240, 80, 8, "#f6e3b4", 5); texto(c.preco || "BRIGADEIRO R$ 4", mx + 220, 1380, 34, "#7a2232", {});
  meio();
}

function barraca(x, y, w, toldo, nome, itens) {
  // estrutura de feira: postes, toldo listrado com babado, banca com caixotes
  [x + 14, x + w - 14].forEach(px => caixa(px - 8, y, 16, 420, 4, "#6b7280", 4));
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x - 20 + k * (w + 40) / 6, y - 70); g.lineTo(x - 20 + (k + 1) * (w + 40) / 6, y - 70); g.lineTo(x - 20 + (k + 1) * (w + 40) / 6, y + 10); g.arc(x - 20 + (k + 0.5) * (w + 40) / 6, y + 10, (w + 40) / 12, 0, Math.PI); g.closePath(); forma(k % 2 ? "#fff" : toldo, 4); }
  if (nome) { const lw = largura(nome, 30) + 40, cx = Math.min(W - lw / 2 - 16, Math.max(lw / 2 + 16, x + w / 2)); caixa(cx - lw / 2, y - 130, lw, 56, 10, "#fff8ee", 4); texto(nome, cx, y - 102, 30, sombrear(toldo), {}); }
  caixa(x, y + 280, w, 140, 8, grad(y + 280, y + 420, "#c98f5a", "#9c6535"), 5);
  const n = Math.max(2, Math.round(w / 110));
  for (let k = 0; k < n; k++) { const cx = x + 12 + k * (w - 24) / n, cw = (w - 24) / n - 10; caixa(cx, y + 230, cw, 60, 6, "#d9a066", 4);
    for (let q = 0; q < 5; q++) circ(cx + 14 + q * (cw - 28) / 4, y + 226, 15, itens[(k + q) % itens.length], 3); }
}
function cenaFeira(c, t, meio) {
  g.fillStyle = grad(0, 1100, "#7fd0ff", "#fff1d6"); g.fillRect(0, 0, W, 1180);
  g.save(); g.globalAlpha = 0.9; circ(860, 330, 80, "#ffd76a", 0); g.restore();
  [[140, 260, 1], [620, 210, 1.2]].forEach(([x, y, k], i) => { const xx = ((x + t * 10 * (i + 1)) % (W + 360)) - 180; g.fillStyle = "#fff"; [[0, 0, 70], [60, 16, 54], [-60, 18, 52]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(xx + dx * k, y + dy * k, r * k, 0, 7); g.fill(); }); });
  // casario ao fundo
  [[-20, 560, 240, "#f2c38b"], [210, 600, 200, "#9fc6a8"], [400, 540, 260, "#e8a9a9"], [650, 590, 220, "#a9c0d6"], [860, 550, 260, "#f0d27a"]].forEach(([x, y, w, cor]) => { caixa(x, y, w, 620, 6, cor, 5); for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) caixa(x + 34 + k * (w - 110) / 1, y + 40 + r * 110, 42, 60, 4, "#bfe6fb", 3); });
  // bandeirinhas
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 470); g.quadraticCurveTo(540, 570, W, 470); g.stroke();
  for (let k = 0; k < 14; k++) { const x = 40 + k * 76, y = 470 + 95 * (1 - Math.pow((x - 540) / 540, 2)) + Math.sin(t * 3 + k) * 2; g.beginPath(); g.moveTo(x - 22, y - 4); g.lineTo(x + 22, y - 4); g.lineTo(x, y + 38); g.closePath(); forma(["#e8506e", "#f6c22d", "#3b8be0", "#3fb560"][k % 4], 3); }
  // barracas do fundo
  barraca(-40, 760, 330, "#3fb560", null, ["#e3343f", "#ffb020", "#7cc142"]);
  // o Antônio foi embora (evento "sai" dele): a barraca vizinha vira "ALUGA-SE" (ou cena.vizinhaDepois)
  const saiAnt = ((L && L.eventos) || []).find(e => e.tipo === "sai" && e.quem === "antonio"), foiAnt = saiAnt && t > saiAnt.t + 0.8;
  const vaga = foiAnt || c.vizinha; barraca(720, 760, 380, "#e8a23a", c.vizinha || (foiAnt ? ((L.cena && L.cena.vizinhaDepois) || "ALUGA-SE") : "PÃES DO ANTÔNIO"), vaga ? ["#d9a066"] : ["#d9934a", "#c27a3a", "#f0c27a"]);
  // chão de paralelepípedo
  g.fillStyle = "#b9b0a2"; g.fillRect(0, 1180, W, H - 1180); g.fillStyle = INK; g.fillRect(0, 1176, W, 6);
  let yy = 1188, hh = 26, lin = 0; while (yy < H) { for (let x = -((lin % 2) * hh); x < W; x += hh * 1.6) { rr(x + 3, yy + 3, hh * 1.6 - 6, hh - 6, 6); g.fillStyle = (Math.floor(x / 37) + lin) % 3 ? "#c9c0b0" : "#ada392"; g.fill(); } yy += hh; hh *= 1.12; lin++; }
  g.fillStyle = grad(1180, 1500, "rgba(60,40,20,.28)", "rgba(60,40,20,0)"); g.fillRect(0, 1180, W, 320);
  // barraca da Rita (frente, à esquerda)
  const mx = 30, mw = 470; sombraChao(mx + mw / 2, 1490, 260, 28, 0.3);
  [mx + 20, mx + mw - 20].forEach(px => caixa(px - 10, 760, 20, 700, 5, "#cfd5df", 5));
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(mx - 30 + k * (mw + 60) / 6, 700); g.lineTo(mx - 30 + (k + 1) * (mw + 60) / 6, 700); g.lineTo(mx - 30 + (k + 1) * (mw + 60) / 6, 790); g.arc(mx - 30 + (k + 0.5) * (mw + 60) / 6, 790, (mw + 60) / 12, 0, Math.PI); g.closePath(); forma(k % 2 ? "#fff" : "#ff5fa0", 5); }
  caixa(mx + 60, 620, mw - 120, 70, 12, "#fff8ee", 5); texto("DOCES DA RITA", mx + mw / 2, 656, 42, "#d6246e", {});
  caixa(mx, 1290, mw, 160, 14, "#fff", 6); for (let k = 0; k < 12; k++) if (k % 2 === 0) { g.fillStyle = "#ff8cbd"; g.fillRect(mx + 8 + k * 38, 1330, 38, 110); }
  caixa(mx, 1290, mw, 50, 14, "#ffe3ef", 6); caixa(mx, 1290, mw, 160, 14, null, 6);
  caixa(mx + 30, 1245, 410, 46, 12, "#d9d9e2", 5);
  for (let k = 0; k < 10; k++) { const bx = mx + 62 + k * 38, novo = c.sabor && k >= 5; circ(bx, 1235, 17, novo ? grad(1218, 1252, "#fff6e0", "#e8d6b0") : grad(1218, 1252, "#7a4326", "#4a2713"), 4); if (novo) circ(bx, 1229, 6, "#7b3fa0", 2); else for (let q = 0; q < 4; q++) { g.fillStyle = ["#ff5fa0", "#ffd43b", "#fff", "#3b8be0"][q]; g.fillRect(bx - 8 + q * 4, 1225 + (q % 2) * 6, 3, 3); } }
  caixa(mx + 70, 1350, 330, 84, 8, "#f6e3b4", 5); { const st = c.sabor ? "NOVO: " + c.sabor : "BRIGADEIRO R$ 4", sz = Math.min(34, 34 * 300 / largura(st, 34)); texto(st, mx + 235, 1392, sz, "#7a2232", {}); }
  meio();
}
function cenaCozinha(c, t, meio) {
  g.fillStyle = "#f6f0e6"; g.fillRect(0, 0, W, 1180); g.strokeStyle = "rgba(120,100,80,.28)"; g.lineWidth = 3;
  for (let y = 0; y < 1180; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 80 % 2) * 60; x < W; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 80); g.stroke(); } }
  g.fillStyle = grad(700, 1180, "rgba(120,60,20,0)", "rgba(120,60,20,.22)"); g.fillRect(0, 700, W, 480); g.fillStyle = INK; g.fillRect(0, 1176, W, 6);
  g.fillStyle = "#ff8cbd"; g.fillRect(0, 380, W, 60); g.fillStyle = INK; g.fillRect(0, 376, W, 6); g.fillRect(0, 438, W, 6);
  // janela
  caixa(70, 470, 250, 330, 14, "#b56c32", 7); caixa(90, 490, 210, 290, 6, grad(490, 780, "#1f2b66", "#46509a"), 5);
  for (let k = 0; k < 12; k++) { const a = k * 97.3; g.fillStyle = "#fff"; g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + k)); g.beginPath(); g.arc(100 + (a * 7) % 190, 500 + (a * 3) % 120, 3.5, 0, 7); g.fill(); } g.globalAlpha = 1; circ(240, 560, 34, "#fff3b0", 0); circ(252, 552, 30, "#27327a", 0);
  g.strokeStyle = "#b56c32"; g.lineWidth = 8; g.beginPath(); g.moveTo(195, 490); g.lineTo(195, 780); g.moveTo(90, 635); g.lineTo(300, 635); g.stroke();
  // relógio
  relogio(500, 560, 46, t + 20);
  // trilho com panelas
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(560, 500); g.lineTo(1050, 500); g.stroke();
  [[610, "#c9c9d3"], [720, "#e8a54e"], [830, "#c9c9d3"]].forEach(([x, cor], i) => { g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, 500); g.lineTo(x, 540); g.stroke(); caixa(x - 40, 540, 80, 64, 12, cor, 5); caixa(x - 18, 530, 36, 14, 6, "#555", 4); });
  g.lineWidth = 8; g.beginPath(); g.moveTo(940, 500); g.lineTo(940, 590); g.stroke(); g.beginPath(); g.ellipse(940, 620, 26, 34, 0, 0, 7); forma("#c9c9d3", 5);
  // prateleira de potes
  caixa(560, 700, 480, 20, 6, "#c67b3d", 5); ["#ff5fa0", "#ffd43b", "#7a4326", "#3b8be0", "#fff"].forEach((cor, i) => { caixa(580 + i * 92, 630, 70, 70, 12, cor, 4); caixa(588 + i * 92, 616, 54, 16, 6, "#e8e8ee", 4); });
  // balcão do fogão
  sombraChao(760, 1186, 330, 22, 0.25); caixa(540, 960, 520, 226, 12, grad(960, 1186, "#c97d3d", "#a7612b"), 7); caixa(520, 925, 560, 44, 12, grad(925, 969, "#e3a565", "#c27a3a"), 7);
  caixa(580, 840, 440, 88, 12, "#2b2b34", 6); [680, 920].forEach(x => { circ(x, 884, 28, "#4b5160", 4); circ(x, 884, 12, "#ff7a1a", 0); });
  caixa(640, 780, 160, 70, 12, "#c9c9d3", 6); caixa(620, 772, 200, 18, 8, "#e8e8f0", 5); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.moveTo(810, 800); g.lineTo(870, 780); g.stroke();
  for (let k = 0; k < 5; k++) { const a = (t * 0.7 + k * 0.2) % 1; g.globalAlpha = (1 - a) * 0.6; circ(700 + Math.sin(a * 6 + k) * 22, 760 - a * 150, 22 + a * 26, "#fff", 0); } g.globalAlpha = 1;
  [0, 1].forEach(i => { caixa(560 + i * 250, 990, 210, 170, 10, "#b2692f", 5); circ(665 + i * 250, 1075, 8, "#f6c22d", 3); });
  if (c.pilha != null) mesaPanetones(c, t);
  fumacaForno(0, t);
  // piso de tábuas
  g.fillStyle = "#c98f5a"; g.fillRect(0, 1182, W, H - 1182); for (let k = 0; k < 14; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,.08)" : "rgba(60,30,10,.12)"; g.fillRect(0, 1182 + k * k * 4 + k * 20, W, 22 + k * 3); }
  g.fillStyle = grad(1182, 1500, "rgba(60,30,10,.35)", "rgba(60,30,10,0)"); g.fillRect(0, 1182, W, 320);
  meio();
}

function panetone(x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.ellipse(0, -46, 38, 30, 0, Math.PI, 0); g.closePath(); forma(grad(-76, -46, "#b5652a", "#8a4519"), 5);
  g.fillStyle = "rgba(255,230,180,.45)"; g.beginPath(); g.ellipse(-12, -62, 12, 6, -0.4, 0, 7); g.fill();
  [[-18, -58], [6, -66], [20, -54], [-4, -52]].forEach(([dx, dy]) => circ(dx, dy, 3.5, "#5a2a10", 0));
  caixa(-38, -48, 76, 48, 6, "#f6d36b", 5); g.save(); rr(-38, -48, 76, 48, 6); g.clip(); for (let k = -4; k < 6; k++) { g.fillStyle = "#e8363a"; g.fillRect(-38 + k * 16, -48, 7, 48); } g.restore(); caixa(-38, -48, 76, 48, 6, null, 5);
  caixa(-42, -30, 84, 12, 5, "#2fae5c", 4); g.restore();
}
function brigadeiro(x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  caixa(-30, -22, 60, 22, 6, "#ff8cbd", 4);
  circ(0, -36, 26, grad(-62, -10, "#7a4326", "#4a2713"), 4);
  for (let q = 0; q < 6; q++) { g.fillStyle = ["#ff5fa0", "#ffd43b", "#fff", "#3b8be0", "#7cc142", "#fff"][q]; g.fillRect(-14 + (q % 3) * 11, -50 + Math.floor(q / 3) * 12 + (q % 2) * 3, 4, 4); }
  g.restore();
}
function mesaPanetones(c, t) {
  // mesa encostada na parede da esquerda; a pilha cresce com o evento "pilha" {valor} (de um total c.pilhaTotal)
  sombraChao(270, 1188, 230, 16, 0.22);
  caixa(50, 1000, 440, 34, 8, grad(1000, 1034, "#d08a4a", "#a8622e"), 6);
  [[80, 1030], [440, 1030]].forEach(([x, y]) => caixa(x, y, 26, 152, 6, "#8e4f22", 5));
  const evs = (L.eventos || []).filter(e => e.tipo === "pilha" && e.t <= t), ult = evs[evs.length - 1];
  const tot = c.pilhaTotal || 300, ant = evs.length > 1 ? evs[evs.length - 2].valor : c.pilha, val = ult ? ult.valor : c.pilha;
  const vis = n => Math.round(15 * clamp(n / tot)), nA = vis(ant), nB = vis(val), linhas = [5, 4, 3, 2, 1];
  let k = 0;
  linhas.forEach((n, row) => { for (let j = 0; j < n; j++, k++) {
    if (k >= Math.max(nA, nB)) return;
    const novo = k >= nA, ap = novo && ult ? back((t - ult.t - (k - nA) * 0.12) / 0.35) : 1; if (ap <= 0) continue;
    const x = 270 + (j - (n - 1) / 2) * 84, y = 1002 - row * 52; (c.pilhaItem === "brigadeiro" ? brigadeiro : panetone)(x, y - (1 - ap) * 60, 1.02 * ap);
  } });
  // faltando: contornos tracejados até o total
  g.save(); g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeStyle = "rgba(42,26,20,.35)"; k = 0;
  linhas.forEach((n, row) => { for (let j = 0; j < n; j++, k++) { if (k < Math.max(nA, nB)) continue; const x = 270 + (j - (n - 1) / 2) * 84, y = 1002 - row * 52; g.beginPath(); if (c.pilhaItem === "brigadeiro") g.arc(x, y - 36, 26, 0, 7); else { g.ellipse(x, y - 46, 38, 30, 0, Math.PI, 0); g.lineTo(x + 38, y); g.lineTo(x - 38, y); g.closePath(); } g.stroke(); } });
  g.restore();
}
function fumacaForno(desde, t) {
  const ev = (L.eventos || []).find(e => e.tipo === "fumaca"); if (!ev || t < ev.t) return; const a = t - ev.t, f = clamp(a / 0.6) * (ev.dura ? clamp((ev.t + ev.dura - t) / 0.8) : 1); if (f <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; const r = g.createRadialGradient(800, 884, 10, 800, 884, 260); r.addColorStop(0, `rgba(255,90,30,${0.55 * f * (0.7 + 0.3 * Math.sin(t * 17))})`); r.addColorStop(1, "rgba(255,90,30,0)"); g.fillStyle = r; g.fillRect(540, 620, 520, 520); g.restore();
  for (let k = 0; k < 9; k++) { const q = (t * 0.55 + k / 9) % 1; g.globalAlpha = (1 - q) * 0.75 * f; circ(760 + Math.sin(q * 5 + k) * 60 + k * 8, 800 - q * 520, 30 + q * 70, k % 2 ? "#5b5560" : "#7a7480", 0); }
  g.globalAlpha = 1;
}

// ---------- personagens ----------
function personagem(p, t, vis = 1) {
  const { x, v = {}, y = 1560, s = 1.2 } = p, bob = Math.sin(t * 3 + x * 0.01) * 4, pulo = p._pulo || 0;
  const pele = v.pele || "#f1b98a", cor = v.cor || "#e0503a", calca = v.calca || "#2d3d72";
  g.save(); g.globalAlpha = vis; g.translate(x, y - pulo);
  if (!p.semSombra) sombraChao(0, 0, 66 * s, 14 * s);
  g.scale(s, s);
  const piscar = (t * 0.9 + x * 0.013) % 3.4 < 0.12, exp = p.expr || v.expr || "neutro";
  // pernas e tênis
  [-20, 20].forEach(dx => { caixa(dx - 15, -86, 30, 74, 13, calca, 5); caixa(dx - 21 + (dx > 0 ? 5 : -5), -22, 42, 22, 11, v.sapato || "#ffffff", 5); g.fillStyle = "#d8d8e0"; g.fillRect(dx - 17 + (dx > 0 ? 5 : -5), -6, 34, 4); });
  // braços (atrás do tronco)
  const ombro = -160 + bob, acena = p.acena ? Math.sin(t * 12) : 0;
  const maos = [[-60, -98], p.aponta ? [110, -230] : (p.acena ? [92 + acena * 14, -250] : [60, -98])];
  g.lineCap = "round";
  [[-40, maos[0]], [40, maos[1]]].forEach(([sx, [hx, hy]]) => {
    g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(sx, ombro + 12); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = cor; g.lineWidth = 20; g.beginPath(); g.moveTo(sx, ombro + 12); g.lineTo(hx, hy); g.stroke();
    circ(hx, hy + 4, 14, pele, 4);
  });
  // tronco com sombra lateral e gola
  rr(-48, -176 + bob, 96, 104, 30); forma(cor, 5);
  g.save(); rr(-48, -176 + bob, 96, 104, 30); g.clip(); g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(14, -176 + bob, 40, 104); g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(-40, -170 + bob, 14, 80); g.restore();
  rr(-48, -176 + bob, 96, 104, 30); forma(null, 5);
  g.beginPath(); g.arc(0, -176 + bob, 22, 0.15, Math.PI - 0.15); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  if (v.cordao) { g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -160 + bob); g.lineTo(-8, -126 + bob); g.moveTo(8, -160 + bob); g.lineTo(8, -126 + bob); g.strokeStyle = "#fff"; g.stroke(); g.strokeStyle = INK; }
  // cabeça
  const hy = -246 + bob;
  g.save(); g.translate(0, hy); g.rotate(Math.sin(t * 2 + x) * 0.03 + acena * 0.05);
  const cab = v.cabCor || "#2a1810";
  if (v.cabelo === "afro") { for (let k = 0; k < 11; k++) { const a = Math.PI + k * Math.PI / 10; circ(Math.cos(a) * 66, -14 + Math.sin(a) * 62, 30, cab, 0); } circ(0, -30, 70, cab, 0); }
  if (v.cabelo === "coque") circ(0, -78, 28, cab, 5);
  circ(-68, 4, 16, pele, 5); circ(68, 4, 16, pele, 5);
  elip(0, 0, 70, 66, pele, 6);
  g.save(); g.beginPath(); g.ellipse(0, 0, 70, 66, 0, 0, 7); g.clip(); g.fillStyle = "rgba(0,0,0,.08)"; g.beginPath(); g.ellipse(30, 30, 70, 66, 0, 0, 7); g.fill(); g.restore();
  // cabelo por cima
  if (v.cabelo === "afro") { g.save(); g.beginPath(); g.ellipse(0, 0, 70, 66, 0, 0, 7); g.clip(); for (let k = 0; k < 7; k++) circ(-54 + k * 18, -58 + (k % 2) * 8, 20, cab, 0); g.restore(); g.beginPath(); g.ellipse(0, -6, 92, 84, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  if (v.cabelo === "espetado") { g.fillStyle = cab; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-66, -12); for (let k = 0; k <= 10; k++) { const ax = -64 + k * 12.8; g.lineTo(ax, -40 - (k % 2 ? 0 : 50 - Math.abs(k - 5) * 5)); } g.lineTo(66, -12); g.quadraticCurveTo(0, -46, -66, -12); g.closePath(); g.fill(); g.stroke(); }
  if (v.cabelo === "coque") { g.beginPath(); g.ellipse(0, -18, 70, 50, 0, Math.PI, 0); g.quadraticCurveTo(30, -10, 0, -14); g.quadraticCurveTo(-30, -10, -70, -18); forma(cab, 5); }
  if (v.cabelo === "bone") { const bc = v.bone || "#2f7de0"; g.beginPath(); g.ellipse(0, -16, 72, 56, 0, Math.PI, 0); g.closePath(); forma(bc, 6); caixa(-8, -26, 108, 22, 11, bc, 6); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(-40, -60, 18, 30); circ(0, -72, 7, bc, 4); }
  if (v.barba) { g.beginPath(); g.moveTo(-62, 10); g.quadraticCurveTo(-58, 70, 0, 74); g.quadraticCurveTo(58, 70, 62, 10); g.quadraticCurveTo(30, 34, 0, 30); g.quadraticCurveTo(-30, 34, -62, 10); forma(cab, 5); }
  // rosto
  elip(-40, 26, 13, 8, "rgba(255,105,105,.38)", 0); elip(40, 26, 13, 8, "rgba(255,105,105,.38)", 0);
  const olhaX = (p.olha || 0) * 6;
  [-25, 25].forEach(dx => {
    if (piscar) { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(dx, 0, 13, 0.2, Math.PI - 0.2); g.stroke(); return; }
    elip(dx, 0, 17, exp === "choque" ? 24 : 20, "#fff", 4);
    circ(dx + olhaX, 3, exp === "choque" ? 7 : 9.5, INK, 0); circ(dx + olhaX + 3.5, -2, 3.5, "#fff", 0);
    if (exp === "cansado") { g.fillStyle = pele; g.fillRect(dx - 19, -22, 38, 18); g.lineWidth = 4; g.beginPath(); g.moveTo(dx - 17, -4); g.lineTo(dx + 17, -4); g.stroke(); g.strokeStyle = "rgba(90,60,120,.45)"; g.beginPath(); g.arc(dx, 14, 12, 0.3, Math.PI - 0.3); g.stroke(); g.strokeStyle = INK; }
  });
  if (v.oculos) { g.lineWidth = 4; g.strokeStyle = INK; circ(-25, 0, 24, null, 4); circ(25, 0, 24, null, 4); g.beginPath(); g.moveTo(-2, -2); g.lineTo(2, -2); g.stroke(); }
  // sobrancelhas
  g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = INK; g.beginPath();
  if (exp === "bravo") { g.moveTo(-42, -32); g.lineTo(-12, -20); g.moveTo(42, -32); g.lineTo(12, -20); }
  else if (exp === "choque") { g.moveTo(-38, -40); g.quadraticCurveTo(-25, -48, -12, -40); g.moveTo(38, -40); g.quadraticCurveTo(25, -48, 12, -40); }
  else if (exp === "cansado") { g.moveTo(-38, -26); g.lineTo(-12, -30); g.moveTo(38, -26); g.lineTo(12, -30); }
  else { g.moveTo(-36, -30); g.quadraticCurveTo(-25, -36, -14, -30); g.moveTo(36, -30); g.quadraticCurveTo(25, -36, 14, -30); }
  g.stroke();
  g.lineWidth = 4; g.strokeStyle = "rgba(90,40,20,.6)"; g.beginPath(); g.arc(0, 16, 7, 0.2, Math.PI - 0.2); g.stroke(); g.strokeStyle = INK;
  // boca
  const by = v.barba ? 40 : 38; g.lineWidth = 5; g.beginPath();
  if (p.fala) { g.ellipse(0, by, 13, 4 + 10 * Math.abs(Math.sin(t * 14)), 0, 0, 7); forma("#7a2232", 4); }
  else if (exp === "feliz") { g.moveTo(-18, by - 4); g.quadraticCurveTo(0, by + 18, 18, by - 4); g.closePath(); forma("#7a2232", 4); }
  else if (exp === "bravo") { g.moveTo(-16, by + 6); g.quadraticCurveTo(0, by - 8, 16, by + 6); g.stroke(); }
  else if (exp === "choque") { g.ellipse(0, by + 2, 11, 14, 0, 0, 7); forma("#7a2232", 4); }
  else if (exp === "cansado") { g.moveTo(-14, by + 2); g.quadraticCurveTo(0, by - 4, 14, by + 2); g.stroke(); }
  else { g.moveTo(-13, by); g.quadraticCurveTo(0, by + 7, 13, by); g.stroke(); }
  g.restore(); g.restore();
}
function dono(p, t, vis = 1) {
  const { x, y = 1090, s = 1.2, v = {}, corte = 1000 } = p; g.save();
  g.beginPath(); g.rect(0, 0, W, corte); g.clip();
  personagem({ x, y, s, semSombra: true, v: { cabelo: "afro", pele: "#a9633a", cor: "#ff8a2a", cordao: true, ...v }, expr: p.expr, olha: p.olha ?? -0.6, acena: p.acena, fala: p.fala }, t, vis); g.restore();
}

// ---------- interface ----------
function icone(tipo, x, y) {
  g.save(); g.translate(x, y); g.lineWidth = 3.5; g.strokeStyle = INK;
  if (tipo === "nota") { caixa(-22, -14, 44, 28, 5, "#3ec479", 3.5); circ(0, 0, 7, "#d7ffe8", 3); }
  else if (tipo === "caixa") { caixa(-20, -16, 40, 32, 5, "#e8a54e", 3.5); g.fillStyle = "#fff3d6"; g.fillRect(-7, -16, 14, 10); g.beginPath(); g.moveTo(-20, -6); g.lineTo(20, -6); g.stroke(); }
  else if (tipo === "etiqueta") { g.beginPath(); g.moveTo(-20, -8); g.lineTo(4, -20); g.lineTo(22, 0); g.lineTo(0, 20); g.lineTo(-20, 10); g.closePath(); forma("#ffd43b", 3.5); circ(-8, 0, 4, "#fff", 2); }
  else if (tipo === "estrela") { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 21, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); forma("#ffd43b", 3.5); }
  else { g.lineCap = "round"; g.strokeStyle = "#5ee6a4"; g.lineWidth = 6; g.beginPath(); g.moveTo(-20, 12); g.lineTo(-6, -2); g.lineTo(4, 6); g.lineTo(20, -14); g.stroke(); }
  g.restore();
}
function hud(t) {
  const hs = L.cena.hud || [], w = 246, gap = 10, x0 = (W - (hs.length * w + (hs.length - 1) * gap)) / 2;
  hs.forEach((h, i) => {
    let valor = h.valor, tAlt = -9;
    (L.eventos || []).filter(e => e.tipo === "hud" && e.i === i && e.t <= t).forEach(e => { valor = e.valor; tAlt = e.t; });
    const a = t - tAlt, pulso = 1 + 0.14 * Math.max(0, 1 - a / 0.45) * Math.sin(clamp(a / 0.45) * Math.PI), cx = x0 + i * (w + gap) + w / 2;
    g.save(); g.translate(cx, 206); g.scale(pulso, pulso);
    caixa(-w / 2 + 3, -54, w, 122, 22, "#0c112c", 0);
    caixa(-w / 2, -62, w, 122, 22, grad(-62, 60, a < 0.6 ? "#4a64d6" : "#33479a", a < 0.6 ? "#2b3c96" : "#1f2b66"), 6, "#0c112c");
    brilho(-w / 2, -62, w, 122, 18, 0.12);
    icone(h.icone, -w / 2 + 40, -28); texto(h.rotulo, -w / 2 + 70, -27, 25, "#b9c4ff", { fam: "Fredoka", peso: 600, align: "left" });
    const vs = Math.min(54, 54 * (w - 36) / largura(valor, 54)); texto(valor, 0, 22, vs, "#fff", { stroke: "#0c112c", lw: 8, sombra: 4 });
    if (a >= 0 && a < 0.6) { g.globalAlpha = 1 - a / 0.6; caixa(-w / 2, -62, w, 122, 22, null, 6, "#ffd43b"); }
    g.restore();
  });
  const selo = L.cena.selo ?? "DILEMA"; if ((L.eventos || []).some(e => e.tipo === "meta")) return;
  if (selo) { const sw = largura(selo, 38) + 44; g.save(); g.translate(28, 300); g.rotate(-0.03); caixa(0, -28, sw, 56, 28, grad(-28, 28, "#ff6f8c", "#d9365c"), 5); brilho(0, -28, sw, 56, 24, 0.25); texto(selo, sw / 2, 2, 38, "#fff", { stroke: "#7a1830", lw: 7 }); g.restore(); }
}

function meta(t) {
  const ms = (L.eventos || []).filter(e => e.tipo === "meta" && e.t <= t); if (!ms.length) return;
  const m = ms[ms.length - 1], ant = ms[ms.length - 2] || { atual: 0 }, k = easeOut((t - m.t) / 0.9), atual = mix(ant.atual, m.atual, k);
  const a = back((t - ms[0].t) / 0.45), pct = clamp(atual / m.total), x = 90, w = 900, y = 340;
  g.save(); g.translate(W / 2, y); g.scale(a, a); g.translate(-W / 2, -y);
  caixa(x + 5, y - 38, w, 104, 30, "rgba(10,5,20,.4)", 0);
  caixa(x, y - 44, w, 104, 30, grad(y - 44, y + 60, "#33479a", "#1c2760"), 6, "#0c112c");
  texto(m.rotulo || "META", x + 26, y - 18, 30, "#b9c4ff", { fam: "Fredoka", peso: 600, align: "left" });
  texto(m.unidade ? Math.round(atual) + " / " + m.total + " " + m.unidade : "R$ " + Math.round(atual).toLocaleString("pt-BR") + " / " + m.total.toLocaleString("pt-BR"), x + w - 26, y - 18, 34, "#fff", { align: "right", stroke: "#0c112c", lw: 7 });
  caixa(x + 24, y + 6, w - 48, 36, 18, "#0c112c", 0);
  if (pct > 0.01) { caixa(x + 24, y + 6, Math.max(36, (w - 48) * pct), 36, 18, grad(y + 6, y + 42, "#7dffb6", "#22b866"), 4); brilho(x + 24, y + 6, Math.max(36, (w - 48) * pct), 36, 14, 0.4); }
  if ((t - m.t) < 1.2 && m.atual !== ant.atual) { g.globalAlpha = 1 - (t - m.t) / 1.2; caixa(x, y - 44, w, 104, 30, null, 6, "#ffd43b"); }
  g.restore();
}
function comentario(e, t) {
  const a = t - e.t, dura = e.dura || 3; if (a < 0 || a > dura) return;
  const k = a < 0.35 ? back(a / 0.35) : (a > dura - 0.25 ? clamp((dura - a) / 0.25) : 1), y = e.y || 1260;
  g.save(); g.translate(W / 2, y); g.scale(k, k); g.rotate(-0.02);
  const w = 880; caixa(-w / 2 + 8, -70 + 10, w, 170, 36, "rgba(10,5,20,.4)", 0); caixa(-w / 2, -80, w, 170, 36, "#fff", 6);
  circ(-w / 2 + 90, 5, 52, grad(-47, 57, "#ff9ac1", "#d92b6c"), 5); texto("?", -w / 2 + 90, 10, 64, "#fff");
  texto(e.usuario || "@seuperfil", -w / 2 + 170, -34, 36, "#7a7a8c", { fam: "Fredoka", peso: 700, align: "left" });
  const f = Math.min(1, 640 / largura(e.texto, 52, "Fredoka", 700)); g.save(); g.translate(-w / 2 + 170, 28); g.scale(f, f); texto(e.texto, 0, 0, 52, INK, { fam: "Fredoka", peso: 700, align: "left" }); g.restore();
  g.restore();
}
function legenda(t) {
  const ch = (L.legendas || []).find(c => t >= c.t0 && t < c.t1 + 0.05); if (!ch) return;
  const k = back((t - ch.t0) / 0.18), size = 104, sp = 24;
  g.save(); g.translate(W / 2, 1690); const ws = ch.palavras.map(p => largura(p.w, size));
  const tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), f = Math.min(1, 990 / tot);
  g.scale((0.88 + 0.12 * k) * f, (0.88 + 0.12 * k) * f); let x = -tot / 2;
  ch.palavras.forEach((p, i) => {
    texto(p.w, x, 0, size, p.hl ? "#ffd43b" : "#ffffff", { align: "left", stroke: "#1b1210", lw: 20, sombra: 9 });
    x += ws[i] + sp;
  });
  g.restore();
}
function banner(e, t) {
  const a = t - e.t, dura = e.dura || 2.4; if (a < 0 || a > dura) return;
  const k = a < 0.38 ? back(a / 0.38) : (a > dura - 0.25 ? 1 - easeOut((a - dura + 0.25) / 0.25) : 1);
  const cor = e.cor || "#e8363a", tam = 104, w = Math.min(1000, largura(e.texto, tam) + 130), f = Math.min(1, 870 / largura(e.texto, tam));
  g.save(); g.translate(W / 2, e.y || 640); g.rotate(-0.07 + Math.sin(t * 5) * 0.005); g.scale(k, k);
  caixa(-w / 2 + 10, -74, w, 170, 26, "rgba(20,10,5,.45)", 0);
  caixa(-w / 2, -86, w, 170, 26, grad(-86, 84, cor, sombrear(cor)), 8); brilho(-w / 2, -86, w, 170, 22, 0.28);
  g.scale(f, f); texto(e.texto, 0, 6, tam, "#fff", { stroke: "#1b1210", lw: 16, sombra: 7 }); g.restore();
}
function sombrear(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) * 0.72, gg = ((n >> 8) & 255) * 0.72, b = (n & 255) * 0.72; return `rgb(${r | 0},${gg | 0},${b | 0})`; }
function balao(e, t, pos) {
  const a = t - e.t, dura = e.dura || 2.2; if (a < 0 || a > dura) return; const k = a < 0.25 ? back(a / 0.25) : (a > dura - 0.2 ? clamp((dura - a) / 0.2) : 1);
  const p = pos[e.quem] || { x: 540 }, px = clamp(p.x, 240, 840), py = (e.y || (p.dono ? 700 : 1120));
  g.save(); g.translate(px, py); g.scale(k, k); const w = Math.min(600, largura(e.texto, 46, "Fredoka", 700) + 76);
  caixa(-w / 2 + 6, -40, w, 92, 30, "rgba(20,10,5,.3)", 0);
  g.beginPath(); g.roundRect(-w / 2, -48, w, 92, 30); g.moveTo(-20, 42); g.lineTo(0, 82); g.lineTo(20, 42); forma("#fff", 0);
  g.beginPath(); g.roundRect(-w / 2, -48, w, 92, 30); forma(null, 5); g.fillStyle = "#fff"; g.fillRect(-18, 38, 36, 10);
  g.beginPath(); g.moveTo(-20, 43); g.lineTo(0, 82); g.lineTo(20, 43); g.lineWidth = 5; g.stroke();
  texto(e.texto, 0, -1, 46, INK, { fam: "Fredoka", peso: 700 }); g.restore();
}
function cursor(x, y, aperta) {
  g.save(); g.translate(x, y); const s = aperta ? 0.86 : 1; g.scale(s, s);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 70); g.lineTo(18, 54); g.lineTo(33, 86); g.lineTo(48, 79); g.lineTo(33, 48); g.lineTo(56, 47); g.closePath(); forma("#fff", 5); g.restore();
}
function painel(e, t) {
  const a = t - e.t; if (a < 0) return; const k = back(a / 0.42), ops = e.opcoes, n = ops.length;
  g.save(); g.fillStyle = `rgba(8,12,35,${0.6 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H); g.translate(W / 2, 1000); g.scale(k, k);
  const h = 210 + n * 200;
  caixa(-446, -h / 2 + 10, 900, h, 40, "#070b22", 0);
  caixa(-450, -h / 2, 900, h, 40, grad(-h / 2, h / 2, "#33479a", "#1c2760"), 8, "#0c112c");
  caixa(-430, -h / 2 + 20, 860, h - 40, 30, null, 3, "rgba(255,255,255,.12)");
  const tw = largura(e.titulo, 62) + 90; caixa(-tw / 2, -h / 2 - 54, tw, 108, 54, grad(-h / 2 - 54, -h / 2 + 54, "#ff6f8c", "#d9365c"), 7); brilho(-tw / 2, -h / 2 - 54, tw, 108, 40, 0.25);
  texto(e.titulo, 0, -h / 2 + 2, 62, "#fff", { stroke: "#7a1830", lw: 10 });
  ops.forEach((o, i) => {
    const y = -h / 2 + 150 + i * 200, ka = back((a - 0.5 - i * 0.25) / 0.35), sel = e.clique != null && t >= e.clique && e.escolha === i;
    g.save(); g.translate(0, y + 80); g.scale(ka, ka);
    caixa(-386, -76, 780, 166, 30, "#070b22", 0);
    caixa(-390, -84, 780, 166, 30, grad(-84, 82, sel ? "#5b7cf0" : "#2a3b85", sel ? "#3a55c4" : "#18224f"), 6, "#0c112c"); brilho(-390, -84, 780, 166, 26, 0.1);
    circ(-290, 0, 56, grad(-56, 56, "#ffe066", "#f2b90c"), 7); texto(String(i + 1), -290, 4, 74, INK);
    const ts = largura(o, 80) > 520 ? 80 * 520 / largura(o, 80) : 80; texto(o, 70, 4, ts, "#fff", { stroke: "#0c112c", lw: 12, sombra: 5 });
    g.restore();
  });
  texto(e.rodape || "", 0, h / 2 - 44, 42, "#ffd43b", { stroke: "#0c112c", lw: 9 });
  if (e.clique == null && a > 1.2) { const m = (Math.sin((a - 1.2) * 1.6) + 1) / 2, y0 = -h / 2 + 230, y1 = y0 + (n - 1) * 200; cursor(300, y0 + (y1 - y0) * m + 30, false); }
  g.restore();
}
function fim(e, t) {
  const a = t - e.t; if (a < 0) return; const k = back(a / 0.45);
  g.save(); g.fillStyle = `rgba(8,12,35,${0.55 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H);
  g.translate(W / 2, 560); g.scale(k, k); g.rotate(Math.sin(t * 4) * 0.012);
  caixa(-446, -82, 900, 184, 92, "rgba(20,5,15,.45)", 0);
  caixa(-450, -92, 900, 184, 92, grad(-92, 92, "#ff5f9e", "#d92b6c"), 8); brilho(-450, -92, 900, 184, 80, 0.25);
  circ(-358, 0, 52, "#fff", 6); texto("+", -358, 6, 92, "#e0306f");
  texto("SEGUE O PERFIL", 44, -22, 70, "#fff", { stroke: "#7a1840", lw: 11, sombra: 4 }); texto("@fora_do_roteiroai", 44, 44, 40, "#ffe3f0", { fam: "Fredoka", peso: 600 }); g.restore();
  const k2 = back((a - 0.45) / 0.42), tit = e.titulo || "RESPOSTA AMANHÃ!", f = Math.min(1, 980 / largura(tit, 112));
  g.save(); g.translate(W / 2, 900); g.scale(k2 * f, k2 * f); texto(tit, 0, 0, 112, "#ffd43b", { stroke: "#1b1210", lw: 20, sombra: 9 }); g.restore();
  const k3 = back((a - 0.75) / 0.4); g.save(); g.translate(W / 2, 1030); g.scale(k3, k3); texto(e.linha || "", 0, 0, 66, "#fff", { stroke: "#1b1210", lw: 14, sombra: 6 });
  const seta = Math.sin(t * 7) * 10; g.translate(0, 120 + seta); g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.lineTo(0, 46); g.closePath(); forma("#ffd43b", 6); g.restore();
}
function produto(e, t) {
  const a = t - e.t; if (a < 0) return;
  g.save(); g.fillStyle = `rgba(8,12,35,${0.8 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H);
  const k1 = back(a / 0.45), tit = e.titulo || "", f = Math.min(1, 980 / largura(tit, 104));
  g.save(); g.translate(W / 2, 560); g.scale(k1 * f, k1 * f); g.rotate(Math.sin(t * 3) * 0.01); texto(tit, 0, 0, 104, "#ffd43b", { stroke: "#1b1210", lw: 20, sombra: 9 }); g.restore();
  const cores = [["#ff5f9e", "#d92b6c"], ["#3cb9ff", "#1b7fd1"], ["#3cd27d", "#1f9c57"]];
  (e.itens || []).forEach((it, i) => {
    const k = back((a - 0.45 - i * 0.22) / 0.4); if (k <= 0) return;
    g.save(); g.translate(W / 2, 760 + i * 150); g.scale(k, k);
    caixa(-396, -54, 800, 124, 62, "rgba(20,5,15,.45)", 0);
    caixa(-400, -62, 800, 124, 62, grad(-62, 62, cores[i % 3][0], cores[i % 3][1]), 8); brilho(-400, -62, 800, 124, 56, 0.25);
    const fi = Math.min(1, 720 / largura(it, 60)); g.scale(fi, fi); texto(it, 0, 4, 60, "#fff", { stroke: "#1b1210", lw: 10, sombra: 3 }); g.restore();
  });
  const k4 = back((a - 1.3) / 0.4); g.save(); g.translate(W / 2, 1290); g.scale(k4, k4);
  const lw = largura(e.linha || "", 74) + 120; caixa(-lw / 2 - 30, -62, lw + 60, 124, 62, "#ffffff", 7); texto(e.linha || "", -30, 2, 74, "#1b1210");
  const seta = Math.sin(t * 8) * 8; g.save(); g.translate(lw / 2 - 20, 4 - seta); g.beginPath(); g.moveTo(-24, 10); g.lineTo(0, -24); g.lineTo(24, 10); g.closePath(); forma("#3cd27d", 5); g.fillStyle = "#3cd27d"; g.fillRect(-9, 8, 18, 20); g.restore();
  g.restore(); g.restore();
}
function luz() {
  g.save(); g.globalCompositeOperation = "soft-light";
  const r = g.createRadialGradient(540, 420, 60, 540, 520, 1250); r.addColorStop(0, "rgba(255,236,190,.85)"); r.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H); g.restore();
  const v = g.createRadialGradient(540, 980, 520, 540, 980, 1300); v.addColorStop(0, "rgba(30,15,5,0)"); v.addColorStop(1, "rgba(30,15,5,.42)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---------- quadro ----------
function iniciar(linha) { L = linha; }
function quadro(t) {
  const c = L.cena, pos = {}; g.clearRect(0, 0, W, H);
  g.save(); const z = 1 + 0.04 * clamp(t / L.dur); g.translate(W / 2, 1000); g.scale(z, z); g.translate(-W / 2, -1000);
  const ev = L.eventos || [];
  const chuva = ev.some(e => e.tipo === "chuva" && e.t <= t), cc = { ...c, chuva };
  const trocas = ev.filter(e => e.tipo === "cenario" && e.t <= t), tipoAtual = trocas.length ? trocas[trocas.length - 1].valor : c.tipo;
  const chars = (c.personagens || []).map(p => {
    const e = ev.find(x => x.tipo === "entra" && x.quem === p.id), s = ev.find(x => x.tipo === "sai" && x.quem === p.id);
    return { ...p, t0: e ? e.t : (p.desde ?? 0), t1: s ? s.t : 1e9 };
  });
  chars.forEach(p => pos[p.id] = { x: p.x, dono: p.id === "dono" });
  const desenha = so => chars.filter(p => (p.id === "dono") === so).forEach(p => {
    if (t < p.t0 || t > p.t1 + 0.45 || (p.cenas && !p.cenas.includes(tipoAtual))) return;
    const a = clamp((t - p.t0) / 0.55), sai = t > p.t1 ? clamp((t - p.t1) / 0.45) : 0, q = { ...p };
    if (p.t0 > 0.1) q.x = p.x + (1 - easeOut(a)) * (p.de === "esq" ? -700 : 700);
    if (p.t0 > 0.1 && a < 1) q._pulo = Math.abs(Math.sin(a * 14)) * 34 * (1 - a);
    if (sai) { q.x += easeOut(sai) * 760 * (p.de === "esq" ? -1 : 1); q._pulo = Math.abs(Math.sin(sai * 12)) * 26; }
    const mud = ev.filter(x => x.tipo === "expr" && x.quem === p.id && x.t <= t).pop(); if (mud) q.expr = mud.expr;
    q.fala = ev.some(x => x.tipo === "balao" && x.quem === p.id && t >= x.t && t < x.t + (x.dura || 2.2));
    q.acena = ev.some(x => x.tipo === "acena" && x.quem === p.id && t >= x.t && t < x.t + (x.dura || 1.5));
    (so ? dono : personagem)(q, t, 1);
  });
  (({ rua: cenaRua, calcada: cenaCalcada, cozinha: cenaCozinha, feira: cenaFeira })[tipoAtual] || cenaLoja)(cc, t, () => desenha(true));
  desenha(false);
  if (chuva) { g.strokeStyle = "rgba(200,222,255,.55)"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 97 + t * 420) % (W + 200) - 100, y = ((i * 211) + t * 1500) % (H + 100) - 50; g.moveTo(x, y); g.lineTo(x - 22, y + 70); } g.stroke(); }
  g.restore();
  luz();
  const tr = trocas[trocas.length - 1]; if (tr && t - tr.t < 0.3) { g.fillStyle = `rgba(255,255,255,${0.9 * (1 - (t - tr.t) / 0.3)})`; g.fillRect(0, 0, W, H); }
  hud(t); meta(t);
  ev.filter(e => e.tipo === "comentario").forEach(e => comentario(e, t));
  ev.filter(e => e.tipo === "balao").forEach(e => balao(e, t, pos));
  ev.filter(e => e.tipo === "banner").forEach(e => banner(e, t));
  const pn = ev.filter(e => e.tipo === "painel").pop(), fe = ev.find(e => e.tipo === "fim");
  if (pn && t >= pn.t && !(fe && t >= fe.t)) painel(pn, t);
  legenda(t);
  const pr = ev.find(e => e.tipo === "produto");
  if (fe && t >= fe.t && !(pr && t >= pr.t)) fim(fe, t);
  if (pr && t >= pr.t) produto(pr, t);
  const fade = clamp((t - (L.dur - 0.3)) / 0.3); if (fade) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
}
window.iniciar = iniciar; window.quadro = quadro;
