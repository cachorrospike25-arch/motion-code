// Estilo Contador: cidade onde todo mundo tem o número de seguidores em cima da cabeça (1080x1920, Canvas 2D).
// Quem tem 0 é cinza; no fim do dia o caminhão do Apagador apaga quem ainda tem 0. Tudo é função do tempo: quadro(t).
const W = 1080, H = 1920, OUT = "#1c2033";
const cv = document.getElementById("c"), g0 = cv.getContext("2d");
let g = g0; // trocado por um canvas fora da tela no contorno de giz
const oc1 = document.createElement("canvas"), oc2 = document.createElement("canvas"); oc1.width = oc2.width = W; oc1.height = oc2.height = H;
let L = null, E = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => Math.pow(clamp(x), 3);
const easeIO = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c1 = 2.2; return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const mix = (a, b, k) => a + (b - a) * k;
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function mixCor(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join(",")})`; }

// ---------- primitivas ----------
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function forma(fill, lw = 5, stroke = OUT) { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = "round"; g.stroke(); } }
function caixa(x, y, w, h, r, fill, lw = 5, stroke = OUT) { rr(x, y, w, h, r); forma(fill, lw, stroke); }
function circ(x, y, r, fill, lw = 5) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); forma(fill, lw); }
function elip(x, y, rx, ry, fill, lw = 5) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); forma(fill, lw); }
function grad(y0, y1, c0, c1) { const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, c0); k.addColorStop(1, c1); return k; }
function brilho(x, y, w, h, r, a = 0.28) { rr(x + 6, y + 5, w - 12, Math.min(h * 0.32, 26), r); g.fillStyle = `rgba(255,255,255,${a})`; g.fill(); }
function fonte(size, fam = "Titan", peso = "") { return `${peso} ${size}px ${fam}, sans-serif`; }
function texto(s, x, y, size, fill, { fam = "Titan", peso = "", align = "center", stroke = null, lw = 0, sombra = 0, base = "middle" } = {}) {
  g.font = fonte(size, fam, peso); g.textAlign = align; g.textBaseline = base; g.lineJoin = "round";
  if (sombra) { g.fillStyle = "rgba(10,10,30,.5)"; if (stroke) { g.lineWidth = lw; g.strokeStyle = "rgba(10,10,30,.5)"; g.strokeText(s, x, y + sombra); } g.fillText(s, x, y + sombra); }
  if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
function largura(s, size, fam = "Titan", peso = "") { g.font = fonte(size, fam, peso); return g.measureText(s).width; }
const ev = tipo => (L.eventos || []).filter(e => e.tipo === tipo);
const T = tipo => (E[tipo] ? E[tipo].t : 1e9);

// ---------- tempo do dia ----------
function entardecer(t) { return clamp((t - T("entardece")) / 4.5); }
function ceu(t) {
  const k = entardecer(t), a = k < 0.5 ? k * 2 : 1, b = k < 0.5 ? 0 : (k - 0.5) * 2;
  const topo = b ? mixCor("#ff8a5c", "#2c2a6b", b) : mixCor("#7cc8f7", "#ff8a5c", a);
  const baixo = b ? mixCor("#ffd08a", "#b65f86", b) : mixCor("#d6f0ff", "#ffd08a", a);
  g.fillStyle = grad(0, 1080, topo, baixo); g.fillRect(-200, -200, W + 400, 1300);
  // sol desce atrás dos prédios
  const sy = mix(250, 1050, easeIO(k)); g.save(); g.globalAlpha = 1 - b * 0.6;
  const r = g.createRadialGradient(820, sy, 30, 820, sy, 260); r.addColorStop(0, "rgba(255,240,180,.9)"); r.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = r; g.fillRect(500, sy - 300, 640, 600);
  circ(820, sy, 74, mixCor("#fff3b0", "#ff9b54", k), 0); g.restore();
  // nuvens
  g.fillStyle = `rgba(255,255,255,${0.85 - 0.5 * k})`;
  [[120, 210, 1], [640, 140, 0.8], [980, 300, 0.9]].forEach(([x, y, s], i) => { x = ((x + t * 9 * (i + 1)) % (W + 400)) - 200; g.beginPath(); [[0, 0, 50], [50, -18, 62], [105, 0, 48], [50, 14, 52]].forEach(([dx, dy, rr]) => { g.moveTo(x + dx * s + rr * s, y + dy * s); g.arc(x + dx * s, y + dy * s, rr * s, 0, 7); }); g.fill(); });
  // estrelas
  if (b) { g.fillStyle = `rgba(255,255,255,${b * 0.8})`; for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = rnd(i + 50) * 520, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); g.fillRect(x, y, 3 * tw + 1, 3 * tw + 1); } }
}

// ---------- cenário ----------
function janelas(x0, y0, cols, rows, w, h, gx, gy, t, semente) {
  const k = entardecer(t);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = x0 + i * (w + gx), y = y0 + j * (h + gy), acesa = rnd(semente + i * 7 + j * 13) < 0.65 && k > 0.4 + rnd(semente + i + j * 3) * 0.4;
    caixa(x, y, w, h, 6, acesa ? "#ffd977" : grad(y, y + h, "#bfe6ff", "#86c3ea"), 4);
    if (!acesa) { g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x + 8, y + 6, 8, h - 12); }
  }
}
function pessoaJanela(x, y, cor, num, t, vis = 1) {
  if (vis <= 0) return; g.save(); g.globalAlpha = vis; caixa(x - 22, y, 44, 40, 14, cor, 3); circ(x, y - 18, 20, "#e9b48c", 3);
  const w = largura(num, 22) + 20; caixa(x - w / 2, y - 66, w, 30, 15, "#fff", 3); texto(num, x, y - 50, 22, OUT); g.restore();
}
function placaPulso(alvo, t) {
  const e = ev("placa").find(p => p.alvo === alvo); if (!e) return 1; const a = t - e.t;
  return a < 0 ? 1 : 1 + 0.18 * Math.sin(clamp(a / 0.5) * Math.PI) + (a < 2.4 ? 0.04 * Math.sin(a * 9) * (1 - a / 2.4) : 0);
}
function cafe(t) {
  const x = 20, y = 560, w = 410, h = 520;
  caixa(x, y, w, h, 8, "#f4a259", 6); g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(x + w - 40, y + 3, 37, h - 6);
  // letreiro
  caixa(x + 40, y - 110, w - 80, 100, 18, "#2b2f4a", 6); texto("CAFÉ VIP", x + w / 2, y - 58, 66, "#ffd977", { stroke: "#1c2033", lw: 6 });
  // toldo listrado
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x - 10 + i * 54, y + 60); g.lineTo(x + 44 + i * 54, y + 60); g.lineTo(x + 44 + i * 54, y + 140); g.quadraticCurveTo(x + 17 + i * 54, y + 170, x - 10 + i * 54, y + 140); g.closePath(); forma(i % 2 ? "#fff" : "#e8506e", 4); }
  // vitrine com gente de número alto
  caixa(x + 30, y + 190, 220, 260, 10, grad(y + 190, y + 450, "#ffe9c2", "#ffd38f"), 5);
  pessoaJanela(x + 90, y + 360, "#3ecfb2", "8K", t); pessoaJanela(x + 190, y + 380, "#9b7bff", "2,4K", t);
  caixa(x + 30, y + 190, 220, 260, 10, null, 5); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(x + 60, y + 440); g.lineTo(x + 120, y + 200); g.lineTo(x + 150, y + 200); g.lineTo(x + 90, y + 440); g.fill();
  // porta + plaquinha
  caixa(x + 280, y + 230, 110, 290, 8, "#8e4f22", 5); circ(x + 370, y + 380, 8, "#ffd977", 3);
  const s = placaPulso("cafe", t); g.save(); g.translate(x + 335, y + 170); g.scale(s, s);
  if (s > 1.01) { g.fillStyle = "rgba(255,230,120,.45)"; rr(-110, -48, 220, 96, 20); g.fill(); }
  caixa(-95, -38, 190, 76, 12, "#e8363a", 5); texto("SÓ +1.000", 0, -8, 34, "#fff"); texto("SEGUIDORES", 0, 20, 20, "#ffe0e0", { fam: "Fredoka", peso: 700 }); g.restore();
}
function predios(t) {
  caixa(440, 330, 270, 760, 6, "#7d8bb5", 6); janelas(470, 370, 3, 8, 54, 60, 26, 30, t, 3);
  caixa(720, 470, 370, 620, 6, "#e9a4b8", 6); janelas(750, 510, 4, 6, 60, 70, 24, 26, t, 9);
  caixa(700, 440, 410, 40, 6, "#c97f97", 5);
}
function rua() {
  g.fillStyle = "#4b4f5c"; g.fillRect(-200, 1080, W + 400, 180);
  g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(-200, 1080, W + 400, 14);
  g.fillStyle = "#f2f2f2"; for (let x = -200; x < W + 200; x += 150) g.fillRect(x, 1168, 80, 10);
}
function calcada() {
  g.fillStyle = "#b9b6c4"; g.fillRect(-200, 1255, W + 400, 28); g.fillStyle = OUT; g.fillRect(-200, 1252, W + 400, 5);
  g.fillStyle = "#e9dfcc"; g.fillRect(-200, 1283, W + 400, H - 1283 + 200);
  g.strokeStyle = "rgba(120,100,80,.25)"; g.lineWidth = 3; g.beginPath();
  let y = 1283, h = 40; while (y < H) { y += h; h *= 1.25; g.moveTo(-200, y); g.lineTo(W + 200, y); }
  for (let i = -6; i <= 6; i++) { g.moveTo(540 + i * 150, 1283); g.lineTo(540 + i * 330, H); } g.stroke();
  g.fillStyle = grad(1283, 1400, "rgba(60,40,30,.18)", "rgba(60,40,30,0)"); g.fillRect(-200, 1283, W + 400, 117);
}
function poste(x, t) {
  const k = entardecer(t); g.fillStyle = OUT; g.fillRect(x - 9, 820, 18, 470);
  caixa(x - 16, 1270, 32, 26, 6, "#3a3f55", 4); g.lineWidth = 12; g.strokeStyle = OUT; g.beginPath(); g.moveTo(x, 830); g.quadraticCurveTo(x, 790, x + 60, 790); g.stroke();
  caixa(x + 40, 784, 70, 28, 12, "#3a3f55", 4); elip(x + 75, 814, 26, 9, k > 0.55 ? "#fff3b0" : "#d9d9e3", 3);
}
function luzPoste(x, t) {
  const k = clamp((entardecer(t) - 0.55) / 0.2); if (!k) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = k * 0.55;
  g.beginPath(); g.moveTo(x + 55, 815); g.lineTo(x + 95, 815); g.lineTo(x + 250, 1560); g.lineTo(x - 100, 1560); g.closePath();
  g.fillStyle = grad(815, 1560, "rgba(255,230,150,.55)", "rgba(255,230,150,0)"); g.fill();
  const r = g.createRadialGradient(x + 75, 815, 4, x + 75, 815, 90); r.addColorStop(0, "rgba(255,240,180,1)"); r.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = r; g.fillRect(x - 30, 715, 210, 200); g.restore();
}
function ponto(t) {
  const x = 1015; g.fillStyle = OUT; g.fillRect(x - 8, 1000, 16, 560); caixa(x - 18, 1540, 36, 22, 6, "#3a3f55", 4);
  const s = placaPulso("ponto", t); g.save(); g.translate(x - 50, 980); g.scale(s, s);
  if (s > 1.01) { g.fillStyle = "rgba(255,230,120,.45)"; rr(-100, -125, 200, 250, 30); g.fill(); }
  caixa(-85, -110, 170, 220, 22, grad(-110, 110, "#3b82f6", "#2457c5"), 6); brilho(-85, -110, 170, 220, 18, 0.2);
  // ícone de ônibus
  caixa(-44, -88, 88, 62, 12, "#fff", 4); g.fillStyle = "#2457c5"; g.fillRect(-34, -78, 30, 24); g.fillRect(4, -78, 30, 24); circ(-24, -24, 9, OUT, 0); circ(24, -24, 9, OUT, 0);
  texto("MÍN.", 0, 12, 32, "#fff"); texto("50", 0, 64, 70, "#ffd43b", { stroke: OUT, lw: 8 }); g.restore();
}

// ---------- pessoas ----------
function pessoa(p, t) {
  const { x, y, s = 1.1, v = {} } = p, pele = v.pele || "#e9b48c", cor = v.cor || "#ff7a3d", calca = v.calca || "#2f3a6b", cab = v.cabCor || "#3a2416";
  const andando = p.anda || 0, fase = p.fase ?? (t * 9 + x * 0.02), bob = andando ? Math.abs(Math.sin(fase)) * -8 : Math.sin(t * 2.6 + x) * 3;
  const exp = p.expr || "neutro";
  g.save(); g.translate(x, y); g.scale(s * (p.vira || 1), s);
  g.fillStyle = "rgba(20,20,40,.18)"; g.beginPath(); g.ellipse(0, 0, 60, 13, 0, 0, 7); g.fill();
  // pernas
  [-1, 1].forEach(l => { const a = andando ? Math.sin(fase + (l > 0 ? Math.PI : 0)) * 0.45 : 0; g.save(); g.translate(l * 20, -80 + bob); g.rotate(a); caixa(-14, 0, 28, 76, 12, calca, 5); caixa(-18 + l * 4, 60, 40, 22, 11, "#fff", 5); g.restore(); });
  // braços
  const ombro = -175 + bob, acena = p.acena ? Math.sin(t * 13) : 0;
  [-1, 1].forEach(l => {
    const a = andando ? Math.sin(fase + (l > 0 ? 0 : Math.PI)) * 0.5 : 0;
    let hx = l * 58 + Math.sin(a) * 30, hy = -95 + bob;
    if (p.acena && l > 0) { hx = 92 + acena * 16; hy = -270 + bob; }
    if (p.bracosCima) { hx = l * 95; hy = -280 + bob + Math.sin(t * 10 + l) * 8; }
    g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 30; g.beginPath(); g.moveTo(l * 36, ombro + 14); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = cor; g.lineWidth = 19; g.beginPath(); g.moveTo(l * 36, ombro + 14); g.lineTo(hx, hy); g.stroke(); circ(hx, hy + 3, 13, pele, 4);
  });
  // tronco (moletom)
  rr(-50, ombro, 100, 108, 34); forma(cor, 5);
  g.save(); rr(-50, ombro, 100, 108, 34); g.clip(); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(16, ombro, 40, 110); g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(-42, ombro + 8, 12, 80); g.restore();
  rr(-50, ombro, 100, 108, 34); forma(null, 5);
  caixa(-24, ombro + 58, 48, 26, 10, "rgba(0,0,0,.12)", 3);
  // cabeça
  const hy = -250 + bob; g.save(); g.translate(0, hy); g.rotate(Math.sin(t * 1.7 + x) * 0.03 + acena * 0.05 + (exp === "triste" ? 0.06 : 0));
  if (v.cabelo === "afro") { for (let k = 0; k < 11; k++) { const a = Math.PI + k * Math.PI / 10; circ(Math.cos(a) * 64, -12 + Math.sin(a) * 60, 30, cab, 0); } }
  if (v.cabelo === "longo") { caixa(-72, -40, 144, 130, 50, cab, 5); }
  circ(-64, 6, 15, pele, 5); circ(64, 6, 15, pele, 5);
  circ(0, 0, 64, pele, 6);
  g.save(); g.beginPath(); g.arc(0, 0, 64, 0, 7); g.clip(); g.fillStyle = "rgba(0,0,0,.08)"; g.beginPath(); g.arc(28, 28, 64, 0, 7); g.fill(); g.restore();
  if (v.cabelo === "topete") { g.beginPath(); g.moveTo(-62, -10); g.quadraticCurveTo(-66, -62, -10, -66); g.quadraticCurveTo(30, -100, 52, -70); g.quadraticCurveTo(70, -40, 62, -10); g.quadraticCurveTo(10, -40, -62, -10); forma(cab, 5); }
  if (v.cabelo === "curto") { g.beginPath(); g.moveTo(-64, -4); g.quadraticCurveTo(-60, -70, 0, -68); g.quadraticCurveTo(60, -70, 64, -4); g.quadraticCurveTo(20, -36, -64, -4); forma(cab, 5); }
  if (v.cabelo === "longo") { g.beginPath(); g.moveTo(-66, 0); g.quadraticCurveTo(-62, -72, 0, -70); g.quadraticCurveTo(62, -72, 66, 0); g.quadraticCurveTo(10, -44, -66, 0); forma(cab, 5); }
  if (v.cabelo === "afro") { g.save(); g.beginPath(); g.arc(0, 0, 64, 0, 7); g.clip(); for (let k = 0; k < 7; k++) circ(-54 + k * 18, -56 + (k % 2) * 8, 20, cab, 0); g.restore(); }
  if (v.cabelo === "careca") { g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.ellipse(-22, -38, 18, 9, -0.5, 0, 7); g.fill(); }
  // rosto
  elip(-38, 24, 12, 7, "rgba(255,100,110,.35)", 0); elip(38, 24, 12, 7, "rgba(255,100,110,.35)", 0);
  const piscar = (t * 0.8 + x * 0.011) % 3.6 < 0.12, ox = (p.olha || 0) * 6;
  [-24, 24].forEach(dx => {
    if (exp === "feliz") { g.lineWidth = 6; g.strokeStyle = OUT; g.lineCap = "round"; g.beginPath(); g.arc(dx, 6, 12, Math.PI + 0.3, -0.3); g.stroke(); return; }
    if (piscar) { g.lineWidth = 5; g.strokeStyle = OUT; g.beginPath(); g.moveTo(dx - 12, 2); g.lineTo(dx + 12, 2); g.stroke(); return; }
    const ch = exp === "choque"; elip(dx, 0, ch ? 18 : 15, ch ? 23 : 18, "#fff", 4); circ(dx + ox, exp === "triste" ? 6 : 3, ch ? 6 : 8.5, OUT, 0); circ(dx + ox + 3, -2, 3, "#fff", 0);
  });
  if (v.oculos) { g.lineWidth = 4; g.strokeStyle = OUT; circ(-24, 0, 22, null, 4); circ(24, 0, 22, null, 4); }
  g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = OUT; g.beginPath();
  if (exp === "triste") { g.moveTo(-38, -24); g.lineTo(-12, -34); g.moveTo(38, -24); g.lineTo(12, -34); }
  else if (exp === "choque") { g.moveTo(-36, -40); g.quadraticCurveTo(-24, -48, -12, -40); g.moveTo(36, -40); g.quadraticCurveTo(24, -48, 12, -40); }
  else { g.moveTo(-34, -30); g.quadraticCurveTo(-24, -36, -14, -30); g.moveTo(34, -30); g.quadraticCurveTo(24, -36, 14, -30); }
  g.stroke();
  g.lineWidth = 5; g.beginPath();
  if (exp === "feliz") { g.moveTo(-22, 30); g.quadraticCurveTo(0, 58, 22, 30); g.closePath(); forma("#7a2232", 4); }
  else if (exp === "choque") { g.ellipse(0, 38, 12, 15, 0, 0, 7); forma("#7a2232", 4); }
  else if (exp === "triste") { g.moveTo(-15, 42); g.quadraticCurveTo(0, 30, 15, 42); g.stroke(); }
  else { g.moveTo(-13, 34); g.quadraticCurveTo(0, 42, 13, 34); g.stroke(); }
  if (exp === "choque" && (t * 2) % 2 < 1.6) { g.fillStyle = "#8fd0ff"; g.beginPath(); g.moveTo(58, -40); g.quadraticCurveTo(70, -18, 60, -10); g.quadraticCurveTo(48, -18, 58, -40); g.fill(); }
  g.restore(); g.restore();
}
// contador em cima da cabeça
function contador(x, y, num, { esc = 1, cinza = false, rolar = null, flash = 0, cai = false } = {}) {
  if (esc <= 0.01) return; g.save(); g.translate(x, y); g.scale(esc, esc);
  const tam = 46, w = Math.max(116, largura(num, tam) + 84);
  caixa(-w / 2 + 4, -32, w, 70, 35, "rgba(20,20,40,.25)", 0);
  caixa(-w / 2, -38, w, 70, 35, cinza ? "#c3c5cc" : (flash ? mixCor("#ffffff", cai ? "#ff8a8a" : "#7dffa8", flash) : "#ffffff"), 5);
  // ícone de pessoa
  const ix = -w / 2 + 34, cc = cinza ? "#7c7f8a" : "#e8506e"; circ(ix, -12, 9, cc, 0); g.fillStyle = cc; rr(ix - 14, 0, 28, 16, 8); g.fill();
  g.beginPath(); g.moveTo(-10, 30); g.lineTo(0, 44); g.lineTo(10, 30); forma(cinza ? "#c3c5cc" : "#fff", 0); g.lineWidth = 5; g.strokeStyle = OUT; g.beginPath(); g.moveTo(-10, 32); g.lineTo(0, 44); g.lineTo(10, 32); g.stroke();
  const tx = 16, cor = cinza ? "#6b6e78" : OUT;
  if (rolar) { g.save(); rr(-w / 2 + 56, -34, w - 64, 62, 20); g.clip(); const k = easeOut(rolar.k), d = cai ? -1 : 1; texto(rolar.de, tx, -2 - d * k * 70, tam, cor); texto(rolar.para, tx, -2 + d * (1 - k) * 70, tam, OUT); g.restore(); }
  else texto(num, tx, -2, tam, cor);
  g.restore();
}

// ---------- veículos ----------
function rodas(xs, y, r, t, vel) { xs.forEach(x => { circ(x, y, r, "#22252f", 6); circ(x, y, r * 0.45, "#a9adb8", 4); g.save(); g.translate(x, y); g.rotate(vel * t); g.lineWidth = 4; g.strokeStyle = OUT; g.beginPath(); g.moveTo(-r * 0.4, 0); g.lineTo(r * 0.4, 0); g.moveTo(0, -r * 0.4); g.lineTo(0, r * 0.4); g.stroke(); g.restore(); }); }
function onibusX(t) {
  const to = T("onibus"), tp = T("porta"); if (t < to) return 2000;
  if (t < tp + 1.0) return mix(1750, 820, easeOut((t - to) / 1.6));
  return mix(820, -1100, easeIn((t - tp - 1.0) / 2.6));
}
function portaAberta(t) { const to = T("onibus"), tp = T("porta"); if (t < to + 1.7) return 0; if (t < tp + 0.25) return easeOut((t - to - 1.7) / 0.25); return 1 - easeOut((t - tp - 0.25) / 0.2); }
function onibus(t) {
  const bx = onibusX(t); if (bx > 1700 || bx < -1000) return; const x0 = bx - 450, y0 = 850, w = 900, h = 380;
  const treme = Math.sin(t * 30) * (bx !== 820 ? 2 : 0.6);
  g.save(); g.translate(0, treme);
  caixa(x0, y0, w, h, 34, grad(y0, y0 + h, "#3cc48a", "#23935f"), 7); brilho(x0, y0, w, h, 30, 0.18);
  g.fillStyle = "#fff"; g.fillRect(x0 + 4, y0 + 250, w - 8, 26);
  // letreiro da frente
  caixa(x0 + 20, y0 + 14, 230, 56, 12, "#16181f", 5); texto("SÓ +50", x0 + 135, y0 + 44, 38, "#ffb02e");
  // janelas com passageiros
  const emb = (c, j) => clamp((t - (T("onibus") + 1.9 + 0.35 * j + 0.6)) / 0.3);
  for (let i = 0; i < 5; i++) {
    const wx = x0 + 280 + i * 120; caixa(wx, y0 + 86, 100, 130, 12, grad(y0 + 86, y0 + 216, "#cdeeff", "#8cc9ec"), 5);
    let pas = [["#ffcf3f", "52"], ["#7bd389", "340"], ["#e8506e", "1,2K"], ["#9b7bff", "780"], ["#3ecfb2", "3K"]][i], vis = i < 3 ? emb(0, i) : 1;
    const emT = ev("embarca").find(e => (e.quem || "tito") === "tito");
    if (emT && i === 0) { pas = ["#ff7a3d", titoNum(t)]; vis = clamp((t - emT.t - 0.85) / 0.3); }
    g.save(); rr(wx, y0 + 86, 100, 130, 12); g.clip(); pessoaJanela(wx + 50, y0 + 176, pas[0], pas[1], t, vis); g.restore();
  }
  // porta da frente (duas folhas)
  const pa = portaAberta(t), px = x0 + 110; caixa(px, y0 + 86, 130, 290, 8, "#1d6b46", 5);
  [-1, 1].forEach(l => { const fw = 64 * (1 - pa * 0.85); const fx = l < 0 ? px + 1 : px + 129 - fw; caixa(fx, y0 + 88, fw, 286, 6, grad(y0 + 88, y0 + 374, "#cdeeff", "#8cc9ec"), 4); });
  caixa(x0 - 6, y0 + 300, 40, 30, 10, "#ffd977", 4);
  rodas([x0 + 180, x0 + 720], y0 + h + 4, 50, t, bx === 820 ? 0 : -6);
  g.restore();
}
function caminhaoX(t) {
  if (E.trava) { const tt = E.trava.t, tv = T("volta"); if (t < tt) return -1200; if (t < tv) return mix(-1100, E.trava.x, easeOut((t - tt) / 3)); return mix(E.trava.x, -1300, easeIn((t - tv) / 2.4)); }
  const tc = T("caminhao"), ta = T("apaga"), tch = T("chega"), tp = T("passa"), bx = L.cena.beto.x, tx = L.cena.tito.x;
  if (t < tc) return -1200;
  if (t < tch) return mix(-1100, bx - 40, easeOut((t - tc) / Math.max(1, ta - tc)));
  if (t < tp) return mix(bx - 40, tx - 40, easeIO((t - tch) / 1.8));
  return mix(tx - 40, 1900, easeIn((t - tp) / 2.6));
}
function caminhao(t) {
  const cx = caminhaoX(t); if (cx < -1150 || cx > 1850) return; const y1 = 1240, parado = E.trava ? Math.abs(cx - caminhaoX(t - 0.05)) < 0.4 : !(t > T("caminhao") + 0.1 && t < T("apaga") - 0.1) && !(t > T("chega") && t < T("chega") + 1.8) && !(t > T("passa"));
  const treme = Math.sin(t * 40) * (parado ? 0.8 : 2.5);
  g.save(); g.translate(cx, treme);
  // carroceria
  caixa(-340, y1 - 280, 500, 250, 16, grad(y1 - 280, y1 - 30, "#4a4f63", "#2f3342"), 7); brilho(-340, y1 - 280, 500, 250, 14, 0.12);
  g.save(); rr(-340, y1 - 82, 500, 52, 0); g.clip(); for (let i = -4; i < 14; i++) { g.fillStyle = i % 2 ? "#ffcf2a" : "#1c2033"; g.beginPath(); g.moveTo(-340 + i * 44, y1 - 30); g.lineTo(-340 + i * 44 + 44, y1 - 30); g.lineTo(-340 + i * 44 + 88, y1 - 82); g.lineTo(-340 + i * 44 + 44, y1 - 82); g.fill(); } g.restore();
  caixa(-340, y1 - 82, 500, 52, 0, null, 6);
  texto("APAGADOR", -90, y1 - 190, 72, "#fff", { stroke: "#1c2033", lw: 10 });
  circ(-90, y1 - 122, 24, "#e8363a", 4); texto("0", -90, y1 - 120, 30, "#fff"); g.lineWidth = 6; g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(-106, y1 - 106); g.lineTo(-74, y1 - 138); g.stroke();
  // cabine
  g.beginPath(); g.moveTo(160, y1 - 30); g.lineTo(160, y1 - 230); g.lineTo(260, y1 - 230); g.quadraticCurveTo(320, y1 - 220, 330, y1 - 140); g.lineTo(340, y1 - 30); g.closePath(); forma("#3a3f52", 7);
  g.beginPath(); g.moveTo(190, y1 - 205); g.lineTo(258, y1 - 205); g.quadraticCurveTo(300, y1 - 195, 308, y1 - 140); g.lineTo(190, y1 - 140); g.closePath(); forma(grad(y1 - 205, y1 - 140, "#9fb4d8", "#5b6f96"), 5);
  circ(330, y1 - 90, 16, "#fff3b0", 4);
  // giroflex
  caixa(220, y1 - 262, 50, 32, 12, "#ffb02e", 5);
  rodas([-230, 30, 250], y1 - 6, 46, t, parado ? 0 : 7);
  g.restore();
  // farol e giroflex (luz)
  const k = 0.4 + entardecer(t) * 0.6; g.save(); g.globalCompositeOperation = "lighter";
  const gx = cx + 245, gy = y1 - 250, ang = t * 6; g.globalAlpha = k * 0.8;
  const r = g.createRadialGradient(gx, gy, 5, gx, gy, 160); r.addColorStop(0, "rgba(255,170,40,.9)"); r.addColorStop(1, "rgba(255,170,40,0)"); g.fillStyle = r;
  g.beginPath(); g.moveTo(gx, gy); g.arc(gx, gy, 160, ang, ang + 0.7); g.closePath(); g.fill(); g.beginPath(); g.moveTo(gx, gy); g.arc(gx, gy, 160, ang + Math.PI, ang + Math.PI + 0.7); g.closePath(); g.fill();
  g.globalAlpha = k * 0.5; g.beginPath(); g.moveTo(cx + 340, y1 - 90); g.lineTo(cx + 700, y1 - 170); g.lineTo(cx + 700, y1 + 10); g.closePath(); g.fillStyle = grad(0, 1, "rgba(255,245,200,.5)", "rgba(255,245,200,.5)"); g.fill(); g.restore();
}
// borracha gigante: base (em y) da borracha
function borracha(t) {
  const ta = T("apaga"), tch = T("chega"), ts = T("sobe"), beto = L.cena.beto, tito = L.cena.tito, alto = 930;
  const topoPill = p => 1540 - 370 * 1.1 - 40;
  let y = alto, esfrega = 0;
  if (t >= ta && t < tch) {
    const a = t - ta;
    if (a < 0.5) y = mix(alto, topoPill(beto), easeOut(a / 0.5));
    else if (a < 2.5) { y = mix(topoPill(beto), 1555, (a - 0.5) / 2.0); esfrega = 1; }
    else y = mix(1555, alto, easeIO((a - 2.5) / 0.6));
  } else if (t >= tch && t < ts) {
    const a = t - tch - 1.8; if (a > 0) y = mix(alto, topoPill(tito) + 6, easeIO(a / Math.max(0.5, ts - tch - 1.8))); if (t > ts - 0.6) esfrega = 0.5;
  } else if (t >= ts) y = mix(topoPill(tito) + 6, 780, back((t - ts) / 0.5));
  return { y, esfrega };
}
function braco(t) {
  const cx = caminhaoX(t); if (cx < -1150 || cx > 1850) return; const { y, esfrega } = borracha(t);
  const ex = cx + 40 + Math.sin(t * 19) * 24 * esfrega, mx = cx - 170, topo = 700, gira = t >= T("sobe") ? Math.sin((t - T("sobe")) * 14) * 0.25 * Math.exp(-(t - T("sobe")) * 3) : 0;
  g.lineCap = "round";
  g.strokeStyle = OUT; g.lineWidth = 30; g.beginPath(); g.moveTo(mx, 1000); g.lineTo(mx, topo); g.lineTo(ex, topo); g.stroke();
  g.strokeStyle = "#ffcf2a"; g.lineWidth = 18; g.beginPath(); g.moveTo(mx, 1000); g.lineTo(mx, topo); g.lineTo(ex, topo); g.stroke();
  g.strokeStyle = OUT; g.lineWidth = 22; g.beginPath(); g.moveTo(ex, topo); g.lineTo(ex, y - 120); g.stroke(); g.strokeStyle = "#b9bcc8"; g.lineWidth = 12; g.stroke();
  g.save(); g.translate(ex, y); g.rotate(-0.05 + gira);
  caixa(-100, -124, 200, 124, 22, grad(-124, 0, "#ff9ab8", "#f2668e"), 7); brilho(-100, -124, 200, 124, 18, 0.3);
  caixa(-100, -124, 200, 50, 18, "#3d6fd8", 7); texto("APAGA", 0, -98, 30, "#fff");
  g.restore();
}
// migalhas de borracha (determinísticas)
function migalhas(t, ta = T("apaga"), bx = L.cena.beto.x) {
  if (t < ta + 0.5) return;
  for (let i = 0; i < 70; i++) {
    const tb = ta + 0.5 + (i / 70) * 2.0; if (t < tb) break;
    const y0 = mix(1540 - 370 * 1.1 - 40, 1555, (tb - ta - 0.5) / 2.0), vx = (rnd(i) - 0.5) * 420, vy = -150 - rnd(i + 9) * 300, dt = t - tb;
    const chao = 1540 + rnd(i + 3) * 60, x = bx + (rnd(i + 5) - 0.5) * 150 + vx * Math.min(dt, 0.6);
    let y = y0 + vy * dt + 700 * dt * dt; if (y > chao) y = chao;
    const cinza = i % 3 === 0; g.fillStyle = cinza ? "#9a9ca6" : "#f48aa9"; g.save(); g.translate(x, y); g.rotate(i); g.fillRect(-6, -4, 12 + rnd(i) * 8, 8); g.restore();
  }
}

// ---------- contorno de giz (quem foi apagado) ----------
// desenha fn() num canvas à parte e deixa só a borda de fora, em giz branco; o miolo fica quase transparente
function contorno(fn, alpha = 1, lw = 7) {
  const m = g.getTransform(), a = oc1.getContext("2d"), b = oc2.getContext("2d");
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, W, H); a.setTransform(m);
  const antes = g; g = a; fn(); g = antes;
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.globalCompositeOperation = "source-over";
  for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; b.drawImage(oc1, Math.cos(an) * lw, Math.sin(an) * lw); }
  b.globalCompositeOperation = "source-in"; b.fillStyle = "#ffffff"; b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = "destination-out"; b.drawImage(oc1, 0, 0);
  // falhas do giz: listras finas apagadas
  for (let y = 0; y < H; y += 9) { b.fillStyle = `rgba(0,0,0,${0.25 + 0.25 * rnd(y)})`; b.fillRect(0, y, W, 2); }
  b.globalCompositeOperation = "source-over";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.2 * alpha; g.filter = "grayscale(1) brightness(0.75)"; g.drawImage(oc1, 0, 0);
  // sombra azulada em volta do giz, para ler sobre a calçada clara
  g.globalAlpha = 0.55 * alpha; g.filter = "brightness(0) blur(3px)"; g.drawImage(oc2, 2, 3); g.filter = "none";
  g.globalAlpha = alpha; g.drawImage(oc2, 0, 0); g.restore();
}
function botaoSeguir(e, t, x, y) {
  const a = t - e.t, dura = e.dura || 2.4; if (a < 0 || a > dura) return;
  const k = a < 0.35 ? back(a / 0.35) : (a > dura - 0.3 ? 1 - easeIn((a - dura + 0.3) / 0.3) : 1), apertou = a > 0.95;
  const press = a > 0.9 && a < 1.05 ? 0.9 : 1;
  g.save(); g.translate(x, y); g.scale(k * press, k * press);
  const w = 330, cor = apertou ? "#3cd27d" : "#ff4f8b";
  caixa(-w / 2 + 5, -42, w, 92, 46, "rgba(20,20,40,.3)", 0); caixa(-w / 2, -50, w, 92, 46, grad(-50, 42, cor, apertou ? "#21a55c" : "#d92b6c"), 6); brilho(-w / 2, -50, w, 92, 40, 0.3);
  texto(apertou ? "SEGUINDO" : "SEGUIR", 0, -2, 50, "#fff", { stroke: OUT, lw: 8 });
  g.restore();
  // dedo vem de baixo à direita e toca
  const ida = easeIO((a - 0.25) / 0.6), volta = easeIO((a - 1.3) / 0.5), dx = x + mix(380, 185, ida) + volta * 220, dy = y + mix(300, 40, ida) + volta * 260;
  if (a > 0.25 && a < 1.9) dedo(dx, dy, a > 0.9 && a < 1.05);
  if (a > 0.95 && a < 1.6) { const r = (a - 0.95) / 0.65; g.save(); g.globalAlpha = 1 - r; g.lineWidth = 8; g.strokeStyle = "#3cd27d"; g.beginPath(); g.arc(x + 160, y + 10, 40 + r * 140, 0, 7); g.stroke(); g.restore(); }
}
function dedo(x, y, aperta) {
  g.save(); g.translate(x, y); g.rotate(-0.5); const s = aperta ? 0.9 : 1; g.scale(s, s);
  caixa(-14, -70, 28, 80, 14, "#ffe0c7", 5); caixa(-34, -4, 74, 78, 26, "#ffe0c7", 5);
  [[-26, 0], [-6, 2], [14, 2]].forEach(([dx, dy]) => { g.lineWidth = 4; g.strokeStyle = OUT; g.beginPath(); g.moveTo(dx + 10, dy + 6); g.lineTo(dx + 10, dy + 26); g.stroke(); });
  g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-8, -62, 7, 40); g.restore();
}
function farol(t) {
  const e = E.farol; if (!e || t < e.t) return; const k = clamp((t - e.t) / 1.2);
  g.save(); g.globalCompositeOperation = "lighter";
  const gx = -30, gy = 1060, ang = t * 6; g.globalAlpha = k * 0.75;
  const r = g.createRadialGradient(gx, gy, 5, gx, gy, 420); r.addColorStop(0, "rgba(255,170,40,.95)"); r.addColorStop(1, "rgba(255,170,40,0)"); g.fillStyle = r;
  g.beginPath(); g.moveTo(gx, gy); g.arc(gx, gy, 420, ang, ang + 0.7); g.closePath(); g.fill(); g.beginPath(); g.moveTo(gx, gy); g.arc(gx, gy, 420, ang + Math.PI, ang + Math.PI + 0.7); g.closePath(); g.fill();
  g.globalAlpha = k * (0.45 + 0.1 * Math.sin(t * 3)); g.beginPath(); g.moveTo(-60, 1130); g.lineTo(700, 1000); g.lineTo(700, 1300); g.closePath();
  const fx = g.createLinearGradient(-60, 0, 700, 0); fx.addColorStop(0, "rgba(255,245,200,.6)"); fx.addColorStop(1, "rgba(255,245,200,0)"); g.fillStyle = fx; g.fill(); g.restore();
}

// ---------- interface ----------
function legenda(t) {
  const ch = (L.legendas || []).find(c => t >= c.t0 && t < c.t1 + 0.05); if (!ch) return;
  const k = back((t - ch.t0) / 0.18), size = 104, sp = 24;
  g.save(); g.translate(W / 2, 1700); const ws = ch.palavras.map(p => largura(p.w, size));
  const tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), f = Math.min(1, 990 / tot);
  g.scale((0.88 + 0.12 * k) * f, (0.88 + 0.12 * k) * f); let x = -tot / 2;
  ch.palavras.forEach((p, i) => { texto(p.w, x, 0, size, p.hl ? "#ffd43b" : "#ffffff", { align: "left", stroke: "#14162a", lw: 20, sombra: 9 }); x += ws[i] + sp; });
  g.restore();
}
function notifica(e, t) {
  const a = t - e.t, dura = e.dura || 4.4; if (a < 0 || a > dura) return;
  const k = a < 0.45 ? back(a / 0.45) : 1, sai = a > dura - 0.35 ? easeIn((a - dura + 0.35) / 0.35) : 0;
  g.save(); g.translate(W / 2, mix(-120, 300, k) - sai * 420);
  caixa(-426, -76, 860, 166, 40, "rgba(10,10,30,.3)", 0); caixa(-430, -86, 860, 166, 40, "#ffffff", 6);
  const av = g.createLinearGradient(-380, -40, -290, 40); av.addColorStop(0, "#ffb347"); av.addColorStop(1, "#e8506e"); circ(-330, -3, 52, av, 5);
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-330, 22); g.bezierCurveTo(-370, -4, -356, -40, -330, -18); g.bezierCurveTo(-304, -40, -290, -4, -330, 22); g.fill();
  texto(e.nome || "alguém", -250, -30, 46, OUT, { align: "left", fam: "Fredoka", peso: 700 }); texto(e.texto || "começou a seguir", -250, 24, 40, "#5a5e70", { align: "left", fam: "Fredoka", peso: 600 });
  texto(e.mais || "+1", 360, -2, 72, String(e.mais || "").startsWith("-") ? "#e0303f" : "#21b15a", { stroke: OUT, lw: 0 });
  g.restore();
}
function meta(t) {
  const e = E.meta; if (!e || t < e.t) return; const a = t - e.t, k = back(a / 0.45), fe = E.fim, some = fe && t > fe.t ? clamp((t - fe.t) / 0.3) : 0; if (some >= 1) return;
  g.save(); g.globalAlpha = 1 - some; g.translate(W / 2, mix(-140, 290, k));
  caixa(-436, -70, 880, 160, 36, "rgba(10,10,30,.3)", 0); caixa(-440, -80, 880, 160, 36, grad(-80, 80, "#2b2f4a", "#1c2033"), 6);
  texto(e.rotulo || "META", -400, -30, 44, "#fff", { align: "left" }); texto(`${e.atual}/${e.total}`, 400, -30, 52, "#ffd43b", { align: "right" });
  caixa(-400, 14, 800, 44, 22, "#3a3f5c", 4); const f = mix(0, e.atual / e.total, easeOut((a - 0.4) / 0.8)); caixa(-400, 14, Math.max(44, 800 * f), 44, 22, "#3cd27d", 4);
  caixa(352, 4, 66, 64, 12, "#3cc48a", 4); texto(e.marca || "50", 385, 38, 30, "#fff");
  g.restore();
}
function fim(e, t) {
  const a = t - e.t; if (a < 0) return; const k = back(a / 0.45);
  g.save(); g.fillStyle = `rgba(12,12,35,${0.5 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H);
  g.translate(W / 2, 400); g.scale(k, k); g.rotate(Math.sin(t * 4) * 0.012);
  caixa(-446, -82, 900, 184, 92, "rgba(20,5,15,.45)", 0);
  caixa(-450, -92, 900, 184, 92, grad(-92, 92, "#ff5f9e", "#d92b6c"), 8); brilho(-450, -92, 900, 184, 80, 0.25);
  circ(-358, 0, 52, "#fff", 6); texto("+", -358, 6, 92, "#e0306f");
  texto("SEGUE O PERFIL", 44, -22, 70, "#fff", { stroke: "#7a1840", lw: 11, sombra: 4 }); texto("@fora_do_roteiroai", 44, 44, 40, "#ffe3f0", { fam: "Fredoka", peso: 600 }); g.restore();
  const k2 = back((a - 0.45) / 0.42), tit = e.titulo || "", f = Math.min(1, 980 / largura(tit, 100));
  g.save(); g.translate(W / 2, 640); g.scale(k2 * f, k2 * f); texto(tit, 0, 0, 100, "#ffd43b", { stroke: "#14162a", lw: 20, sombra: 9 }); g.restore();
  const k3 = back((a - 0.75) / 0.4); g.save(); g.translate(W / 2, 780); g.scale(k3, k3);
  const lw = largura(e.linha || "", 66) + 120; caixa(-lw / 2 - 30, -56, lw + 60, 112, 56, "#ffffff", 7); texto(e.linha || "", -30, 2, 66, OUT);
  const seta = Math.sin(t * 8) * 8; g.save(); g.translate(lw / 2 - 20, 4 - seta); g.beginPath(); g.moveTo(-24, 10); g.lineTo(0, -24); g.lineTo(24, 10); g.closePath(); forma("#3cd27d", 5); g.fillStyle = "#3cd27d"; g.fillRect(-9, 8, 18, 20); g.restore();
  g.restore();
}
function produto(e, t) {
  const a = t - e.t; if (a < 0) return;
  g.save(); g.fillStyle = `rgba(12,12,35,${0.78 * clamp(a / 0.3)})`; g.fillRect(0, 0, W, H);
  const k1 = back(a / 0.45), tit = e.titulo || "", f = Math.min(1, 980 / largura(tit, 104));
  g.save(); g.translate(W / 2, 520); g.scale(k1 * f, k1 * f); g.rotate(Math.sin(t * 3) * 0.01); texto(tit, 0, 0, 104, "#ffd43b", { stroke: "#14162a", lw: 20, sombra: 9 }); g.restore();
  const cores = [["#ff5f9e", "#d92b6c"], ["#3cb9ff", "#1b7fd1"], ["#3cd27d", "#1f9c57"]];
  (e.itens || []).forEach((it, i) => {
    const k = back((a - 0.45 - i * 0.22) / 0.4); if (k <= 0) return;
    g.save(); g.translate(W / 2, 700 + i * 150); g.scale(k, k);
    caixa(-396, -54, 800, 124, 62, "rgba(20,5,15,.45)", 0);
    caixa(-400, -62, 800, 124, 62, grad(-62, 62, cores[i % 3][0], cores[i % 3][1]), 8); brilho(-400, -62, 800, 124, 56, 0.25);
    texto(it, 0, 4, 60, "#fff", { stroke: "#14162a", lw: 10, sombra: 3 }); g.restore();
  });
  const k4 = back((a - 1.3) / 0.4); g.save(); g.translate(W / 2, 1230); g.scale(k4, k4);
  const lw = largura(e.linha || "", 74) + 120; caixa(-lw / 2 - 30, -62, lw + 60, 124, 62, "#ffffff", 7); texto(e.linha || "", -30, 2, 74, OUT);
  const seta = Math.sin(t * 8) * 8; g.save(); g.translate(lw / 2 - 20, 4 - seta); g.beginPath(); g.moveTo(-24, 10); g.lineTo(0, -24); g.lineTo(24, 10); g.closePath(); forma("#3cd27d", 5); g.fillStyle = "#3cd27d"; g.fillRect(-9, 8, 18, 20); g.restore();
  g.restore(); g.restore();
}
function betoCor(c, t, cont) {
  const b = c.beto, y = 1540, s = 1.1;
  pessoa({ x: b.x, y, s, v: b.v, expr: exprDe("beto", t, "feliz"), acena: acenando("beto", t), olha: t > T("trava") ? -0.9 : 0 }, t);
  cont.push([b.x, y - 370 * s, b.num || "1", { esc: 1 }]);
}
// multidão (003): n pessoas entram a partir do evento "multidao", uma a cada 0,2 s, e ficam em duas fileiras
const MULTI = [[60, 1], [185, 1], [310, 1], [440, 1], [590, 1], [730, 1], [860, 1], [990, 1], [90, 0], [195, 0], [420, 0], [660, 0], [925, 0], [1010, 0]];
function multidao(c, t, cont) {
  const e = E.multidao; if (!e || t < e.t) return; const n = Math.min(c.multidao ? c.multidao.n : 14, MULTI.length);
  const peles = ["#f2c29b", "#e9b48c", "#c98a5e", "#8a5a3c", "#6e4630", "#d9a07a"], cores = ["#ff6fae", "#3ecfb2", "#ffcf3f", "#9b7bff", "#7bd389", "#4fb6e8", "#ff9f43", "#e8506e"], cab = ["#2a1a10", "#4a2c1a", "#c0782f", "#1d120b", "#6b3d1e"], est = ["curto", "topete", "longo", "afro", "careca"], calcas = ["#2f3a6b", "#2b2f45", "#3b4a8f", "#24304f", "#3a2f4f"];
  const lista = []; for (let i = 0; i < n; i++) lista.push(i);
  lista.sort((a, b) => MULTI[b][1] - MULTI[a][1] || a - b);
  lista.forEach(i => {
    const [alvo, fundo] = MULTI[i], t0 = e.t + 0.2 * i, a = clamp((t - t0) / 1.3); if (t < t0) return;
    const lado = i % 2 ? 1380 : -280, x = mix(lado, alvo, easeOut(a)), y = fundo ? 1500 : 1600, sc = fundo ? 0.92 : 1.0;
    const v = { pele: peles[Math.floor(rnd(i + 11) * peles.length)], cor: cores[(i * 3) % cores.length], calca: calcas[Math.floor(rnd(i + 5) * calcas.length)], cabelo: est[Math.floor(rnd(i + 21) * est.length)], cabCor: cab[Math.floor(rnd(i + 31) * cab.length)] };
    const ex = ev("expr").filter(q => q.quem === "multidao" && q.t <= t).pop();
    pessoa({ x, y: y - Math.sin(clamp((t - t0 - 1.3) / 0.4) * Math.PI) * 14 * 0, s: sc, v, anda: a < 0.95 ? 1 : 0, vira: x > alvo ? -1 : 1, fase: t * 11 + i, expr: ex ? ex.expr : "feliz", acena: a >= 1 && t > e.t + 0.2 * n + 2.2 }, t);
    if (!fundo) cont.push([x, y - 370 * sc, "1", { esc: 0.8 * back((t - t0 - 0.8) / 0.35) }]);
  });
}
function vinheta() {
  const v = g.createRadialGradient(540, 980, 560, 540, 980, 1320); v.addColorStop(0, "rgba(15,10,35,0)"); v.addColorStop(1, "rgba(15,10,35,.42)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---------- câmera ----------
function camera(t) {
  let c = { x: 540, y: 1060, z: 1.12 }, ant = { ...c };
  for (const e of ev("camera")) {
    if (t < e.t) break; ant = { ...c }; const k = easeIO((t - e.t) / (e.dura || 1)); c = { x: mix(ant.x, e.x, k), y: mix(ant.y, e.y, k), z: mix(ant.z, e.z, k) };
    if (k >= 1) ant = { ...c };
  }
  const z = c.z * (1 + 0.025 * Math.sin(t * 0.4)), hw = W / (2 * z), hh = H / (2 * z);
  return { x: clamp(c.x, hw, W - hw), y: clamp(c.y, hh, H - hh), z };
}

// ---------- dia seguinte (002): Beto em giz, Lia, Tito em cor ----------
const acenando = (quem, t) => ev("acena").some(e => e.quem === quem && t >= e.t && t < e.t + (e.dura || 1.5));
const exprDe = (quem, t, pad) => { const e = (L.eventos || []).filter(x => x.tipo === "expr" && x.quem === quem && x.t <= t).pop(); return e ? e.expr : pad; };
function betoContorno(c, t, cont, surge) {
  const b = c.beto, tr = T("redesenha"), y = 1540, s = 1.1, py = y - 370 * s;
  const p = { x: b.x, y, s, v: b.v, expr: exprDe("beto", t, "triste"), acena: acenando("beto", t), olha: t > T("farol") ? -0.9 : (t > T("seguir") ? 0.8 : 0) };
  if (t > tr && t < tr + 1.6) p.bracosCima = true;
  const w = clamp((t - tr) / 1.3), cor = clamp((t - tr - 1.3) / 1.0);
  // giz enquanto não redesenha; some de baixo para cima conforme o traço preenche
  const pisca = 0.75 + 0.25 * Math.sin(t * 5);
  if (w < 1) { g.save(); if (w > 0) { g.beginPath(); g.rect(-500, -500, W + 1000, (y + 30 - w * 460) + 500); g.clip(); } contorno(() => { pessoa(p, t); }, pisca); g.restore(); }
  if (w > 0) {
    const corte = y + 30 - w * 460;
    g.save(); g.beginPath(); g.rect(-500, corte, W + 1000, 2000); g.clip(); g.filter = "grayscale(1) brightness(1.05)"; pessoa(p, t); g.filter = "none"; g.restore();
    if (cor > 0) { g.save(); g.beginPath(); g.arc(b.x, py, 620 * easeOut(cor), 0, 7); g.clip(); pessoa(p, t); g.restore(); }
    if (w < 1) { g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = grad(corte - 20, corte + 20, "rgba(255,240,170,0)", "rgba(255,240,170,.9)"); g.fillRect(b.x - 140, corte - 20, 280, 40); g.restore(); }
  }
  // contador: 0 em giz piscando; vira 1 no redesenho
  if (t < tr) { const k = surge(0), blink = E.pulsa_beto && t > E.pulsa_beto.t ? 0.55 + 0.45 * Math.abs(Math.sin((t - E.pulsa_beto.t) * 4)) : 1; contorno(() => contador(b.x, py, "0", { esc: k, cinza: true }), pisca * blink, 6); }
  else { const a = t - tr; cont.push([b.x, py - Math.sin(clamp(a / 0.5) * Math.PI) * 30, "1", { esc: 1 + 0.4 * Math.sin(clamp(a / 0.6) * Math.PI), rolar: a < 0.4 ? { de: "0", para: "1", k: a / 0.4 } : null, flash: clamp(1 - a / 1.2) }]); }
}
function redesenhoBrilho(c, t) {
  const tr = T("redesenha"); if (t < tr || t > tr + 2.4) return; const a = t - tr, x = c.beto.x, y = 1540 - 370 * 1.1;
  g.save(); g.globalCompositeOperation = "lighter"; const r = g.createRadialGradient(x, y, 10, x, y, 380); r.addColorStop(0, `rgba(255,240,170,${0.6 * (1 - a / 2.4)})`); r.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = r; g.fillRect(x - 400, y - 400, 800, 800); g.restore();
  const cores = ["#ff5f9e", "#ffd43b", "#3cd27d", "#3b82f6", "#ff7a3d"];
  for (let i = 0; i < 40; i++) { const an = rnd(i + 70) * Math.PI * 2, v = 360 + rnd(i + 3) * 480, px = x + Math.cos(an) * v * a, py = y + Math.sin(an) * v * a + 600 * a * a; g.save(); g.globalAlpha = clamp(1.6 - a); g.translate(px, py); g.rotate(a * 8 + i); g.fillStyle = cores[i % 5]; g.fillRect(-9, -5, 18, 10); g.restore(); }
}
function liaDesenha(c, t, cont) {
  const l = c.lia, te = ev("entra").find(e => e.quem === "lia") || (l.fixo ? { t: 0 } : null); if (!te || t < te.t) return;
  const a = clamp((t - te.t) / 1.8), x = l.fixo ? l.x : mix(l.de || 1250, l.x, easeOut(a)), andando = !l.fixo && a < 0.95;
  const p = { x, y: 1560, s: 1.1, v: l.v, anda: andando ? 1 : 0, vira: -1, fase: t * 10, expr: exprDe("lia", t, "neutro"), olha: -0.9, acena: acenando("lia", t) };
  pessoa(p, t); cont.push([x, 1560 - 370 * 1.1, l.num, { esc: 1 }]);
}
// número do Tito no instante t (cena.tito.num + eventos tito_num já passados)
function titoNum(t) { let n = String((L.cena.tito || {}).num || "1"); ev("tito_num").forEach(e => { if (t >= e.t + 0.5) n = String(e.para); }); return n; }
function titoCor(c, t, cont) {
  const ti = c.tito, te = ev("entra").find(e => e.quem === "tito") || (ti.fixo ? { t: 0 } : null); if (!te || t < te.t) return;
  const a = clamp((t - te.t) / 1.6), x = ti.fixo ? ti.x : mix(ti.de || 1250, ti.x, easeOut(a));
  const p = { x, y: 1550, s: 1.05, v: ti.v, anda: !ti.fixo && a < 0.95 ? 1 : 0, vira: -1, fase: t * 10, expr: exprDe("tito", t, "feliz"), olha: t > T("farol") ? -0.9 : -0.6, acena: acenando("tito", t) };
  // o número do Tito é o número real de seguidores do perfil: evento "tito_num" {de, para} rola o contador
  let num = titoNum(t), op = { esc: 1 };
  ev("tito_num").forEach(e => {
    const k = (t - e.t) / 0.5, cai = parseFloat(e.para) < parseFloat(e.de || num); // queda: pisca vermelho e rola para baixo
    if (k >= 1) { num = String(e.para); const f = clamp(1 - (t - e.t - 0.5) / 1.2); if (f > 0) op = { esc: 1 + 0.18 * f, flash: f, cai }; }
    else if (k >= 0) { op = { esc: 1 + 0.18 * easeOut(k), flash: 1, cai, rolar: { de: String(e.de || num), para: String(e.para), k } }; num = String(e.para); }
  });
  // embarca: o Tito anda até a porta do ônibus e some lá dentro (reaparece na janela, em onibus())
  const em = ev("embarca").find(e => (e.quem || "tito") === "tito");
  if (em && t > em.t) {
    const a = clamp((t - em.t) / 0.9); if (a >= 1) return;
    const dx = onibusX(t) - 450 + 175, xe = mix(x, dx, easeIO(a)), ye = mix(1550, 1290, easeIO(a)), se = mix(1.05, 0.8, easeIO(a)), al = 1 - clamp((a - 0.6) / 0.4);
    g.save(); g.globalAlpha = al; pessoa({ ...p, x: xe, y: ye, s: se, anda: 1, vira: -1, fase: t * 12, acena: false }, t); g.restore();
    cont.push([xe, ye - 370 * se, num, { esc: se / 1.05 * al }]); return;
  }
  pessoa(p, t); cont.push([x, 1550 - 370 * 1.05, num, op]);
}

// ---------- quadro ----------
function iniciar(linha) { L = linha; E = {}; (L.eventos || []).forEach(e => { if (!E[e.tipo]) E[e.tipo] = e; }); }
function quadro(t) {
  const c = L.cena; g.clearRect(0, 0, W, H);
  const cam = camera(t), ts = T("sobe"), tn = T("numeros");
  // tremor quando o caminhão chega perto
  const tremor = t > T("chega") && t < ts ? 3 * clamp((t - T("chega") - 1) / 2) : 0;
  g.save(); g.translate(W / 2 + Math.sin(t * 47) * tremor, H / 2 + Math.cos(t * 53) * tremor); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
  ceu(t); predios(t); cafe(t); rua();
  caminhao(t); onibus(t);
  calcada(); poste(330, t); poste(780, t); ponto(t);
  // contadores: aparecem no evento "numeros", pulsam no "pulsa"
  const pulso = tt => { const p = E.pulsa; return p && t > p.t && t < p.t + 0.5 ? 1 + 0.2 * Math.sin((t - p.t) / 0.5 * Math.PI) : 1; };
  const surge = i => back((t - tn - 0.07 * i) / 0.35) * pulso(t);
  const cont = [], frente = [];
  // passantes (fundo); vão embora quando escurece
  const foi = clamp((t - T("entardece") - 0.8) / 1.5);
  (c.passantes || []).forEach((p, i) => {
    if (foi >= 1 || p.frente) return; const x = ((p.x + p.vel * t) % (W + 300) + W + 300) % (W + 300) - 150;
    g.save(); g.globalAlpha = 1 - foi; const py = p.y || 1380, ps = p.s || 0.78; pessoa({ x, y: py, s: ps, v: p.v, anda: 1, vira: p.vel < 0 ? -1 : 1, fase: t * 9 + i }, t); g.restore();
    (p.frente ? frente : cont).push([x, py - 370 * ps, p.num, { esc: surge(i + 4) * ps * (1 - foi) }, p.frente ? { x, y: py, s: ps, v: p.v, anda: 1, vira: p.vel < 0 ? -1 : 1, fase: t * 9 + i, alpha: 1 - foi } : null]);
  });
  // Beto: cinza, com 0; apagado de cima para baixo pela borracha
  const ta = T("apaga"), bor = borracha(t);
  if (c.beto.modo === "contorno") betoContorno(c, t, cont, surge);
  else if (c.beto.cor) betoCor(c, t, cont);
  else {
    const b = c.beto, apagando = t > ta + 0.5, corte = apagando ? bor.y : -1e9;
    if (!(t > ta + 2.5)) {
      g.save(); if (apagando) { g.beginPath(); g.rect(-500, corte - 20, W + 1000, 2000); g.clip(); }
      g.filter = "grayscale(1) brightness(1.05)"; pessoa({ x: b.x, y: 1540, s: 1.1, v: b.v, expr: t > ta - 1 ? "choque" : "triste", olha: t > T("caminhao") ? -0.8 : 0 }, t); g.filter = "none"; g.restore();
      if (!apagando || corte < 1540 - 370 * 1.1 - 40) cont.push([b.x, 1540 - 370 * 1.1, "0", { esc: surge(0), cinza: true }]);
    }
  }
  // fila do ônibus: embarca depois que a porta abre
  const to = T("onibus");
  (c.fila || []).forEach((p, j) => {
    const tb = to + 1.9 + 0.35 * j, a = clamp((t - tb) / 0.7); if (a >= 1) return; const dx = onibusX(t) - 450 + 175;
    const x = a > 0 ? mix(p.x, dx, easeIO(a)) : p.x, y = a > 0 ? mix(1540, 1290, easeIO(a)) : 1540, s = mix(1.1, 0.8, easeIO(a));
    g.save(); g.globalAlpha = 1 - clamp((a - 0.6) / 0.4); pessoa({ x, y, s, v: p.v, anda: a > 0 ? 1 : 0, vira: -1, fase: t * 12 + j, olha: -0.6 }, t); g.restore();
    cont.push([x, y - 370 * s, p.num, { esc: surge(j + 1) * s / 1.1 * (1 - clamp((a - 0.6) / 0.4)) }]);
  });
  // Lia (quem segue o Beto) e passantes da frente
  if (c.lia) liaDesenha(c, t, cont);
  multidao(c, t, cont);
  frente.forEach(([x, y, n, o, p]) => { if (p) { g.save(); g.globalAlpha = p.alpha; pessoa(p, t); g.restore(); } cont.push([x, y, n, o]); });
  // Tito: anda até a porta, a porta fecha, ele recua
  const tp = T("porta"), tito = c.tito;
  let tx = tito.x, pulo = 0, pyTito = 0;
  if (tito.cor) titoCor(c, t, cont); else {
  if (t > tp) { const a = t - tp; tx = a < 0.3 ? mix(tito.x, tito.x + 60, easeOut(a / 0.3)) : (a < 0.45 ? tito.x + 60 : mix(tito.x + 60, tito.x - 20, easeOut((a - 0.45) / 0.35))); if (a > 0.45 && a < 0.85) pulo = Math.sin((a - 0.45) / 0.4 * Math.PI) * 30; }
  if (t > tp + 0.8) tx = tito.x - 20 + easeIO((t - tp - 0.8) / 1.5) * 20;
  const ex = (L.eventos || []).filter(e => e.tipo === "expr" && e.quem === "tito" && e.t <= t).pop();
  const ac = ev("acena").find(e => (e.quem || "tito") === "tito" && t >= e.t && t < e.t + (e.dura || 1.5));
  const pt = { x: tx, y: 1540 - pulo, s: 1.1, v: tito.v, expr: ex ? ex.expr : "neutro", anda: t > tp && t < tp + 0.3 ? 1 : 0, acena: !!ac, bracosCima: t > ts + 0.1 && t < ts + 1.4, olha: t > T("caminhao") && t < ts ? -0.8 : 0 };
  pyTito = pt.y - 370 * 1.1; const cor = t >= ts ? easeOut((t - ts) / 1.0) : 0;
  g.save(); g.filter = "grayscale(1) brightness(1.05)"; pessoa(pt, t); g.filter = "none"; g.restore();
  if (cor > 0) { g.save(); g.beginPath(); g.arc(tx, pyTito, 620 * cor, 0, 7); g.clip(); pessoa(pt, t); g.restore(); }
  // contador do Tito: pulsa, rola 0 -> 1
  const pt2 = E.pulsa_tito, ptk = pt2 && t > pt2.t && t < pt2.t + 0.7 ? 1 + 0.35 * Math.sin((t - pt2.t) / 0.7 * Math.PI) : 1;
  const tremeC = t > T("chega") + 1.8 && t < ts ? Math.sin(t * 60) * 3 : 0;
  if (t < ts) cont.push([tx + tremeC, pyTito, "0", { esc: surge(3) * ptk, cinza: true }]);
  else { const a = t - ts; cont.push([tx, pyTito - Math.sin(clamp(a / 0.5) * Math.PI) * 30, "1", { esc: 1 + 0.4 * Math.sin(clamp(a / 0.6) * Math.PI), rolar: a < 0.4 ? { de: "0", para: "1", k: a / 0.4 } : null, flash: clamp(1 - a / 1.2) }]); }
  }
  cont.forEach(([x, y, n, o]) => contador(x, y, n, o));
  if (c.restos) migalhas(99, 0, c.beto.x);
  migalhas(t);
  if (E.seguir) botaoSeguir(E.seguir, t, c.beto.x + 110, 985);
  redesenhoBrilho(c, t);
  braco(t);
  // brilho e confete quando sobe
  if (!tito.cor && t >= ts && t < ts + 2.2) {
    const a = t - ts; g.save(); g.globalCompositeOperation = "lighter"; const r = g.createRadialGradient(tx, pyTito, 10, tx, pyTito, 400); r.addColorStop(0, `rgba(255,240,170,${0.7 * (1 - a / 2.2)})`); r.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = r; g.fillRect(tx - 400, pyTito - 400, 800, 800); g.restore();
    const cores = ["#ff5f9e", "#ffd43b", "#3cd27d", "#3b82f6", "#ff7a3d"];
    for (let i = 0; i < 46; i++) { const an = rnd(i) * Math.PI * 2, v = 380 + rnd(i + 3) * 520, x = tx + Math.cos(an) * v * a, y = pyTito + Math.sin(an) * v * a + 600 * a * a; g.save(); g.globalAlpha = clamp(1.6 - a); g.translate(x, y); g.rotate(a * 8 + i); g.fillStyle = cores[i % 5]; g.fillRect(-9, -5, 18, 10); g.restore(); }
  }
  // fim do dia: tom azulado por cima do mundo; luzes acesas por cima do tom
  const k = entardecer(t); if (k > 0) { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(${mix(255, 170, k) | 0},${mix(255, 158, k) | 0},${mix(255, 205, k) | 0},1)`; g.fillRect(-300, -300, W + 600, H + 600); g.restore(); }
  luzPoste(330, t); luzPoste(780, t); farol(t);
  if (!tito.cor && t >= ts) { g.save(); g.globalCompositeOperation = "soft-light"; const r = g.createRadialGradient(tx, 1300, 40, tx, 1300, 520); r.addColorStop(0, `rgba(255,235,180,${0.9 * clamp((t - ts) / 0.8)})`); r.addColorStop(1, "rgba(255,235,180,0)"); g.fillStyle = r; g.fillRect(tx - 600, 700, 1200, 1200); g.restore(); }
  g.restore();
  vinheta();
  ev("notifica").forEach(e => notifica(e, t)); meta(t);
  legenda(t);
  if (E.fim && t >= E.fim.t && !(E.produto && t >= E.produto.t)) fim(E.fim, t);
  if (E.produto && t >= E.produto.t) produto(E.produto, t);
  // flash do 1
  if (t >= ts && t < ts + 0.25) { g.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - ts) / 0.25)})`; g.fillRect(0, 0, W, H); }
  const fade = clamp((t - (L.dur - 0.3)) / 0.3); if (fade) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
}
window.iniciar = iniciar; window.quadro = quadro;
