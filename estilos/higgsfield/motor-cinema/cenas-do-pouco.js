// DO POUCO (episódio 004): o Davi, de CLT, e o primo Rafa que oferece ensinar.
// Cada cena é a foto de cinema (peça pintada, em ativos/) com a câmera andando devagar;
// sem a peça, o desenho em código no mesmo lugar, para o episódio rodar inteiro antes de pintar.

// foto de cinema: cobre a tela, câmera lenta (zoom, deriva), tremido de mão leve
function foto(c, u, nome, o = {}) {
  const img = ATV[nome];
  if (!img) return false;
  c.save();
  camera(c, u, { zoom: (o.zoom ?? 1.04) + u * (o.vel ?? 0.012), cx: o.cx ?? 0.5, cy: o.cy ?? 0.5, mao: o.mao ?? 0.7 });
  c.translate((o.deriva ?? 0) * u, 0);
  cobrir(c, img, o.folga ?? 1.1);
  c.restore();
  if (o.noite) { // a foto saiu clara demais: escurece para a hora da cena e acende a tela (celular, notebook) onde ela está
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "multiply"; c.fillStyle = `rgba(${o.noiteCor || "70,92,140"},1)`; c.globalAlpha = o.noite; c.fillRect(0, 0, W, H);
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    if (o.tela) { const pisca = 0.9 + 0.1 * Math.sin(u * 3.1); luz(c, o.tela[0] * W, o.tela[1] * H, o.tela[2] * W, AZUL + (0.5 * pisca) + ")"); }
    c.restore();
  }
  return true;
}
function escurece(c, a) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); c.restore(); }

// varal de lâmpadas brancas da laje (luz fria, nada de laranja)
function luzinhas(c, u, y0, y1, n = 16, seed = 4) {
  const r = rng(seed);
  c.strokeStyle = "rgba(0,0,0,0.85)"; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i <= 40; i++) { const k = i / 40, x = lerp(-40, W + 40, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * 120; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = lerp(-40, W + 40, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * 120 + 14;
    const pisca = 0.82 + 0.18 * Math.sin(u * (1.3 + r() * 2) + r() * 6);
    luz(c, x, y, 70, `rgba(215,228,255,${0.35 * pisca})`);
    c.fillStyle = `rgba(245,248,255,${0.95 * pisca})`; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
  }
}
// laje em código: a rua do alto, o varal, a parede de bloco e os parentes ao fundo
function lajeCodigo(c, u) {
  c.save(); camera(c, u, { zoom: 1.05 + u * 0.01, cy: 0.5, mao: 0.6 });
  rua(c, u, { anda: 0.3 });
  c.fillStyle = "rgba(4,6,9,0.55)"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#0b0e12"; c.fillRect(0, H * 0.7, W, H * 0.3);            // o piso da laje
  c.fillStyle = "rgba(200,215,240,0.07)"; c.fillRect(0, H * 0.7, W, 4);
  for (let i = 0; i < 5; i++) { const x = W * (0.08 + i * 0.2) + Math.sin(u * 0.5 + i) * 6; nandoCodigo(c, x, H * 0.72, H * 0.17, u + i, true, false); }
  c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "blur(3px)"; c.drawImage(c.canvas, 0, 0, W, H * 0.75, 0, 0, W, H * 0.75); c.restore();
  c.save(); camera(c, u, { zoom: 1.05 + u * 0.01, cy: 0.5, mao: 0.6 });
  luzinhas(c, u, H * 0.1, H * 0.16);
  c.restore();
}
// os dois primos lado a lado (em código): Davi menor e encolhido à esquerda, Rafa virado para ele
function duplaCodigo(c, u) {
  lajeCodigo(c, u);
  escurece(c, 0.35);
  c.save(); camera(c, u, { zoom: 1.06 + u * 0.012, cy: 0.62, mao: 0.6 });
  nandoCodigo(c, W * 0.32, H * 0.95, H * 0.5, u, true, false);
  c.save(); c.translate(W * 0.7, 0); c.scale(-1, 1); c.translate(-W * 0.7, 0);
  nandoCodigo(c, W * 0.7, H * 0.95, H * 0.56, u + 2, true, false); c.restore();
  c.restore();
}
// rosto em código, de perfil; o Rafa virado para o outro lado
function closeCodigo(c, u, espelha) {
  c.save();
  if (espelha) { c.translate(W, 0); c.scale(-1, 1); }
  camera(c, u, { zoom: 1.02 + u * 0.01, mao: 0.6 });
  rostoCodigo(c, u, 0.2);
  c.restore();
  luzinhas(c, u, H * 0.05, H * 0.02, 9, 8);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "blur(10px)"; c.globalAlpha = 0.6; c.drawImage(c.canvas, 0, 0, W, H * 0.2, 0, 0, W, H * 0.2); c.restore();
}
// ônibus em código: perfil contra a janela, luz do dia frio passando em faixas
function onibusCodigo(c, u, noite) {
  c.save(); camera(c, u, { zoom: 1.03 + u * 0.01, mao: 1.1 });
  rostoCodigo(c, u, 0.05);
  c.restore();
  faixasJanela(c, u, noite);
}
function faixasJanela(c, u, noite) { // postes e prédios passando do lado de fora: faixas de luz que correm
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "screen";
  for (let i = 0; i < 4; i++) {
    const x = ((u * 520 + i * 410) % (W + 600)) - 300;
    const g = c.createLinearGradient(x - 120, 0, x + 120, 0);
    const cor = noite ? "rgba(150,185,255," : "rgba(205,220,245,";
    g.addColorStop(0, cor + "0)"); g.addColorStop(0.5, cor + (noite ? "0.12)" : "0.16)")); g.addColorStop(1, cor + "0)");
    c.fillStyle = g; c.fillRect(x - 120, 0, 240, H);
  }
  c.restore();
}
function appAlarme(sc, u) {
  sc.fillStyle = "#07090c"; sc.fillRect(0, 0, SW, SH);
  texto(sc, "05:10", SW / 2, 470, { tam: 190, peso: 300, alinha: "center", cor: "#eef2f7", espaco: -4 });
  texto(sc, "Despertador", SW / 2, 560, { tam: 34, peso: 500, alinha: "center", cor: "#8b98a8" });
  texto(sc, "ônibus 5h40", SW / 2, 610, { tam: 34, peso: 600, alinha: "center", cor: "#c4ccd6" });
  const p = 0.5 + 0.5 * Math.sin(u * 6);
  rrect(sc, 80, 1060, SW - 160, 120, 60); sc.fillStyle = `rgba(255,255,255,${0.12 + 0.06 * p})`; sc.fill();
  texto(sc, "Adiar", SW / 2, 1135, { tam: 40, peso: 700, alinha: "center", cor: "#fff" });
  rrect(sc, 80, 1210, SW - 160, 120, 60); sc.fillStyle = "#e9eef5"; sc.fill();
  texto(sc, "Parar", SW / 2, 1285, { tam: 40, peso: 700, alinha: "center", cor: "#07090c" });
}
// cartões da escolha (SEGUE / CURTE) e a meta
function cartoesEscolha(cc, u, m, o) {
  cc.setTransform(1, 0, 0, 1, 0, 0);
  texto(cc, "O QUE O DAVI FAZ?", W / 2, H * 0.155, { tam: 64, peso: 900, alinha: "center", cor: "#fff", sombra: "rgba(0,0,0,0.9)", sombraBlur: 30, alpha: fase(u, 0, 0.3) });
  const lado = (x, k, icone, nome, linhas, cor, ativo) => {
    if (k <= 0) return;
    cc.save(); cc.translate(x, H * 0.33); cc.scale(k, k);
    cc.fillStyle = cor; cc.beginPath(); cc.arc(0, -40, 62, 0, 7); cc.fill();
    icone(cc);
    texto(cc, nome, 0, 105, { tam: 96, peso: 900, alinha: "center", cor: "#fff", sombra: "rgba(0,0,0,0.9)", sombraBlur: 26 });
    linhas.forEach((l, i) => texto(cc, l, 0, 175 + i * 50, { tam: 40, peso: 700, alinha: "center", cor: "rgba(255,255,255,0.92)", sombra: "rgba(0,0,0,0.95)", sombraBlur: 22 }));
    if (ativo) { cc.strokeStyle = cor; cc.lineWidth = 6; rrect(cc, -230, -130, 460, 130 + 175 + (linhas.length - 1) * 50 + 34, 30); cc.stroke(); }
    cc.restore();
  };
  const ka = mola((u - m.segue) / 0.3), kb = mola((u - m.curte) / 0.3);
  const segueAtivo = u > m.segue && u < m.curte, curteAtivo = u > m.curte && u < m.meta;
  lado(W * 0.25, ka, (q) => { q.fillStyle = "#fff"; q.beginPath(); q.arc(-8, -58, 18, 0, 7); q.fill(); q.beginPath(); q.ellipse(-8, -14, 30, 20, 0, Math.PI, 0); q.fill(); q.fillRect(26, -50, 8, 30); q.fillRect(15, -39, 30, 8); },
    "SEGUE", o.seguir, "#2fd3a2", segueAtivo);
  lado(W * 0.75, kb, (q) => { q.fillStyle = "#fff"; q.beginPath(); q.moveTo(0, -10); q.bezierCurveTo(-55, -45, -30, -95, 0, -68); q.bezierCurveTo(30, -95, 55, -45, 0, -10); q.fill(); },
    "CURTE", o.curtir, "#ff4f6d", curteAtivo);
  const km = mola((u - m.meta) / 0.35);
  if (km > 0) {
    cc.save(); cc.translate(W / 2, H * 0.635); cc.scale(km, km);
    cc.shadowColor = "rgba(0,0,0,0.7)"; cc.shadowBlur = 30; rrect(cc, -470, -80, 940, 160, 34); cc.fillStyle = "#2fd3a2"; cc.fill(); cc.shadowColor = "transparent";
    texto(cc, o.meta[0], 0, -12, { tam: 44, peso: 900, alinha: "center", cor: "#04241a" });
    texto(cc, o.meta[1], 0, 46, { tam: 44, peso: 900, alinha: "center", cor: "#04241a" });
    cc.restore();
  }
}

Object.assign(CENAS, {
  alarme: {
    ambiente: "casa",
    sons: () => [{ t: 0.05, som: "grave" }, { t: 0.2, som: "vibra" }],
    desenha(c, u) {
      if (!foto(c, u, "quarto", { zoom: 1.02, vel: 0.014, cy: 0.55, noite: 1, tela: [0.12, 0.84, 0.5] })) {
        c.save(); camera(c, u, { zoom: 1 + u * 0.02, cy: 0.5 });
        quarto(c, u, true);
        const g = geoCel(W * 0.5, H * 0.5, W * 0.56);
        maoAtras(c, g); celular(c, g, (sc) => appAlarme(sc, u), u); maoFrente(c, g);
        c.restore();
      }
      return { letreiro: "05:10 · CASA DO DAVI" };
    },
  },
  onibus: {
    ambiente: "rua",
    sons: () => [{ t: 0.1, som: "titulo" }],
    desenha(c, u) {
      if (!foto(c, u, "onibus", { zoom: 1.06, vel: 0.008, deriva: -6, mao: 1.2 })) onibusCodigo(c, u, false);
      else faixasJanela(c, u, false);
      const k = 1 - fase(u, 1.5, 2.2);
      return {
        letreiro: "05:52 · LINHA 312",
        depois: k > 0 ? (cc) => {
          cc.setTransform(1, 0, 0, 1, 0, 0);
          cc.fillStyle = `rgba(0,0,0,${0.35 * k})`; cc.fillRect(0, 0, W, H);
          texto(cc, "DO POUCO", W / 2, H * 0.46, { tam: 150, peso: 900, alinha: "center", cor: "#fff", espaco: 6, alpha: k * fase(u, 0.1, 0.4) });
          texto(cc, "EPISÓDIO 1  ·  O PRIMO", W / 2, H * 0.46 + 80, { tam: 34, peso: 600, alinha: "center", cor: "rgba(255,255,255,0.8)", espaco: 8, fonte: MONO, alpha: k * fase(u, 0.25, 0.55) });
        } : null,
      };
    },
  },
  "saldo-fim": {
    ambiente: "rua",
    marcas: (d) => ({ sobra: d.pal("sobra", 0.6) }),
    sons(d) { return [{ t: 0.05, som: "toque" }, { t: this.marcas(d).sobra, som: "grave" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d), k = mola((u - m.sobra) / 0.3);
      c.save(); camera(c, u, { zoom: lerp(1.0, 1.18, k) + u * 0.01, cy: lerp(0.5, 0.42, k) });
      if (ATV.onibus) { c.filter = "blur(24px) brightness(0.55)"; cobrir(c, ATV.onibus, 1.15); c.filter = "none"; } else c.drawImage(QUARTO_BORRADO, 0, 0);
      const g = geoCel(W * 0.5, H * 0.5, W * 0.6);
      maoAtras(c, g);
      celular(c, g, (sc) => appBanco(sc, u, { hora: "18:41", saldo: 63.4, movs: [["Salário", "+ R$ 1.630,00", "5 dez"], ["Aluguel", "− R$ 700,00", "6 dez"], ["Mercado", "− R$ 412,30", "8 dez"], ["Luz e internet", "− R$ 189,90", "10 dez"]] }), u);
      maoFrente(c, g);
      c.restore();
      faixasJanela(c, u, true);
      return { letreiro: "DIA 20 · VOLTANDO DO TRABALHO" };
    },
  },
  laje: {
    ambiente: "rua", entrada: "preto",
    marcas: (d) => ({ corte: d.pal("primo", 0.5) - 0.1 }),
    desenha(c, u, d) {
      const m = this.marcas(d);
      if (u < m.corte) { if (!foto(c, u, "laje", { zoom: 1.08, vel: 0.006, deriva: -10 })) lajeCodigo(c, u); }
      else if (!foto(c, u - m.corte, "dupla", { zoom: 1.04, vel: 0.016, cy: 0.55 })) duplaCodigo(c, u - m.corte);
      return { letreiro: u < m.corte ? "SÁBADO · ANIVERSÁRIO DA VÓ" : null };
    },
  },
  rafa: {
    ambiente: "rua",
    desenha(c, u) { if (!foto(c, u, "rafa-close", { zoom: 1.04, vel: 0.012, cy: 0.42 })) closeCodigo(c, u, true); return {}; },
  },
  davi: {
    ambiente: "rua",
    desenha(c, u) { if (!foto(c, u, "davi-close", { zoom: 1.04, vel: 0.012, cy: 0.42 })) closeCodigo(c, u, false); return {}; },
  },
  "rafa-fala": {
    ambiente: "rua",
    desenha(c, u) { if (!foto(c, u, "dupla", { zoom: 1.12, vel: 0.02, cx: 0.6, cy: 0.5 })) duplaCodigo(c, u + 3); return {}; },
  },
  "rafa-oferta": {
    ambiente: "rua",
    marcas: (d) => ({ dias: d.pal("sete", 0.8) }),
    sons(d) { return [{ t: this.marcas(d).dias, som: "soco" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d), k = mola((u - m.dias) / 0.22);
      if (!foto(c, u, "rafa-close", { zoom: lerp(1.12, 1.32, k), vel: 0.01, cy: 0.4 })) {
        c.save(); c.translate(W / 2, H / 2); c.scale(1 + 0.18 * k, 1 + 0.18 * k); c.translate(-W / 2, -H / 2); closeCodigo(c, u + 2, true); c.restore();
      }
      return {};
    },
  },
  volta: {
    ambiente: "rua", entrada: "preto",
    desenha(c, u) {
      if (!foto(c, u, "estoque", { zoom: 1.05, vel: 0.012, mao: 1.0 })) onibusCodigo(c, u, true);
      return { letreiro: "SEGUNDA · 14:20 · ESTOQUE" };
    },
  },
  "escolha-pouco": {
    ambiente: "silencio", entrada: "preto", trilha: "some",
    marcas: (d) => ({ segue: d.pal("seguir", 0.25), curte: d.pal("curtir", 0.5), meta: d.pal("dez", 0.75) }),
    sons(d) { const m = this.marcas(d); return [{ t: 0, som: "grave" }, { t: m.segue, som: "pop" }, { t: m.curte, som: "pop" }, { t: m.meta, som: "subida" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      // esquerda: estudando à noite (SEGUE); direita: o estoque (CURTE)
      const A = OFF[0].getContext("2d"), B = OFF[1].getContext("2d");
      for (const [cc, f] of [[A, (q) => { if (!foto(q, u, "aprende", { zoom: 1.06, vel: 0.01, cx: 0.64, cy: 0.42, noite: 0.45, tela: [0.2, 0.86, 0.6] })) { onibusCodigo(q, u + 4, true); } }],
                             [B, (q) => { if (!foto(q, u, "estoque", { zoom: 1.1, vel: 0.006, cx: 0.66, cy: 0.42 })) { lajeCodigo(q, u + 6); } }]]) {
        cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalCompositeOperation = "source-over"; cc.filter = "none"; cc.fillStyle = "#000"; cc.fillRect(0, 0, W, H); f(cc);
      }
      B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = "saturation"; B.fillStyle = "rgba(128,128,128,0.55)"; B.fillRect(0, 0, W, H); B.globalCompositeOperation = "source-over";
      c.drawImage(OFF[0], W * 0.22, 0, W * 0.56, H, 0, 0, W / 2, H);
      c.drawImage(OFF[1], W * 0.22, 0, W * 0.56, H, W / 2, 0, W / 2, H);
      c.fillStyle = "rgba(0,0,0,0.38)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(W / 2 - 2, H * 0.06, 4, H * fase(u, 0, 0.5) * 0.88);
      return {
        faixas: 0, legendaY: 0.775, vinheta: 0.7,
        depois: (cc) => cartoesEscolha(cc, u, m, {
          seguir: ["ele aprende", "com o primo"], curtir: ["continua", "na CLT"],
          meta: ["+10 SEGUIDORES ATÉ AMANHÃ:", "ELE COMEÇA A APRENDER"],
        }),
      };
    },
  },
  "final-pouco": {
    ambiente: "fim", entrada: "preto", trilha: "fora",
    marcas: (d) => ({ l1: 0.05, l3: d.pal("perca", 0.45) - 0.3, l4: d.pal("link", 0.85) }),
    sons(d) { const m = this.marcas(d); return [{ t: m.l1, som: "grave" }, { t: m.l3, som: "pop" }, { t: m.l4, som: "pop" }]; },
    desenha(c, u, d) {
      const m = this.marcas(d);
      if (ATV.aprende) { c.filter = "blur(22px)"; cobrir(c, ATV.aprende, 1.1); c.filter = "none"; } else c.drawImage(QUARTO_BORRADO, 0, 0);
      c.fillStyle = "rgba(0,0,0,0.84)"; c.fillRect(0, 0, W, H);
      return {
        faixas: 0, legenda: false,
        depois: (cc) => {
          cc.setTransform(1, 0, 0, 1, 0, 0);
          const ap = (t0) => clamp((u - t0) / 0.35), sob = (t0) => (1 - sai((u - t0) / 0.4)) * 30;
          texto(cc, "DO POUCO  ·  EP. 1  ·  SÉRIE DE FICÇÃO", W / 2, H * 0.14, { tam: 28, peso: 500, alinha: "center", cor: "rgba(255,255,255,0.55)", fonte: MONO, espaco: 3, alpha: ap(0) });
          texto(cc, "O SALÁRIO PAGA O MÊS.", W / 2, H * 0.27 + sob(m.l1), { tam: 64, peso: 900, alinha: "center", cor: "#fff", alpha: ap(m.l1) });
          texto(cc, "SABER USAR MUDA O RESTO.", W / 2, H * 0.27 + 80 + sob(m.l1 + 0.4), { tam: 64, peso: 900, alinha: "center", cor: "#2fd3a2", alpha: ap(m.l1 + 0.4) });
          const k3 = ap(m.l3);
          if (k3 > 0) {
            cc.save(); cc.globalAlpha = k3; cc.translate(0, sob(m.l3));
            rrect(cc, W * 0.08, H * 0.42, W * 0.84, 300, 36); cc.fillStyle = "rgba(255,255,255,0.96)"; cc.fill();
            texto(cc, "CURSO", W / 2, H * 0.42 + 78, { tam: 34, peso: 700, alinha: "center", cor: "#0b7a5b", espaco: 10 });
            texto(cc, "NÃO PERCA MAIS TEMPO", W / 2, H * 0.42 + 160, { tam: 70, peso: 900, alinha: "center", cor: "#0c1015" });
            texto(cc, "JORNADA DE 7 DIAS", W / 2, H * 0.42 + 240, { tam: 40, peso: 700, alinha: "center", cor: "#3b4652", espaco: 2 });
            cc.restore();
          }
          const k4 = ap(m.l4);
          if (k4 > 0) {
            const b = Math.sin(u * 6) * 8, y = H * 0.64;
            rrect(cc, W / 2 - 230, y, 460, 110, 55); cc.fillStyle = `rgba(47,211,162,${k4})`; cc.fill();
            texto(cc, "LINK NA BIO", W / 2, y + 74, { tam: 54, peso: 900, alinha: "center", cor: "#04241a", alpha: k4 });
            cc.save(); cc.globalAlpha = k4; cc.strokeStyle = "#2fd3a2"; cc.lineWidth = 8; cc.lineCap = "round"; cc.beginPath();
            cc.moveTo(W / 2, y + 150 + b); cc.lineTo(W / 2, y + 188 + b); cc.moveTo(W / 2 - 20, y + 170 + b); cc.lineTo(W / 2, y + 150 + b); cc.lineTo(W / 2 + 20, y + 170 + b); cc.stroke(); cc.restore();
          }
        },
      };
    },
  },
});
