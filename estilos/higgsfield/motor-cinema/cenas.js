// Cenas da variação cinema. Cada cena: { desenha(c, u, d) -> opções do acabamento, sons(d) -> [{t, som}], ambiente, entrada, trilha }.
// u = segundos desde o começo do ato; d = contexto(i) (dura, fala, pal("palavra")).
// Toda peça tem as duas versões: a pintada (ATV[nome], da Higgsfield) e a de código, desenhada no mesmo lugar e na mesma luz.

let QUARTO, QUARTO_BORRADO, RUA_FUNDO, BOKEH;
const SW = 640, SH = 1386; // tela do celular (resolução interna)
const AZUL = "rgba(120,170,255,";

function preparar() {
  TELA_C = tela(SW, SH);
  BOKEH = fazerBokeh();
  QUARTO = fazerQuarto();
  QUARTO_BORRADO = tela(W, H);
  const b = QUARTO_BORRADO.getContext("2d");
  b.filter = "blur(26px)"; b.drawImage(ATV.quarto ? escalado(ATV.quarto) : QUARTO, 0, 0); b.filter = "none";
  RUA_FUNDO = fazerRuaFundo();
}
function escalado(img) { const t = tela(W, H); cobrir(t.getContext("2d"), img, 1); return t; }

// ---------- luzes desfocadas (bokeh) ----------
function fazerBokeh() {
  const b = tela(256, 256), c = b.getContext("2d");
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,0.55)"); g.addColorStop(0.8, "rgba(255,255,255,0.25)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  return b;
}
function luz(c, x, y, r, cor, a = 1) {
  c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha *= a;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, cor); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}

// ---------- o quarto do Davi (peça "quarto") ----------
const JANELA = { x: 70, y: 330, w: 430, h: 560 };
function fazerQuarto() {
  const q = tela(W, H), c = q.getContext("2d"), r = rng(11);
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0d1622"); g.addColorStop(0.55, "#0a111b"); g.addColorStop(1, "#05080c");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { // parede descascando: manchas claras e escuras
    const x = r() * W, y = r() * H * 0.75, rr = 20 + r() * 110;
    const gg = c.createRadialGradient(x, y, 0, x, y, rr);
    gg.addColorStop(0, r() < 0.5 ? "rgba(140,160,185,0.06)" : "rgba(0,0,0,0.18)"); gg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gg; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
  }
  // janela: lá fora a rua molhada e o poste laranja
  const J = JANELA;
  g = c.createLinearGradient(0, J.y, 0, J.y + J.h);
  g.addColorStop(0, "#0b1424"); g.addColorStop(1, "#1a1c24");
  c.fillStyle = g; c.fillRect(J.x, J.y, J.w, J.h);
  c.save(); c.beginPath(); c.rect(J.x, J.y, J.w, J.h); c.clip();
  c.globalCompositeOperation = "screen";
  const luzes = [[J.x + 300, J.y + 210, 210, "rgba(255,150,60,0.75)"], [J.x + 90, J.y + 420, 70, "rgba(255,190,110,0.5)"],
    [J.x + 200, J.y + 470, 50, "rgba(120,170,255,0.45)"], [J.x + 380, J.y + 470, 40, "rgba(255,120,80,0.4)"], [J.x + 40, J.y + 120, 55, "rgba(150,190,255,0.3)"]];
  for (const [x, y, rr, cor] of luzes) { c.globalAlpha = 1; c.drawImage(tingir(cor), x - rr, y - rr, 2 * rr, 2 * rr); }
  c.restore();
  // gotas paradas no vidro
  for (let i = 0; i < 260; i++) {
    const x = J.x + r() * J.w, y = J.y + r() * J.h, rr = 1.5 + r() * r() * 7;
    c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
    c.fillStyle = "rgba(190,215,255,0.35)"; c.beginPath(); c.arc(x - rr * 0.2, y + rr * 0.35, rr * 0.45, 0, 7); c.fill();
  }
  // caixilho
  c.strokeStyle = "#04070b"; c.lineWidth = 26; c.strokeRect(J.x, J.y, J.w, J.h);
  c.lineWidth = 14; c.beginPath(); c.moveTo(J.x + J.w / 2, J.y); c.lineTo(J.x + J.w / 2, J.y + J.h); c.moveTo(J.x, J.y + J.h * 0.48); c.lineTo(J.x + J.w, J.y + J.h * 0.48); c.stroke();
  c.strokeStyle = "rgba(140,170,210,0.18)"; c.lineWidth = 2; c.strokeRect(J.x + 13, J.y + 13, J.w - 26, J.h - 26);
  // a luz da janela na parede da direita
  c.save(); c.globalCompositeOperation = "screen";
  c.beginPath(); c.moveTo(620, 760); c.lineTo(1010, 700); c.lineTo(1040, 1210); c.lineTo(650, 1200); c.closePath();
  g = c.createLinearGradient(620, 0, 1040, 0); g.addColorStop(0, "rgba(90,120,170,0.16)"); g.addColorStop(1, "rgba(255,150,70,0.06)");
  c.fillStyle = g; c.filter = "blur(18px)"; c.fill(); c.restore();
  // guarda-roupa (esquerda, embaixo) e a cama (direita)
  c.fillStyle = "#06090d"; c.fillRect(0, 1000, 300, 920);
  c.strokeStyle = "rgba(120,150,190,0.08)"; c.lineWidth = 3; c.strokeRect(20, 1030, 250, 860); c.beginPath(); c.moveTo(145, 1030); c.lineTo(145, 1890); c.stroke();
  c.fillStyle = "#070b10"; c.beginPath(); c.moveTo(420, 1420); c.lineTo(1080, 1360); c.lineTo(1080, 1920); c.lineTo(380, 1920); c.closePath(); c.fill();
  c.strokeStyle = "rgba(150,180,220,0.10)"; c.lineWidth = 4;
  for (let i = 0; i < 9; i++) { c.beginPath(); const y = 1450 + i * 45; c.moveTo(430 + r() * 80, y); c.bezierCurveTo(600, y - 30 + r() * 40, 800, y + 20, 1080, y - 15 + r() * 30); c.stroke(); }
  return q;
}
function tingir(cor) { // bokeh na cor pedida
  const t = tela(256, 256), c = t.getContext("2d");
  c.drawImage(BOKEH, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = cor; c.fillRect(0, 0, 256, 256);
  return t;
}
// chuva escorrendo no vidro e a sombra das gotas na parede (o que se mexe no quarto)
function chuva(c, u, x0, y0, w, h, n, seed, o = {}) {
  const r = rng(seed);
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w, vel = 40 + r() * 160, fase = r() * 10, rr = 2 + r() * 4;
    const ciclo = (h + 200) / vel, k = ((u + fase * ciclo) % ciclo) / ciclo;
    const y = y0 - 100 + k * (h + 200) + Math.sin(u * 3 + i) * 2;
    const xx = x + Math.sin(y * 0.03 + i) * 3;
    if (o.sombra) { c.fillStyle = "rgba(0,0,0,0.22)"; c.beginPath(); c.ellipse(xx, y, rr * 2.2, rr * 3.2, 0, 0, 7); c.fill(); continue; }
    const g = c.createLinearGradient(xx, y - 90, xx, y);
    g.addColorStop(0, "rgba(180,205,240,0)"); g.addColorStop(1, "rgba(180,205,240,0.22)");
    c.strokeStyle = g; c.lineWidth = rr * 0.8; c.beginPath(); c.moveTo(xx, y - 90); c.lineTo(xx, y); c.stroke();
    c.fillStyle = "rgba(0,0,0,0.4)"; c.beginPath(); c.arc(xx, y, rr, 0, 7); c.fill();
    c.fillStyle = "rgba(210,225,255,0.55)"; c.beginPath(); c.arc(xx - rr * 0.25, y + rr * 0.3, rr * 0.45, 0, 7); c.fill();
  }
  c.restore();
}
function quarto(c, u, borrado) {
  if (borrado) { c.drawImage(QUARTO_BORRADO, 0, 0); return; }
  if (ATV.quarto) cobrir(c, ATV.quarto); else c.drawImage(QUARTO, 0, 0);
  chuva(c, u, JANELA.x + 13, JANELA.y + 13, JANELA.w - 26, JANELA.h - 26, 28, 5);
  chuva(c, u * 0.7, 640, 720, 390, 480, 22, 8, { sombra: true });
}

// ---------- o celular ----------
function geoCel(cx, cy, w) {
  const h = w * 2.06, m = w * 0.035;
  return { x: cx - w / 2, y: cy - h / 2, w, h, sx: cx - w / 2 + m, sy: cy - h / 2 + m, sw: w - 2 * m, sh: h - 2 * m, r: w * 0.13 };
}
function celular(c, g, desenhaTela, u, o = {}) {
  const sc = TELA_C.getContext("2d");
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalAlpha = 1; sc.filter = "none";
  desenhaTela(sc, u);
  // luz da tela no quarto
  luz(c, g.x + g.w / 2, g.y + g.h * 0.45, g.w * 1.5, AZUL + "0.22)");
  c.save();
  c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 60; c.shadowOffsetY = 20;
  rrect(c, g.x, g.y, g.w, g.h, g.r); c.fillStyle = "#0a0b0e"; c.fill();
  c.restore();
  // aro de metal
  c.save(); rrect(c, g.x, g.y, g.w, g.h, g.r);
  const a = c.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h);
  a.addColorStop(0, "rgba(160,180,210,0.55)"); a.addColorStop(0.5, "rgba(40,45,55,0.4)"); a.addColorStop(1, "rgba(120,140,170,0.45)");
  c.strokeStyle = a; c.lineWidth = g.w * 0.012; c.stroke(); c.restore();
  // a tela
  c.save(); rrect(c, g.sx, g.sy, g.sw, g.sh, g.r * 0.8); c.clip();
  c.drawImage(TELA_C, g.sx, g.sy, g.sw, g.sh);
  // reflexo do vidro
  const rf = c.createLinearGradient(g.sx, g.sy, g.sx + g.sw, g.sy + g.sh * 0.6);
  rf.addColorStop(0, "rgba(255,255,255,0.06)"); rf.addColorStop(0.45, "rgba(255,255,255,0.0)"); rf.addColorStop(0.5, "rgba(255,255,255,0.035)"); rf.addColorStop(0.6, "rgba(255,255,255,0)");
  c.fillStyle = rf; c.fillRect(g.sx, g.sy, g.sw, g.sh);
  c.restore();
  // halo: a tela estoura um pouco na lente
  c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.28; c.filter = "blur(28px)";
  c.drawImage(TELA_C, g.sx, g.sy, g.sw, g.sh); c.restore();
  // ilha da câmera
  rrect(c, g.x + g.w / 2 - g.w * 0.11, g.sy + g.sh * 0.012, g.w * 0.22, g.w * 0.06, g.w * 0.03); c.fillStyle = "#000"; c.fill();
}
// a mão que segura (peça "mao-celular"): palma atrás, dedos por cima das bordas, luz da tela nos nós dos dedos
const PELE = "#24170f";
function ponta(c, x, y, rx, ry, ang, luzX) { // ponta de dedo: pele no escuro, luz fria da tela de um lado
  c.save(); c.translate(x, y); c.rotate(ang);
  const g = c.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, luzX < 0 ? "rgba(110,140,200,0.55)" : "#0d0805"); g.addColorStop(0.35, PELE); g.addColorStop(1, luzX < 0 ? "#0d0805" : "rgba(110,140,200,0.55)");
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
  c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(0, ry * 0.55, rx * 0.9, ry * 0.25, 0, 0, 7); c.fill(); // dobra
  c.restore();
}
function maoAtras(c, g) {
  c.save();
  const gr = c.createLinearGradient(0, g.y + g.h * 0.6, 0, H);
  gr.addColorStop(0, "#1a110c"); gr.addColorStop(1, "#050302");
  c.fillStyle = gr;
  c.beginPath(); c.moveTo(g.x + g.w * 0.05, g.y + g.h * 0.8);
  c.bezierCurveTo(g.x - g.w * 0.1, g.y + g.h * 0.95, g.x - g.w * 0.05, H, g.x - g.w * 0.1, H + 400);
  c.lineTo(g.x + g.w * 1.2, H + 400);
  c.bezierCurveTo(g.x + g.w * 1.15, g.y + g.h * 1.0, g.x + g.w * 1.12, g.y + g.h * 0.75, g.x + g.w * 0.95, g.y + g.h * 0.62);
  c.closePath(); c.fill();
  c.restore();
}
function maoFrente(c, g) {
  const w = g.w;
  for (let i = 0; i < 3; i++) ponta(c, g.x + g.w + w * 0.015, g.y + g.h * (0.6 + i * 0.095), w * 0.075, w * 0.055, 0.1, -1); // dedos do lado direito
  // polegar na borda esquerda, deitado para dentro da tela
  c.save(); c.translate(g.x + w * 0.04, g.y + g.h * 0.8); c.rotate(-0.55);
  const t = c.createLinearGradient(0, -w * 0.07, 0, w * 0.07);
  t.addColorStop(0, "rgba(120,150,210,0.5)"); t.addColorStop(0.3, PELE); t.addColorStop(1, "#0d0806");
  c.fillStyle = t; rrect(c, -w * 0.24, -w * 0.06, w * 0.31, w * 0.12, w * 0.06); c.fill();
  c.fillStyle = "rgba(180,200,240,0.18)"; c.beginPath(); c.ellipse(w * 0.035, -w * 0.01, w * 0.04, w * 0.035, 0, 0, 7); c.fill(); // unha
  c.restore();
}

// ---------- telas dos apps (genéricos, sem marca) ----------
const VERDE = "#2fd3a2";
function barraStatus(sc, hora, bateria = 12) {
  texto(sc, hora, 52, 62, { tam: 30, peso: 600, cor: "#e9eef5" });
  sc.fillStyle = "#e9eef5"; for (let i = 0; i < 4; i++) sc.fillRect(450 + i * 12, 58 - i * 6, 8, 6 + i * 6);
  sc.strokeStyle = "#e9eef5"; sc.lineWidth = 2.5; rrect(sc, 512, 38, 60, 28, 7); sc.stroke();
  sc.fillStyle = bateria < 20 ? "#ff5a4f" : "#e9eef5"; rrect(sc, 516, 42, 52 * bateria / 100, 20, 4); sc.fill();
  sc.fillRect(575, 47, 4, 10);
}
const brl = (v) => "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function appBanco(sc, u, st) {
  sc.fillStyle = "#0c1015"; sc.fillRect(0, 0, SW, SH);
  barraStatus(sc, st.hora);
  sc.fillStyle = "#1c2530"; sc.beginPath(); sc.arc(84, 160, 38, 0, 7); sc.fill();
  texto(sc, "D", 84, 172, { tam: 34, peso: 700, alinha: "center", cor: "#cfe" });
  texto(sc, "Olá, Davi", 140, 172, { tam: 34, peso: 600, cor: "#e9eef5" });
  // cartão do saldo
  rrect(sc, 36, 230, SW - 72, 300, 34); sc.fillStyle = "#141b23"; sc.fill();
  texto(sc, "Saldo em conta", 74, 300, { tam: 28, peso: 500, cor: "#8b98a8" });
  texto(sc, brl(st.saldo), 74, 410, { tam: st.saldo > 1000 ? 82 : 92, peso: 800, cor: st.saldo > 1000 ? VERDE : "#f1f4f8", espaco: -1 });
  texto(sc, "Conta corrente  •  ag. 0001", 74, 482, { tam: 24, peso: 500, cor: "#5f6b79" });
  // atalhos
  const at = ["Pix", "Pagar", "Transferir", "Cobrar"];
  at.forEach((s, i) => {
    const x = 100 + i * 147, y = 640;
    sc.fillStyle = "#18212b"; sc.beginPath(); sc.arc(x, y, 50, 0, 7); sc.fill();
    sc.strokeStyle = VERDE; sc.lineWidth = 5; sc.lineCap = "round"; sc.beginPath();
    if (i === 0) { sc.moveTo(x - 16, y - 8); sc.lineTo(x + 16, y - 8); sc.lineTo(x + 6, y - 18); sc.moveTo(x + 16, y + 8); sc.lineTo(x - 16, y + 8); sc.lineTo(x - 6, y + 18); }
    else if (i === 1) { sc.rect(x - 18, y - 13, 36, 26); sc.moveTo(x - 18, y - 3); sc.lineTo(x + 18, y - 3); }
    else if (i === 2) { sc.moveTo(x - 16, y); sc.lineTo(x + 16, y); sc.lineTo(x + 6, y - 10); sc.moveTo(x + 16, y); sc.lineTo(x + 6, y + 10); }
    else { sc.arc(x, y, 16, 0, 7); sc.moveTo(x, y - 9); sc.lineTo(x, y + 9); }
    sc.stroke();
    texto(sc, s, x, y + 90, { tam: 24, peso: 500, alinha: "center", cor: "#aab4c0" });
  });
  texto(sc, "Movimentações", 52, 860, { tam: 30, peso: 700, cor: "#e9eef5" });
  const mov = st.movs || [["Repasse de entregas", "+ R$ 64,30", "ontem"], ["Mercado", "− R$ 31,80", "ontem"], ["Recarga de celular", "− R$ 15,00", "10 dez"], ["Repasse de entregas", "+ R$ 52,10", "9 dez"]];
  mov.forEach(([n, v, q], i) => {
    const y = 940 + i * 112;
    sc.fillStyle = "#131a22"; sc.beginPath(); sc.arc(84, y, 30, 0, 7); sc.fill();
    texto(sc, n, 134, y - 4, { tam: 27, peso: 600, cor: "#dfe5ec" });
    texto(sc, q, 134, y + 32, { tam: 22, peso: 500, cor: "#66727f" });
    texto(sc, v, SW - 52, y + 8, { tam: 27, peso: 700, alinha: "right", cor: v[0] === "+" ? VERDE : "#c4ccd6" });
  });
  // notificação que desce
  if (st.notif > 0) {
    const k = mola(st.notif), y = lerp(-220, 26, k);
    sc.save(); sc.shadowColor = "rgba(0,0,0,0.6)"; sc.shadowBlur = 30;
    rrect(sc, 22, y, SW - 44, 190, 38); sc.fillStyle = "rgba(38,44,54,0.97)"; sc.fill(); sc.restore();
    rrect(sc, 52, y + 34, 64, 64, 16); sc.fillStyle = VERDE; sc.fill();
    texto(sc, "$", 84, y + 82, { tam: 44, peso: 800, alinha: "center", cor: "#06281e" });
    texto(sc, "BANCO", 136, y + 58, { tam: 22, peso: 600, cor: "#9aa6b4", espaco: 2 });
    texto(sc, "agora", SW - 54, y + 58, { tam: 22, peso: 500, alinha: "right", cor: "#9aa6b4" });
    texto(sc, "Pix recebido", 136, y + 102, { tam: 32, peso: 700, cor: "#fff" });
    texto(sc, "Você recebeu R$ 8.000,00", 136, y + 148, { tam: 32, peso: 600, cor: "#fff" });
  }
}
function appChat(sc, u, st) {
  sc.fillStyle = "#0a0f13"; sc.fillRect(0, 0, SW, SH);
  const r = rng(4); sc.fillStyle = "rgba(255,255,255,0.018)";
  for (let i = 0; i < 90; i++) { sc.beginPath(); sc.arc(r() * SW, 170 + r() * SH, 3 + r() * 9, 0, 7); sc.fill(); }
  sc.fillStyle = "#141b21"; sc.fillRect(0, 0, SW, 170);
  barraStatus(sc, st.hora);
  sc.strokeStyle = "#dfe5ec"; sc.lineWidth = 4; sc.beginPath(); sc.moveTo(52, 112); sc.lineTo(36, 128); sc.lineTo(52, 144); sc.stroke();
  sc.fillStyle = "#2b2f36"; sc.beginPath(); sc.arc(108, 128, 32, 0, 7); sc.fill();
  texto(sc, "N", 108, 140, { tam: 32, peso: 700, alinha: "center", cor: "#f3c56b" });
  texto(sc, "N", 158, 122, { tam: 32, peso: 700, cor: "#fff" });
  texto(sc, st.digitando ? "digitando…" : "online", 158, 156, { tam: 22, peso: 500, cor: st.digitando ? VERDE : "#8b98a8" });
  const chip = (s, y) => { sc.font = `600 20px ${FONTE}`; const w = sc.measureText(s).width + 36; rrect(sc, SW / 2 - w / 2, y, w, 38, 19); sc.fillStyle = "#1b232b"; sc.fill(); texto(sc, s, SW / 2, y + 26, { tam: 20, peso: 600, alinha: "center", cor: "#8b98a8" }); };
  const balao = (s, y, meu, hora, k = 1) => {
    sc.save(); const lin = s.split("\n");
    sc.font = `500 30px ${FONTE}`; const w = Math.max(...lin.map((l) => sc.measureText(l).width)) + 130, h = 44 * lin.length + 40;
    const x = meu ? SW - 30 - w : 30;
    sc.translate(x + (meu ? w : 0), y + h); sc.scale(k, k); sc.translate(-(x + (meu ? w : 0)), -(y + h));
    rrect(sc, x, y, w, h, 24); sc.fillStyle = meu ? "#13513f" : "#1f272f"; sc.fill();
    lin.forEach((l, i) => texto(sc, l, x + 26, y + 50 + i * 44, { tam: 30, peso: 500, cor: "#eef2f6" }));
    texto(sc, hora, x + w - 18, y + h - 14, { tam: 18, peso: 500, alinha: "right", cor: "#8fa0ae" });
    sc.restore(); return h;
  };
  chip("ONTEM", 230);
  balao("empresta tua conta, é rapidinho", 300, false, "22:41");
  balao("fechou então?", 420, false, "22:44");
  balao("fechou", 540, true, "22:47");
  chip("HOJE", 680);
  if (st.digitando) {
    rrect(sc, 30, 750, 130, 74, 24); sc.fillStyle = "#1f272f"; sc.fill();
    for (let i = 0; i < 3; i++) { sc.fillStyle = `rgba(200,210,220,${0.35 + 0.5 * Math.max(0, Math.sin(u * 8 - i * 0.9))})`; sc.beginPath(); sc.arc(66 + i * 30, 787, 9, 0, 7); sc.fill(); }
  }
  if (st.msg > 0) balao("repassa 7.200 até as 6.\no resto é teu", 750, false, "03:08", mola(st.msg));
  rrect(sc, 26, SH - 120, SW - 140, 84, 42); sc.fillStyle = "#1b232b"; sc.fill();
  texto(sc, "Mensagem", 70, SH - 66, { tam: 28, peso: 500, cor: "#5f6b79" });
  sc.fillStyle = VERDE; sc.beginPath(); sc.arc(SW - 66, SH - 78, 42, 0, 7); sc.fill();
}
function appComprovante(sc, u, st) {
  sc.fillStyle = "#0c1015"; sc.fillRect(0, 0, SW, SH);
  barraStatus(sc, st.hora, 9);
  texto(sc, "Comprovante", SW / 2, 150, { tam: 32, peso: 700, alinha: "center", cor: "#e9eef5" });
  sc.strokeStyle = "#cfd6de"; sc.lineWidth = 4; sc.beginPath(); sc.moveTo(42, 122); sc.lineTo(68, 148); sc.moveTo(68, 122); sc.lineTo(42, 148); sc.stroke();
  sc.fillStyle = "rgba(47,211,162,0.15)"; sc.beginPath(); sc.arc(SW / 2, 290, 70, 0, 7); sc.fill();
  sc.strokeStyle = VERDE; sc.lineWidth = 9; sc.lineCap = "round"; sc.lineJoin = "round"; sc.beginPath(); sc.moveTo(SW / 2 - 30, 292); sc.lineTo(SW / 2 - 6, 316); sc.lineTo(SW / 2 + 34, 268); sc.stroke();
  texto(sc, "Pix recebido", SW / 2, 420, { tam: 32, peso: 600, alinha: "center", cor: "#aab4c0" });
  texto(sc, "R$ 8.000,00", SW / 2, 510, { tam: 76, peso: 800, alinha: "center", cor: "#f4f7fa" });
  texto(sc, "13 dez 2026  •  03:07", SW / 2, 566, { tam: 26, peso: 500, alinha: "center", cor: "#6c7886" });
  sc.fillStyle = "#1b232b"; sc.fillRect(50, 620, SW - 100, 2);
  const linhas = [["De", "ROSÂNGELA M."], ["CPF", "•••.482.117-••"], ["Instituição", "Outra instituição"], ["Para", "DAVI S. (você)"], ["ID", "E1873…40Q7Z"]];
  linhas.forEach(([k, v], i) => {
    const y = 700 + i * 108;
    if (i === 0 && st.realce > 0) {
      sc.save(); sc.globalAlpha = st.realce;
      rrect(sc, 34, y - 58, SW - 68, 96, 20); sc.fillStyle = "rgba(255,196,107,0.13)"; sc.fill();
      sc.strokeStyle = "rgba(255,196,107,0.65)"; sc.lineWidth = 3; sc.stroke(); sc.restore();
    }
    texto(sc, k, 60, y, { tam: 27, peso: 500, cor: "#7b8794" });
    texto(sc, v, SW - 60, y, { tam: i === 0 ? 34 : 28, peso: i === 0 ? 800 : 600, alinha: "right", cor: i === 0 ? "#fff" : "#c9d1da" });
  });
  rrect(sc, 50, SH - 200, SW - 100, 96, 48); sc.strokeStyle = "#2a343f"; sc.lineWidth = 3; sc.stroke();
  texto(sc, "Devolver Pix", SW / 2, SH - 140, { tam: 30, peso: 700, alinha: "center", cor: VERDE });
}

// ---------- o rosto (peça "davi-rosto"): perfil no escuro, luz azul de baixo ----------
function perfilPath(c) {
  c.beginPath();
  c.moveTo(300, 150);
  c.bezierCurveTo(420, 90, 560, 100, 620, 180); c.bezierCurveTo(660, 240, 680, 300, 690, 360);
  c.bezierCurveTo(700, 380, 712, 392, 705, 410); c.bezierCurveTo(720, 440, 760, 500, 790, 545);
  c.bezierCurveTo(800, 560, 790, 575, 760, 578); c.bezierCurveTo(745, 580, 735, 585, 738, 600);
  c.bezierCurveTo(748, 615, 748, 628, 738, 635); c.bezierCurveTo(744, 645, 744, 655, 732, 665);
  c.bezierCurveTo(728, 690, 735, 720, 720, 745); c.bezierCurveTo(700, 780, 640, 790, 600, 792);
  c.bezierCurveTo(585, 830, 585, 900, 590, 1000); c.lineTo(640, 1400); c.lineTo(60, 1400);
  c.bezierCurveTo(200, 1050, 250, 960, 260, 900); c.bezierCurveTo(200, 800, 150, 600, 170, 420);
  c.bezierCurveTo(185, 280, 230, 190, 300, 150); c.closePath();
}
function rostoCodigo(c, u, abre) {
  // fundo: o quarto quase apagado e a luz do celular subindo de baixo
  c.drawImage(QUARTO_BORRADO, 0, 0); c.fillStyle = "rgba(0,0,0,0.72)"; c.fillRect(0, 0, W, H);
  luz(c, W * 0.86, H * 0.86, W * 0.9, AZUL + "0.35)");
  c.save();
  c.translate(W * 0.02, H * 0.16); c.scale(1.32, 1.32);
  perfilPath(c); c.fillStyle = "#050608"; c.fill();
  c.save(); perfilPath(c); c.clip();
  // luz de preenchimento por baixo (queixo, nariz, pescoço)
  const f = c.createRadialGradient(780, 900, 30, 780, 900, 520);
  f.addColorStop(0, AZUL + "0.55)"); f.addColorStop(0.5, AZUL + "0.16)"); f.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = f; c.fillRect(0, 0, 1000, 1400);
  // contorno de luz na frente do rosto
  const rim = c.createLinearGradient(560, 0, 790, 0);
  rim.addColorStop(0, "rgba(140,185,255,0)"); rim.addColorStop(1, "rgba(170,205,255,0.95)");
  c.strokeStyle = rim; c.lineWidth = 16; c.shadowColor = "rgba(140,190,255,0.9)"; c.shadowBlur = 24;
  perfilPath(c); c.stroke();
  // orelha
  c.shadowBlur = 0; c.strokeStyle = "rgba(120,160,230,0.18)"; c.lineWidth = 6;
  c.beginPath(); c.ellipse(390, 560, 38, 70, -0.15, -1.2, 2.4); c.stroke();
  c.restore();
  // cabelo curto: borda serrilhada no alto
  const r = rng(3); c.strokeStyle = "rgba(160,190,240,0.22)"; c.lineWidth = 3;
  for (let i = 0; i < 70; i++) { const k = i / 70, x = lerp(300, 620, k), y = 150 - Math.sin(k * Math.PI) * 52 + 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.3) * 10, y - 10 - r() * 8); c.stroke(); }
  // o olho arregalado: brilho molhado e o reflexo da tela
  const ex = 660, ey = 447, ab = 0.55 + 0.45 * abre;
  c.fillStyle = "rgba(200,220,255,0.28)"; c.beginPath(); c.ellipse(ex, ey, 22, 13 * ab, 0.25, 0, 7); c.fill();
  c.fillStyle = "#0a0c10"; c.beginPath(); c.ellipse(ex + 6, ey + 1, 10, 10 * ab, 0, 0, 7); c.fill();
  c.fillStyle = "rgba(235,245,255,0.95)"; c.fillRect(ex + 8, ey - 4 * ab, 5, 7 * ab);
  luz(c, ex + 8, ey, 40, AZUL + "0.5)");
  c.restore();
}

// ---------- a rua na noite anterior (peças "rua-noite" e "nando") ----------
function fazerRuaFundo() {
  const q = tela(W + 200, H), c = q.getContext("2d"), r = rng(21), L = W + 200;
  let g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#06080d"); g.addColorStop(0.55, "#121821"); g.addColorStop(1, "#07090c");
  c.fillStyle = g; c.fillRect(0, 0, L, H);
  // casas de bloco empilhadas, caixas-d'água, janelas acesas
  let x = -20;
  while (x < L) {
    const w = 140 + r() * 220, topo = H * (0.18 + r() * 0.2);
    c.fillStyle = `rgb(${13 + r() * 5},${15 + r() * 6},${19 + r() * 7})`; c.fillRect(x, topo, w, H * 0.78 - topo);
    c.fillStyle = "rgba(0,0,0,0.25)"; for (let yy = topo; yy < H * 0.78; yy += 18) c.fillRect(x, yy, w, 2); // fiadas de bloco
    if (r() < 0.6) { c.fillStyle = "#0d1a24"; rrect(c, x + w * 0.2, topo - 46, 70, 46, 10); c.fill(); }
    for (let k = 0; k < 3; k++) if (r() < 0.45) {
      const wx = x + 20 + r() * (w - 70), wy = topo + 40 + r() * (H * 0.4);
      const jan = r() < 0.6 ? "rgba(215,228,250,0.7)" : "rgba(140,180,255,0.6)"; c.fillStyle = jan; c.fillRect(wx, wy, 34 + r() * 20, 40);
      c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.45; c.drawImage(tingir(jan), wx - 40, wy - 40, 120, 120); c.restore();
    }
    x += w + 6;
  }
  // fios de poste
  c.strokeStyle = "rgba(0,0,0,0.9)"; c.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const y0 = H * (0.12 + r() * 0.12); c.beginPath(); c.moveTo(-10, y0); c.quadraticCurveTo(L / 2, y0 + 60 + r() * 80, L + 10, y0 + r() * 40); c.stroke(); }
  // chão molhado
  g = c.createLinearGradient(0, H * 0.78, 0, H); g.addColorStop(0, "#0c1015"); g.addColorStop(1, "#040507");
  c.fillStyle = g; c.fillRect(0, H * 0.78, L, H * 0.22);
  return q;
}
const POSTE = { x: 860, y: 520 };
function rua(c, u, o = {}) {
  const dx = -u * 14 * (o.anda ?? 1);
  if (ATV["rua-noite"]) { c.save(); c.translate(dx * 0.5, 0); cobrir(c, ATV["rua-noite"], 1.12); c.restore(); }
  else {
    c.drawImage(RUA_FUNDO, -100 + dx * 0.4, 0);
    // poste de LED (luz branca e fria), cone de luz, reflexo no asfalto molhado
    const px = POSTE.x + dx * 0.7;
    c.fillStyle = "#050505"; c.fillRect(px + 60, POSTE.y - 30, 16, H * 0.8 - POSTE.y + 30);
    c.fillRect(px, POSTE.y - 30, 76, 12);
    luz(c, px + 10, POSTE.y, 340, "rgba(190,210,245,0.5)");
    luz(c, px + 10, POSTE.y, 90, "rgba(240,246,255,0.95)");
    c.save(); c.globalCompositeOperation = "screen";
    const cone = c.createLinearGradient(0, POSTE.y, 0, H * 0.85);
    cone.addColorStop(0, "rgba(205,222,250,0.2)"); cone.addColorStop(1, "rgba(180,200,240,0.03)");
    c.fillStyle = cone; c.beginPath(); c.moveTo(px - 10, POSTE.y); c.lineTo(px + 30, POSTE.y); c.lineTo(px + 360, H * 0.86); c.lineTo(px - 400, H * 0.86); c.closePath(); c.fill();
    const rf = c.createLinearGradient(px - 60, 0, px + 80, 0);
    rf.addColorStop(0, "rgba(190,210,245,0)"); rf.addColorStop(0.5, "rgba(205,222,250,0.32)"); rf.addColorStop(1, "rgba(190,210,245,0)");
    c.fillStyle = rf; c.fillRect(px - 60, H * 0.8, 140, H * 0.2);
    c.restore();
  }
}
function carroPath(c) {
  c.beginPath(); c.moveTo(20, -20); c.lineTo(0, -70); c.lineTo(10, -140); c.lineTo(180, -152); c.lineTo(300, -250);
  c.lineTo(560, -262); c.lineTo(700, -162); c.lineTo(960, -132); c.lineTo(1000, -90); c.lineTo(990, -25); c.closePath();
}
function carro(c, x, y, L, u, frio) {
  const k = L / 1000;
  c.save(); c.translate(x, y); c.scale(k, k);
  // reflexo no chão molhado
  c.save(); c.scale(1, -0.5); c.globalAlpha = 0.25; c.filter = "blur(6px)"; carroPath(c); c.fillStyle = frio ? "#1b2a3d" : "#2a1a0e"; c.fill(); c.restore();
  carroPath(c); c.fillStyle = "#07080a"; c.fill();
  // vidros
  c.beginPath(); c.moveTo(320, -238); c.lineTo(550, -248); c.lineTo(675, -166); c.lineTo(330, -160); c.closePath();
  c.fillStyle = "#0f1217"; c.fill();
  c.save(); c.clip(); c.globalCompositeOperation = "screen";
  c.fillStyle = frio ? "rgba(150,190,255,0.18)" : "rgba(255,170,90,0.2)"; c.fillRect(420 + Math.sin(u * 0.4) * 20, -260, 40, 120); c.restore();
  // linhas de luz na lataria (luz vem de cima)
  c.save(); carroPath(c); c.clip();
  const cor = frio ? "rgba(160,200,255," : "rgba(255,180,100,";
  c.strokeStyle = cor + "0.85)"; c.lineWidth = 4; c.shadowColor = cor + "0.9)"; c.shadowBlur = 12;
  c.beginPath(); c.moveTo(300, -248); c.lineTo(560, -259); c.lineTo(700, -160); c.lineTo(960, -129); c.stroke();
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(12, -100); c.lineTo(990, -95); c.stroke();
  c.restore();
  // rodas
  for (const wx of [200, 800]) {
    c.fillStyle = "#030303"; c.beginPath(); c.arc(wx, -28, 70, 0, 7); c.fill();
    c.strokeStyle = cor + "0.35)"; c.lineWidth = 6; c.beginPath(); c.arc(wx, -28, 40, 0, 7); c.stroke();
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; c.beginPath(); c.moveTo(wx, -28); c.lineTo(wx + Math.cos(a) * 38, -28 + Math.sin(a) * 38); c.stroke(); }
  }
  // farol e lanterna
  luz(c, 985, -95, 40, frio ? "rgba(200,220,255,0.6)" : "rgba(255,235,200,0.5)");
  luz(c, 8, -110, 36, "rgba(255,40,30,0.6)");
  c.restore();
}
let NANDO_C;
const NANDO_FORMAS = [ // silhueta em pedaços (cada um preenchido sozinho: a união não abre buracos)
  (c) => c.ellipse(0, -925, 54, 66, 0, 0, 7),                                                                    // cabeça
  (c) => c.rect(-26, -870, 52, 60),                                                                               // pescoço
  (c) => { c.moveTo(-150, -820); c.quadraticCurveTo(0, -850, 150, -820); c.lineTo(112, -470); c.lineTo(-112, -470); c.closePath(); }, // tronco
  (c) => { c.moveTo(-150, -818); c.lineTo(-100, -800); c.lineTo(-128, -600); c.lineTo(-178, -610); c.closePath(); }, // braço esquerdo
  (c) => { c.moveTo(150, -818); c.lineTo(100, -800); c.lineTo(128, -600); c.lineTo(178, -610); c.closePath(); },     // braço direito
  (c) => { c.moveTo(-175, -650); c.lineTo(120, -610); c.lineTo(115, -565); c.lineTo(-170, -600); c.closePath(); },   // antebraço por cima
  (c) => { c.moveTo(175, -660); c.lineTo(-110, -640); c.lineTo(-105, -595); c.lineTo(170, -615); c.closePath(); },   // antebraço por baixo
  (c) => { c.moveTo(-108, -470); c.lineTo(-6, -470); c.lineTo(-22, -20); c.lineTo(-74, -20); c.closePath(); },       // perna
  (c) => { c.moveTo(6, -470); c.lineTo(108, -470); c.lineTo(76, -20); c.lineTo(24, -20); c.closePath(); },           // perna
  (c) => c.ellipse(-58, -12, 52, 20, 0, 0, 7), (c) => c.ellipse(58, -12, 52, 20, 0, 0, 7),                         // tênis
];
function nandoCodigo(c, x, y, h, u, frio, corrente = true) {
  if (!NANDO_C) NANDO_C = tela(500, 1100);
  const n = NANDO_C.getContext("2d"), cor = frio ? "rgba(150,190,255," : "rgba(255,170,90,";
  n.setTransform(1, 0, 0, 1, 0, 0); n.clearRect(0, 0, 500, 1100); n.translate(250, 1050);
  const pinta = (dx, dy, fill) => { for (const f of NANDO_FORMAS) { n.beginPath(); n.save(); n.translate(dx, dy); f(n); n.restore(); n.fillStyle = fill; n.fill(); } };
  pinta(0, 0, cor + "0.95)");                         // a silhueta inteira na cor da luz
  n.globalCompositeOperation = "source-atop";
  pinta(9, 12, "#0a0807");                           // a mesma, escura e deslocada: sobra a borda acesa em cima e à esquerda
  const g = n.createLinearGradient(0, -1000, 0, -400);
  g.addColorStop(0, cor + "0.14)"); g.addColorStop(1, "rgba(0,0,0,0)");
  n.fillStyle = g; n.fillRect(-250, -1050, 500, 1100);
  n.globalCompositeOperation = "source-over";
  // corrente de ouro e o relógio: o que brilha nele
  if (corrente) for (let i = 0; i <= 26; i++) {
    const a = i / 26, px = lerp(-58, 58, a), py = -822 + Math.sin(a * Math.PI) * 92;
    const br = 0.55 + 0.45 * Math.max(0, Math.cos((a - ((u * 0.45) % 1.4)) * 9));
    n.fillStyle = `rgba(${235 + 20 * br},${222 + 26 * br},${165 + 60 * br},${0.6 + 0.4 * br})`; n.beginPath(); n.arc(px, py, 6.5, 0, 7); n.fill();
  }
  const cint = 0.5 + 0.5 * Math.sin(u * 2.1);
  if (corrente) luz(n, 4, -735, 46, `rgba(250,240,200,${0.5 + 0.4 * cint})`);
  if (corrente) luz(n, 112, -598, 30, `rgba(235,242,255,${0.4 + 0.5 * (1 - cint)})`);
  const k = h / 1000;
  c.save(); c.translate(x, y); c.rotate(-0.06); c.scale(k, k); c.drawImage(NANDO_C, -250, -1050); c.restore();
}

// ---------- bicicleta, bag e o boleto (peça "bike") ----------
function bicicleta(c) {
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  for (const [wx, wy] of [[330, 1060], [770, 1060]]) {
    c.strokeStyle = "#08090b"; c.lineWidth = 26; c.beginPath(); c.arc(wx, wy, 168, 0, 7); c.stroke();
    c.strokeStyle = "rgba(140,165,200,0.28)"; c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, 150, -2.6, -0.6); c.stroke();
    c.strokeStyle = "rgba(140,160,190,0.16)"; c.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * 150, wy + Math.sin(a) * 150); c.stroke(); }
  }
  const quadro_ = [[330, 1060, 520, 1075], [520, 1075, 470, 790], [470, 790, 330, 1060], [470, 800, 720, 800], [720, 800, 520, 1075], [720, 790, 770, 1060], [470, 790, 455, 745], [720, 800, 735, 735]];
  for (const [a, b, cc, dd] of quadro_) {
    c.strokeStyle = "#141820"; c.lineWidth = 20; c.beginPath(); c.moveTo(a, b); c.lineTo(cc, dd); c.stroke();
    c.strokeStyle = "rgba(150,180,220,0.3)"; c.lineWidth = 3; c.beginPath(); c.moveTo(a, b - 7); c.lineTo(cc, dd - 7); c.stroke();
  }
  c.fillStyle = "#0c0d10"; rrect(c, 400, 728, 120, 30, 14); c.fill();
  c.strokeStyle = "#0e1014"; c.lineWidth = 14; c.beginPath(); c.moveTo(735, 735); c.quadraticCurveTo(790, 720, 800, 760); c.stroke();
  c.restore();
}
function bag(c, u) {
  c.save(); c.translate(760, 840); c.rotate(0.05);
  c.fillStyle = "#2a0d0e"; rrect(c, 0, 0, 300, 330, 22); c.fill();
  const g = c.createLinearGradient(0, 0, 300, 330); g.addColorStop(0, "rgba(140,170,220,0.18)"); g.addColorStop(1, "rgba(0,0,0,0.5)");
  c.fillStyle = g; rrect(c, 0, 0, 300, 330, 22); c.fill();
  c.fillStyle = "rgba(200,215,235,0.55)"; c.fillRect(0, 150, 300, 22); // faixa refletiva
  const k = (u * 0.35) % 1.6;
  c.fillStyle = "rgba(255,255,255,0.8)"; c.fillRect(-40 + k * 300, 150, 40, 22);
  c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 4; c.strokeRect(14, 14, 272, 302);
  c.restore();
}
function boleto(c, u) {
  // mesa
  const g = c.createLinearGradient(0, 1250, 0, H); g.addColorStop(0, "#1a120d"); g.addColorStop(1, "#0a0705");
  c.fillStyle = g; c.fillRect(0, 1250, W, H - 1250);
  c.strokeStyle = "rgba(255,190,130,0.06)"; c.lineWidth = 2;
  for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, 1280 + i * 42); c.bezierCurveTo(300, 1270 + i * 42, 700, 1300 + i * 40, W, 1285 + i * 42); c.stroke(); }
  c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(0, 1250, W, 14);
  c.save(); c.translate(540, 1600); c.rotate(-0.06);
  c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
  c.fillStyle = "#cfcabd"; c.fillRect(-330, -230, 660, 460); c.shadowColor = "transparent";
  const lz = c.createLinearGradient(-330, -230, 330, 230); lz.addColorStop(0, "rgba(120,160,230,0.25)"); lz.addColorStop(1, "rgba(0,0,0,0.35)");
  c.fillStyle = lz; c.fillRect(-330, -230, 660, 460);
  const tinta = "#1c1d22";
  texto(c, "RECIBO DE ALUGUEL", -290, -160, { tam: 34, peso: 800, cor: tinta, espaco: 2 });
  texto(c, "Referente a: DEZEMBRO / 2026", -290, -108, { tam: 26, peso: 500, cor: "#34363d" });
  c.fillStyle = "#34363d"; c.fillRect(-290, -82, 580, 2);
  texto(c, "VALOR", -290, -26, { tam: 24, peso: 600, cor: "#4a4c53", espaco: 2 });
  texto(c, "R$ 800,00", -290, 54, { tam: 84, peso: 800, cor: tinta });
  texto(c, "VENCE 15/12", 290, -26, { tam: 30, peso: 700, alinha: "right", cor: "#8a1f1a" });
  const r = rng(9); c.fillStyle = tinta;
  for (let x = -290; x < 290;) { const w = 2 + Math.floor(r() * 4) * 2; c.fillRect(x, 110, w, 80); x += w + 3 + Math.floor(r() * 3) * 2; }
  c.restore();
  // moedas
  for (const [mx, my, mr] of [[880, 1420, 44], [940, 1470, 38]]) {
    c.fillStyle = "#3a2c18"; c.beginPath(); c.ellipse(mx, my, mr, mr * 0.55, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,210,140,0.35)"; c.lineWidth = 3; c.beginPath(); c.ellipse(mx, my - 2, mr * 0.8, mr * 0.42, 0, 3.4, 6); c.stroke();
  }
}

// ---------- a porta da mãe (peça "porta-mae") ----------
function porta(c, u, abre = 0) {
  if (ATV["porta-mae"]) { cobrir(c, ATV["porta-mae"], 1.06 + u * 0.006); return; }
  const ab = W * lerp(0.3, 0.4, abre), bat = W * 0.9; // a fresta vai de ab (quina da porta) até o batente
  // o quarto dela, no escuro
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0d0b0a"); g.addColorStop(1, "#050404");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // a luz do corredor (atrás de quem olha) entra pela fresta e abre em cunha no chão, na cama e na parede
  c.save(); c.beginPath(); c.moveTo(ab, 0); c.lineTo(bat, 0); c.lineTo(W * 1.4, H); c.lineTo(ab - W * 0.25, H); c.closePath(); c.clip();
  g = c.createRadialGradient(ab + 80, H * 1.05, 50, ab + 80, H * 1.05, H * 1.1);
  g.addColorStop(0, "rgba(255,190,120,0.34)"); g.addColorStop(0.5, "rgba(230,150,80,0.11)"); g.addColorStop(1, "rgba(200,120,60,0.04)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
  // parede: cruz e porta-retrato pegando um pouco da luz
  c.fillStyle = "#2a1d14"; c.fillRect(712, 520, 14, 90); c.fillRect(690, 548, 58, 12);
  c.fillStyle = "#1e1610"; c.fillRect(800, 610, 80, 100); c.strokeStyle = "rgba(255,190,120,0.25)"; c.lineWidth = 3; c.strokeRect(800, 610, 80, 100);
  // a cama
  c.fillStyle = "#1a120d"; c.fillRect(330, 1150, W, 260);
  c.fillStyle = "rgba(255,190,120,0.12)"; c.fillRect(330, 1150, W, 8);
  // ela, dormindo de lado, respirando devagar
  const resp = 1 + 0.014 * Math.sin((u * 2 * Math.PI) / 3.6);
  c.save(); c.translate(720, 1160); c.scale(1, resp); c.translate(-720, -1160);
  g = c.createLinearGradient(0, 1080, 0, 1170); g.addColorStop(0, "#e9d6bb"); g.addColorStop(1, "#7a6550");
  c.fillStyle = g; c.beginPath(); c.ellipse(470, 1120, 110, 42, -0.08, 0, 7); c.fill();       // travesseiro
  c.fillStyle = "#140d09"; c.beginPath(); c.ellipse(470, 1080, 52, 56, 0.25, 0, 7); c.fill();    // cabeça
  c.strokeStyle = "rgba(255,190,120,0.5)"; c.lineWidth = 4; c.beginPath(); c.ellipse(470, 1080, 52, 56, 0.25, -2.2, -0.6); c.stroke();
  const cob = () => { c.beginPath(); c.moveTo(440, 1170); c.bezierCurveTo(520, 1040, 650, 1040, 730, 1100); c.bezierCurveTo(820, 1040, 960, 1050, 1090, 1110); c.lineTo(1090, 1300); c.lineTo(420, 1300); c.closePath(); };
  cob(); g = c.createLinearGradient(0, 1040, 0, 1300); g.addColorStop(0, "#7a5338"); g.addColorStop(0.35, "#4a3122"); g.addColorStop(1, "#1d130d");
  c.fillStyle = g; c.fill();
  c.save(); cob(); c.clip(); c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 6;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(520 + i * 110, 1120); c.quadraticCurveTo(560 + i * 110, 1200, 530 + i * 120, 1300); c.stroke(); } // dobras
  c.restore();
  c.strokeStyle = "rgba(255,200,140,0.55)"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(440, 1170); c.bezierCurveTo(520, 1040, 650, 1040, 730, 1100); c.bezierCurveTo(820, 1040, 960, 1050, 1090, 1110); c.stroke();
  c.restore();
  // a porta (esquerda) e o batente (direita), no escuro; a quina da porta pega a luz
  g = c.createLinearGradient(0, 0, ab, 0); g.addColorStop(0, "#030202"); g.addColorStop(1, "#0d0907");
  c.fillStyle = g; c.fillRect(0, 0, ab, H);
  c.fillStyle = "#040303"; c.fillRect(bat, 0, W - bat, H);
  c.fillStyle = "rgba(255,185,115,0.55)"; c.fillRect(ab - 5, 0, 5, H);
  c.fillStyle = "rgba(255,185,115,0.2)"; c.fillRect(bat, 0, 4, H);
  c.fillStyle = "#020101"; c.fillRect(ab - 70, H * 0.52, 26, 70);
  c.fillStyle = "rgba(255,190,120,0.3)"; c.fillRect(ab - 70, H * 0.52, 26, 3);
}

// ---------- as cenas ----------
const CENAS = {
  saldo: {
    ambiente: "chuva",
    sons: () => [{ t: 0.05, som: "grave" }],
    desenha(c, u, d) {
      c.save(); camera(c, u, { zoom: 1 + u * 0.025, cy: 0.47 });
      quarto(c, u, true);
      const g = geoCel(W * 0.5, H * 0.5, W * 0.6);
      maoAtras(c, g);
      celular(c, g, (sc) => appBanco(sc, u, { hora: "03:07", saldo: 47.12 }), u);
      maoFrente(c, g);
      c.restore();
      return { letreiro: "03:07 · QUARTO DO DAVI" };
    },
  },
  pix: {
    ambiente: "chuva",
    marcas: (d) => ({ vibra: 0.12, notif: 0.28, soco: Math.max(0.9, d.pal("oito") - 0.05) }),
    sons(d) { const m = this.marcas(d); return [{ t: m.vibra, som: "vibra" }, { t: m.notif, som: "notifica" }, { t: m.soco, som: "soco" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      const g = geoCel(W * 0.5, H * 0.5, W * 0.6);
      const by = g.sy + (g.sh * (26 + 95)) / SH; // centro da notificação, no mundo
      const k = mola((u - m.soco) / 0.22), z = lerp(1.075, 2.0, k);
      const vib = u > m.vibra && u < m.vibra + 0.55 ? Math.sin(u * 160) * 7 * (1 - (u - m.vibra) / 0.55) : 0;
      c.save(); camera(c, u + 3, { zoom: z + u * 0.02, cy: lerp(0.47, by / H, k), mao: 1 + k });
      c.translate(vib, 0);
      quarto(c, u + 3, true);
      maoAtras(c, g);
      const saldo = 47.12 + 8000 * sai((u - m.soco - 0.25) / 0.7);
      celular(c, g, (sc) => appBanco(sc, u, { hora: "03:07", saldo, notif: (u - m.notif) / 0.4 }), u);
      maoFrente(c, g);
      c.restore();
      return { letreiro: u < 0.6 ? "03:07 · QUARTO DO DAVI" : null };
    },
  },
  rosto: {
    ambiente: "coracao", trilha: "corta",
    marcas: (d) => ({ titulo: Math.max(d.fala.t1 + 0.1, d.dura - 0.75) }),
    sons(d) { const m = this.marcas(d); return [{ t: 0.0, som: "coracao" }, { t: 0.8, som: "coracao" }, { t: m.titulo, som: "titulo" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      c.save(); camera(c, u, { zoom: 1.05 + u * 0.05, cx: 0.62, cy: 0.42, mao: 0.6 });
      if (ATV["davi-rosto"]) { cobrir(c, ATV["davi-rosto"]); luz(c, W * 0.5, H, W, AZUL + `${0.18 + 0.06 * ruido(u * 9)})`); }
      else rostoCodigo(c, u, fase(u, 0, 0.35));
      c.restore();
      const kt = clamp((u - m.titulo) / 0.12);
      return {
        legenda: u < m.titulo,
        depois: kt > 0 ? (cc) => {
          cc.setTransform(1, 0, 0, 1, 0, 0); cc.fillStyle = `rgba(0,0,0,${0.55 * kt})`; cc.fillRect(0, 0, W, H);
          const gl = (u - m.titulo) < 0.18 ? 10 : 0;
          texto(cc, "PIX DAS 3", W / 2 - gl, H * 0.5, { tam: 150, peso: 900, alinha: "center", cor: "rgba(255,60,60,0.8)", espaco: 6 });
          texto(cc, "PIX DAS 3", W / 2 + gl * 0.6, H * 0.5, { tam: 150, peso: 900, alinha: "center", cor: "#fff", espaco: 6 });
          texto(cc, "EPISÓDIO 1  ·  OITO MIL", W / 2, H * 0.5 + 80, { tam: 34, peso: 600, alinha: "center", cor: "rgba(255,255,255,0.8)", espaco: 8, fonte: MONO });
        } : null,
      };
    },
  },
  nando: {
    ambiente: "rua", entrada: "clarao-branco",
    sons: (d) => [{ t: 0, som: "clarao" }, { t: d.pal("dez"), som: "brilho" }],
    desenha(c, u, d) {
      c.save(); camera(c, u, { zoom: 1.04 + u * 0.012, cy: 0.52 });
      rua(c, u);
      if (ATV.nando) { const img = ATV.nando, h = H * 0.62, w = (img.width * h) / img.height; c.drawImage(img, W * 0.5 - w / 2 - u * 6, H * 0.9 - h, w, h); }
      else { carro(c, W * 0.18 - u * 8, H * 0.86, W * 1.05, u, true); nandoCodigo(c, W * 0.42 - u * 8, H * 0.89, H * 0.44, u, true); }
      c.restore();
      // lembrança: cor lavada (quase sem saturação) e uma névoa fria por cima, nada de laranja
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "saturation"; c.fillStyle = "rgba(128,128,128,0.6)"; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(170,195,235,0.22)"; c.fillRect(0, 0, W, H); c.restore();
      return { letreiro: "ONTEM · 22:41", grao: 1.6 };
    },
  },
  bike: {
    ambiente: "chuva", entrada: "clarao-frio",
    marcas: (d) => ({ desce: d.pal("oitocentos", 0.55) - 0.5 }),
    sons(d) { return [{ t: 0, som: "clarao" }, { t: this.marcas(d).desce + 0.4, som: "papel" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d), k = fase(u, m.desce, m.desce + 1.1);
      c.save(); camera(c, u, { zoom: lerp(1.12, 1.3, k) + u * 0.01, cy: lerp(0.43, 0.87, k) });
      if (ATV.bike) cobrir(c, ATV.bike, 1.0);
      else { quarto(c, u); bicicleta(c); bag(c, u); }
      boleto(c, u);
      c.restore();
      return { letreiro: "03:08" };
    },
  },
  mensagem: {
    ambiente: "chuva",
    marcas: (d) => ({ chega: d.pal("chegou", 0.8) }),
    sons(d) { const m = this.marcas(d); return [{ t: m.chega, som: "mensagem" }, { t: m.chega + 0.02, som: "vibra-curta" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d), g = geoCel(W * 0.5, H * 0.52, W * 0.66);
      c.save(); camera(c, u, { zoom: 1.1 + u * 0.03 + 0.06 * mola((u - m.chega) / 0.25), cy: 0.5 });
      quarto(c, u, true);
      maoAtras(c, g);
      celular(c, g, (sc) => appChat(sc, u, { hora: "03:08", digitando: u > 0.15 && u < m.chega, msg: (u - m.chega) / 0.3 }), u);
      maoFrente(c, g);
      c.restore();
      return { letreiro: "03:08" };
    },
  },
  mae: {
    ambiente: "casa",
    sons: () => [{ t: 0.1, som: "porta" }],
    desenha(c, u, d) {
      c.save(); camera(c, u, { zoom: 1.04 + u * 0.02, cx: 0.55, cy: 0.55, mao: 0.7 });
      porta(c, u, fase(u, 0, 2.5));
      c.restore();
      return { letreiro: "03:09" };
    },
  },
  comprovante: {
    ambiente: "chuva",
    marcas: (d) => ({ nome: d.pal("nome", 0.25), nada: d.pal("nada", 0.95) }),
    sons(d) { const m = this.marcas(d); return [{ t: 0.15, som: "toque" }, { t: m.nome, som: "grave-leve" }, { t: m.nada, som: "grave" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d), g = geoCel(W * 0.5, H * 0.5, W * 0.62);
      const ny = g.sy + (g.sh * 650) / SH, k = fase(u, m.nome - 0.2, m.nome + 1.6);
      c.save(); camera(c, u, { zoom: lerp(1.05, 2.0, k) + u * 0.02 + 0.08 * fase(u, m.nada, m.nada + 0.8), cx: lerp(0.5, 0.52, k), cy: lerp(0.5, ny / H, k), mao: 0.8 });
      quarto(c, u, true);
      maoAtras(c, g);
      celular(c, g, (sc) => appComprovante(sc, u, { hora: "03:11", realce: fase(u, m.nome, m.nome + 0.5) }), u);
      maoFrente(c, g);
      c.restore();
      return { letreiro: "03:11" };
    },
  },
  relogio: {
    ambiente: "tique",
    marcas: (d) => ({ vira: Math.min(0.55, d.dura * 0.25) }),
    sons(d) {
      const m = this.marcas(d), s = [{ t: m.vira, som: "virada" }];
      for (let t = 0.05; t < d.dura; t += 0.5) s.push({ t: +t.toFixed(2), som: "tique" });
      return s;
    },
    desenha(c, u, d) {
      const m = this.marcas(d), k = fase(u, m.vira, m.vira + 0.45);
      c.drawImage(QUARTO_BORRADO, 0, 0); c.fillStyle = "rgba(0,0,0,0.82)"; c.fillRect(0, 0, W, H);
      c.save(); camera(c, u, { zoom: 1 + u * 0.03, mao: 0.4 });
      const de = "03:12", para = "06:00", y = H * 0.47;
      c.font = `800 250px ${FONTE}`;
      const casa = c.measureText("0").width * 1.02, dois = c.measureText(":").width * 1.1;
      let x = W / 2 - (4 * casa + dois) / 2;
      for (let i = 0; i < 5; i++) {
        const w = i === 2 ? dois : casa, troca = de[i] !== para[i], kk = troca ? fase(u, m.vira + i * 0.06, m.vira + 0.35 + i * 0.06) : 0;
        c.save(); c.beginPath(); c.rect(x - 10, y - 230, w + 20, 290); c.clip();
        const o = { tam: 250, peso: 800, alinha: "center" };
        if (kk < 1) texto(c, de[i], x + w / 2, y - kk * 280, { ...o, cor: "#f2f5f8", sombra: AZUL + "0.6)", sombraBlur: 40 });
        if (kk > 0) texto(c, para[i], x + w / 2, y + (1 - kk) * 280, { ...o, cor: "#ff5a4f", sombra: "rgba(255,80,70,0.7)", sombraBlur: 40 });
        c.restore(); x += w;
      }
      texto(c, "ATÉ AS", W / 2, y - 260, { tam: 46, peso: 700, alinha: "center", cor: "#ff5a4f", espaco: 14, alpha: k });
      const resto = 2 * 3600 + 48 * 60 - Math.floor(Math.max(0, u - m.vira));
      const hh = Math.floor(resto / 3600), mm = Math.floor((resto % 3600) / 60), ss = resto % 60;
      texto(c, `FALTAM ${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`, W / 2, y + 120, { tam: 44, peso: 500, alinha: "center", cor: "rgba(255,255,255,0.8)", fonte: MONO, espaco: 4, alpha: k });
      c.restore();
      return { letreiro: "03:12" };
    },
  },
  escolha: {
    ambiente: "silencio", entrada: "preto", trilha: "some",
    marcas: (d) => ({ segue: d.pal("segue", 0.02), curte: d.pal("curte", 0.38), meta: d.pal("dez", 0.7) }),
    sons(d) { const m = this.marcas(d); return [{ t: 0, som: "grave" }, { t: m.segue, som: "pop" }, { t: m.curte, som: "pop" }, { t: m.meta, som: "subida" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      // as duas metades: a porta da mãe (quente) e o carro do Nando (frio)
      const A = OFF[0].getContext("2d"), B = OFF[1].getContext("2d");
      for (const [cc, f] of [[A, (q) => porta(q, u + 3, 0.6)], [B, (q) => { rua(q, u + 5, { anda: 0.3 }); carro(q, W * 0.05, H * 0.8, W * 1.2, u, true); if (!ATV.nando) nandoCodigo(q, W * 0.5, H * 0.83, H * 0.4, u, true); }]]) {
        cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalCompositeOperation = "source-over"; cc.fillStyle = "#000"; cc.fillRect(0, 0, W, H); f(cc);
      }
      B.globalCompositeOperation = "color"; B.fillStyle = "rgba(40,90,170,0.65)"; B.fillRect(0, 0, W, H); B.globalCompositeOperation = "source-over";
      if (ATV.nando) { const img = ATV.nando, h = H * 0.55, w = (img.width * h) / img.height; B.drawImage(img, W / 2 - w / 2, H * 0.86 - h, w, h); B.globalCompositeOperation = "color"; B.fillStyle = "rgba(40,90,170,0.5)"; B.fillRect(0, 0, W, H); B.globalCompositeOperation = "source-over"; }
      const ka = mola((u - m.segue) / 0.3), kb = mola((u - m.curte) / 0.3);
      c.drawImage(OFF[0], W * 0.22, 0, W * 0.56, H, 0, 0, W / 2, H);
      c.drawImage(OFF[1], W * 0.22, 0, W * 0.56, H, W / 2, 0, W / 2, H);
      c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(W / 2 - 2, H * 0.06, 4, H * fase(u, 0, 0.5) * 0.88);
      return {
        faixas: 0, legendaY: 0.775, vinheta: 0.7,
        depois: (cc) => {
          cc.setTransform(1, 0, 0, 1, 0, 0);
          texto(cc, "O QUE O DAVI FAZ?", W / 2, H * 0.155, { tam: 64, peso: 900, alinha: "center", cor: "#fff", sombra: "rgba(0,0,0,0.9)", sombraBlur: 30, alpha: fase(u, 0, 0.3) });
          const lado = (x, k, icone, nome, linhas, cor, ativo) => {
            if (k <= 0) return;
            cc.save(); cc.translate(x, H * 0.33); cc.scale(k, k);
            cc.fillStyle = cor; cc.beginPath(); cc.arc(0, -40, 62, 0, 7); cc.fill();
            icone(cc);
            texto(cc, nome, 0, 105, { tam: 96, peso: 900, alinha: "center", cor: "#fff", sombra: "rgba(0,0,0,0.9)", sombraBlur: 26 });
            linhas.forEach((l, i) => texto(cc, l, 0, 175 + i * 50, { tam: 40, peso: 700, alinha: "center", cor: "rgba(255,255,255,0.92)", sombra: "rgba(0,0,0,0.95)", sombraBlur: 22 }));
            if (ativo) { cc.strokeStyle = cor; cc.lineWidth = 6; rrect(cc, -230, -130, 460, 175 + linhas.length * 50 + 10); cc.stroke(); }
            cc.restore();
          };
          const segueAtivo = u > m.segue && u < m.curte, curteAtivo = u > m.curte && u < m.meta;
          lado(W * 0.25, ka, (q) => { q.fillStyle = "#fff"; q.beginPath(); q.arc(-8, -58, 18, 0, 7); q.fill(); q.beginPath(); q.ellipse(-8, -14, 30, 20, 0, Math.PI, 0); q.fill(); q.fillRect(26, -50, 8, 30); q.fillRect(15, -39, 30, 8); },
            "SEGUE", ["ele vai atrás", "da dona", "do dinheiro"], "#2fd3a2", segueAtivo);
          lado(W * 0.75, kb, (q) => { q.fillStyle = "#fff"; q.beginPath(); q.moveTo(0, -10); q.bezierCurveTo(-55, -45, -30, -95, 0, -68); q.bezierCurveTo(30, -95, 55, -45, 0, -10); q.fill(); },
            "CURTE", ["ele faz o Pix", "e fica com", "R$ 800"], "#ff4f6d", curteAtivo);
          const km = mola((u - m.meta) / 0.35);
          if (km > 0) {
            cc.save(); cc.translate(W / 2, H * 0.635); cc.scale(km, km);
            cc.shadowColor = "rgba(0,0,0,0.7)"; cc.shadowBlur = 30; rrect(cc, -470, -80, 940, 160, 34); cc.fillStyle = "#2fd3a2"; cc.fill(); cc.shadowColor = "transparent";
            texto(cc, "+10 SEGUIDORES ATÉ AMANHÃ:", 0, -12, { tam: 44, peso: 900, alinha: "center", cor: "#04241a" });
            texto(cc, "ELE VAI ATRÁS DA DONA", 0, 46, { tam: 44, peso: 900, alinha: "center", cor: "#04241a" });
            cc.restore();
          }
        },
      };
    },
  },
  final: {
    ambiente: "fim", entrada: "preto", trilha: "fora",
    marcas: (d) => ({ l1: 0.05, l2: d.pal("verdade", 0.3), l3: d.pal("curso", 0.5), l4: d.pal("link", 0.9) }),
    sons(d) { const m = this.marcas(d); return [{ t: m.l1, som: "grave" }, { t: m.l2, som: "pop" }, { t: m.l3, som: "pop" }, { t: m.l4, som: "pop" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      c.drawImage(QUARTO_BORRADO, 0, 0); c.fillStyle = "rgba(0,0,0,0.86)"; c.fillRect(0, 0, W, H);
      chuva(c, u, 0, 0, W, H, 40, 77);
      c.fillStyle = "rgba(0,0,0,0.4)"; c.fillRect(0, 0, W, H);
      return {
        faixas: 0, legenda: false,
        depois: (cc) => {
          cc.setTransform(1, 0, 0, 1, 0, 0);
          const ap = (t0) => clamp((u - t0) / 0.35), sob = (t0) => (1 - sai((u - t0) / 0.4)) * 30;
          texto(cc, "PIX DAS 3  ·  EP. 1  ·  SÉRIE DE FICÇÃO", W / 2, H * 0.14, { tam: 28, peso: 500, alinha: "center", cor: "rgba(255,255,255,0.55)", fonte: MONO, espaco: 3, alpha: ap(0) });
          texto(cc, "DINHEIRO FÁCIL", W / 2, H * 0.27 + sob(m.l1), { tam: 96, peso: 900, alinha: "center", cor: "#fff", alpha: ap(m.l1) });
          texto(cc, "COBRA DE ALGUÉM.", W / 2, H * 0.27 + 104 + sob(m.l1), { tam: 96, peso: 900, alinha: "center", cor: "#ff5a4f", alpha: ap(m.l1) });
          texto(cc, "Dinheiro de verdade se constrói.", W / 2, H * 0.41 + sob(m.l2), { tam: 46, peso: 600, alinha: "center", cor: "rgba(255,255,255,0.88)", alpha: ap(m.l2) });
          const k3 = ap(m.l3);
          if (k3 > 0) {
            cc.save(); cc.globalAlpha = k3; cc.translate(0, sob(m.l3));
            rrect(cc, W * 0.08, H * 0.47, W * 0.84, 300, 36); cc.fillStyle = "rgba(255,255,255,0.96)"; cc.fill();
            texto(cc, "CURSO", W / 2, H * 0.47 + 78, { tam: 34, peso: 700, alinha: "center", cor: "#0b7a5b", espaco: 10 });
            texto(cc, "NÃO PERCA MAIS TEMPO", W / 2, H * 0.47 + 160, { tam: 70, peso: 900, alinha: "center", cor: "#0c1015" });
            texto(cc, "INVESTIMENTOS + MENTORIA", W / 2, H * 0.47 + 240, { tam: 40, peso: 700, alinha: "center", cor: "#3b4652", espaco: 2 });
            cc.restore();
          }
          const k4 = ap(m.l4);
          if (k4 > 0) {
            const b = Math.sin(u * 6) * 8;
            rrect(cc, W / 2 - 230, H * 0.675, 460, 110, 55); cc.fillStyle = `rgba(47,211,162,${k4})`; cc.fill();
            texto(cc, "LINK NA BIO", W / 2, H * 0.675 + 74, { tam: 54, peso: 900, alinha: "center", cor: "#04241a", alpha: k4 });
            cc.save(); cc.globalAlpha = k4; cc.strokeStyle = "#2fd3a2"; cc.lineWidth = 8; cc.lineCap = "round"; cc.beginPath();
            cc.moveTo(W / 2, H * 0.67 - 14 + b * 0.5); cc.lineTo(W / 2, H * 0.67 - 52 + b * 0.5); cc.moveTo(W / 2 - 20, H * 0.67 - 34 + b * 0.5); cc.lineTo(W / 2, H * 0.67 - 52 + b * 0.5); cc.lineTo(W / 2 + 20, H * 0.67 - 34 + b * 0.5); cc.stroke(); cc.restore();
          }
        },
      };
    },
  },
};
