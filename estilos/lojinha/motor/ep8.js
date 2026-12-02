// Episódio 7: Abriram uma loja igual à sua, bem na frente (usa lib.js). Independente: a votação do ep. 6 segue aberta.
// Caixa R$ 200, estoque 20, custo R$ 5, seu preço R$ 10 (lucro 5). Rival: R$ 7 (lucro 2). Clientes 12 → 3 → 0.
// Gancho: dá desconto ou diz não?

const PEGS = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) PEGS.push([598 + i * 62, 640 + r * 150]);
let VISOR = () => "10,00";
let EV_SINO = () => 0;
const _R = { pele: "#e0b08b", cabelo: "topete", corCabelo: "#1b1410", camisa: "#e3342f", calca: "#222a36", sapato: "#1b1b1b", bigode: true, oculos: true, seed: 21 };


function montarEp() {
  const g = F("gancho"), pe = F("pedido"), ins = F("insiste"), co = F("conta"), fi = F("final"), fm = F("fim");
  HUD = {
    din: contador([[0, 200]], 200),
    est: contador([[0, 20]], 20),
    ven: contador([[0, 0]], 0),
    luc: contador([[0, 5], [co + 1.6, 0]], 5),
    chips: [[co + 1.6, 3, "−R$ 5", "#e3342f"]],
    rot: ["DINHEIRO", "ESTOQUE", "VENDAS", "LUCRO/UN"], moeda: [true, false, false, true], pulso: co + 1.6,
    dia: { txt: "DIA 1", fim: fi - .6 },
  };
  EV = {
    sino: [g + .5], caixa: [], cedulas: [],
    clique: [palavra("final", "dá")?.t0 ?? fi + .3, palavra("final", "diz")?.t0 ?? fi + 1.2],
    pop: [pe + .2, ins + .2, co + .5, co + 1.2], carimbo: [co + 1.6],
    placa: [], grilos: [], feno: [],
    whoosh: [g + .05, pe - .1, ins - .1, co - .1, fi - .1, fm - .1],
    festa: [], pulo: [], brilho: [], multidao: [], trombone: [co + 1.7], alarme: [ins + .2],
    tiquetaque: [fi + .2, TEMPO.total - 1.8], fim: [TEMPO.total - 1.8], tranco: [co + 1.6, pe + .1],
    secoes: { neg: .2, ven: pe, son: fi + .1, quieto: [], festas: [] },
  };
  EV_SINO = (t) => { let k = 0; for (const s of EV.sino) if (t >= s) k = Math.max(k, 1 - (t - s) / 1.2); return Math.max(0, k); };
}
window.eventos = () => EV;

function cameraEp(t) {
  const g = F("gancho"), pe = F("pedido"), ins = F("insiste"), co = F("conta"), fi = F("final");
  const ch = [[0, 1.7, 760, 1180], [pe - .2, 1.55, 700, 1200], [ins, 1.7, 720, 1190], [co, 1.25, 760, 1200], [fi + .2, 1.0, 540, 1000]];
  let i = 0; while (i < ch.length - 1 && ch[i + 1][0] <= t) i++;
  const a = ch[i], b = ch[Math.min(i + 1, ch.length - 1)]; const k = b === a ? 0 : ease(lin(t, a[0], b[0]));
  let z = lerp(a[1], b[1], k), x = lerp(a[2], b[2], k), y = lerp(a[3], b[3], k);
  z *= 1 + Math.sin(t * .7) * .006; x += Math.sin(t * .5) * 4; y += Math.cos(t * .43) * 3;
  const mx = W / (2 * z), my = H / (2 * z); x = cl(x, mx, W - mx); y = cl(y, my, H - my);
  let sh = 0; for (const q of EV.tranco) sh += Math.max(0, 1 - (t - q) / .3) * (t >= q ? 1 : 0);
  return { z, x: x + Math.sin(t * 90) * 10 * sh, y: y + Math.cos(t * 77) * 8 * sh };
}
const CHATO = { ...CLIENTES[1], seed: 31, larg: 1.2 };
function interiorEp(t) {
  const c = ctx, g = F("gancho"), pe = F("pedido"), ins = F("insiste"), co = F("conta"), fi = F("final");
  ruaJanela(t); c.drawImage(FUNDO, 0, 0);
  const abre = pulse(t, g + .2, 1.2);
  porta(t, abre, 1); relogio(t, 0); lampada(t, 1); planta(t, 1);
  PEGS.forEach(([x, y], i) => chaveiroPremium(x, y + 30, i, Math.sin(t * 2 + x) * .05, .62));
  const eh = t < pe ? "feliz" : t < ins ? "surpreso" : t < co ? "preocupado" : t < fi ? "pensativo" : "determinado";
  figura(EU, { x: 975, y: 1300, dir: -1, expr: eh, bE: .2, bD: .2, olhar: [-1, 0] });
  lampadaIdeia(975, 790, 0);
  balcao(); caixaRegistradora(t, 0);
  c.save(); c.translate(1040, 1060); c.rotate(.05); forma(P.rr(-62, -34, 124, 68, 10), "#fff8ea", 5);
  texto(t > co + 1.6 ? "R$ 5?" : "R$ 10", 0, 3, { tam: 38, cor: t > co + 1.6 ? "#e3342f" : "#2f8f3f", borda: null }); c.restore();
  // o cliente chato: entra, encosta no balcão e fica
  const pa = mover(t, [[g + .2, 40, 1330], [g + 1.4, 560, 1330]], 1);
  const gesto = t > pe ? Math.sin(t * 9) * .4 : 0;
  figura(CHATO, { x: pa.x, y: pa.y, dir: pa.dir, passo: pa.passo, expr: t < pe ? "feliz" : t < ins ? "rindo" : t < co ? "determinado" : "rindo", bE: t > pe ? 2.2 + gesto : .2, bD: .2, olhar: [1, 0] });
  balao(700, 820, "Faz por R$ 5?", lin(t, pe + .2, pe + .4) * (1 - lin(t, ins - .1, ins)), { tam: 46, rabo: [0, 1] });
  balao(700, 820, "Leva 2, paga 1!", lin(t, ins + .2, ins + .4) * (1 - lin(t, co - .1, co)), { tam: 44, rabo: [0, 1] });
  balao(900, 790, "Hmm...", lin(t, co + 2.4, co + 2.6), { tam: 40, rabo: [1, 1] });
}

function cartaoConta(t) {
  const co = F("conta"), fi = F("final"), k = lin(t, co + .1, co + .4) * (1 - lin(t, fi - .3, fi)); if (k <= 0) return;
  cartao(450, 600, 760, 600, k, (c, w, h) => {
    texto("FAZ A CONTA", 0, -h / 2 + 50, { tam: 44, cor: "#ff5a5f", borda: null });
    const L = [["PREÇO NORMAL", "R$ 10", OL, co + .4], ["O CHAVEIRO CUSTOU", "−R$ 5", "#e3342f", co + 1.0], ["PREÇO DELE", "R$ 5", "#e3342f", co + 1.4]];
    L.forEach(([a, b, cor, ta], i) => { const e = eob(lin(t, ta, ta + .3)); c.save(); c.globalAlpha = Math.min(1, e); texto(a, -w / 2 + 50, -110 + i * 76, { tam: 38, cor: OL, borda: null, al: "left" }); texto(b, w / 2 - 50, -110 + i * 76, { tam: 52, cor, borda: null, al: "right" }); c.restore(); });
    c.fillStyle = "rgba(43,26,16,.25)"; c.fillRect(-w / 2 + 50, 120, w - 100, 5);
    const e = eob(lin(t, co + 1.6, co + 2.0)); c.save(); c.translate(0, 205); c.scale(Math.max(.001, e), Math.max(.001, e)); forma(P.rr(-300, -56, 600, 112, 56), "#e3342f", 5); texto("LUCRO: R$ 0", 0, 4, { tam: 64, cor: "#fff", lw: 9 }); c.restore();
  });
}

function decisaoEp(t) {
  const c = ctx, fi = F("final"), fm = F("fim"), k = lin(t, fi + .05, fi + .4);
  if (k > 0 && t < fm + .5) {
    const sai = 1 - lin(t, fm, fm + .5);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(20,16,40,${.62 * k * sai})`; c.fillRect(0, 0, W, H);
    c.translate(540, 920); const s = eob(k); c.scale(s, s); c.globalAlpha = sai;
    forma(P.rr(-460, -420, 920, 800, 44), "#1e2a4a", 7); forma(P.rr(-460, -432, 920, 800, 44), "#2b3a66", 7);
    forma(P.rr(-330, -472, 660, 84, 42), "#ff5a5f", 6); texto("O CLIENTE PEDIU R$ 5", 0, -430, { tam: 46, cor: "#fff", lw: 8 });
    texto("E AÍ, DÁ?", 0, -330, { tam: 56, cor: "#ffd23f", lw: 10 });
    const t1 = palavra("final", "dá")?.t0 ?? fi + 1.2, t2 = palavra("final", "diz")?.t0 ?? fi + 2.6;
    const bt = (y, cor, txt, sub, ativo, ic) => { const p = ativo ? 1 + .05 * Math.sin(t * 12) : 1; c.save(); c.translate(0, y); c.scale(p, p); forma(P.rr(-380, -72, 760, 168, 40), shade(cor, -.35), 6); forma(P.rr(-380, -84, 760, 168, 40), cor, 6); c.fillStyle = "rgba(255,255,255,.18)"; c.fill(P.rr(-366, -76, 732, 64, 32)); c.save(); c.translate(-290, 0); ic(); c.restore(); texto(txt, 50, -14, { tam: 52, cor: "#fff", lw: 9 }); texto(sub, 50, 44, { tam: 30, fonte: "Fredoka", peso: 700, cor: "#fff", borda: null }); c.restore(); };
    bt(-150, "#e3342f", "DAR O DESCONTO", "cliente feliz, lucro zero", t > t1 - .1 && t < t2 - .1, () => { forma(P.poly([[-14, -44], [14, -44], [14, 0], [36, 0], [0, 44], [-36, 0], [-14, 0]]), "#fff", 5); });
    bt(70, "#7c5cd6", "DIZER NÃO", "preço é preço, com educação", t > t2 - .1, () => { forma(P.rr(-38, -18, 76, 58, 6), "#ffd23f", 5); forma(P.rr(-44, -34, 88, 22, 6), "#ff5a5f", 5); forma(P.rr(-7, -34, 14, 74, 2), "#ff5a5f", 4); });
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
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = lin(t, fm + .5, fm + .8); texto("COMENTA: DÁ OU NÃO?", 540, 1000, { tam: 60, cor: "#ffd23f", lw: 12 }); c.restore();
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
