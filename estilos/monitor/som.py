"""Som do Monitor: batida de anúncio em código + efeitos nos cortes + mixagem com a voz.

Uso (de dentro de estilos/monitor): python3 som.py episodios/<slug>
Lê tempo.json, eventos.json e audio/narracao.wav; grava audio/mix.wav (48 kHz estéreo).
A batida abaixa sozinha enquanto a voz fala (sidechain pela envoltória da voz) e some no último segundo.
Nunca silêncio digital: um chiado baixíssimo fica por baixo de tudo.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def ler_wav(p):
    bruto = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.float32).copy()


def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def bumbo(n=int(0.45 * SR)):
    t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16) * 1.0


def palma(n=int(0.25 * SR)):
    r = rng.normal(0, 1, n)
    r = np.convolve(r, np.ones(3) / 3, "same") - np.convolve(r, np.ones(30) / 30, "same")  # passa-banda grosseiro
    e = env(n, 0.001, 0.07) + 0.6 * np.roll(env(n, 0.001, 0.02), int(0.012 * SR)) + 0.4 * np.roll(env(n, 0.001, 0.02), int(0.024 * SR))
    return r * e * 0.55


def chimbal(n=int(0.08 * SR), aberto=False):
    r = rng.normal(0, 1, n if not aberto else int(0.3 * SR))
    r = r - np.convolve(r, np.ones(6) / 6, "same")
    return r * env(len(r), 0.0005, 0.025 if not aberto else 0.12) * 0.28


def baixo(freq, n):
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) + 0.15 * np.sign(np.sin(2 * np.pi * freq * t))
    return s * env(n, 0.004, 0.22) * 0.42


def acorde(freqs, n):
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t + i) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for i, f in enumerate(freqs)) / len(freqs)
    return s * np.minimum(1, t / 0.04) * np.exp(-t / 0.9) * 0.16


def batida(total, bpm=118):
    n = int((total + 1) * SR)
    m = np.zeros(n, np.float32)
    passo = 60 / bpm / 4  # semicolcheia
    nota = lambda midi: 440 * 2 ** ((midi - 69) / 12)
    graus = [45, 45, 41, 43]  # Lá menor - Fá - Sol (baixo)
    acordes = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]]

    def poe(som, t, g=1.0):
        a = int(t * SR)
        if a >= n:
            return
        b = min(n, a + len(som))
        m[a:b] += som[: b - a] * g

    i = 0
    while i * passo < total + 1:
        t = i * passo
        comp = (i // 16) % 4
        s = i % 16
        if s in (0, 4, 8, 12):
            poe(bumbo(), t)
        if s in (4, 12):
            poe(palma(), t)
        if s % 2 == 0:
            poe(chimbal(), t, 0.8 if s % 4 else 0.5)
        if s in (14,):
            poe(chimbal(aberto=True), t, 0.6)
        if s in (0, 3, 6, 8, 10, 13):
            poe(baixo(nota(graus[comp]), int(passo * SR * 2)), t)
        if s == 0:
            poe(acorde([nota(x) for x in acordes[comp]], int(2.2 * SR)), t)
        i += 1
    return m[: int(total * SR)]


def efeito(nome):
    if nome in ("chicote", "sopro"):
        n = int(0.32 * SR)
        r = rng.normal(0, 1, n)
        t = np.arange(n) / SR
        for _ in range(2):
            r = np.convolve(r, np.ones(4) / 4, "same")
        sweep = np.sin(np.pi * t / t[-1]) ** 2
        return r * sweep * (0.5 if nome == "chicote" else 0.25)
    if nome == "estalo":
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * (900 - 4000 * t) * t) * env(n, 0.0005, 0.03) * 0.5
    if nome == "abre":
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        clique = rng.normal(0, 1, n) * env(n, 0.0003, 0.008) * 0.6
        brilho = sum(np.sin(2 * np.pi * f * t) for f in (1318, 1975, 2637)) / 3 * env(n, 0.002, 0.25) * 0.35
        return clique + np.roll(brilho, int(0.05 * SR))
    if nome == "caixa":
        n = int(0.7 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1568 * t) + np.sin(2 * np.pi * 2093 * t) * (t > 0.08)) * env(n, 0.002, 0.3) * 0.32
    if nome == "risco":
        n = int(0.35 * SR)
        r = rng.normal(0, 1, n)
        return (r - np.convolve(r, np.ones(8) / 8, "same")) * np.sin(np.pi * np.arange(n) / n) * 0.25
    if nome == "tique":
        n = int(0.06 * SR)
        return rng.normal(0, 1, n) * env(n, 0.0003, 0.01) * 0.5
    return np.zeros(1)


def main():
    pasta = Path(sys.argv[1])
    tempo = json.loads((pasta / "tempo.json").read_text())
    total = tempo["total"]
    n = int(total * SR)
    voz = ler_wav(pasta / "audio" / "narracao.wav")[:n]
    voz = np.pad(voz, (0, n - len(voz)))
    # envoltória da voz para abaixar a batida
    jan = int(0.12 * SR)
    ev = np.sqrt(np.convolve(voz ** 2, np.ones(jan) / jan, "same"))
    duck = 1 - 0.55 * np.clip(ev / (ev.max() + 1e-9) * 3, 0, 1)
    b = batida(total) * duck
    b *= np.clip((total - np.arange(n) / SR) / 1.0, 0, 1)  # some no último segundo
    fx = np.zeros(n, np.float32)
    evs = json.loads((pasta / "eventos.json").read_text()) if (pasta / "eventos.json").exists() else []
    for e in evs:
        s = efeito(e["som"])
        a = int(max(0, e["t"] - (0.12 if e["som"] in ("chicote", "sopro") else 0)) * SR)
        if a < n:
            fx[a:a + len(s)] += s[: n - a]
    db = lambda x: 10 ** (x / 20)
    mix = voz * db(0) / (np.abs(voz).max() + 1e-9) * 0.85 + b * db(-15) / (np.abs(b).max() + 1e-9) + fx * db(-9)
    mix += rng.normal(0, 2e-4, n)  # nunca silêncio digital
    mix *= 0.95 / max(1e-6, np.abs(mix).max())
    est = np.stack([mix, mix], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(pasta / "audio" / "mix.wav")], input=est.tobytes(), check=True)
    print(f"som ok: {total:.1f}s, {len(evs)} efeitos")


if __name__ == "__main__":
    main()
