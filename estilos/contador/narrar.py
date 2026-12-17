"""Narração do Contador: o núcleo (nucleo/reels/narrar.py) faz voz, legendas e linha do tempo; aqui ficam a trilha e os efeitos.

Trilha em menor (marimba e baixo, devagar) até o número subir; daí vira maior e mais rápida.
Os tempos dos efeitos batem com as fases do motor (motor/cena.js): ônibus chega em 1,6 s, porta abre em 1,7 s,
borracha desce em 0,5 s e esfrega até 2,5 s.
Uso: ../../../tts-video-pipeline/.venv/bin/python narrar.py episodios/<slug>
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from nucleo.reels.narrar import SR, _env, marimba, narrar, pop, whoosh  # noqa: E402

RNG = np.random.default_rng(11)


def ruido(d, suave=40, seed=0):
    n = int(d * SR); r = np.random.default_rng(seed).normal(0, 1, n)
    return np.convolve(r, np.ones(suave) / suave, mode="same")


def ronco(d, f=48, seed=1):
    """motor de veículo: grave pulsante + ruído grave."""
    x = np.arange(int(d * SR)) / SR
    tom = np.sin(2 * np.pi * f * x) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) + 0.5 * np.sin(2 * np.pi * f * 2 * x)
    return (tom * 0.6 + ruido(d, 160, seed) * 2.5) * np.minimum(1, x / 0.4) * np.clip((d - x) / 0.6, 0, 1)


def pssh(d=0.5):
    r = ruido(d, 3, 5) - ruido(d, 30, 5); x = np.arange(len(r)) / SR
    return r * np.minimum(1, x / 0.01) * np.exp(-4 * x) * 1.4


def tum(f=70, d=0.35):
    x = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (f + 60 * np.exp(-25 * x)) * x) * _env(len(x), queda=10)


def esfrega(d=2.0):
    x = np.arange(int(d * SR)) / SR
    r = ruido(d, 6, 9) - ruido(d, 60, 9)
    return r * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 2.9 * x))) * np.minimum(1, x / 0.08) * np.clip((d - x) / 0.2, 0, 1) * 1.6


def bip():
    x = np.arange(int(0.16 * SR)) / SR
    return np.sign(np.sin(2 * np.pi * 880 * x)) * 0.25 * _env(len(x), ataque=0.002, queda=12)


def ding(f=1318.5):
    return marimba(f, 0.7) + 0.5 * marimba(f * 1.5, 0.7)


def sobe():
    out = np.zeros(int(1.8 * SR))
    for k, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0]):
        m = marimba(f, 0.9); i = int(k * 0.07 * SR); out[i:i + len(m)] += m
    br = np.sin(2 * np.pi * 2637 * np.arange(int(1.2 * SR)) / SR) * _env(int(1.2 * SR), queda=4) * 0.3
    out[int(0.42 * SR):int(0.42 * SR) + len(br)] += br
    return out * 0.8


def jingle():
    out = np.zeros(int(1.4 * SR))
    for k, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        m = marimba(f, 0.8); i = int(k * 0.11 * SR); out[i:i + len(m)] += m
    return out * 0.8


def musica(dur, t_vira):
    out = np.zeros(int((dur + 2) * SR))
    triste = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (130.81, 164.81, 196.0), (196.0, 246.94, 293.66)]
    alegre = [(261.63, 329.63, 392.0), (196.0, 246.94, 293.66), (220.0, 261.63, 329.63), (174.61, 220.0, 261.63)]
    t, n = 0.0, 0
    while t < dur:
        depois = t >= t_vira
        passo = 60 / (112 if depois else 84) / 2
        ac = (alegre if depois else triste)[(n // 8) % 4]
        padrao = [0, 1, 2, 1, 0, 2, 1, 2] if depois else [0, 2, 1, 2, 0, 2, 1, 2]
        f = ac[padrao[n % 8]] * 2
        m = marimba(f, 0.5) * (0.9 if n % 2 == 0 else 0.55); i = int(t * SR); out[i:i + len(m)] += m
        if n % 4 == 0:
            b = marimba(ac[0] / 2, 0.8) * 0.9; out[i:i + len(b)] += b
        t += passo; n += 1
    return out[:int(dur * SR)]


def mixar(voz, eventos, dur):
    n = len(voz); bus = np.zeros(n)

    def poe(som, t, g):
        i = int(t * SR); som = som[:max(0, n - i)]
        if i < n: bus[i:i + len(som)] += som * g

    ev = {e["tipo"]: e["t"] for e in eventos}
    t_sobe = ev.get("sobe", ev.get("redesenha", ev.get("multidao", 1e9)))
    for e in eventos:
        t, k = e["t"], e["tipo"]
        if k == "numeros":
            for j in range(8): poe(pop(0.1), t + 0.07 * j, 0.45)
        elif k in ("pulsa", "pulsa_tito"): poe(pop(0.14), t, 0.5)
        elif k == "tito_num":  # balão rola: queda é uma batida grave, subida é o arpejo
            try: cai = float(str(e.get("para"))) < float(str(e.get("de")))
            except ValueError: cai = False
            if cai: poe(tum(60, 0.45), t + 0.5, 0.9)
            else: poe(sobe(), t + 0.3, 0.5)
        elif k == "placa": poe(ding(), t, 0.35)
        elif k == "onibus":
            poe(ronco(1.8, 55, 2), t, 0.5); poe(pssh(), t + 1.55, 0.5); poe(pop(0.1), t + 1.7, 0.5)
            for j in range(3): poe(pop(0.1), t + 2.1 + 0.5 * j, 0.35)
        elif k == "porta":
            poe(tum(90), t + 0.25, 0.8); poe(pssh(0.35), t + 0.2, 0.35); poe(ronco(2.8, 60, 3), t + 1.0, 0.5)
        elif k == "entardece": poe(whoosh(1.2), t, 0.35)
        elif k == "caminhao":
            fim = min(ev.get("passa", t + 12) + 3.0, dur) - t
            poe(ronco(fim, 42, 4), t, 0.65)
            for j in np.arange(0, ev.get("sobe", t + 12) - t, 1.2): poe(bip(), t + j, 0.4)
        elif k == "trava":
            fimv = ev.get("volta", t + 8) + 2.5 - t
            poe(ronco(fimv, 42, 4), t, 0.65)
            for j in np.arange(0, ev.get("volta", t + 8) - t, 1.2): poe(bip(), t + j, 0.4)
        elif k == "volta": poe(whoosh(0.9), t + 0.3, 0.45)
        elif k == "multidao":
            for j in range(14): poe(pop(0.1), t + 0.2 * j + 0.9, 0.3)
            poe(sobe(), t + 3.0, 0.5)
        elif k == "apaga": poe(esfrega(2.0), t + 0.5, 0.7); poe(whoosh(0.5), t + 2.4, 0.4)
        elif k == "chega":
            for j in np.arange(0.8, t_sobe - t - 0.2, 0.7): poe(tum(55, 0.3), t + j, 0.9)
        elif k == "sobe": poe(sobe(), t, 0.8); poe(pop(0.16), t, 0.6)
        elif k == "passa": poe(whoosh(0.9), t + 0.4, 0.5)
        elif k == "notifica": poe(pop(0.14), t, 0.6); poe(ding(1568), t + 0.1, 0.35)
        elif k == "meta": poe(ding(1046.5), t, 0.4); poe(ding(1568), t + 0.12, 0.3)
        elif k == "acena": poe(pop(0.1), t, 0.3)
        elif k in ("fim", "produto"): poe(jingle(), t, 0.7)
        elif k == "seguir":
            poe(pop(0.14), t, 0.5); poe(pop(0.1), t + 0.95, 0.7); poe(ding(1568), t + 1.0, 0.45)
        elif k == "redesenha":
            poe(sobe(), t, 0.8); poe(esfrega(1.3) * 0.5, t, 0.5)
        elif k == "entra": poe(pop(0.1), t, 0.35); poe(pop(0.1), t + 0.2, 0.3)
        elif k == "farol":
            poe(ronco(4.0, 40, 6), t, 0.45)
            for j in range(4): poe(bip(), t + 0.3 + 0.9 * j, 0.45)
    x = np.arange(n) / SR
    # trilha baixa; some na tensão (chega -> sobe) e volta mais forte depois
    vol = np.full(n, 0.07)
    if "chega" in ev: vol = np.where((x > ev["chega"] + 0.5) & (x < t_sobe), 0.025, vol)
    vol = np.where(x >= t_sobe, 0.085, vol)
    vol = np.convolve(vol, np.ones(int(0.4 * SR)) / int(0.4 * SR), mode="same")
    mus = musica(n / SR + 0.01, t_sobe)[:n] * vol * np.minimum(1, x / 0.6) * np.clip((n / SR - x) / 1.5, 0, 1)
    return voz + bus * 0.25 + mus


narrar(sys.argv[1], mixar)
