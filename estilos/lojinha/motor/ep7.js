// Episódio 7: Abriram uma loja igual à sua, bem na frente (usa lib.js). Independente: a votação do ep. 6 segue aberta.
// Caixa R$ 200, estoque 20, custo R$ 5, seu preço R$ 10 (lucro 5). Rival: R$ 7 (lucro 2). Clientes 12 → 3 → 0.
// Gancho: baixar pra R$ 6 ou manter R$ 10 com brinde.

const PEGS = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) PEGS.push([598 + i * 62, 640 + r * 150]);
let VISOR = () => "10,00";
let EV_SINO = () => 0;
const RIVAL = { pele: "#e0b08b", cabelo: "topete", corCabelo: "#1b1410", camisa: "#e3342f", calca: "#222a36", sapato: "#1b1b1b", bigode: true, oculos: true, seed: 21 };
const CLI_A = CLIENTES[0], CLI_B = CLIENTES[3];

function montarEp() {
  const g = F("gancho"), cl_ = F("clientes"), va = F("vazio"), co = F("conta"), fi = F("final"), fm = F("fim");
  const tSete = palavra("clientes", "7")?.t0 ?? cl_ + 1.6;
  HUD = {
    din: contador([[0, 200]], 200),
    est: contador([[0, 20]], 20),
    ven: contador([[0, 12], [cl_ + 3.0, 3], [va + .4, 0]], 12),
    luc: contador([[0, 10]], 10),
    chips: [[cl_ + 3.0, 2, "−9", "#e3342f"], [va + .4, 2, "−3", "#e3342f"]],
    rot: ["DINHEIRO", "ESTOQUE", "CLIENTES", "SEU PREÇO"], moeda: [true, false, false, true], pulso: -9,
    dia: { txt: (t) => (t < va ? "DIA 1" : "DIA 2"), fim: fi - .6 },
  };
  EV = {
    sino: [cl_ + .3, cl_ + 3.4], caixa: [], cedulas: [],
    clique: [palavra("final", "baixa")?.t0 ?? fi + 1.2, palavra("final", "mantém")?.t0 ?? fi + 2.6],
    pop: [g + 1.0, g + 1.25, tSete, co + .6, co + 1.4],
    carimbo: [g + .7, co + 2.4], placa: [], grilos: [va + .2], feno: [va + .9],
    whoosh: [g + .05, cl_ - .1, va - .1, co - .1, fi - .1, fm - .1],
    festa: [], pulo: [], brilho: [], multidao: [], trombone: [va + .5], alarme: [cl_ + 3.0],
    tiquetaque: [fi + .2, TEMPO.total - 2.4], fim: [TEMPO.total - 2.4], tranco: [g + .7, va + .4],
    secoes: { neg: .2, ven: cl_, son: fi + .1, quieto: [[va, co + .2]], festas: [] },
  };
  EV_SINO = (t) => { let k = 0; for (const s of EV.sino) if (t >= s) k = Math.max(k, 1 - (t - s) / 1.2); return Math.max(0, k); };
}
window.eventos = () => EV;

function cameraEp(t) {
  const g = F("gancho"), c_ = F("clientes"), va = F("vazio"), co = F("conta"), fi = F("final");
  const ch = [[0, 1.35, 760, 1150], [g + .35, 2.2, 400, 800], [c_ - .1, 2.0, 410, 800], [c_ + .7, 1.3, 560, 1150], [va, 1.35, 820, 1170], [co, 1.2, 760, 1200], [fi + .2, 1.0, 540, 1000]];
  let i = 0; while (i < ch.length - 1 && ch[i + 1][0] <= t) i++;
  const a = ch[i], b = ch[Math.min(i + 1, ch.length - 1)]; const k = b === a ? 0 : ease(lin(t, a[0], b[0]));
  let z = lerp(a[1], b[1], k), x = lerp(a[2], b[2], k), y = lerp(a[3], b[3], k);
  z *= 1 + Math.sin(t * .7) * .006; x += Math.sin(t * .5) * 4; y += Math.cos(t * .43) * 3;
  const mx = W / (2 * z), my = H / (2 * z); x = cl(x, mx, W - mx); y = cl(y, my, H - my);
  let sh = 0; for (const q of EV.tranco) sh += Math.max(0, 1 - (t - q) / .3) * (t >= q ? 1 : 0);
  return { z, x: x + Math.sin(t * 90) * 10 * sh, y: y + Math.cos(t * 77) * 8 * sh };
}

function lojaRival(t) { // a loja da frente, vista pela janela: nasce no gancho
  const g = F("gancho"), k = eob(lin(t, g + .45, g + .85)); if (k <= 0) return;
  const c = ctx; c.save(); c.beginPath(); c.rect(282, 572, 236, 420); c.clip();
  c.save(); c.translate(400, 872); c.scale(1, k); c.translate(-400, -872);
  forma(P.rr(296, 612, 208, 262, 6), "#ffe08a", 5);
  for (let i = 0; i < 7; i++) forma(P.rr(296 + i * 30, 668, 30, 34, 0), i % 2 ? "#fff" : "#e3342f", 3);
  forma(P.rr(290, 616, 100, 46, 8), "#1e2a4a", 4); forma(P.rr(410, 616, 100, 46, 8), "#1e2a4a", 4); texto("LOJA", 340, 641, { tam: 28, cor: "#ffd23f", lw: 4 }); texto("NOVA", 460, 641, { tam: 28, cor: "#ffd23f", lw: 4 });
  forma(P.rr(316, 720, 70, 92, 4), "#7fd0ff", 4); forma(P.rr(410, 740, 76, 134, 4), "#8a5a3b", 4);
  c.restore();
  // placa de preço piscando
  const p = eob(lin(t, g + .95, g + 1.25)) * (1 + .08 * Math.sin(t * 9));
  if (p > 0) { c.save(); c.translate(352, 800); c.rotate(-.12); c.scale(p, p); forma(P.el(0, 0, 44, 44), "#e3342f", 5); texto("R$ 7", 0, 3, { tam: 30, cor: "#fff", lw: 5 }); c.restore(); }
  // o dono, acenando na porta
  if (k > .9) figura(RIVAL, { x: 470, y: 905, s: .33, dir: -1, expr: "rindo", bE: 2.6 + Math.sin(t * 8) * .3, bD: .2, olhar: [-1, 0] });
  c.restore();
}

function interiorEp(t) {
  const c = ctx, g = F("gancho"), c_ = F("clientes"), va = F("vazio"), co = F("conta"), fi = F("final");
  ruaJanela(t); lojaRival(t); c.drawImage(FUNDO, 0, 0);
  // cliente A entra, vê o preço e sai; cliente B só espia e volta
  const ta = c_ + .3, tb = c_ + 3.4;
  const abre = Math.max(pulse(t, ta - .2, 1.0), pulse(t, ta + 2.6, .9), pulse(t, tb - .2, 1.4));
  porta(t, abre, 1); relogio(t, 6 * ease(lin(t, va, co))); lampada(t, 1); planta(t, 1);
  PEGS.forEach(([x, y], i) => chaveiroPremium(x, y + 30, i, Math.sin(t * 2 + x) * .05, .62));
  teia(t, ease(lin(t, va + .3, va + 1.3)) * (1 - ease(lin(t, co + .8, co + 1.3))));
  feno(t, va + .9, va + 3.0);
  const eh = t < g + .6 ? "feliz" : t < c_ ? "surpreso" : t < c_ + 2.6 ? "preocupado" : t < va ? "surpreso" : t < co + .3 ? "preocupado" : t < co + 2.2 ? "pensativo" : t < fi ? "determinado" : "pensativo";
  figura(EU, { x: 975, y: 1300, dir: -1, expr: eh, bE: t > co + .3 && t < co + 2.2 ? 2.0 : .2, bD: .2, olhar: t < c_ + 2.8 && t > c_ ? [-1, 0] : [-1, .2] });
  lampadaIdeia(975, 790, lin(t, co + 2.0, co + 2.3) * (1 - lin(t, co + 3.6, co + 3.9)));
  balcao(); caixaRegistradora(t, 0);
  // placa de preço no balcão
  c.save(); c.translate(1040, 1060); c.rotate(.05); forma(P.rr(-62, -34, 124, 68, 10), "#fff8ea", 5); texto("R$ 10", 0, 3, { tam: 38, cor: "#2f8f3f", borda: null }); c.restore();
  // clientes (na frente do balcão)
  const pa = mover(t, [[ta - .2, 80, 1330], [ta + .9, 600, 1330], [ta + 2.4, 600, 1330], [ta + 3.3, 60, 1330]], 1);
  if (t > ta - .2 && t < ta + 3.3) figura(CLI_A, { x: pa.x, y: pa.y, dir: pa.dir, passo: pa.passo, expr: t < ta + 1.0 ? "feliz" : t < ta + 1.7 ? "surpreso" : "rindo", olhar: [1, 0], s: CLI_A.s });
  balao(600, 860, "R$ 10?!", lin(t, ta + .9, ta + 1.1) * (1 - lin(t, ta + 1.6, ta + 1.7)), { tam: 46, rabo: [0, 1] });
  balao(560, 860, "Na frente é R$ 7!", lin(t, ta + 1.7, ta + 1.9) * (1 - lin(t, ta + 2.7, ta + 2.9)), { tam: 40, rabo: [0, 1] });
  const pb = mover(t, [[tb - .2, 40, 1330], [tb + .4, 200, 1330], [tb + .9, 200, 1330], [tb + 1.5, 20, 1330]], 1);
  if (t > tb - .2 && t < tb + 1.5) figura(CLI_B, { x: pb.x, y: pb.y, dir: pb.dir, passo: pb.passo, expr: "pensativo", olhar: [1, 0] });
  balao(900, 790, "Cadê todo mundo?", lin(t, va + 1.4, va + 1.7) * (1 - lin(t, va + 3.0, va + 3.2)), { tam: 38, rabo: [1, 1] });
}

function cartaoConta(t) {
  const co = F("conta"), fi = F("final"), k = lin(t, co + .2, co + .5) * (1 - lin(t, fi - .3, fi)); if (k <= 0) return;
  cartao(450, 600, 760, 640, k, (c, w, h) => {
    texto("FAZ A CONTA", 0, -h / 2 + 50, { tam: 44, cor: "#ff5a5f", borda: null });
    const lin2 = (y, quem, conta, res, cor, ta) => {
      const e = eob(lin(t, ta, ta + .35)); c.save(); c.globalAlpha = Math.min(1, e);
      texto(quem, -w / 2 + 60, y, { tam: 48, cor: OL, borda: null, al: "left" }); texto(conta, -20, y, { tam: 44, cor: "#777", borda: null });
      c.translate(w / 2 - 140, y); c.scale(Math.max(.001, e), Math.max(.001, e)); forma(P.rr(-100, -40, 200, 80, 40), cor, 5); texto(res, 0, 3, { tam: 44, cor: "#fff", lw: 7 }); c.restore();
    };
    lin2(-130, "ELE", "R$ 7 − R$ 5", "R$ 2", "#e3342f", co + .6);
    lin2(-10, "VOCÊ", "R$ 10 − R$ 5", "R$ 5", "#38c172", co + 1.4);
    c.fillStyle = "rgba(43,26,16,.25)"; c.fillRect(-w / 2 + 60, 70, w - 120, 5);
    const e = eob(lin(t, co + 2.4, co + 2.8)); c.save(); c.translate(0, 180); c.scale(Math.max(.001, e), Math.max(.001, e)); c.rotate(-.03);
    forma(P.rr(-320, -62, 640, 124, 30), "#ffd23f", 5); texto("ELE PRECISA VENDER", 0, -20, { tam: 40, cor: OL, borda: null }); texto("2,5× MAIS QUE VOCÊ", 0, 30, { tam: 44, cor: "#e3342f", borda: null }); c.restore();
  });
}

function decisaoEp(t) {
  const c = ctx, fi = F("final"), fm = F("fim"), k = lin(t, fi + .05, fi + .4);
  if (k > 0 && t < fm + .5) {
    const sai = 1 - lin(t, fm, fm + .5);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(20,16,40,${.62 * k * sai})`; c.fillRect(0, 0, W, H);
    c.translate(540, 920); const s = eob(k); c.scale(s, s); c.globalAlpha = sai;
    forma(P.rr(-460, -420, 920, 800, 44), "#1e2a4a", 7); forma(P.rr(-460, -432, 920, 800, 44), "#2b3a66", 7);
    forma(P.rr(-330, -472, 660, 84, 42), "#ff5a5f", 6); texto("O RIVAL COBRA R$ 7", 0, -430, { tam: 46, cor: "#fff", lw: 8 });
    texto("O QUE VOCÊ FAZ?", 0, -330, { tam: 56, cor: "#ffd23f", lw: 10 });
    const t1 = palavra("final", "baixa")?.t0 ?? fi + 1.2, t2 = palavra("final", "mantém")?.t0 ?? fi + 2.6;
    const bt = (y, cor, txt, sub, ativo, ic) => { const p = ativo ? 1 + .05 * Math.sin(t * 12) : 1; c.save(); c.translate(0, y); c.scale(p, p); forma(P.rr(-380, -72, 760, 168, 40), shade(cor, -.35), 6); forma(P.rr(-380, -84, 760, 168, 40), cor, 6); c.fillStyle = "rgba(255,255,255,.18)"; c.fill(P.rr(-366, -76, 732, 64, 32)); c.save(); c.translate(-290, 0); ic(); c.restore(); texto(txt, 50, -14, { tam: 52, cor: "#fff", lw: 9 }); texto(sub, 50, 44, { tam: 30, fonte: "Fredoka", peso: 700, cor: "#fff", borda: null }); c.restore(); };
    bt(-150, "#e3342f", "BAIXAR PRA R$ 6", "briga de preço: lucro de R$ 1", t > t1 - .1 && t < t2 - .1, () => { forma(P.poly([[-14, -44], [14, -44], [14, 0], [36, 0], [0, 44], [-36, 0], [-14, 0]]), "#fff", 5); });
    bt(70, "#7c5cd6", "R$ 10 + BRINDE", "mais valor, sem baixar o preço", t > t2 - .1, () => { forma(P.rr(-38, -18, 76, 58, 6), "#ffd23f", 5); forma(P.rr(-44, -34, 88, 22, 6), "#ff5a5f", 5); forma(P.rr(-7, -34, 14, 74, 2), "#ff5a5f", 4); });
    const cy = t < t2 - .3 ? -150 : lerp(-150, 70, ease(lin(t, t2 - .4, t2))), cx = 300 + Math.cos(t * 4) * 8; if (t > t1 - .5) { c.save(); c.translate(cx, cy + 20 + Math.sin(t * 5) * 6); c.rotate(-.3); forma(P.poly([[0, 0], [0, 70], [18, 54], [30, 82], [44, 76], [32, 48], [56, 46]]), "#fff", 5); c.restore(); }
    c.restore();
  }
  const kf = lin(t, fm + .1, fm + .45);
  if (kf > 0) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(20,16,40,${.55 * kf})`; c.fillRect(0, 0, W, H);
    c.translate(540, 760); const pu = 1 + .04 * Math.sin(t * 8), sc = eob(kf) * pu; c.scale(sc, sc);
    forma(P.rr(-390, -34, 780, 108, 54), "#8a1f3a", 6); forma(P.rr(-390, -46, 780, 108, 54), "#ff3b6b", 6);
    forma(P.el(-318, 8, 34, 34), "#fff", 5); texto("+", -318, 10, { tam: 54, cor: "#ff3b6b", borda: null });
    texto("SEGUE O PERFIL", 30, -8, { tam: 52, cor: "#fff", lw: 9 }); texto("@fora_do_roteiroai", 30, 34, { tam: 30, fonte: "Fredoka", peso: 700, cor: "#ffe3ea", borda: null });
    c.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = lin(t, fm + .5, fm + .8); texto("COMENTA: 6 OU BRINDE?", 540, 1000, { tam: 60, cor: "#ffd23f", lw: 12 }); c.restore();
  }
}
async function iniciarEp(tempo) {
  TEMPO = tempo; [W, H] = TAM[tempo.formato || "9:16"];
  for (const a of tempo.atos) ATO[a.cena] = a;
  const cv = document.getElementById("c"); cv.width = W; cv.height = H; ctx = cv.getContext("2d");
  await Promise.all(["48px Lilita", "600 48px Fredoka", "700 48px Fredoka"].map((f) => document.fonts.load(f)));
  legendas(); montarEp(); FUNDO = fazerFundo();
}
function quadroEp(t) {
  T = t; const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  aplicaCam(cameraEp(t)); interiorEp(t);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(40,10,30,.35)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  cartaoConta(t); hud(t); decisaoEp(t); desenhaLegenda(t);
}
