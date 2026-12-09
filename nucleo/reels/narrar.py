"""Narração e linha do tempo dos reels em Canvas (Lojinha, Contador), com o Kokoro local do repositório tts-video-pipeline (sem chave).

Cada estilo chama narrar(pasta, mixar) com a sua própria mixagem (trilha e efeitos).
Saídas em <episodio>/audio/: NN_<hash>.mp3 (cache por fala), narracao.wav e linha.json (o motor lê).
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

TTSVP = Path(os.environ.get("TTSVP", Path(__file__).resolve().parents[3] / "tts-video-pipeline"))
sys.path.insert(0, str(TTSVP / "src"))
from ttsvp.providers import get_provider  # noqa: E402

SR = 24000
VOZ = os.environ.get("VOZ", "pf_dora")


def duracao_voz(y):
    """início e fim da fala (corta o silêncio das pontas)."""
    idx = np.where(np.abs(y) > 0.01)[0]
    return (idx[0] / SR, idx[-1] / SR) if len(idx) else (0, len(y) / SR)


def blocos(palavras, maxc=20, maxp=3):
    out, cur = [], []
    for p in palavras:
        cur.append(p)
        fim_frase = re.search(r"[.,!?:;]$", p["w"])
        if len(cur) >= maxp or sum(len(x["w"]) + 1 for x in cur) > maxc or fim_frase:
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


# ---------- sons de base (numpy) ----------
def _env(n, ataque=0.004, queda=6.0):
    x = np.arange(n) / SR
    return np.minimum(1, x / ataque) * np.exp(-queda * x)


def marimba(f, d=0.5):
    x = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * 4 * f * x) * np.exp(-18 * x)) * _env(len(x), queda=7)


def pop(d=0.12):
    x = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (260 + 520 * np.exp(-30 * x)) * x) * _env(len(x), queda=28)


def whoosh(d=0.35):
    n = int(d * SR); r = np.random.default_rng(7).normal(0, 1, n)
    r = np.convolve(r, np.ones(40) / 40, mode="same"); return r * np.hanning(n) * 0.8


def narrar(pasta, mixar):
    pasta = Path(pasta); rot = json.loads((pasta / "roteiro.json").read_text())
    audio = pasta / "audio"; audio.mkdir(exist_ok=True)
    provs = {}  # um provedor por voz: a fala pode ter "locutor" (outra voz do Kokoro, ex.: pm_alex)
    def prov(v):
        if v not in provs: provs[v] = get_provider("kokoro", voice=v)
        return provs[v]
    rng = np.random.default_rng(1)
    t, trilha, falas, legendas, eventos = 0.3, [rng.normal(0, 3e-4, int(0.3 * SR))], [], [], []  # nem no começo: nunca silêncio digital
    for i, f in enumerate(rot["falas"]):
        txt = f.get("voz") or f["texto"]
        locutor = f.get("locutor") or rot.get("voz", VOZ)
        tag = hashlib.sha1(json.dumps([locutor, txt]).encode()).hexdigest()[:8]
        mp3 = audio / f"{i:02d}_{tag}.mp3"
        if not mp3.exists():
            print(f"  gerando {i:02d}: {txt}")
            for velho in audio.glob(f"{i:02d}_*.mp3"): velho.unlink()
            if not prov(locutor).synthesize(txt, mp3): sys.exit(f"Kokoro falhou na fala {i}")
        wav = mp3.with_suffix(".wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1", wav], check=True)
        y, _ = sf.read(wav); a, b = duracao_voz(y); y = y[int(max(0, a - 0.04) * SR):int((b + 0.08) * SR)]
        d = len(y) / SR; t0 = t; fala = {"i": i, "t0": round(t0, 3), "t1": round(t0 + d, 3)}; falas.append(fala)
        # palavras da legenda, tempo proporcional ao tamanho (+ meia sílaba após pontuação)
        dest = {re.sub(r"\W", "", x.lower()) for ph in f.get("destaque", []) for x in ph.split()}
        pal = [{"w": w.upper(), "hl": re.sub(r"\W", "", w.lower()) in dest} for w in f["texto"].split()]
        peso = [len(re.sub(r"\W", "", p["w"])) + 2 + (3 if re.search(r"[.,!?:;]$", p["w"]) else 0) for p in pal]
        acc = 0.0
        for p, w in zip(pal, peso):
            p["t0"] = t0 + d * acc / sum(peso); acc += w; p["t1"] = t0 + d * acc / sum(peso)
        # a fala inteira, palavra por palavra (caixa de diálogo dos estilos de jogo); quem fala, se o roteiro disser
        fala["palavras"] = [{"w": w, "hl": p["hl"], "t0": round(p["t0"], 3), "t1": round(p["t1"], 3)} for w, p in zip(f["texto"].split(), pal)]
        if f.get("quem"): fala["quem"] = f["quem"]
        for bl in blocos(pal):
            legendas.append({"t0": round(bl[0]["t0"], 3), "t1": round(bl[-1]["t1"], 3),
                             "palavras": [{"w": p["w"], "hl": p["hl"]} for p in bl]})
        for e in f.get("eventos", []):
            em = e.get("em", 0)
            eventos.append({**{k: v for k, v in e.items() if k != "em"}, "t": round(t0 + (d + em if em < 0 else em), 3)})
        pausa = f.get("pausa", 0.3)
        trilha += [y, rng.normal(0, 3e-4, int(pausa * SR))]  # nunca silêncio digital
        t = t0 + d + pausa
    cauda = rot.get("cauda", 2.2)
    trilha.append(rng.normal(0, 3e-4, int(cauda * SR))); dur = t + cauda
    for k, e in enumerate(eventos):  # eventos 'sem_t' relativos a 'dur'
        if e["tipo"] == "fim" and "t" not in e: e["t"] = dur - cauda
    mix = mixar(np.concatenate(trilha), eventos, dur); mix = mix / max(1e-6, np.abs(mix).max()) * 0.9
    sf.write(audio / "narracao.wav", mix, SR)
    linha = {"dur": round(len(mix) / SR, 3), "cena": rot["cena"], "falas": falas, "legendas": legendas, "eventos": eventos}
    # escolha do painel: índice da opção clicada e instante do clique
    for e in eventos:
        if e["tipo"] == "clica":
            for p in eventos:
                if p["tipo"] == "painel" and p["t"] <= e["t"]: p["clique"], p["escolha"] = e["t"], e["opcao"]
    (audio / "linha.json").write_text(json.dumps(linha, ensure_ascii=False, indent=1))
    print(f"ok: {linha['dur']:.1f} s, {len(falas)} falas, {len(legendas)} legendas")

