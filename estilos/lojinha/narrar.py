"""Narração e linha do tempo de um episódio da Lojinha, com o repositório tts-video-pipeline (Kokoro local, sem chave).

Uso: TTSVP=../../../tts-video-pipeline  .venv/bin/python narrar.py episodios/<slug>
Saídas em episodios/<slug>/audio/: NN.mp3 (cache por fala), narracao.wav e linha.json (o motor lê).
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


# ---------- som: trilha e efeitos sintetizados (numpy), tudo baixo para a voz mandar ----------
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


def cash():
    a, b = marimba(1568, 0.5), marimba(2093, 0.6); out = np.zeros(int(0.7 * SR)); out[:len(a)] += a; out[int(0.09 * SR):int(0.09 * SR) + len(b)] += b; return out * 0.8


def jingle():
    out = np.zeros(int(1.4 * SR))
    for k, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        m = marimba(f, 0.8); i = int(k * 0.11 * SR); out[i:i + len(m)] += m
    return out * 0.8


def musica(dur):
    bpm = 108; beat = 60 / bpm; acordes = [(261.63, 329.63, 392.0), (220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (196.0, 246.94, 293.66)]
    out = np.zeros(int((dur + 2) * SR)); passo = beat / 2; n = 0
    while n * passo < dur:
        ac = acordes[(n // 8) % 4]; f = ac[[0, 1, 2, 1, 0, 2, 1, 2][n % 8]] * 2
        m = marimba(f, 0.45) * (0.9 if n % 2 == 0 else 0.6); i = int(n * passo * SR); out[i:i + len(m)] += m
        if n % 4 == 0:
            b = marimba(ac[0] / 2, 0.7) * 0.9; out[i:i + len(b)] += b
        n += 1
    return out[:int(dur * SR)]


def mixar(voz, eventos, dur):
    n = len(voz); bus = np.zeros(n)
    def poe(som, t, g):
        i = int(t * SR); som = som[:max(0, n - i)]
        if i < n: bus[i:i + len(som)] += som * g
    for e in eventos:
        t, k = e.get("t", 0), e["tipo"]
        if k == "banner": poe(whoosh(), t, 0.5); poe(pop(), t + 0.25, 0.5)
        elif k == "balao": poe(pop(0.14), t, 0.6)
        elif k == "entra": poe(pop(0.1), t, 0.4); poe(pop(0.1), t + 0.18, 0.35)
        elif k == "hud": poe(cash() if "R$" in str(e.get("valor", "")) else pop(0.1), t, 0.5)
        elif k == "painel":
            poe(whoosh(0.4), t, 0.5)
            for j in range(len(e["opcoes"])): poe(pop(0.12), t + 0.5 + 0.25 * j, 0.55)
        elif k == "cenario": poe(whoosh(0.4), t, 0.7)
        elif k == "meta": poe(cash(), t, 0.5)
        elif k == "comentario": poe(pop(0.14), t, 0.6)
        elif k == "fim": poe(jingle(), t, 0.7)
        elif k == "chuva":
            r = np.convolve(np.random.default_rng(3).normal(0, 1, n), np.ones(6) / 6, mode="same"); env = np.zeros(n); env[int(t * SR):] = 1
            bus += r * env * 0.05
    mus = musica(n / SR + 0.01)[:n] * 0.07 * np.minimum(1, np.arange(n) / (SR * 0.6)) * np.clip((n / SR - np.arange(n) / SR) / 1.5, 0, 1)
    return voz + bus * 0.25 + mus


def main():
    pasta = Path(sys.argv[1]); rot = json.loads((pasta / "roteiro.json").read_text())
    audio = pasta / "audio"; audio.mkdir(exist_ok=True)
    prov = get_provider("kokoro", voice=rot.get("voz", VOZ))
    t, trilha, falas, legendas, eventos = 0.3, [np.zeros(int(0.3 * SR))], [], [], []
    rng = np.random.default_rng(1)
    for i, f in enumerate(rot["falas"]):
        txt = f.get("voz") or f["texto"]
        tag = hashlib.sha1(json.dumps([rot.get("voz", VOZ), txt]).encode()).hexdigest()[:8]
        mp3 = audio / f"{i:02d}_{tag}.mp3"
        if not mp3.exists():
            print(f"  gerando {i:02d}: {txt}")
            for velho in audio.glob(f"{i:02d}_*.mp3"): velho.unlink()
            if not prov.synthesize(txt, mp3): sys.exit(f"Kokoro falhou na fala {i}")
        wav = mp3.with_suffix(".wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1", wav], check=True)
        y, _ = sf.read(wav); a, b = duracao_voz(y); y = y[int(max(0, a - 0.04) * SR):int((b + 0.08) * SR)]
        d = len(y) / SR; t0 = t; falas.append({"i": i, "t0": round(t0, 3), "t1": round(t0 + d, 3)})
        # palavras da legenda, tempo proporcional ao tamanho (+ meia sílaba após pontuação)
        dest = {re.sub(r"\W", "", x.lower()) for ph in f.get("destaque", []) for x in ph.split()}
        pal = [{"w": w.upper(), "hl": re.sub(r"\W", "", w.lower()) in dest} for w in f["texto"].split()]
        peso = [len(re.sub(r"\W", "", p["w"])) + 2 + (3 if re.search(r"[.,!?:;]$", p["w"]) else 0) for p in pal]
        acc = 0.0
        for p, w in zip(pal, peso):
            p["t0"] = t0 + d * acc / sum(peso); acc += w; p["t1"] = t0 + d * acc / sum(peso)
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


main()
