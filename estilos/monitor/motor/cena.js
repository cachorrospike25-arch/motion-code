// Monitor: anúncio em motion design passando num monitor vertical numa mesa escura, filmado com o celular.
// Duas camadas desenhadas no mesmo quadro:
//   TELA: o anúncio (1080 x 1920), cenas cinéticas tiradas do campo "tela" de cada ato, palavras sincronizadas com a fala
//   SALA: parede e mesa escuras, monitor em perspectiva (a tela entra em fatias verticais), teclado com luz, a cor da tela
//         vazando na parede e na mesa, câmera na mão, grão, vinheta e a legenda "POV" fixa no topo.
// Contrato do núcleo: iniciar(tempo) uma vez, quadro(t) por quadro, canvas #c. eventos() lista os sons sincronizados.

const W = 1080, H = 1920; // saída e tela têm o mesmo tamanho lógico
const COR = { noite: "#0d0e11", creme: "#f3efe8", laranja: "#d97757", laranja2: "#f0b48f", tinta: "#16130f", apagado: "#8a8f99",
  verde: "#5fbf8a", vermelho: "#e0604a", cinza: "#1b1d23", vivo: "#e8623a" };
const F = (px, peso = 900) => `${peso} ${px}px "Inter Display", Inter, sans-serif`;
const FT = (px, peso = 600) => `${peso} ${px}px Inter, sans-serif`;
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const salto = (x) => { x = clamp(x); return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); }; // passa um pouco e volta
const lerp = (a, b, k) => a + (b - a) * k;
let AGORA = 0, tempo, c, ctx, tela, T, sala, mini, mctx, grao = [], TW = {};
const tw = (k) => (TW[k] ?? 1);

// ---------- utilidades ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ruido(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function suave(t, f, sem) { // ruído suave (soma de senos com fases fixas) para a câmera na mão
  let v = 0; for (let k = 1; k <= 3; k++) v += Math.sin(t * f * k * 1.37 + sem * 9.1 + k * 2.3) / k; return v / 1.8;
}
function palavrasNoTempo(fala, texto) { // cada palavra ganha um instante, proporcional ao tamanho, dentro da fala
  const ps = (texto || fala?.texto || "").split(/[ \t\n]+/).filter(Boolean);
  if (!fala) return ps.map((p) => ({ p, t: -1 }));
  const pesos = ps.map((p) => p.length + 2), soma = pesos.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ps.map((p, i) => { const t = fala.t0 + ((fala.t1 - fala.t0) * acc * 0.97) / soma; acc += pesos[i]; return { p, t }; });
}
const limpa = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9$%]/g, "");
function quandoFala(ato, palavra) { // instante em que uma palavra é dita no ato (ou o início da fala)
  const ws = palavrasNoTempo(ato.fala); const alvo = limpa(palavra.split(/\s+/)[0]);
  const w = ws.find((x) => limpa(x.p) === alvo) || ws.find((x) => limpa(x.p).startsWith(alvo));
  return w ? w.t : (ato.fala ? ato.fala.t0 : ato.t0);
}
function fundoDe(ato) { return ato.tela?.fundo || "escuro"; }
function corTexto(f) { return f === "creme" ? COR.tinta : f === "laranja" ? COR.tinta : COR.creme; }
function corDestaque(f) { return f === "laranja" ? COR.creme : COR.laranja; }

// ---------- TELA: o anúncio ----------
function fundo(g, f, t) {
  if (f === "laranja") { g.fillStyle = COR.vivo; g.fillRect(0, 0, W, H); const r = g.createRadialGradient(W * 0.5, H * 0.35, 50, W * 0.5, H * 0.45, H * 0.8); r.addColorStop(0, "rgba(255,190,140,.28)"); r.addColorStop(1, "rgba(110,25,10,.35)"); g.fillStyle = r; g.fillRect(0, 0, W, H); return; }
  if (f === "creme") { g.fillStyle = COR.creme; g.fillRect(0, 0, W, H); return; }
  g.fillStyle = COR.noite; g.fillRect(0, 0, W, H);
  const x = W * (0.5 + 0.25 * Math.sin(t * 0.6)), y = H * (0.42 + 0.08 * Math.cos(t * 0.45));
  const r = g.createRadialGradient(x, y, 20, x, y, H * 0.6); r.addColorStop(0, "rgba(217,119,87,.28)"); r.addColorStop(1, "rgba(217,119,87,0)");
  g.fillStyle = r; g.fillRect(0, 0, W, H);
}
function marca(g, f) { // @ no canto da tela, como nas referências
  g.save(); g.globalAlpha = 0.7; const cor = f === "escuro" ? COR.creme : COR.tinta;
  g.strokeStyle = cor; g.lineWidth = 3; rr(g, W - 330, 70, 34, 34, 10); g.stroke(); g.beginPath(); g.arc(W - 313, 87, 8, 0, 7); g.stroke();
  g.fillStyle = cor; g.beginPath(); g.arc(W - 303, 78, 2.5, 0, 7); g.fill();
  g.font = FT(24, 600); g.textBaseline = "middle"; g.fillText("@fora_do_roteiroai", W - 286, 88); g.restore();
}
function linhasDe(g, palavras, larg, px) { // quebra respeitando \n
  g.font = F(px); const linhas = [[]];
  for (const w of palavras) {
    if (w.p === "\\n") { linhas.push([]); continue; }
    const l = linhas[linhas.length - 1], tenta = [...l.map((x) => x.p), w.p].join(" ");
    if (l.length && g.measureText(tenta).width > larg) linhas.push([w]); else l.push(w);
  }
  return linhas.filter((l) => l.length);
}
// texto cinético: cada palavra entra (pulo de escala) no instante em que é dita; destaques na cor de destaque
function cinetico(g, ato, t, { texto, cy = H * 0.46, px = 150, larg = W - 140, destaque = [], fundoCor, alinhar = "centro", sempre = false, altMax = H * 0.42 }) {
  const ws = palavrasNoTempo(ato.fala, texto).map((w) => ({ ...w, p: w.p }));
  if (texto && !ato.fala) ws.forEach((w, i) => (w.t = ato.t0 + 0.15 + i * 0.12));
  let tam = px, linhas;
  for (;;) { linhas = linhasDe(g, ws, larg, tam); g.font = F(tam); const maior = Math.max(...linhas.map((l) => g.measureText(l.map((x) => x.p).join(" ")).width)); if ((maior <= larg && linhas.length * tam * 1.02 < altMax) || tam < 50) break; tam -= 6; }
  const alt = tam * 1.0, y0 = cy - (linhas.length * alt) / 2 + alt / 2;
  const dst = destaque.map(limpa);
  g.textBaseline = "middle";
  linhas.forEach((l, li) => {
    g.font = F(tam); const larguras = l.map((w) => g.measureText(w.p).width), esp = g.measureText(" ").width;
    const total = larguras.reduce((a, b) => a + b, 0) + esp * (l.length - 1);
    let x = alinhar === "esq" ? 70 : (W - total) / 2; const y = y0 + li * alt;
    l.forEach((w, i) => {
      const k = sempre ? 1 : clamp((t - w.t) / 0.22);
      if (k > 0) {
        const e = salto(k), dest = dst.includes(limpa(w.p));
        g.save(); g.translate(x + larguras[i] / 2, y + (1 - ease(k)) * 30); g.scale(0.55 + 0.45 * e, 0.55 + 0.45 * e); g.globalAlpha = clamp(k * 2);
        g.fillStyle = dest ? corDestaque(fundoCor) : corTexto(fundoCor); g.font = F(tam); g.textAlign = "center"; g.fillText(w.p, 0, 0); g.restore();
      }
      x += larguras[i] + esp;
    });
  });
  return { y0, alt, linhas: linhas.length };
}

// ---- celular com a interface do curso ----
function celular(g, cx, cy, esc, ang, desenha) {
  const w = 430, h = 880;
  g.save(); g.translate(cx, cy); g.rotate(ang); g.scale(esc, esc);
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 60; g.shadowOffsetY = 30;
  g.fillStyle = "#050506"; rr(g, -w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 64); g.fill(); g.shadowColor = "transparent";
  g.strokeStyle = "#3a3d45"; g.lineWidth = 3; rr(g, -w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 64); g.stroke();
  g.save(); rr(g, -w / 2, -h / 2, w, h, 50); g.clip(); g.fillStyle = COR.noite; g.fillRect(-w / 2, -h / 2, w, h);
  g.translate(-w / 2, -h / 2); desenha(g, w, h); g.restore();
  g.fillStyle = "#050506"; rr(g, -60, -h / 2 + 10, 120, 30, 15); g.fill(); // ilha
  g.restore();
}
function topoApp(g, w, titulo) {
  g.fillStyle = COR.creme; g.font = FT(20, 600); g.textBaseline = "middle"; g.fillText("9:41", 34, 30);
  g.strokeStyle = COR.creme; g.lineWidth = 2.5; g.beginPath(); g.arc(46, 92, 16, 0, 7); g.stroke();
  g.strokeStyle = COR.laranja; g.beginPath(); g.moveTo(46, 92); g.lineTo(46, 82); g.moveTo(46, 92); g.lineTo(53, 96); g.stroke();
  g.fillStyle = COR.creme; g.font = F(24, 800); g.fillText(titulo, 72, 93);
}
const APPS = {
  extrato(g, w, h, k, ato) { // extrato com saídas que descem
    topoApp(g, w, "Extrato");
    const itens = [["Aluguel", "−1.150,00"], ["Mercado", "−612,40"], ["Delivery", "−389,90"], ["Assinaturas", "−154,70"], ["Cartão", "−1.240,00"], ["Uber", "−211,30"], ["Farmácia", "−96,80"], ["Delivery", "−142,60"], ["Lojinha", "−320,00"]];
    g.fillStyle = COR.apagado; g.font = FT(18, 500); g.fillText("Saldo do mês", 34, 160);
    const saldo = lerp(1200, -190, ease(k)); g.fillStyle = saldo < 0 ? COR.vermelho : COR.creme; g.font = F(54, 900);
    g.fillText((saldo < 0 ? "−R$ " : "R$ ") + Math.abs(Math.round(saldo)).toLocaleString("pt-BR"), 34, 210);
    itens.forEach(([n, v], i) => {
      const e = clamp(k * 10 - i * 0.9); if (e <= 0) return; const y = 280 + i * 66;
      g.globalAlpha = e; g.fillStyle = "#17181c"; rr(g, 22, y, w - 44, 56, 14); g.fill();
      g.fillStyle = COR.creme; g.font = FT(20, 600); g.fillText(n, 40, y + 28); g.fillStyle = COR.vermelho; g.textAlign = "right"; g.fillText(v, w - 40, y + 28); g.textAlign = "left"; g.globalAlpha = 1;
    });
  },
  trilha(g, w, h, k, ato) { // os 7 dias com cadeado; o dia de hoje abre
    topoApp(g, w, "Sua jornada");
    g.fillStyle = "#000"; rr(g, 22, 140, w - 44, 230, 22); g.fill();
    g.fillStyle = COR.laranja; g.beginPath(); g.moveTo(w / 2 - 22, 225); g.lineTo(w / 2 - 22, 285); g.lineTo(w / 2 + 28, 255); g.fill();
    g.fillStyle = COR.apagado; g.font = FT(17, 500); g.fillText("Dia 1 · Para onde o seu dinheiro vai", 40, 395);
    const hoje = ato.tela?.abre || 2;
    for (let i = 0; i < 7; i++) {
      const col = i % 4, lin = Math.floor(i / 4), x = 22 + col * ((w - 44 - 30) / 4 + 10), y = 440 + lin * 140, cw = (w - 44 - 30) / 4;
      const e = clamp(k * 8 - i * 0.6); if (e <= 0) continue;
      const aberto = i < hoje - 1 || (i === hoje - 1 && k > 0.6);
      g.globalAlpha = e; g.fillStyle = aberto ? "#1f2a22" : "#17181c"; rr(g, x, y, cw, 120, 18); g.fill();
      g.strokeStyle = i === hoje - 1 ? COR.laranja : "#2a2c33"; g.lineWidth = 3; rr(g, x, y, cw, 120, 18); g.stroke();
      g.fillStyle = aberto ? COR.verde : COR.creme; g.font = F(34, 900); g.textAlign = "center"; g.fillText(aberto ? "✓" : String(i + 1), x + cw / 2, y + 48);
      g.fillStyle = COR.apagado; g.font = FT(15, 500); g.fillText(aberto ? "aberto" : "trancado", x + cw / 2, y + 92); g.textAlign = "left"; g.globalAlpha = 1;
    }
    g.fillStyle = COR.creme; g.font = FT(19, 600); g.fillText("Dia " + (hoje + 1) + " abre em", 34, 760);
    const s = Math.max(0, 22000 - (AGORA - ato.t0)), hh = String(Math.floor(s / 3600)).padStart(2, "0"), mm = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), ss = String(Math.floor(s % 60)).padStart(2, "0");
    g.fillStyle = COR.laranja; g.font = F(48, 900); g.fillText(`${hh}h ${mm}min ${ss}s`, 34, 812);
  },
  planilha(g, w, h, k) {
    topoApp(g, w, "Planilha da jornada");
    const abas = ["Mês", "Dívidas", "Reserva", "Carteira"];
    abas.forEach((a, i) => { g.fillStyle = i === 2 ? COR.laranja : "#17181c"; rr(g, 22 + i * 98, 140, 90, 40, 12); g.fill(); g.fillStyle = i === 2 ? COR.tinta : COR.creme; g.font = FT(16, 600); g.textAlign = "center"; g.fillText(a, 67 + i * 98, 161); g.textAlign = "left"; });
    const linhas = [["Degrau 1 · 1 mês", "R$ 2.575"], ["Degrau 2 · 3 meses", "R$ 7.725"], ["Degrau 3 · 6 meses", "R$ 15.450"]];
    linhas.forEach(([a, b], i) => { const e = clamp(k * 5 - i); if (e <= 0) return; const y = 220 + i * 120; g.globalAlpha = e;
      g.fillStyle = "#17181c"; rr(g, 22, y, w - 44, 100, 18); g.fill(); g.fillStyle = COR.creme; g.font = FT(19, 600); g.fillText(a, 42, y + 32);
      g.fillStyle = "#2a2c33"; rr(g, 42, y + 58, w - 84, 16, 8); g.fill(); g.fillStyle = COR.laranja; rr(g, 42, y + 58, (w - 84) * clamp(e) * [1, 0.6, 0.3][i], 16, 8); g.fill();
      g.fillStyle = COR.laranja2; g.textAlign = "right"; g.fillText(b, w - 42, y + 32); g.textAlign = "left"; g.globalAlpha = 1; });
    const e = clamp(k * 3 - 1.8); g.globalAlpha = e; g.fillStyle = COR.verde; g.font = F(30, 900); g.fillText("Reserva montada ✓", 34, 640); g.globalAlpha = 1;
  },
  carteira(g, w, h, k) { // rosca da carteira + linha do plano de 10 anos
    topoApp(g, w, "Sua carteira");
    const fatias = [["Tesouro", 0.4, COR.laranja], ["CDB/LCI", 0.25, COR.laranja2], ["Ações", 0.2, COR.creme], ["FIIs", 0.15, COR.verde]];
    let a0 = -Math.PI / 2; const cx = w / 2, cy = 320, r = 150, tot = ease(k);
    fatias.forEach(([n, p, cor]) => { const a1 = a0 + p * Math.PI * 2 * tot; g.strokeStyle = cor; g.lineWidth = 56; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); a0 = a1 + 0.0001; });
    g.fillStyle = COR.creme; g.font = F(40, 900); g.textAlign = "center"; g.fillText("4 partes", cx, cy - 6); g.fillStyle = COR.apagado; g.font = FT(17, 500); g.fillText("um plano simples", cx, cy + 30); g.textAlign = "left";
    fatias.forEach(([n, p, cor], i) => { g.fillStyle = cor; g.beginPath(); g.arc(46 + (i % 2) * 190, 540 + Math.floor(i / 2) * 46, 9, 0, 7); g.fill(); g.fillStyle = COR.creme; g.font = FT(19, 600); g.fillText(n, 64 + (i % 2) * 190, 541 + Math.floor(i / 2) * 46); });
    g.strokeStyle = COR.laranja; g.lineWidth = 5; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40; if (u > ease(k)) break; const x = 34 + u * (w - 68), y = 820 - Math.pow(u, 1.8) * 160; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = COR.apagado; g.font = FT(15, 500); g.fillText("plano de 10 anos · simulação", 34, 850);
  },
};

// ---- cenas ----
const CENAS = {
  frase(g, ato, t) { const tl = ato.tela || {}; cinetico(g, ato, t, { texto: tl.texto, px: (tl.tamanho || 160) * 1.35, destaque: tl.destaque || [], fundoCor: fundoDe(ato), cy: tl.cy || H * 0.46 }); },
  celular(g, ato, t) {
    const tl = ato.tela || {}, u = t - ato.t0, d = ato.t1 - ato.t0, k = clamp(u / Math.max(1, d * 0.8));
    const r = cinetico(g, ato, t, { texto: tl.texto, px: tl.tamanho || 140, cy: tl.textoY || 360, larg: W - 120, altMax: 400, destaque: tl.destaque || [], fundoCor: fundoDe(ato) });
    const ent = ease(u / 0.6);
    celular(g, W / 2 + (tl.lado || 0) * 120, 1240 + (1 - ent) * 600 + Math.sin(t * 1.6) * 10, 1.4 * (0.9 + 0.1 * ent), (tl.inclina ?? -0.06) + Math.sin(t * 1.1) * 0.025, (gg, w, h) => APPS[tl.app || "trilha"](gg, w, h, k, ato));
  },
  chips(g, ato, t) {
    const tl = ato.tela || {}, f = fundoDe(ato);
    if (tl.titulo) cinetico(g, ato, t, { texto: tl.titulo, px: tl.tamanho || 170, cy: tl.tituloY || 600, destaque: tl.destaque || [], fundoCor: f, sempre: !!tl.tituloFixo });
    const itens = tl.itens || [];
    g.font = F(100, 900);
    let y = tl.y || 1000; const linhas = [[]];
    for (const it of itens) { const l = linhas[linhas.length - 1]; const larg = l.reduce((a, x) => a + g.measureText(x).width + 136, 0) + g.measureText(it).width + 110; if (l.length && larg > W - 100) linhas.push([it]); else l.push(it); }
    linhas.forEach((l, li) => {
      g.font = F(100, 900); const ls = l.map((x) => g.measureText(x).width + 110), tot = ls.reduce((a, b) => a + b, 0) + 26 * (l.length - 1); let x = (W - tot) / 2;
      l.forEach((it, i) => {
        const t0 = tl.sincronizar === false ? ato.t0 + 0.3 + itens.indexOf(it) * (tl.passo || 0.25) : quandoFala(ato, it);
        const k = clamp((t - t0) / 0.25);
        if (k > 0) { const e = salto(k); g.save(); g.translate(x + ls[i] / 2, y + li * 190); g.rotate((ruido(itens.indexOf(it)) - 0.5) * 0.08); g.scale(e, e);
          g.fillStyle = f === "laranja" ? COR.noite : f === "creme" ? COR.noite : COR.laranja; rr(g, -ls[i] / 2, -78, ls[i], 156, 78); g.fill();
          g.fillStyle = f === "escuro" ? COR.tinta : COR.creme; g.font = F(100, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(it, 0, 6); g.restore(); }
        x += ls[i] + 26;
      });
    });
  },
  cadeado(g, ato, t) {
    const tl = ato.tela || {}, f = fundoDe(ato), abre = tl.abre ? quandoFala(ato, tl.abre) : ato.t1 + 9, u = t - ato.t0;
    const ka = clamp((t - abre) / 0.35), cx = W / 2, cy = 760, esc = 1.6 * salto(u / 0.5);
    g.save(); g.translate(cx, cy); g.scale(esc, esc);
    if (ka > 0) { g.globalAlpha = 1 - ka; g.strokeStyle = COR.laranja2; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r0 = 150 + ka * 40, r1 = r0 + 30 + ka * 60; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1; }
    g.strokeStyle = f === "escuro" ? COR.creme : COR.tinta; g.lineWidth = 26; g.lineCap = "round";
    g.save(); g.translate(48, -20); g.rotate(-ka * 0.5); g.translate(-48, -ka * 46); g.beginPath(); g.moveTo(-48, -20); g.lineTo(-48, -70); g.arc(0, -70, 48, Math.PI, 0); g.lineTo(48, -20); g.stroke(); g.restore();
    g.fillStyle = COR.laranja; if (f === "laranja") g.fillStyle = COR.noite; rr(g, -95, -30, 190, 160, 30); g.fill();
    g.fillStyle = f === "laranja" ? COR.laranja : COR.noite; g.beginPath(); g.arc(0, 35, 18, 0, 7); g.fill(); g.fillRect(-7, 40, 14, 40);
    g.restore();
    if (tl.conta) { g.fillStyle = corTexto(f); g.globalAlpha = 0.8; g.font = FT(46, 600); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(tl.conta, W / 2, 1080);
      const s = (tl.segundos ?? 6 * 3600 + 12 * 60 + 40) - u, hh = String(Math.floor(s / 3600)).padStart(2, "0"), mm = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), ss = String(Math.max(0, Math.floor(s % 60))).padStart(2, "0");
      g.globalAlpha = 1; g.fillStyle = corDestaque(f); g.font = F(110, 900); g.fillText(`${hh}:${mm}:${ss}`, W / 2, 1190); g.textAlign = "left"; }
    if (tl.texto) cinetico(g, ato, t, { texto: tl.texto, px: tl.tamanho || 150, cy: tl.conta ? 1480 : 1300, destaque: tl.destaque || [], fundoCor: f });
  },
  relogio(g, ato, t) {
    const tl = ato.tela || {}, f = fundoDe(ato), u = t - ato.t0, cx = W / 2, cy = 720, r = 250 * salto(u / 0.5);
    const hora = tl.hora ?? 7, gira = clamp((t - quandoFala(ato, tl.gira || "sete")) / 0.8), min = lerp(-1.2, 0, ease(gira));
    g.strokeStyle = corTexto(f); g.lineWidth = 22; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); g.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); g.stroke(); }
    const ah = ((hora + min / 12) / 12) * 6.283 - Math.PI / 2, am = min * 6.283 - Math.PI / 2;
    g.lineCap = "round"; g.lineWidth = 20; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ah) * r * 0.5, cy + Math.sin(ah) * r * 0.5); g.stroke();
    g.strokeStyle = COR.laranja; g.lineWidth = 14; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(am) * r * 0.75, cy + Math.sin(am) * r * 0.75); g.stroke();
    g.fillStyle = COR.laranja; g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fill();
    if (tl.texto) cinetico(g, ato, t, { texto: tl.texto, px: tl.tamanho || 140, cy: 1330, destaque: tl.destaque || [], fundoCor: f });
  },
  barras(g, ato, t) {
    const tl = ato.tela || {}, f = fundoDe(ato), u = t - ato.t0;
    if (tl.titulo) cinetico(g, ato, t, { texto: tl.titulo, px: tl.tamanho || 150, cy: 400, destaque: tl.destaque || [], fundoCor: f });
    (tl.itens || []).forEach(([nome, v, cor], i) => {
      const t0 = quandoFala(ato, nome), k = ease((t - t0) / 0.8), y = 820 + i * 330;
      g.fillStyle = corTexto(f); g.font = F(84, 900); g.textBaseline = "alphabetic"; g.fillText(nome, 70, y);
      g.fillStyle = f === "escuro" ? "#22242a" : "rgba(0,0,0,.12)"; rr(g, 70, y + 40, W - 140, 140, 30); g.fill();
      g.fillStyle = cor === "apagado" ? COR.apagado : COR.laranja; rr(g, 70, y + 40, Math.max(0.001, (W - 140) * v * k), 140, 30); g.fill();
    });
    if (tl.nota) { g.fillStyle = corTexto(f); g.globalAlpha = 0.6; g.font = FT(30, 500); g.textAlign = "center"; g.fillText(tl.nota, W / 2, 1600); g.textAlign = "left"; g.globalAlpha = 1; }
  },
  preco(g, ato, t) {
    const tl = ato.tela || {}, f = fundoDe(ato), td = quandoFala(ato, tl.palavraDe || "de"), tp = quandoFala(ato, tl.palavraPor || "por");
    g.textAlign = "center"; g.textBaseline = "middle";
    const kd = clamp((t - td) / 0.25); if (kd > 0) { g.globalAlpha = kd; g.fillStyle = corTexto(f); g.font = F(150, 800); g.fillText(tl.de || "R$ 497", W / 2, 620);
      const ks = ease((t - td - 0.5) / 0.35); g.strokeStyle = COR.vermelho; g.lineWidth = 16; g.beginPath(); g.moveTo(W / 2 - 320, 630); g.lineTo(W / 2 - 320 + 640 * ks, 630 - 40 * ks); g.stroke(); g.globalAlpha = 1; }
    const kp = clamp((t - tp) / 0.3); if (kp > 0) { const e = salto(kp); g.save(); g.translate(W / 2, 900); g.scale(e, e); g.fillStyle = corDestaque(f); g.font = F(330, 900); const lp = g.measureText(tl.por || "R$ 297").width; if (lp > W - 160) g.scale((W - 160) / lp, (W - 160) / lp); g.fillText(tl.por || "R$ 297", 0, 0); g.restore();
      g.globalAlpha = kp; g.fillStyle = corTexto(f); g.font = F(110, 800); g.fillText(tl.sub || "no Pix", W / 2, 1140); g.globalAlpha = 1; }
    if (tl.texto) cinetico(g, ato, t, { texto: tl.texto, px: 80, cy: 1350, fundoCor: f, sempre: true });
    g.textAlign = "left";
  },
  fim(g, ato, t) {
    const f = fundoDe(ato), u = t - ato.t0, e = salto(u / 0.6), tl = ato.tela || {};
    g.save(); g.translate(W / 2, 640); g.scale(e, e);
    g.strokeStyle = corTexto(f); g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
    g.strokeStyle = f === "laranja" ? COR.noite : COR.laranja; g.lineCap = "round"; g.lineWidth = 24; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.moveTo(0, 0); g.lineTo(48, 28); g.stroke(); g.restore();
    g.textAlign = "center"; g.textBaseline = "middle";
    const k1 = ease((u - 0.25) / 0.4); g.globalAlpha = k1; g.fillStyle = corTexto(f); g.font = F(150, 900); g.fillText("Não Perca", W / 2, 920 + (1 - k1) * 40); g.fillText("Mais Tempo", W / 2, 1070 + (1 - k1) * 40);
    const k2 = salto((t - quandoFala(ato, tl.botao || "direct")) / 0.3); if (k2 > 0.01) { g.globalAlpha = 1; g.save(); g.translate(W / 2, 1300); g.scale(k2, k2); g.fillStyle = f === "laranja" ? COR.noite : COR.laranja; rr(g, -400, -85, 800, 170, 85); g.fill(); g.fillStyle = f === "laranja" ? COR.creme : COR.tinta; g.font = F(80, 900); g.fillText(tl.cta || "Chama no direct", 0, 4); g.restore(); }
    const k3 = ease((u - 1.0) / 0.5); g.globalAlpha = k3 * 0.9; g.fillStyle = corTexto(f); g.font = FT(56, 700); g.fillText("@fora_do_roteiroai", W / 2, 1490);
    g.globalAlpha = k3 * 0.55; g.font = FT(26, 500); g.fillText("Conteúdo educacional. Não é recomendação de investimento.", W / 2, 1720);
    g.globalAlpha = 1; g.textAlign = "left";
  },
};

function desenharTela(t) {
  const atos = tempo.atos; let i = atos.findIndex((a) => t < a.t1); if (i < 0) i = atos.length - 1;
  const ato = atos[i], u = t - ato.t0, f = fundoDe(ato);
  AGORA = t; T.save();
  fundo(T, f, t);
  // entrada de cada ato: soco de zoom + leve deslize (o corte das referências)
  const k = clamp(u / 0.32), z = (ato.entrada === "suave" ? 1.04 : 1.14) - (ato.entrada === "suave" ? 0.04 : 0.14) * ease(k);
  T.translate(W / 2 + (1 - ease(k)) * (ato.entrada === "suave" ? 0 : 60), H / 2); T.scale(z, z); T.translate(-W / 2, -H / 2);
  (CENAS[ato.cena] || CENAS.frase)(T, ato, t);
  T.restore();
  if (ato.cena !== "fim") marca(T, f);
  if (u < 0.08 && i > 0 && ato.entrada !== "suave") { T.fillStyle = `rgba(255,255,255,${0.35 * (1 - u / 0.08)})`; T.fillRect(0, 0, W, H); } // flash do corte
  const fimT = tempo.total; if (t > fimT - 0.9) { T.fillStyle = `rgba(0,0,0,${ease((t - (fimT - 0.9)) / 0.9) * 0.85})`; T.fillRect(0, 0, W, H); } // a tela apaga no fim
}

// ---------- SALA: monitor numa mesa escura ----------
const PW = 1200, PH = 2134; // placa um pouco maior que a saída, para a câmera andar
// cantos da tela do monitor na placa (o lado esquerdo está mais perto: mais alto)
const Q = { tl: [190, 230], tr: [1010, 318], br: [1006, 1560], bl: [186, 1676] };
function desenharSala() {
  sala = document.createElement("canvas"); sala.width = PW; sala.height = PH; const g = sala.getContext("2d");
  // parede: quase preta, um calor vermelho no alto, mais escura nas bordas
  let gr = g.createLinearGradient(0, 0, 0, PH); gr.addColorStop(0, "#120a09"); gr.addColorStop(0.55, "#0b0707"); gr.addColorStop(1, "#050404");
  g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  // mesa: começa em y=1660, mais clara perto do monitor
  gr = g.createLinearGradient(0, 1725, 0, PH); gr.addColorStop(0, "#0d0a0a"); gr.addColorStop(1, "#030303"); g.fillStyle = gr; g.fillRect(0, 1735, PW, PH - 1735);
  g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(0, 1735, PW, 3);
  // pé do monitor
  g.fillStyle = "#0a0a0b"; g.beginPath(); g.moveTo(545, 1630); g.lineTo(650, 1620); g.lineTo(655, 1745); g.lineTo(545, 1755); g.fill();
  g.fillStyle = "#101012"; g.beginPath(); g.ellipse(600, 1752, 250, 30, -0.03, 0, 7); g.fill();
  // moldura do monitor (um pouco além da tela)
  const o = 16; g.fillStyle = "#08080a"; g.beginPath(); g.moveTo(Q.tl[0] - o, Q.tl[1] - o); g.lineTo(Q.tr[0] + o * 0.8, Q.tr[1] - o * 0.8); g.lineTo(Q.br[0] + o * 0.8, Q.br[1] + o * 0.8); g.lineTo(Q.bl[0] - o, Q.bl[1] + o); g.closePath(); g.fill();
  g.strokeStyle = "rgba(255,255,255,.07)"; g.lineWidth = 2; g.stroke();
  // lateral do monitor (espessura vista de lado, à direita)
  g.fillStyle = "#050506"; g.beginPath(); g.moveTo(Q.tr[0] + o * 0.8, Q.tr[1] - o * 0.8); g.lineTo(Q.tr[0] + 30, Q.tr[1] + 10); g.lineTo(Q.br[0] + 30, Q.br[1] - 6); g.lineTo(Q.br[0] + o * 0.8, Q.br[1] + o * 0.8); g.fill();
  // teclado em perspectiva, no primeiro plano (desfocado), com luz laranja nas teclas
  const tec = document.createElement("canvas"); tec.width = PW; tec.height = PH; const k = tec.getContext("2d");
  const teclado = (y0, y1, xl0, xr0, xl1, xr1) => { // trapézio: linha de cima (y0) e de baixo (y1)
    k.fillStyle = "#0b0b0d"; k.beginPath(); k.moveTo(xl0, y0); k.lineTo(xr0, y0); k.lineTo(xr1, y1); k.lineTo(xl1, y1); k.fill();
    const linhas = 6, cols = 15;
    for (let r = 0; r < linhas; r++) for (let cI = 0; cI < cols; cI++) {
      const v0 = (r + 0.12) / linhas, v1 = (r + 0.88) / linhas, u0 = (cI + 0.1) / cols, u1 = (cI + 0.9) / cols;
      const P = (u, v) => { const y = lerp(y0, y1, v), xl = lerp(xl0, xl1, v), xr = lerp(xr0, xr1, v); return [lerp(xl, xr, u), y]; };
      const a = P(u0, v0), b = P(u1, v0), cc = P(u1, v1), d = P(u0, v1);
      k.fillStyle = "#16161a"; k.beginPath(); k.moveTo(...a); k.lineTo(...b); k.lineTo(...cc); k.lineTo(...d); k.fill();
      const luz = 0.35 + 0.65 * ruido(r * 31 + cI); k.strokeStyle = `rgba(232,110,70,${0.95 * luz})`; k.lineWidth = 4; k.stroke();
    }
  };
  teclado(1835, 2150, 110, 1030, -90, 1250);
  // mouse à direita
  k.fillStyle = "#0e0e11"; k.beginPath(); k.ellipse(1130, 1900, 50, 78, -0.25, 0, 7); k.fill();
  // caneca à esquerda, no escuro
    g.filter = "blur(7px)"; g.drawImage(tec, 0, 0); g.filter = "none";
  // luz da tela que fica parada (o brilho que varia com a cor da tela é desenhado em cada quadro)
  return g;
}
function telaEmPerspectiva(g, ox, oy) { // tela entra no quadrilátero Q em fatias verticais (perspectiva de giro em torno do eixo vertical)
  const hL = Q.bl[1] - Q.tl[1], hR = Q.br[1] - Q.tr[1], N = 216, sw = W / N;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N;
    const s = (u) => (u * hR) / ((1 - u) * hL + u * hR); // posição projetada ao longo da borda
    const a = s(u0), b = s(u1);
    const xt0 = lerp(Q.tl[0], Q.tr[0], a), xt1 = lerp(Q.tl[0], Q.tr[0], b), yt = lerp(Q.tl[1], Q.tr[1], (a + b) / 2), yb = lerp(Q.bl[1], Q.br[1], (a + b) / 2);
    g.drawImage(tela, i * sw, 0, sw, H, ox + xt0, oy + yt, xt1 - xt0 + 0.6, yb - yt);
  }
}

function legenda(g, texto, alfa) { // "POV: ..." fixo no topo, branco com sombra, como as legendas do Instagram
  g.save(); g.globalAlpha = alfa; g.textAlign = "center"; g.textBaseline = "middle"; g.font = FT(48, 700);
  const linhas = []; let l = "";
  for (const p of texto.split(" ")) { const tenta = l ? l + " " + p : p; if (g.measureText(tenta).width > W - 140 && l) { linhas.push(l); l = p; } else l = tenta; } linhas.push(l);
  linhas.forEach((ln, i) => { const y = 150 + i * 60; g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 14; g.lineWidth = 6; g.strokeStyle = "rgba(0,0,0,.55)"; g.strokeText(ln, W / 2, y); g.fillStyle = "#fff"; g.fillText(ln, W / 2, y); });
  g.restore();
}

function iniciar(tp) {
  tempo = tp; TW = window.TWEAKS || {};
  c = document.getElementById("c"); c.width = W; c.height = H; ctx = c.getContext("2d");
  tela = document.createElement("canvas"); tela.width = W; tela.height = H; T = tela.getContext("2d");
  mini = document.createElement("canvas"); mini.width = 27; mini.height = 48; mctx = mini.getContext("2d", { willReadFrequently: true });
  desenharSala();
  for (let i = 0; i < 4; i++) { // grão: 4 ladrilhos sorteados
    const gc = document.createElement("canvas"); gc.width = 256; gc.height = 256; const gx = gc.getContext("2d"), im = gx.createImageData(256, 256);
    for (let p = 0; p < im.data.length; p += 4) { const v = Math.random() * 255; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 22; }
    gx.putImageData(im, 0, 0); grao.push(gc);
  }
  return document.fonts.load(F(100)).then(() => document.fonts.load(FT(40, 700)));
}

function quadro(t) {
  desenharTela(t);
  if (tempo.cheio) { // modo cheio: o anúncio ocupa o vídeo inteiro, sem a sala em volta
    ctx.drawImage(tela, 0, 0);
    const gi = grao[Math.floor(t * 24) % 4]; ctx.save(); ctx.globalAlpha = 0.5 * tw("grao"); ctx.globalCompositeOperation = "overlay";
    const ox = Math.floor(ruido(Math.floor(t * 24)) * 256), oy = Math.floor(ruido(Math.floor(t * 24) + 7) * 256);
    for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(gi, x, y); ctx.restore();
    if (t > tempo.total - 0.35) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (tempo.total - 0.35)) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
    return;
  }
  // cor média da tela: luz que vaza na sala
  mctx.drawImage(tela, 0, 0, 27, 48); const d = mctx.getImageData(0, 0, 27, 48).data; let r = 0, gg = 0, b = 0;
  for (let p = 0; p < d.length; p += 4) { r += d[p]; gg += d[p + 1]; b += d[p + 2]; } const n = d.length / 4; r /= n; gg /= n; b /= n;
  const lum = (0.3 * r + 0.59 * gg + 0.11 * b) / 255;
  // câmera na mão: deriva lenta, tremor fino, empurrão lento ao longo do vídeo
  const z = (1.0 + 0.045 * clamp(t / tempo.total)) * (tw("zoom") || 1), dx = suave(t, 0.35, 1) * 16 + suave(t, 2.1, 4) * 2.5, dy = suave(t, 0.3, 2) * 14 + suave(t, 2.4, 5) * 2.5, rot = suave(t, 0.25, 3) * 0.008;
  ctx.save(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2 + dx, H / 2 + dy); ctx.rotate(rot); ctx.scale(z * (W / PW) * 1.06, z * (W / PW) * 1.06); ctx.translate(-PW / 2, -PH / 2 + 70);
  ctx.drawImage(sala, 0, 0);
  // halo: a tela borrada e grande atrás do monitor + luz na mesa e na parede
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.filter = "blur(60px)"; ctx.globalAlpha = 0.4 * tw("brilho");
  ctx.drawImage(tela, Q.tl[0] - 90, Q.tl[1] - 70, Q.tr[0] - Q.tl[0] + 180, Q.bl[1] - Q.tl[1] + 160); ctx.filter = "none";
  const cor = (a) => `rgba(${r | 0},${gg | 0},${b | 0},${a})`;
  let gr = ctx.createRadialGradient(600, 1700, 30, 600, 1760, 700); gr.addColorStop(0, cor(0.55 * tw("brilho"))); gr.addColorStop(1, cor(0));
  ctx.fillStyle = gr; ctx.fillRect(0, 1725, PW, PH - 1725);
  gr = ctx.createRadialGradient(595, 1050, 500, 595, 1050, 1000); gr.addColorStop(0, cor(0.12 * tw("brilho"))); gr.addColorStop(1, cor(0)); ctx.fillStyle = gr; ctx.fillRect(0, 0, PW, 1650);
  ctx.restore();
  // a tela em si, um pouco menos contrastada (luz da sala no vidro), com reflexo diagonal
  telaEmPerspectiva(ctx, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.moveTo(...Q.tl); ctx.lineTo(...Q.tr); ctx.lineTo(...Q.br); ctx.lineTo(...Q.bl); ctx.closePath(); ctx.clip();
  gr = ctx.createLinearGradient(Q.tl[0], Q.tl[1], Q.br[0], Q.br[1]); gr.addColorStop(0, "rgba(255,255,255,.07)"); gr.addColorStop(0.45, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,.05)"); gr.addColorStop(1, "rgba(0,0,0,.18)");
  ctx.fillStyle = gr; ctx.fillRect(0, 0, PW, PH); ctx.restore();
  // reflexo da tela na mesa (borrado, de cabeça para baixo, bem fraco)
  ctx.save(); ctx.globalAlpha = 0.12 * tw("brilho"); ctx.filter = "blur(18px)"; ctx.translate(0, 1735 * 2 + 60); ctx.scale(1, -0.3);
  ctx.drawImage(tela, Q.tl[0], 1735 - 500, Q.tr[0] - Q.tl[0], 600); ctx.restore();
  ctx.restore();
  // luz do teclado reage um pouco à tela clara
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},${0.05 * lum})`; ctx.fillRect(0, 1500, W, 420); ctx.restore();
  // vinheta e grão
  let v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.72); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${0.78 * tw("vinheta")})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const gi = grao[Math.floor(t * 24) % 4]; ctx.save(); ctx.globalAlpha = tw("grao"); ctx.globalCompositeOperation = "overlay";
  const ox = Math.floor(ruido(Math.floor(t * 24)) * 256), oy = Math.floor(ruido(Math.floor(t * 24) + 7) * 256);
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(gi, x, y); ctx.restore();
  // legenda POV fixa
  if (tempo.pov) legenda(ctx, tempo.pov, 1 - clamp((t - (tempo.total - 0.6)) / 0.6));
  // fade final total
  if (t > tempo.total - 0.35) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - (tempo.total - 0.35)) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
}

function eventos() { // sons sincronizados: chicote em cada corte, estalo em cada chip, clique de cadeado, caixa no preço
  const ev = [];
  tempo.atos.forEach((a, i) => {
    if (i > 0) ev.push({ t: a.t0, som: a.entrada === "suave" ? "sopro" : "chicote" });
    const tl = a.tela || {};
    if (a.cena === "chips") (tl.itens || []).forEach((it, j) => ev.push({ t: tl.sincronizar === false ? a.t0 + 0.3 + j * (tl.passo || 0.25) : quandoFala(a, it), som: "estalo" }));
    if (a.cena === "cadeado" && tl.abre) ev.push({ t: quandoFala(a, tl.abre), som: "abre" });
    if (a.cena === "preco") { ev.push({ t: quandoFala(a, tl.palavraDe || "de") + 0.5, som: "risco" }); ev.push({ t: quandoFala(a, tl.palavraPor || "por"), som: "caixa" }); }
    if (a.cena === "relogio") ev.push({ t: quandoFala(a, tl.gira || "sete"), som: "tique" });
    if (a.cena === "fim") ev.push({ t: quandoFala(a, tl.botao || "direct"), som: "estalo" });
  });
  return ev;
}
