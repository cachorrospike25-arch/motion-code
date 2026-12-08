// Vila Acesa: atos desenhados a partir do roteiro. O ato diz em `tela` o cômodo, o foco da câmera,
// quem está em cena (`gente`) e o que a faísca desenha em luz (`luz`), cada peça com o seu tempo.
// Carregado depois de comodos.js; o quadro() chama historia() quando o ato não tem ACAO própria.
// Primeira série: a Rita do brigadeiro (episódios 002 a 005).
//
// tela: {
//   comodo: "salao", foco: 0.5,                       // cômodo e ponto (0 a 1 na largura) onde a câmera centra
//   gente: [{ quem: "rita", dx: -120, k: 0.6, gesto: "enrola", vira: 1, entra: 0 }],
//   luz:   [{ tipo: "pote", dx: 150, dy: -40, em: 0.8, de: 1492, para: 1912 }, ...]
// }
// dx/dy em unidades do mundo a partir do foco (na parede do fundo); `em` = segundos depois do começo da fala.
// No 9:16 cabem ~500 unidades de largura: manter tudo entre dx −230 e +230.

const ELENCO = {
  rita: { pele: COR.pele[3], cabelo: "cacho", roupa: "#c94a3a", saia: "#5a3a4a", avental: true, seed: 41 },
  duda: { pele: COR.pele[1], cabelo: "liso", roupa: "#8a5a9a", calca: "#2a3a5a", seed: 42 },
  professora: { pele: COR.pele[0], cabelo: "coque", roupa: "#5a7ab8", saia: "#3a4a6a", oculos: true, seed: 43 },
  cliente: { pele: COR.pele[2], cabelo: "curto", roupa: "#3f7a5a", calca: "#4a3a2a", seed: 44 },
};
const GESTO = { // braços (esquerdo, direito) e cabeça de cada gesto
  parada: { b: (q) => [0.25 + Math.sin(q * 1.5) * 0.05, -0.25 - Math.sin(q * 1.5 + 1) * 0.05] },
  mexe: { b: (q) => [0.3, -1.5 - Math.sin(q * 5) * 0.35] },
  enrola: { b: (q) => [1.3 + Math.sin(q * 7) * 0.25, -1.3 - Math.sin(q * 7 + 1.4) * 0.25], c: (q) => 0.18 + Math.sin(q * 2) * 0.03 },
  cansada: { b: (q) => [1.1 + Math.sin(q * 2.5) * 0.15, -1.1 - Math.sin(q * 2.5 + 1.4) * 0.15], c: (q) => 0.32 + Math.sin(q * 0.9) * 0.08 },
  aponta: { b: (q) => [0.3, -2.3 + Math.sin(q * 3) * 0.08] },
  acena: { b: (q) => [0.25, -2.7 + Math.sin(q * 9) * 0.35] },
  segura: { b: (q) => [1.5, -1.5 + Math.sin(q * 2) * 0.05] },
  festa: { b: (q) => [2.6 + Math.sin(q * 8) * 0.25, -2.6 - Math.sin(q * 8 + 1) * 0.25], c: (q) => Math.sin(q * 6) * 0.12 },
};

function ancora(a) {
  const g = caixaQ(COMODO[comodoAto(a)]), foco = a.tela.foco == null ? 0.5 : a.tela.foco;
  return { g, x: g.x + g.w * foco, y: g.by + g.bh * 0.36 };
}

function historia(c, u, d, a) {
  const T = a.tela, A = ancora(a), f0 = a.fala ? a.fala.t0 - a.t0 : 0.6;
  for (const p of T.gente || []) {
    const [, py, ps] = noChao(A.g, 0.5, p.k == null ? 0.62 : p.k);
    const chega = p.entra == null ? 1 : seg(u, f0 + p.entra, f0 + p.entra + 1.4); // entra andando pela lateral
    const x = A.x + p.dx + (1 - chega) * (p.dx < 0 ? -420 : 420);
    const G = GESTO[chega < 1 ? "parada" : p.gesto || "parada"];
    pessoa(c, x, py, ps * (p.escala || 1), { ...ELENCO[p.quem], vira: chega < 1 ? (p.dx < 0 ? 1 : -1) : p.vira || 1, anda: chega > 0 && chega < 1, bracos: G.b, cabeca: G.c }, u);
  }
  for (const L of T.luz || []) LUZ[L.tipo](c, A.x + (L.dx || 0), A.y + (L.dy || 0), u - f0 - (L.em == null ? 0.8 : L.em), L, u);
  const pos = (q) => [A.x + 205 + Math.cos(q * 1.4) * 22, A.y - 245 + Math.sin(q * 2) * 16]; // no canto de cima à direita: as peças de luz ficam fora de dx > 130 com dy < −200
  if (u > 0.3) { rastro(c, pos, u); faisca(c, ...pos(u), 0.62, u); }
}

// ---------- o que a faísca desenha (v = segundos desde o começo da peça; < 0 ainda não apareceu) ----------
function neonTexto(c, txt, x, y, tam, k, cor = COR.neon) {
  if (k <= 0) return;
  c.save(); c.globalAlpha = Math.min(1, k * 1.4); c.translate(x, y); c.scale(lerp(0.85, 1, k), lerp(0.85, 1, k));
  c.font = `bold ${tam}px Georgia, "DejaVu Serif", serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowColor = "rgba(255,110,60,0.95)"; c.shadowBlur = 22; c.lineJoin = "round";
  c.strokeStyle = cor; c.lineWidth = tam * 0.12; c.strokeText(txt, 0, 0);
  c.shadowBlur = 0; c.fillStyle = "#ffe8d6"; c.fillText(txt, 0, 0);
  c.restore();
}
const reais = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
const retangulo = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function brigadeiro(c, x, y, r, k, torto = 0, t = 0) {
  if (k <= 0) return;
  const tw2 = torto ? Math.sin(t * 3 + x) * 0.25 : 0;
  c.save(); c.translate(x, y); c.rotate(torto * 0.5 + tw2); c.scale(1, torto ? 0.7 : 1);
  neon(c, circ(0, 0, r, 18), k, Math.max(3, r * 0.22));
  if (k >= 1) for (let i = 0; i < 4; i++) { c.fillStyle = "#ffe8d6"; c.fillRect(Math.cos(i * 1.7) * r * 0.45 - 1.5, Math.sin(i * 2.3) * r * 0.45 - 1.5, 3, 3); }
  c.restore();
}
const LUZ = {
  texto(c, x, y, v, L) { neonTexto(c, L.txt, x, y, L.tam || 52, seg(v, 0, 0.6)); },
  pote(c, x, y, v, L, t) { // o caixa da Rita: pote de vidro que enche até a meta de R$ 2.000
    const k = seg(v, 0, 0.8); if (k <= 0) return;
    const w = 120, h = 170, meta = L.meta || 2000, sobe = seg(v, 1.0, 2.4), val = lerp(L.de, L.para == null ? L.de : L.para, sobe);
    neon(c, [[x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2]], k, 6);
    neon(c, [[x - w / 2 - 12, y - h / 2 - 14], [x + w / 2 + 12, y - h / 2 - 14]], seg(v, 0.5, 0.9), 6);
    if (k >= 1) {
      const n = Math.min(1, val / meta), hh = (h - 12) * n;
      c.save(); c.fillStyle = "rgba(255,140,80,0.55)"; c.shadowColor = "rgba(255,110,60,0.9)"; c.shadowBlur = 18;
      c.fillRect(x - w / 2 + 6, y + h / 2 - 6 - hh + Math.sin(t * 3) * 2, w - 12, hh); c.restore();
      neonTexto(c, reais(val), x, y + h / 2 + 46, 40, 1);
      neonTexto(c, "de " + reais(meta), x, y + h / 2 + 84, 24, 1);
      if (sobe > 0 && sobe < 1) brilhinhos(c, x, y - h / 2, t, 8, 90);
    }
  },
  conta(c, x, y, v, L) { // caderno com a conta escrita linha a linha
    const k = seg(v, 0, 0.7); if (k <= 0) return;
    const w = 220, h = 70 + L.linhas.length * 56;
    neon(c, retangulo(x - w / 2, y - h / 2, w, h), k, 6, true);
    neon(c, [[x - w / 2 + 26, y - h / 2], [x - w / 2 + 26, y + h / 2]], k, 3);
    L.linhas.forEach((ln, i) => neonTexto(c, ln, x + 14, y - h / 2 + 62 + i * 56, 38, seg(v, 0.6 + i * 0.7, 1.1 + i * 0.7)));
    if (L.linhas.length > 1) neon(c, [[x - w / 2 + 40, y - h / 2 + 62 + (L.linhas.length - 1.5) * 56], [x + w / 2 - 20, y - h / 2 + 62 + (L.linhas.length - 1.5) * 56]], seg(v, 0.5 + (L.linhas.length - 1) * 0.7, 0.8 + (L.linhas.length - 1) * 0.7), 3);
  },
  relogio(c, x, y, v, L, t) {
    const k = seg(v, 0, 0.8); if (k <= 0) return;
    neon(c, circ(x, y, 70), k, 6);
    if (k >= 1) {
      const gira = (L.corre || 1) * t * 1.6;
      neon(c, [[x, y], [x + Math.sin(gira) * 52, y - Math.cos(gira) * 52]], 1, 5);
      neon(c, [[x, y], [x + Math.sin(gira / 12) * 34, y - Math.cos(gira / 12) * 34]], 1, 6);
      neonTexto(c, L.hora, x, y + 112, 40, seg(v, 0.8, 1.3));
    }
  },
  caixas(c, x, y, v, L) { // caixinhas de encomenda empilhando, uma por vez
    const n = L.n || 6;
    for (let i = 0; i < n; i++) {
      const col = i % 3, lin = Math.floor(i / 3), bx = x - 110 + col * 76, by = y + 60 - lin * 56, k = seg(v, i * 0.3, i * 0.3 + 0.5);
      neon(c, retangulo(bx - 32, by - 24, 64, 48), k, 5, true);
      if (k >= 1) neon(c, [[bx, by - 24], [bx, by + 24]], 1, 3);
    }
    if (L.txt) neonTexto(c, L.txt, x - 34, y + 140, 40, seg(v, n * 0.3, n * 0.3 + 0.5));
  },
  brigadeiros(c, x, y, v, L, t) { // fileiras de brigadeiros; os tortos tremem
    const n = L.n || 12, cols = L.cols || 6, tortos = new Set(L.tortos || []);
    for (let i = 0; i < n; i++) {
      const bx = x - (cols - 1) * 33 + (i % cols) * 66, by = y + Math.floor(i / cols) * 62;
      brigadeiro(c, bx, by, 22, seg(v, i * 0.08, i * 0.08 + 0.4), tortos.has(i) && v > (L.tortam || 1.4) ? 1 : 0, t);
    }
    if (L.txt) neonTexto(c, L.txt, x, y + Math.ceil(n / cols) * 62 + 30, 38, seg(v, n * 0.08 + 0.3, n * 0.08 + 0.8));
  },
  etiqueta(c, x, y, v, L) { // etiqueta de preço pendurada, com o valor
    const k = seg(v, 0, 0.6); if (k <= 0) return;
    const w = Math.max(140, L.txt.length * 26);
    neon(c, [[x - w / 2, y - 34], [x + w / 2 - 24, y - 34], [x + w / 2, y], [x + w / 2 - 24, y + 34], [x - w / 2, y + 34]], k, 5, true);
    neon(c, [[x - w / 2, y], [x - w / 2 - 40, y - 50]], k, 3);
    neonTexto(c, L.txt, x - 8, y + 2, 40, seg(v, 0.4, 0.9));
    if (L.risca && v > L.risca) { neon(c, [[x - w / 2 + 10, y + 16], [x + w / 2 - 20, y - 14]], seg(v, L.risca, L.risca + 0.4), 5); if (L.novo) neonTexto(c, L.novo, x, y + 72, 44, seg(v, L.risca + 0.3, L.risca + 0.8)); }
  },
  opcoes(c, x, y, v, L, t) { // a pergunta do episódio: dois cartões, 1 e 2, piscando alternados
    [[L.a, L.sa, -1], [L.b, L.sb, 1]].forEach(([txt, sub, lado], i) => {
      const k = seg(v, i * 0.5, i * 0.5 + 0.7), cx = x + lado * 112, pulso = 1 + 0.04 * Math.max(0, Math.sin(t * 3 + i * Math.PI));
      if (k <= 0) return;
      c.save(); c.translate(cx, y); c.scale(pulso, pulso);
      neon(c, retangulo(-100, -92, 200, 184), k, 6, true);
      neonTexto(c, String(i + 1), 0, -42, 64, seg(v, i * 0.5 + 0.4, i * 0.5 + 0.9));
      neonTexto(c, txt, 0, 26, 30, seg(v, i * 0.5 + 0.6, i * 0.5 + 1.1));
      if (sub) neonTexto(c, sub, 0, 64, 22, seg(v, i * 0.5 + 0.8, i * 0.5 + 1.3));
      c.restore();
    });
  },
  barraca(c, x, y, v, L, t) { // a barraca de feira (ou a barraquinha própria, com placa): toldo listrado, mesa e brigadeiros
    const k = seg(v, 0, 0.9); if (k <= 0) return;
    const w = 420, top = y - 150;
    neon(c, [[x - w / 2, top + 70], [x - w / 2 + 20, top], [x + w / 2 - 20, top], [x + w / 2, top + 70]], k, 6);
    const n = 7, zig = [...Array(n * 2 + 1)].map((_, i) => [x - w / 2 + (i * w) / (n * 2), top + 70 + (i % 2) * 34]);
    neon(c, zig, seg(v, 0.5, 1.2), 5);
    neon(c, [[x - w / 2 + 20, top + 104], [x - w / 2 + 20, y + 180]], seg(v, 0.7, 1.2), 5);
    neon(c, [[x + w / 2 - 20, top + 104], [x + w / 2 - 20, y + 180]], seg(v, 0.7, 1.2), 5);
    neon(c, [[x - w / 2 - 10, y + 100], [x + w / 2 + 10, y + 100]], seg(v, 0.9, 1.3), 7);
    for (let i = 0; i < (L.n || 9); i++) brigadeiro(c, x - 160 + (i % 9) * 40, y + 78 - Math.floor(i / 9) * 30, 15, seg(v, 1.1 + i * 0.05, 1.4 + i * 0.05));
    if (L.placa) { neon(c, retangulo(x - 170, top - 92, 340, 72), seg(v, 1.2, 1.7), 5, true); neonTexto(c, L.placa, x, top - 56, 34, seg(v, 1.6, 2.1)); }
  },
  coracoes(c, x, y, v, L, t) {
    if (v <= 0) return;
    for (let i = 0; i < (L.n || 5); i++) {
      const q = ((v * 0.5 + i / (L.n || 5)) % 1), hx = x + Math.sin(i * 2.1 + q * 4) * 60, hy = y - q * 260, s = 16 * (1 - q * 0.4);
      c.save(); c.globalAlpha = 1 - q;
      neon(c, [[hx, hy + s], [hx - s * 1.4, hy - s * 0.2], [hx - s * 0.8, hy - s * 1.1], [hx, hy - s * 0.5], [hx + s * 0.8, hy - s * 1.1], [hx + s * 1.4, hy - s * 0.2], [hx, hy + s]], 1, 4);
      c.restore();
    }
    if (L.txt) neonTexto(c, L.txt, x, y + 60, 40, seg(v, 0.4, 0.9));
  },
  confete(c, x, y, v, L, t) {
    if (v <= 0) return;
    for (let i = 0; i < 26; i++) {
      const r = rng(500 + i), q = Math.min(1, v * 0.6 + r() * 0.2), a = r() * Math.PI * 2, dist = 120 + r() * 160;
      c.fillStyle = ["#ff7a4a", "#ffe8d6", "#f2c94b", "#ff9a6a"][i % 4]; c.save(); c.globalAlpha = 1 - q * 0.6;
      c.translate(x + Math.cos(a) * dist * q, y + Math.sin(a) * dist * q + q * q * 120); c.rotate(t * 4 + i); c.fillRect(-5, -3, 10, 6); c.restore();
    }
  },
  lista(c, x, y, v, L) { // nomes em luz, um embaixo do outro
    L.itens.forEach((it, i) => neonTexto(c, it, x, y + i * 54, L.tam || 32, seg(v, i * 0.45, i * 0.45 + 0.6)));
  },
  caminho(c, x, y, v, L) { // a trilha da temporada: pontos ligados, cada um com um rótulo
    const n = L.marcos.length, w = 360;
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + (i * w) / (n - 1), py = y + (i % 2 ? -40 : 40), k = seg(v, i * 0.5, i * 0.5 + 0.5);
      if (i > 0) { const qx = x - w / 2 + ((i - 1) * w) / (n - 1), qy = y + ((i - 1) % 2 ? -40 : 40); neon(c, [[qx, qy], [px, py]], k, 4); }
      neon(c, circ(px, py, 12, 12), k, 5);
      neonTexto(c, L.marcos[i], px, py + (i % 2 ? -46 : 50), 26, seg(v, i * 0.5 + 0.3, i * 0.5 + 0.8));
    }
  },
  icones(c, x, y, v, L) { // os próximos personagens: bolo de pote, chave inglesa, agulha e linha
    const des = {
      bolo: (cx, cy, k) => { neon(c, retangulo(cx - 34, cy - 30, 68, 70), k, 5, true); neon(c, [[cx - 40, cy - 30], [cx + 40, cy - 30]], k, 6); neon(c, [[cx - 34, cy], [cx + 34, cy]], k, 3); brigadeiro(c, cx, cy - 46, 12, k); },
      chave: (cx, cy, k) => { neon(c, [[cx - 40, cy + 40], [cx + 22, cy - 22]], k, 9); neon(c, circ(cx + 30, cy - 30, 20, 14, 0.6), k, 6); },
      agulha: (cx, cy, k) => { neon(c, [[cx - 10, cy + 46], [cx + 14, cy - 44]], k, 4); neon(c, elipse(cx + 13, cy - 36, 4, 7, 10), k, 3); neon(c, [[cx + 14, cy - 36], [cx + 40, cy - 10], [cx + 10, cy + 20], [cx + 44, cy + 44]], seg(k, 0.4, 1), 3); },
    };
    L.itens.forEach(([ic, nome], i) => {
      const cx = x + (i - (L.itens.length - 1) / 2) * 150, k = seg(v, i * 0.5, i * 0.5 + 0.7);
      des[ic](cx, y, k); neonTexto(c, `${i + 1}. ${nome}`, cx, y + 92, 28, seg(v, i * 0.5 + 0.4, i * 0.5 + 0.9));
    });
  },
};
