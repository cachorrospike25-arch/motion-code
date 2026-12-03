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
    mix = np.concatenate(trilha); mix = mix / max(1e-6, np.abs(mix).max()) * 0.9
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
