// Aula: abertura de aula para canal sem rosto. Fundo escuro, tipografia cinética, janela de app que a câmera percorre,
// lista que se marca, contador, legenda palavra por palavra. Tudo sai do campo "tela" de cada ato no roteiro.json.
// Palco lógico de 1920 x 1080 (16:9 e 1:1) ou 1080 x 1920 (9:16, layout próprio em cada cena). Carregado depois de nucleo/2d/base.js. iniciar(tempo) uma vez, quadro(t) por quadro.

const COR = { fundo: "#0d0e11", grade: "#1b1d23", texto: "#f3efe8", apagado: "#8a8f99", acento: "#d97757", acento2: "#f0b48f",
  janela: "#17181c", barra: "#202227", linha: "#2c2f36", cartao: "#1f2126", verde: "#5fbf8a" };
const FONTE = '"Avenir Next", "Helvetica Neue", Inter, sans-serif', MONO = '"SF Mono", Menlo, "JetBrains Mono", monospace';
const ENTRA = 0.45; // duração do corte de entrada de cada ato (chicote + zoom)
let S, OX, OY, PW = 1920, PH = 1080, CX = 960, CY = 540, VERT = false; // palco lógico e centro do conteúdo

const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const salto = (x) => { x = clamp(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }; // passa um pouco e volta
const fonte = (px, peso = 600, f = FONTE) => `${peso} ${px}px ${f}`;
function arred(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function palavrasNoTempo(fala) { // cada palavra ganha um instante, proporcional ao tamanho, dentro da fala
  if (!fala) return [];
  const ps = fala.texto.split(/\s+/), pesos = ps.map((p) => p.length + 2), soma = pesos.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ps.map((p, i) => { const t = fala.t0 + ((fala.t1 - fala.t0) * acc) / soma; acc += pesos[i]; return { p, t }; });
}

function quebrar(texto, larg, px, peso) {
  ctx.font = fonte(px, peso);
  const linhas = [[]];
  for (const p of texto.split(/\s+/)) {
    const l = linhas[linhas.length - 1], tenta = [...l, p].join(" ");
    if (l.length && ctx.measureText(tenta).width > larg) linhas.push([p]); else l.push(p);
  }
  return linhas;
}
const limpa = (p) => p.toLowerCase().replace(/[^\p{L}\p{N}.]/gu, "").replace(/\.+$/, ""); // ponto no fim não conta ("método." = "método"); no meio fica ("2.0")

// ---------- cenas: cada uma recebe (tela, u = tempo no ato, fim, ato) e desenha no palco lógico (PW x PH, centro CX, CY) ----------
const CENAS = {
  titulo(d, u) { // título letra por letra; quebra em linhas (e encolhe) quando não cabe na largura do palco
    const maxw = PW - (VERT ? 140 : 200), partes = d.texto.split("\n").map((p) => p.trim().split(/\s+/).join(" ")); // "\n" força a quebra
    const texto = partes.join(" ");
    let px = d.tamanho || 150;
    ctx.font = fonte(px, 800);
    while (px > 40 && Math.max(...texto.split(" ").map((p) => ctx.measureText(p).width)) > maxw) ctx.font = fonte((px -= 6), 800);
    const linhas = partes.flatMap((p) => quebrar(p, maxw, px, 800).map((l) => l.join(" "))), alt = px * 1.04;
    const base0 = CY + 20 - ((linhas.length - 1) * alt) / 2, baseN = base0 + (linhas.length - 1) * alt;
    if (d.selo) {
      const k = salto((u - 0.15) / 0.5);
      ctx.save(); ctx.globalAlpha = clamp(k); ctx.font = fonte(30, 700, MONO);
      const w = ctx.measureText(d.selo).width + 44;
      ctx.translate(CX, base0 - px * 0.8 - 110); ctx.scale(k, k);
      arred(-w / 2, -28, w, 56, 28); ctx.fillStyle = "rgba(217,119,87,0.16)"; ctx.fill();
      ctx.strokeStyle = COR.acento; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = COR.acento2; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(d.selo, 0, 2);
      ctx.restore();
    }
    const dest = d.destaque ? texto.indexOf(d.destaque) : -1;
    let g = 0, largN = 0; // g: índice da letra no texto inteiro (espaço entre linhas conta 1)
    ctx.font = fonte(px, 800);
    linhas.forEach((linha, li) => {
      const larg = ctx.measureText(linha).width; largN = larg;
      let x = CX - larg / 2;
      [...linha].forEach((l) => {
        const i = g++, k = salto((u - 0.3 - i * 0.035) / 0.5), w = ctx.measureText(l).width;
        const acento = dest >= 0 && i >= dest && i < dest + d.destaque.length;
        ctx.save(); ctx.globalAlpha = clamp(k * 1.4);
        ctx.translate(x + w / 2, base0 + li * alt + (1 - k) * 90); ctx.rotate((1 - k) * 0.25);
        ctx.fillStyle = acento ? COR.acento : COR.texto; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        ctx.fillText(l, 0, 0); ctx.restore();
        x += w;
      });
      g++;
    });
    const s = seg(u, 0.9, 1.5);
    ctx.fillStyle = COR.acento; ctx.fillRect(CX - (largN / 2) * s, baseN + 40, largN * s, 10);
    if (d.sub) {
      const k = seg(u, 1.2, 1.7), sp = VERT ? 46 : 44;
      ctx.globalAlpha = k; ctx.font = fonte(sp, 500); ctx.fillStyle = COR.apagado; ctx.textAlign = "center";
      quebrar(d.sub, maxw, sp, 500).forEach((l, j) => ctx.fillText(l.join(" "), CX, baseN + 140 + j * sp * 1.3 + (1 - k) * 20));
      ctx.globalAlpha = 1;
    }
  },

  frase(d, u, fim, a) { // a frase da tela entra palavra por palavra no ritmo da fala; destaques ganham marca-texto
    const px = d.tamanho || (VERT ? 104 : 96), linhas = quebrar(d.texto, VERT ? PW - 140 : 1500, px, 800), alt = px * 1.22;
    const tempos = palavrasNoTempo(a.fala), dest = new Set((d.destaque || []).map(limpa));
    let prox = 0; // casa as palavras da tela com as da fala em ordem, para palavra repetida ("o", "de") não pular para a primeira vez
    const ritmo = (p, i) => {
      const k = tempos.findIndex((w, j) => j >= prox && limpa(w.p) === limpa(p));
      if (k < 0) return 0.2 + i * 0.12;
      prox = k + 1; return tempos[k].t - a.t0;
    };
    let n = 0, y = CY - ((linhas.length - 1) * alt) / 2;
    ctx.font = fonte(px, 800); ctx.textBaseline = "middle";
    for (const l of linhas) {
      const larg = ctx.measureText(l.join(" ")).width, esp = ctx.measureText(" ").width;
      let x = CX - larg / 2;
      for (const p of l) {
        const t0 = Math.max(0.1, ritmo(p, n) - 0.12), k = salto((u - t0) / 0.32), w = ctx.measureText(p).width;
        const marca = dest.has(limpa(p));
        if (marca) {
          const m = seg(u, t0 + 0.15, t0 + 0.45);
          ctx.fillStyle = COR.acento; ctx.globalAlpha = 0.9;
          ctx.fillRect(x - 10, y - alt * 0.42, (w + 20) * m, alt * 0.84); ctx.globalAlpha = 1;
        }
        ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(x + w / 2, y + (1 - k) * 40); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        ctx.fillStyle = marca && u > t0 + 0.3 ? COR.fundo : COR.texto; ctx.textAlign = "center"; ctx.fillText(p, 0, 0); ctx.restore();
        x += w + esp; n++;
      }
      y += alt;
    }
  },

  janela(d, u, fim) { // janela de app desenhada; a câmera vai até a área de "foco" e os cartões entram um por um
    const X = 260, Y = 150, Wj = 1400, Hj = 780, lat = 300, dir = 360;
    ctx.save(); if (VERT) { ctx.translate(CX, CY); ctx.scale((PW - 80) / Wj, (PW - 80) / Wj); ctx.translate(-960, -540); }
    const k = salto(u / 0.6);
    ctx.save(); ctx.globalAlpha = clamp(k * 1.3); ctx.translate(960, 540); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.translate(-960, -540);
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 60; arred(X, Y, Wj, Hj, 22); ctx.fillStyle = COR.janela; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = COR.linha; ctx.lineWidth = 2; ctx.stroke();
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { ctx.beginPath(); ctx.arc(X + 34 + i * 26, Y + 30, 8, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.font = fonte(22, 600); ctx.fillStyle = COR.apagado; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(d.titulo || "Claude Code", X + Wj / 2, Y + 30);
    const semDir = !(d.cartoes || []).length && (d.linhas || []).length > 0; // tabela sem cartões: ocupa a largura toda, letra maior
    ctx.fillStyle = COR.barra; ctx.fillRect(X, Y + 60, lat, Hj - 60); if (!semDir) ctx.fillRect(X + Wj - dir, Y + 60, dir, Hj - 60);
    ctx.fillStyle = COR.linha; ctx.fillRect(X, Y + 60, Wj, 2);
    ctx.textAlign = "left"; ctx.font = fonte(22, 600);
    (d.lateral || []).forEach((it, i) => {
      const s = seg(u, 0.4 + i * 0.08, 0.7 + i * 0.08), yy = Y + 110 + i * 54;
      ctx.globalAlpha = s; if (i === (d.ativo ?? 0)) { arred(X + 16, yy - 22, lat - 32, 44, 10); ctx.fillStyle = COR.linha; ctx.fill(); }
      ctx.fillStyle = it.startsWith("  ") ? COR.apagado : COR.texto; ctx.fillText(it.trim(), X + (it.startsWith("  ") ? 64 : 36), yy);
    });
    ctx.globalAlpha = 1;
    const cx = X + lat + 40, cw = Wj - lat - (semDir ? 0 : dir) - 80, RH = semDir ? 72 : 62, RF = semDir ? 30 : 24;
    (d.chat || []).forEach((m, i) => {
      const s = seg(u, 0.7 + i * 0.35, 1.0 + i * 0.35), eu = i % 2 === 0, yy = Y + 110 + i * 120;
      const linhas = quebrar(m, cw - 120, 22, 500);
      const bw = Math.min(cw - 60, Math.max(...linhas.map((l) => ctx.measureText(l.join(" ")).width)) + 44), bh = linhas.length * 30 + 28;
      const bx = eu ? cx + cw - bw : cx;
      ctx.globalAlpha = s; arred(bx, yy + (1 - s) * 20, bw, bh, 16); ctx.fillStyle = eu ? COR.linha : "transparent"; ctx.fill();
      ctx.fillStyle = COR.texto; ctx.font = fonte(22, 500);
      linhas.forEach((l, j) => ctx.fillText(l.join(" "), bx + 22, yy + (1 - s) * 20 + 30 + j * 30));
    });
    ctx.globalAlpha = 1;
    // "linhas": tabela no meio da janela (extrato, planilha): [rótulo, valor] entrando uma a uma; "total" fecha em negrito
    const L = d.linhas || [];
    L.forEach((ln, i) => {
      const t0 = (d.linhasEm ?? 0.7) + i * (d.linhasPasso ?? 0.35), s = salto((u - t0) / 0.35), yy = Y + 92 + i * RH;
      ctx.save(); ctx.globalAlpha = clamp(s * 1.3); ctx.translate(0, (1 - s) * 16);
      if (i % 2 === 0) { arred(cx, yy, cw, RH - 6, 10); ctx.fillStyle = COR.barra; ctx.fill(); }
      ctx.textBaseline = "middle"; ctx.font = fonte(RF, 500); ctx.fillStyle = COR.texto; ctx.textAlign = "left"; ctx.fillText(ln[0], cx + 24, yy + (RH - 6) / 2);
      ctx.textAlign = "right"; ctx.font = fonte(RF, 700); ctx.fillStyle = String(ln[1]).trim().startsWith("−") ? COR.acento2 : COR.texto;
      ctx.fillText(ln[1], cx + cw - 24, yy + (RH - 6) / 2); ctx.restore();
    });
    if (d.total) {
      const t0 = (d.linhasEm ?? 0.7) + L.length * (d.linhasPasso ?? 0.35) + 0.2, s = salto((u - t0) / 0.4), yy = Y + 92 + L.length * RH + 14;
      ctx.save(); ctx.globalAlpha = clamp(s * 1.3); ctx.fillStyle = COR.acento; ctx.fillRect(cx, yy, cw * s, 3);
      ctx.textBaseline = "middle"; ctx.font = fonte(RF + 6, 800); ctx.textAlign = "left"; ctx.fillStyle = COR.texto; ctx.fillText(d.total[0], cx + 24, yy + 44);
      ctx.textAlign = "right"; ctx.fillStyle = COR.acento; ctx.fillText(d.total[1], cx + cw - 24, yy + 44); ctx.restore();
    }
    ctx.textAlign = "left";
    if (!L.length) { arred(cx, Y + Hj - 100, cw, 64, 18); ctx.strokeStyle = COR.linha; ctx.stroke();
      ctx.fillStyle = COR.apagado; ctx.font = fonte(22, 500); ctx.fillText("Pergunte qualquer coisa...", cx + 24, Y + Hj - 68); }
    const xd = X + Wj - dir + 20;
    (d.cartoes || []).forEach((c, i) => {
      const t0 = c.em ?? 1.0 + i * 0.7, s = salto((u - t0) / 0.45), yy = Y + 90 + i * 170;
      ctx.save(); ctx.globalAlpha = clamp(s * 1.3); ctx.translate((1 - s) * 80, 0);
      arred(xd, yy, dir - 40, 150, 16); ctx.fillStyle = COR.cartao; ctx.fill();
      ctx.strokeStyle = u > t0 + 0.2 && u < t0 + 1.4 ? COR.acento : COR.linha; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = COR.acento2; ctx.font = fonte(20, 700, MONO); ctx.fillText(c.titulo.toUpperCase(), xd + 20, yy + 34);
      ctx.fillStyle = COR.texto; ctx.font = fonte(22, 500);
      quebrar(c.texto, dir - 90, 22, 500).forEach((l, j) => ctx.fillText(l.join(" "), xd + 20, yy + 74 + j * 30));
      if (c.barra != null) { arred(xd + 20, yy + 120, dir - 80, 10, 5); ctx.fillStyle = COR.linha; ctx.fill();
        arred(xd + 20, yy + 120, (dir - 80) * c.barra * seg(u, t0 + 0.3, t0 + 1.2), 10, 5); ctx.fillStyle = COR.acento; ctx.fill(); }
      ctx.restore();
    });
    ctx.restore();
    if (d.foco) { // destaque da área em foco, com o resto escurecendo
      const R = { lateral: [X, Y + 60, lat, Hj - 60], chat: [X + lat, Y + 60, Wj - lat - dir, Hj - 60], cartoes: [X + Wj - dir, Y + 60, dir, Hj - 60] }[d.foco];
      const s = seg(u, d.focoEm ?? 1.4, (d.focoEm ?? 1.4) + 0.5);
      ctx.save(); ctx.globalAlpha = 0.55 * s; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.rect(-2000, -2000, 6000, 6000);
      ctx.roundRect(R[0], R[1], R[2], R[3], 12); ctx.fill("evenodd"); ctx.restore();
      ctx.save(); ctx.globalAlpha = s; ctx.strokeStyle = COR.acento; ctx.lineWidth = 4; arred(R[0], R[1], R[2], R[3], 12); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  },

  lista(d, u) {
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    const LX = VERT ? 90 : 420, passoY = VERT ? 140 : Math.min(120, 620 / Math.max(1, d.itens.length - 1)), y0 = VERT ? CY - ((d.itens.length - 1) * passoY) / 2 + 50 : 350;
    if (d.titulo) { ctx.font = fonte(VERT ? 64 : 56, 800); ctx.fillStyle = COR.texto; ctx.globalAlpha = seg(u, 0.1, 0.4); ctx.fillText(d.titulo, LX, y0 - (VERT ? 150 : 120)); ctx.globalAlpha = 1; }
    const passo = d.passo || 0.9;
    d.itens.forEach((it, i) => {
      const t0 = (d.em ?? 0.5) + i * passo, s = salto((u - t0) / 0.4), yy = y0 + i * passoY, ok = seg(u, t0 + 0.35, t0 + 0.6);
      ctx.save(); ctx.globalAlpha = clamp(s * 1.4); ctx.translate((1 - s) * -60, 0);
      arred(LX, yy - 36, 72, 72, 18); ctx.fillStyle = ok > 0.5 ? COR.acento : COR.cartao; ctx.fill();
      if (ok > 0) { ctx.strokeStyle = COR.fundo; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath();
        const pts = [[LX + 18, yy], [LX + 32, yy + 14], [LX + 56, yy - 14]]; ctx.moveTo(...pts[0]);
        ctx.lineTo(lerp(pts[0][0], pts[1][0], clamp(ok * 2)), lerp(pts[0][1], pts[1][1], clamp(ok * 2)));
        if (ok > 0.5) ctx.lineTo(lerp(pts[1][0], pts[2][0], (ok - 0.5) * 2), lerp(pts[1][1], pts[2][1], (ok - 0.5) * 2)); ctx.stroke(); }
      let fp = VERT ? 58 : 54; ctx.font = fonte(fp, 700);
      while (fp > 30 && ctx.measureText(it).width > PW - LX - 150) ctx.font = fonte((fp -= 2), 700);
      ctx.fillStyle = COR.texto; ctx.fillText(it, LX + 110, yy + 2); ctx.restore();
    });
  },

  numero(d, u) { // conta de "de" (padrão 0) até "valor": para cima ou, com de > valor, regressiva
    const k = seg(u, 0.2, d.conta ?? 1.2), de = d.de ?? 0, v = Math.round(de + (d.valor - de) * k), s = salto((u - 0.1) / 0.5);
    ctx.save(); ctx.translate(CX, CY - 40); ctx.scale(s, s); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    // "prefixo" e "sufixo" (ex.: "R$ " e " mil") ficam menores e brancos; o conjunto encolhe para caber na largura
    let px = d.tamanho || 340; const pre = d.prefixo || "", suf = d.sufixo || "";
    const larg = (q) => { ctx.font = fonte(q, 800); const n = ctx.measureText(Math.abs(d.valor) >= 1000 ? d.valor.toLocaleString("pt-BR") : String(d.valor)).width; ctx.font = fonte(q * 0.42, 800); return n + ctx.measureText(pre).width + ctx.measureText(suf).width; };
    while (px > 120 && larg(px) > PW - 120) px -= 8;
    const fmt = (n) => Math.abs(n) >= 1000 ? n.toLocaleString("pt-BR") : String(n); // 3800 → 3.800
    ctx.font = fonte(px, 800); const wn = ctx.measureText(fmt(v)).width; ctx.font = fonte(px * 0.42, 800);
    const wp = ctx.measureText(pre).width, ws = ctx.measureText(suf).width, x0 = -(wp + wn + ws) / 2;
    ctx.textAlign = "left"; ctx.fillStyle = COR.texto; ctx.fillText(pre, x0, px * 0.06); ctx.fillText(suf, x0 + wp + wn, px * 0.06);
    ctx.font = fonte(px, 800); ctx.fillStyle = COR.acento; ctx.fillText(fmt(v), x0 + wp, 0); ctx.restore();
    ctx.globalAlpha = seg(u, 0.8, 1.2); ctx.font = fonte(60, 700); ctx.fillStyle = COR.texto; ctx.textAlign = "center";
    const ls = quebrar(d.rotulo || "", PW - 160, 60, 700); ls.forEach((l, j) => ctx.fillText(l.join(" "), CX, CY + 220 + j * 76));
    if (d.nota) { ctx.font = fonte(VERT ? 34 : 30, 500); ctx.fillStyle = COR.apagado; ctx.fillText(d.nota, CX, CY + 220 + ls.length * 76 + 20); }
    ctx.globalAlpha = 1;
  },

  relogio(d, u, fim) { // relógio que corre: ponteiro dos segundos em tique ("ritmo" tiques por segundo), arco laranja do tempo gasto
    const R = d.raio || (VERT ? 290 : 230), cy = d.texto ? CY - (VERT ? 170 : 100) : CY, k = salto((u - 0.05) / 0.55);
    ctx.save(); ctx.translate(CX, cy); ctx.scale(k, k); ctx.globalAlpha = clamp(k * 1.4);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = COR.cartao; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = COR.linha; ctx.stroke();
    const p = clamp(u / fim);
    ctx.beginPath(); ctx.arc(0, 0, R + 26, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    ctx.strokeStyle = COR.acento; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.stroke();
    for (let i = 0; i < 60; i++) {
      const g = (i / 60) * Math.PI * 2, l = i % 5 ? 14 : 34;
      ctx.beginPath(); ctx.moveTo(Math.sin(g) * (R - 24), -Math.cos(g) * (R - 24)); ctx.lineTo(Math.sin(g) * (R - 24 - l), -Math.cos(g) * (R - 24 - l));
      ctx.strokeStyle = i % 5 ? COR.apagado : COR.texto; ctx.lineWidth = i % 5 ? 3 : 7; ctx.lineCap = "round"; ctx.stroke();
    }
    const ponteiro = (ang, comp, larg, cor) => { ctx.save(); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, comp * 0.18); ctx.lineTo(0, -comp);
      ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); };
    const ritmo = d.ritmo || 2, n = u * ritmo, passo = ((d.passo || 6) * Math.PI) / 180;
    ponteiro(1.2 + u * 0.9, R * 0.5, 14, COR.texto); // horas/minutos correm rápido
    ponteiro((Math.floor(n) + salto((n % 1) / 0.3)) * passo, R * 0.78, 5, COR.acento);
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fillStyle = COR.acento; ctx.fill();
    ctx.restore();
    if (d.texto) {
      const px = VERT ? 76 : 64, e = seg(u, d.textoEm ?? 0.6, (d.textoEm ?? 0.6) + 0.5), dest = new Set((d.destaque || []).map(limpa));
      ctx.save(); ctx.globalAlpha = e; ctx.font = fonte(px, 800); ctx.textBaseline = "middle"; ctx.textAlign = "left";
      const esp = ctx.measureText(" ").width;
      quebrar(d.texto, PW - 160, px, 800).forEach((l, j) => {
        let x = CX - ctx.measureText(l.join(" ")).width / 2;
        for (const w of l) { ctx.fillStyle = dest.has(limpa(w)) ? COR.acento : COR.texto; ctx.fillText(w, x, cy + R + 150 + j * px * 1.2 + (1 - e) * 30); x += ctx.measureText(w).width + esp; }
      });
      ctx.restore();
    }
  },
};
CENAS.fim = (d, u, fim, a) => CENAS.titulo({ ...d, tamanho: d.tamanho || 110 }, u, fim, a);

// ---------- quadro ----------
function fundo(t) {
  ctx.fillStyle = COR.fundo; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(OX, OY); ctx.scale(S, S);
  const desl = (t * 18) % 80; ctx.strokeStyle = COR.grade; ctx.lineWidth = 1.5;
  for (let x = -80 + desl; x < PW + 80; x += 80) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, PH + 200); ctx.stroke(); }
  for (let y = -80 + desl * 0.5; y < PH + 120; y += 80) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(PW + 200, y); ctx.stroke(); }
  const gx = PW / 2 + Math.sin(t * 0.4) * PW * 0.26, gy = PH / 2 + Math.cos(t * 0.3) * PH * 0.24, g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 700);
  g.addColorStop(0, "rgba(217,119,87,0.20)"); g.addColorStop(1, "rgba(217,119,87,0)"); ctx.fillStyle = g; ctx.fillRect(-200, -200, PW + 400, PH + 400);
  ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function legenda(t, a) { // no 9:16 sobe para fora da zona que o Reels/Shorts cobre com a interface
  const ps = palavrasNoTempo(a.fala); if (!ps.length || t > a.fala.t1 + 0.4) return;
  let i = ps.findIndex((w, j) => t < (ps[j + 1]?.t ?? a.fala.t1)); if (i < 0) i = ps.length - 1;
  const N = VERT ? 4 : 6, g0 = Math.floor(i / N) * N, grupo = ps.slice(g0, g0 + N), y = VERT ? PH - 470 : 1011;
  ctx.save(); ctx.translate(OX, OY); ctx.scale(S, S);
  let px = VERT ? 52 : 40; ctx.font = fonte(px, 700); ctx.textBaseline = "middle";
  while (px > 24 && ctx.measureText(grupo.map((w) => w.p).join(" ")).width > PW - 120) ctx.font = fonte((px -= 2), 700);
  const larg = ctx.measureText(grupo.map((w) => w.p).join(" ")).width, esp = ctx.measureText(" ").width;
  arred(CX - larg / 2 - 26, y - px * 0.9, larg + 52, px * 1.8, 18); ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fill();
  let x = CX - larg / 2;
  grupo.forEach((w, j) => { ctx.fillStyle = g0 + j === i ? COR.acento2 : g0 + j < i ? COR.texto : COR.apagado; ctx.textAlign = "left"; ctx.fillText(w.p, x, y); x += ctx.measureText(w.p).width + esp; });
  ctx.restore();
}

function progresso(t) {
  ctx.fillStyle = COR.acento; ctx.fillRect(0, 0, W * (t / TEMPO.total), Math.max(4, H * 0.005));
}

function iniciar(tempo) {
  TEMPO = tempo;
  [W, H] = TAM[tempo.formato];
  const el = document.getElementById("c"); el.width = W; el.height = H; ctx = el.getContext("2d");
  VERT = H > W; [PW, PH] = VERT ? [1080, 1920] : [1920, 1080]; CX = PW / 2; CY = VERT ? 900 : 540; // 9:16: centro um pouco acima, fora da legenda e da interface
  S = Math.min(W / PW, H / PH); OX = (W - PW * S) / 2; OY = (H - PH * S) / 2;
  return document.fonts.ready;
}

function quadro(t) {
  const i = Math.max(0, TEMPO.atos.findIndex((a) => t < a.t1)), a = TEMPO.atos[i < 0 ? TEMPO.atos.length - 1 : i];
  const u = t - a.t0, fim = a.t1 - a.t0, d = a.tela || {};
  fundo(t);
  const e = i > 0 && a.entrada !== "suave" ? seg(u, 0, ENTRA) : 1; // chicote: entra da direita, inclinada e borrada
  const z = (d.zoom ?? 1.05), cam = lerp(1, z, ease(u / fim)); // câmera empurra devagar durante o ato
  ctx.save(); ctx.translate(OX, OY); ctx.scale(S, S);
  ctx.translate(CX + (1 - e) * PW * 0.36, CY); ctx.scale(cam * (1 + (1 - e) * 0.15), cam * (1 + (1 - e) * 0.15)); ctx.translate(-CX, -CY);
  if (d.zoomEm) { const [zx, zy, zz] = d.zoomEm, k = ease(seg(u, d.zoomT ?? 1.5, (d.zoomT ?? 1.5) + 0.8)); // aproxima num ponto
    ctx.translate(lerp(zx, CX, k), lerp(zy, CY, k)); ctx.scale(lerp(1, zz, k), lerp(1, zz, k)); ctx.translate(-zx, -zy); }
  ctx.globalAlpha = a.entrada === "suave" && i > 0 ? seg(u, 0, 0.4) : clamp(e * 1.6);
  if (e < 1) ctx.filter = `blur(${(1 - e) * 14}px)`;
  (CENAS[a.cena] || CENAS.frase)(d, u, fim, a);
  ctx.restore(); ctx.filter = "none"; ctx.globalAlpha = 1;
  if (e < 1) { ctx.globalAlpha = (1 - e) * 0.5; ctx.fillStyle = COR.acento; for (let k = 0; k < 6; k++) ctx.fillRect(0, H * (0.15 + k * 0.14), W * (1 - e), 3 * S); ctx.globalAlpha = 1; }
  if (a.entrada === "flash" && u < 0.12) { ctx.fillStyle = `rgba(255,255,255,${1 - u / 0.12})`; ctx.fillRect(0, 0, W, H); }
  if (a.fala) legenda(t, a);
  progresso(t);
}

function eventos() { // para o som.py: chicote a cada corte, estalo em cada elemento que aparece, tique da lista
  const ev = [];
  TEMPO.atos.forEach((a, i) => {
    const d = a.tela || {};
    if (i > 0) ev.push({ t: a.t0, tipo: a.entrada === "suave" ? "sopro" : "chicote" });
    if (a.cena === "titulo" || a.cena === "fim") ev.push({ t: a.t0 + 0.3, tipo: "subida" }, { t: a.t0 + 0.9, tipo: "estalo" });
    if (a.cena === "frase") for (const w of palavrasNoTempo(a.fala)) if ((d.destaque || []).map(limpa).includes(limpa(w.p))) ev.push({ t: w.t, tipo: "estalo" });
    if (a.cena === "janela") (d.cartoes || []).forEach((c, k) => ev.push({ t: a.t0 + (c.em ?? 1.0 + k * 0.7), tipo: "estalo" }));
    if (a.cena === "lista") d.itens.forEach((_, k) => ev.push({ t: a.t0 + (d.em ?? 0.5) + k * (d.passo || 0.9) + 0.4, tipo: "tique" }));
    if (a.cena === "numero") ev.push({ t: a.t0 + 0.2, tipo: "subida" });
    if (a.cena === "relogio") for (let k = 1, r = d.ritmo || 2; k / r < a.t1 - a.t0; k++) ev.push({ t: a.t0 + k / r, tipo: "tique" });
  });
  return ev;
}
