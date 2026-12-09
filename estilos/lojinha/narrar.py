"""Narração da Lojinha: o núcleo (nucleo/reels/narrar.py) faz voz, legendas e linha do tempo; aqui ficam a trilha marimba e os efeitos.

Uso: ../../../tts-video-pipeline/.venv/bin/python narrar.py episodios/<slug>
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from nucleo.reels.narrar import SR, marimba, narrar, pop, whoosh  # noqa: E402
from nucleo.reels.chip import arpejo, brilho_item, chefao, chip, clang, levelup, rosnado  # noqa: E402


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
        elif k in ("fim", "produto"): poe(jingle(), t, 0.7)
        elif k == "rpg": poe(arpejo([261.63, 329.63, 392.0, 523.25, 392.0, 523.25, 659.25, 1046.5], 0.055, 0.12), t, 1.4)
        elif k == "levelup": poe(levelup(), t, 1.6)
        elif k == "item": poe(whoosh(0.4), t, 0.6); poe(brilho_item(), t + 0.3, 1.3)
        elif k == "chefao": poe(chefao(), t, 1.6)
        elif k == "flutua": poe(chip(880 if "+" in e.get("texto", "") else 220, 0.18), t, 0.7)
        elif k in ("ficha", "fecha"): poe(whoosh(0.35), t, 0.6)
        elif k == "alerta": poe(chip(196, 0.14), t, 0.8); poe(chip(196, 0.14), t + 0.18, 0.8)
        elif k == "nivel": poe(chip(1568, 0.1), t, 0.6)
        elif k == "monstro": poe(rosnado(), t, 1.0)
        elif k == "ataque":
            if e.get("bloqueado"): poe(whoosh(0.3), t, 0.6); poe(clang(), t + 0.35, 1.2)
            else:
                poe(whoosh(0.3), t, 0.6); poe(chip(330, 0.1), t + 0.3, 0.8)
                for j in range(6): poe(marimba(2093 + 220 * (j % 3), 0.2), t + 0.3 + j * 0.07, 0.5)
        elif k == "foge": poe(arpejo([523.25, 392.0, 329.63, 261.63], 0.06, 0.1), t, 0.7)
        elif k == "escudo": poe(brilho_item(), t, 0.8)
        elif k == "chuva":
            r = np.convolve(np.random.default_rng(3).normal(0, 1, n), np.ones(6) / 6, mode="same"); env = np.zeros(n); env[int(t * SR):] = 1
            bus += r * env * 0.05
    mus = musica(n / SR + 0.01)[:n] * 0.07 * np.minimum(1, np.arange(n) / (SR * 0.6)) * np.clip((n / SR - np.arange(n) / SR) / 1.5, 0, 1)
    return voz + bus * 0.25 + mus


narrar(sys.argv[1], mixar)
