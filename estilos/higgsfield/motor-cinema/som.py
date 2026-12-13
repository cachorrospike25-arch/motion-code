"""Som da variação cinema: trilha tensa com os cortes do roteiro, ambiente de cada cena e um efeito por acontecimento.

Uso (de dentro de estilos/higgsfield): python3 motor-cinema/som.py episodios/<slug>
Lê tempo.json e eventos.json (gravado pelo capturar.mjs a partir de eventos() do motor: o som nasce do desenho).
Grava em audio/: trilha.wav (já com os cortes), efeitos.wav (efeitos + ambientes) e mix.wav (voz + tudo, -14 LUFS).
Volumes (dB sobre a voz) aceitam o ajuste do painel Motion: tweaks.json "voz", "trilha", "efeitos".
Nunca silêncio digital: o ambiente (chuva, rua, casa, tom de sala) corre o vídeo inteiro.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
pasta = Path(sys.argv[1])
AUD = pasta / "audio"
NUCLEO = Path(__file__).resolve().parents[3] / "nucleo"
tempo = json.loads((pasta / "tempo.json").read_text())
ev = json.loads((pasta / "eventos.json").read_text())
TOT = tempo["total"]
N = int(TOT * SR) + SR
rng = np.random.default_rng(13)
tw = json.loads((pasta / "tweaks.json").read_text()) if (pasta / "tweaks.json").exists() else {}


def db(x):
    return 10 ** (x / 20)


def lp(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / hi) ** 4) / (1 + (lo / np.maximum(f, 1)) ** 4), len(x))


def env(n, a, d):  # ataque linear e queda exponencial (segundos)
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def ruido(seg):
    return rng.normal(0, 1, int(seg * SR))


def tt(seg):
    return np.arange(int(seg * SR)) / SR


def norm(x, pico=1.0):
    return x / (np.abs(x).max() + 1e-9) * pico


# ---------- efeitos ----------
def grave(forte=1.0):
    t = tt(2.2)
    boom = np.sin(2 * np.pi * (34 * t + 60 * 0.06 * (1 - np.exp(-t / 0.06)))) * env(len(t), 0.004, 0.55)
    golpe = lp(ruido(2.2), 300) * env(len(t), 0.002, 0.08)
    return norm(boom + 0.5 * norm(golpe), 0.9 * forte)


def vibra(pulsos=2):
    t = tt(0.9 if pulsos == 2 else 0.4)
    zumbido = np.sign(np.sin(2 * np.pi * 172 * t)) * 0.5 + np.sin(2 * np.pi * 172 * t)
    zumbido = lp(zumbido, 900)
    porta = np.zeros(len(t))
    for a, b in ([(0.0, 0.33), (0.5, 0.83)] if pulsos == 2 else [(0.0, 0.3)]):
        i0, i1 = int(a * SR), int(b * SR)
        porta[i0:i1] = np.minimum(1, np.minimum(np.arange(i1 - i0), np.arange(i1 - i0)[::-1]) / (0.01 * SR))
    chocalho = bp(ruido(len(t) / SR), 1500, 5000) * 0.15  # o celular batendo na mão
    return norm((zumbido + chocalho) * porta, 0.55)


def notifica():
    out = np.zeros(int(1.4 * SR))
    for st, f, g in ((0.0, 1318.5, 1.0), (0.12, 1975.5, 0.8)):  # duas notas, genéricas
        t = tt(1.2)
        s = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * env(len(t), 0.003, 0.28) * g
        a = int(st * SR)
        out[a:a + len(s)] += s[: len(out) - a]
    return norm(out, 0.42)


def whoosh(seg=0.45, sobe=True):
    x = ruido(seg)
    t = tt(seg)
    k = t / seg
    fc = 300 + 5000 * (k if sobe else 1 - k)
    y = np.zeros_like(x)  # filtro passa-baixa que anda (um polo)
    a = np.exp(-2 * np.pi * fc / SR)
    acc = 0.0
    for i in range(len(x)):
        acc = a[i] * acc + (1 - a[i]) * x[i]
        y[i] = acc
    return norm(y * (k ** 2 if sobe else (1 - k) ** 2), 1)


def soco():
    pre = whoosh(0.28, True) * 0.5
    out = np.zeros(len(pre) + int(1.8 * SR))
    out[: len(pre)] += pre
    g = grave(1.0)
    out[len(pre) - int(0.01 * SR): len(pre) - int(0.01 * SR) + len(g)] += g[: len(out) - len(pre) + int(0.01 * SR)]
    estalo = bp(ruido(0.12), 800, 6000) * env(int(0.12 * SR), 0.001, 0.03)
    out[len(pre): len(pre) + len(estalo)] += 0.6 * estalo
    return norm(out, 1.0), len(pre) / SR  # o golpe cai no tempo do evento: o "pre" entra antes


def coracao():
    out = np.zeros(int(0.9 * SR))
    for st, g in ((0, 1), (0.22, 0.7)):
        t = tt(0.5)
        s = np.sin(2 * np.pi * (48 * t + 20 * 0.03 * (1 - np.exp(-t / 0.03)))) * env(len(t), 0.003, 0.09) * g
        a = int(st * SR)
        out[a:a + len(s)] += s
    return norm(lp(out, 200), 0.9)


def titulo():
    pre = whoosh(0.5, True) * 0.4
    g = grave(1.0)
    sino = np.zeros(int(2.5 * SR))
    t = tt(2.5)
    for f, a in ((220, 1), (331, 0.6), (497, 0.4), (746, 0.25)):
        sino += a * np.sin(2 * np.pi * f * t) * env(len(t), 0.002, 0.7)
    out = np.zeros(len(pre) + len(sino))
    out[: len(pre)] += pre
    out[len(pre): len(pre) + len(g)] += g
    out[len(pre):] += 0.25 * norm(sino)
    return norm(out, 1.0), len(pre) / SR


def clarao():
    w = whoosh(0.6, False)
    return norm(w + 0.3 * grave(0.5)[: len(w)], 0.6)


def brilho():
    t = tt(0.7)
    s = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * env(len(t), 0.005 + i * 0.03, 0.18) for i, f in enumerate((3520, 4186, 5274, 6272)))
    return norm(s, 0.18)


def papel():
    x = bp(ruido(0.5), 1500, 7000) * env(int(0.5 * SR), 0.02, 0.12) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * tt(0.5))))
    return norm(x, 0.25)


def mensagem():
    t = tt(0.18)
    f = 520 + 600 * (t / 0.18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.05)
    return norm(s, 0.45)


def porta():
    t = tt(1.4)
    f = 150 + 60 * np.sin(2 * np.pi * 0.9 * t) + 25 * rng.normal(0, 1, len(t)).cumsum() / np.sqrt(len(t))
    pulsos = np.zeros(len(t))
    pos = 0.0
    while pos < 1.35:  # rangido: muitos estalinhos de atrito, cada vez mais rápidos
        i = int(pos * SR)
        pulsos[i] = 1
        pos += 1 / np.interp(pos, [0, 1.4], [40, 90])
    s = np.convolve(pulsos, np.exp(-tt(0.01) / 0.002) * np.sin(2 * np.pi * 900 * tt(0.01)), "same")
    s = bp(s + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2, 200, 3000)
    return norm(s * np.sin(np.pi * t / 1.4), 0.22)


def clique(f=3000, d=0.012, g=0.3):
    t = tt(0.06)
    return norm(bp(ruido(0.06), f * 0.6, f * 1.6) * env(len(t), 0.0005, d), g)


def subida():
    t = tt(0.7)
    f = 300 * 2 ** (t / 0.7 * 1.6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.5) * np.exp(-np.maximum(0, t - 0.55) / 0.05)
    return norm(s + 0.3 * whoosh(0.7, True), 0.4)


def pop():
    t = tt(0.12)
    s = np.sin(2 * np.pi * np.cumsum(380 + 500 * np.exp(-t / 0.02)) / SR) * env(len(t), 0.001, 0.04)
    return norm(s, 0.4)


def virada():  # os números rolando: oito estalinhos mecânicos em seguida
    out = np.zeros(int(0.6 * SR))
    for i in range(8):
        c = clique(2600 + 300 * (i % 3), 0.008, 0.3)
        a = int(i * 0.045 * SR)
        out[a:a + len(c)] += c
    return out


def efeito(nome):
    """Devolve (som, adianto): o adianto é quanto o som começa antes do evento (o golpe cai no tempo certo)."""
    tab = {
        "grave": lambda: (grave(), 0), "grave-leve": lambda: (grave(0.45), 0), "vibra": lambda: (vibra(2), 0),
        "vibra-curta": lambda: (vibra(1), 0), "notifica": lambda: (notifica(), 0), "soco": soco, "coracao": lambda: (coracao(), 0),
        "titulo": titulo, "clarao": lambda: (clarao(), 0), "brilho": lambda: (brilho(), 0), "papel": lambda: (papel(), 0),
        "mensagem": lambda: (mensagem(), 0), "porta": lambda: (porta(), 0), "toque": lambda: (clique(2500, 0.01, 0.35), 0),
        "tique": lambda: (clique(4200, 0.006, 0.22), 0), "virada": lambda: (virada(), 0),
        "pop": lambda: (pop(), 0), "subida": lambda: (subida(), 0),
    }
    return tab[nome]() if nome in tab else (np.zeros(1), 0)


# ---------- ambientes (um por cena, emendados com 0,2 s) ----------
def ambiente(nome, seg):
    n = int(seg * SR)
    rosa = np.fft.irfft(np.fft.rfft(rng.normal(0, 1, n)) / np.sqrt(np.maximum(np.fft.rfftfreq(n, 1 / SR), 30)), n)
    sala = norm(lp(rosa, 700), 0.05)
    if nome in ("chuva", "fim", "casa"):
        chuva = norm(bp(rng.normal(0, 1, n), 400, 9000), 0.22)
        gotas = np.zeros(n)
        for i in rng.integers(0, n, int(seg * 24)):
            g = clique(rng.uniform(1500, 5000), 0.004, rng.uniform(0.03, 0.12))
            gotas[i:i + len(g)] += g[: n - i]
        x = sala + chuva * (0.8 + 0.2 * np.sin(2 * np.pi * np.arange(n) / SR / 5)) + gotas
        if nome == "casa":  # mais longe da janela: chuva abafada e o zumbido da geladeira
            x = lp(x, 1800) * 0.7 + 0.03 * np.sin(2 * np.pi * 120 * np.arange(n) / SR)
        if nome == "fim":
            x = lp(x, 2500) * 0.6
        return x
    if nome == "rua":  # cidade longe, moto passando, o carro ligado
        cidade = norm(lp(rosa, 250), 0.25)
        t = np.arange(n) / SR
        motor = 0.05 * lp(np.sign(np.sin(2 * np.pi * 31 * t)) + 0.3 * rng.normal(0, 1, n), 220)
        moto = bp(rng.normal(0, 1, n), 200, 1200) * np.exp(-((t - seg * 0.55) / 1.2) ** 2) * 0.12
        return sala + cidade + motor + moto
    return sala * (1.2 if nome == "coracao" else 1.0)


def mono_para_estereo(x, pan=0.0):
    return np.stack([x * np.sqrt(0.5 * (1 - pan)), x * np.sqrt(0.5 * (1 + pan))], axis=1)


def main():
    efx = np.zeros((N, 2))
    amb = np.zeros((N, 2))
    atos = tempo["atos"]
    ambs = [e for e in ev if e["som"] == "ambiente"]
    for i, e in enumerate(ambs):
        t0 = e["t"]
        t1 = ambs[i + 1]["t"] if i + 1 < len(ambs) else TOT
        x = ambiente(e["ambiente"], t1 - t0 + 0.4)
        k = np.ones(len(x))
        f = int(0.2 * SR)
        k[:f] = np.linspace(0, 1, f)
        k[-f:] = np.linspace(1, 0, f)
        a = max(0, int((t0 - 0.2) * SR))
        seg = (x * k)[: N - a]
        amb[a:a + len(seg)] += mono_para_estereo(seg)
    for e in ev:
        if e["som"] == "ambiente":
            continue
        s, adianto = efeito(e["som"])
        a = int((e["t"] - adianto) * SR)
        if a < 0:
            s, a = s[-a:], 0
        s = s[: N - a]
        efx[a:a + len(s)] += mono_para_estereo(s, 0.0)

    # trilha: toca por baixo de tudo; "corta" zera no ato (seco) e volta no seguinte; "some" desce 0,6 s antes e não volta
    trilha_arq = AUD / "trilha-base.wav"
    if not trilha_arq.exists():
        subprocess.run([sys.executable, str(NUCLEO / "trilha.py"), str(trilha_arq), "--minutos", str(max(1.0, TOT / 60 + 0.2)), "--estilo", "tensao", "--seed", "3"], check=True)
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(trilha_arq), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    mus = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    while len(mus) < N:
        mus = np.concatenate([mus, mus])
    mus = mus[:N].copy()
    ganho = np.ones(N)
    fadein = int(1.2 * SR)
    ganho[:fadein] = np.linspace(0, 1, fadein)
    parado = False
    for e in ambs:
        a = int(e["t"] * SR)
        fim = next((int(x["t"] * SR) for x in ambs if x["t"] > e["t"]), N)
        if e["trilha"] == "corta":
            ganho[a:fim] = 0
            v = int(0.8 * SR)
            ganho[fim:fim + v] = np.minimum(ganho[fim:fim + v], np.linspace(0, 1, len(ganho[fim:fim + v])))
        elif e["trilha"] in ("some", "fora") or parado:
            d = int(0.6 * SR)
            ini = max(0, a - d) if not parado else a
            if not parado:
                ganho[ini:a] = np.minimum(ganho[ini:a], np.linspace(1, 0, a - ini))
            ganho[a:] = 0
            parado = True
    mus *= ganho[:, None]

    def wav(nome, x):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-t", f"{TOT:.3f}",
                        "-c:a", "pcm_s24le", str(AUD / nome)], input=x.astype(np.float32).tobytes(), check=True)

    voz_arq = AUD / "narracao.wav"
    if voz_arq.exists():
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(voz_arq), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        voz = np.frombuffer(raw, np.float32).astype(np.float64)[:N]
        voz = np.pad(voz, (0, N - len(voz)))
    else:
        voz = np.zeros(N)
    rms_voz = np.sqrt(np.mean(voz[np.abs(voz) > 0.02] ** 2)) if np.any(np.abs(voz) > 0.02) else 0.12
    # volumes relativos à voz (medidos em RMS): trilha baixa e tensa, ambiente embaixo dela, efeitos presentes
    rms = lambda x: np.sqrt(np.mean(x[np.abs(x).max(axis=1) > 1e-4] ** 2)) + 1e-9 if x.ndim == 2 else 0
    mus *= rms_voz / rms(mus) * db(-17 + tw.get("trilha", 0))
    amb *= rms_voz / rms(amb) * db(-24 + tw.get("efeitos", 0))
    efx *= rms_voz / (np.sqrt(np.mean(efx[np.abs(efx).max(axis=1) > 1e-3] ** 2)) + 1e-9) * db(-6 + tw.get("efeitos", 0))
    voz2 = mono_para_estereo(voz * db(tw.get("voz", 0)))
    wav("trilha.wav", mus)
    wav("efeitos.wav", efx + amb)
    mix = voz2 + mus + efx + amb
    mix *= 0.9 / np.abs(mix).max()
    wav("mix-cru.wav", mix)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(AUD / "mix-cru.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-ar", str(SR), "-c:a", "pcm_s24le", str(AUD / "mix.wav")], check=True)
    (AUD / "mix-cru.wav").unlink()
    print(f"ok: som em {AUD} ({len([e for e in ev if e['som'] != 'ambiente'])} efeitos, {len(ambs)} ambientes)")


if __name__ == "__main__":
    main()
