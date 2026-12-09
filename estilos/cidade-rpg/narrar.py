"""Narração da Cidade RPG: o núcleo (nucleo/reels/narrar.py) faz voz, legendas e linha do tempo; aqui ficam a música chiptune
(tema da cidade e tema de batalha, trocados pelos eventos `tela`) e os efeitos de jogo.

Uso: ../../../tts-video-pipeline/.venv/bin/python narrar.py episodios/<slug>
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from nucleo.reels.chip import arpejo, brilho_item, chefao, chip, clang, levelup  # noqa: E402
from nucleo.reels.narrar import SR, marimba, narrar, whoosh  # noqa: E402

NOTA = {n: 440 * 2 ** ((k - 9) / 12) for k, n in enumerate("C C# D D# E F F# G G# A A# B".split())}


def f(nome, oit):
    return NOTA[nome] * 2 ** (oit - 4)


# ---------- instrumentos ----------
def quadrada(fr, d, duty=0.25, queda=4.0):
    """pulso com largura `duty`, envelope curto: o lead de 8 bits."""
    x = np.arange(int(d * SR)) / SR
    fase = (fr * x) % 1.0
    y = np.where(fase < duty, 1.0, -1.0)
    y = np.convolve(y, np.ones(3) / 3, mode="same")  # tira o serrilhado mais duro
    return y * np.minimum(1, x / 0.003) * np.exp(-queda * x) * np.clip((d - x) / 0.01, 0, 1)


def triangulo(fr, d):
    x = np.arange(int(d * SR)) / SR
    y = 2 * np.abs(2 * ((fr * x) % 1.0) - 1) - 1
    return y * np.minimum(1, x / 0.004) * np.clip((d - x) / 0.015, 0, 1)


def chiado(d, queda=40.0, seed=0):
    n = int(d * SR); x = np.arange(n) / SR
    return np.random.default_rng(seed).uniform(-1, 1, n) * np.exp(-queda * x)


def poe(buf, som, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i < 0: return
    som = som[:len(buf) - i]; buf[i:i + len(som)] += som * g


# ---------- temas (compostos aqui, em código) ----------
def tema_cidade(dur, suave=False):
    """Dó maior, 112 bpm: baixo em triângulo, lead em pulso, chimbal de ruído."""
    beat = 60 / 112; e = beat / 2; out = np.zeros(int((dur + 1) * SR))
    acordes = [("C", "E", "G"), ("A", "C", "E"), ("F", "A", "C"), ("G", "B", "D")]
    # melodia: índices nos tons do acorde (0..2, 3 = oitava), None = pausa; 8 colcheias por compasso
    mel = [[0, None, 1, 2, 3, 2, 1, None], [2, None, 1, 0, 1, None, 2, None],
           [3, 2, 1, None, 0, 1, 2, None], [1, None, 2, 3, 2, None, None, None]]
    n = 0
    while n * e < dur:
        c = (n // 8) % 4; ac = acordes[c]; k = n % 8; t = n * e
        if k in (0, 4): poe(out, triangulo(f(ac[0], 2), beat * 1.6), t, 0.55)
        if k in (2, 6): poe(out, triangulo(f(ac[2], 2), beat * 0.9), t, 0.4)
        m = mel[c][k]
        if m is not None and not suave:
            nome = ac[m % 3]; oit = 5 + (1 if m == 3 else 0) + (1 if nome in ("C", "D") and ac[0] in ("A", "G", "F") else 0)
            poe(out, quadrada(f(nome, oit), e * 1.5, 0.25, 5), t, 0.22)
        if suave and k % 2 == 0:
            poe(out, quadrada(f(ac[k // 2 % 3], 5), e * 1.2, 0.125, 7), t, 0.12)
        if k % 2 == 1: poe(out, chiado(0.05, 80, n), t, 0.08)
        n += 1
    return out[:int(dur * SR)]


def tema_batalha(dur):
    """Lá menor, 152 bpm: baixo martelado, arpejo rápido em semicolcheias, caixa de ruído."""
    beat = 60 / 152; s = beat / 4; out = np.zeros(int((dur + 1) * SR))
    acordes = [("A", "C", "E"), ("F", "A", "C"), ("G", "B", "D"), ("E", "G#", "B")]
    n = 0
    while n * s < dur:
        c = (n // 16) % 4; ac = acordes[c]; k = n % 16; t = n * s
        if k % 2 == 0: poe(out, triangulo(f(ac[0], 2 if k % 4 == 0 else 3), s * 1.8), t, 0.5)
        nome = ac[[0, 1, 2, 1][k % 4]]; oit = 5 if k < 8 else 6
        poe(out, quadrada(f(nome, oit), s * 0.9, 0.125, 9), t, 0.13)
        if k in (4, 12): poe(out, chiado(0.12, 22, n), t, 0.22)
        if k in (0, 8): poe(out, triangulo(55, 0.08) * np.exp(-np.arange(int(0.08 * SR)) / SR * 30), t, 0.6)
        n += 1
    return out[:int(dur * SR)]


def trilha(eventos, dur):
    """um tema por trecho de tela; corte com fade curto."""
    telas = [(0.0, "titulo")] + [(e["t"], e["valor"]) for e in eventos if e["tipo"] == "tela"]
    telas.sort(); n = int(dur * SR); out = np.zeros(n)
    for j, (t0, v) in enumerate(telas):
        t1 = telas[j + 1][0] if j + 1 < len(telas) else dur
        d = t1 - t0
        if d <= 0.05 or v == "levelup": continue
        seg = tema_batalha(d) if v == "batalha" else tema_cidade(d, suave=v in ("escolha", "fim", "produto", "titulo"))
        g = 0.9 if v == "batalha" else 1.0
        x = np.arange(len(seg)) / SR
        seg = seg * np.clip(x / 0.12, 0, 1) * np.clip((d - x) / 0.2, 0, 1)
        poe(out, seg, t0, g)
    return out


# ---------- efeitos ----------
def encontro():
    """sting de batalha: subida rápida + ruído."""
    a = arpejo([f(n, o) for n, o in [("A", 4), ("C", 5), ("E", 5), ("A", 5), ("C", 6), ("E", 6), ("A", 6)]], 0.035, 0.09)
    out = np.zeros(len(a) + int(0.5 * SR)); out[:len(a)] += a; poe(out, chiado(0.5, 6, 3), 0.0, 0.5)
    return out


def golpe():
    out = chiado(0.18, 18, 9) * 1.2; poe(out, chip(110, 0.16), 0.0, 1.0); return out


def passos(d):
    out = np.zeros(int((d + 0.2) * SR)); t = 0.0
    while t < d: poe(out, chiado(0.035, 120, int(t * 100)), t, 0.5); t += 0.24
    return out


def moedas(k=8):
    out = np.zeros(int((k * 0.06 + 0.5) * SR))
    for j in range(k): poe(out, marimba(2093 + 330 * (j % 3), 0.25), j * 0.06, 0.6)
    return out


def jingle_chip():
    return arpejo([f("C", 5), f("E", 5), f("G", 5), f("C", 6), f("G", 5), f("C", 6), f("E", 6)], 0.09, 0.2)


def mixar(voz, eventos, dur):
    n = len(voz); bus = np.zeros(n)
    for e in eventos:
        t, k = e.get("t", 0), e["tipo"]
        if k == "tela":
            v = e["valor"]
            if v == "batalha": poe(bus, encontro(), t - 0.3, 1.0)
            elif v == "levelup": poe(bus, levelup(), t + 0.2, 1.6)
            elif v in ("fim", "produto"): poe(bus, jingle_chip(), t, 0.9)
            elif v == "titulo": poe(bus, arpejo([f("C", 5), f("G", 5), f("C", 6), f("E", 6), f("G", 6)], 0.07, 0.2), t + 0.1, 0.9)
            else: poe(bus, whoosh(0.4), t - 0.25, 0.5)
        elif k == "placas":
            for j in range(5): poe(bus, chip(1320 + 110 * j, 0.06), t + 0.12 * j, 0.5)
        elif k == "ficha": poe(bus, arpejo([f("E", 5), f("B", 5)], 0.05, 0.08), t, 0.8)
        elif k == "item": poe(bus, arpejo([f("E", 5), f("B", 5)], 0.05, 0.08), t, 0.8); poe(bus, brilho_item(), t + 0.1, 0.6)
        elif k == "fecha": poe(bus, arpejo([f("B", 5), f("E", 5)], 0.05, 0.08), t, 0.6)
        elif k == "alerta": poe(bus, chip(196, 0.14), t, 0.9); poe(bus, chip(196, 0.14), t + 0.2, 0.9)
        elif k == "dia": poe(bus, marimba(1046.5, 0.6), t, 0.7); poe(bus, marimba(1568, 0.7), t + 0.12, 0.6)
        elif k == "ouro": poe(bus, moedas(10), t, 1.0)
        elif k == "emote":
            em = e.get("emote")
            if em == "!": poe(bus, chip(1568, 0.08), t, 0.7); poe(bus, chip(2093, 0.1), t + 0.06, 0.7)
            elif em == "?": poe(bus, arpejo([f("C", 5), f("G", 5)], 0.08, 0.1), t, 0.6)
            elif em == "...":
                for j in range(3): poe(bus, chip(392, 0.06), t + 0.25 * j, 0.5)
            else: poe(bus, arpejo([f("E", 6), f("G", 6), f("C", 7)], 0.06, 0.1), t, 0.5)
        elif k == "alarme": poe(bus, chefao(), t, 1.3)
        elif k == "cursor":
            poe(bus, chip(1760, 0.05), t, 0.6)
            if e.get("nega"): poe(bus, chip(147, 0.12), t + 0.35, 0.9); poe(bus, chip(139, 0.16), t + 0.5, 0.9)
        elif k == "marca": poe(bus, chip(1760, 0.05), t, 0.6)
        elif k == "ataque":
            poe(bus, whoosh(0.25), t, 0.6)
            if e.get("bloqueado"): poe(bus, clang(), t + 0.3, 1.3)
            else: poe(bus, golpe(), t + 0.3, 1.0); poe(bus, moedas(6), t + 0.45, 0.6)
        elif k == "foge": poe(bus, arpejo([f("C", 6), f("G", 5), f("E", 5), f("C", 5), f("G", 4)], 0.05, 0.08), t, 0.8)
        elif k == "escudo": poe(bus, brilho_item(), t, 0.9)
        elif k == "anda": poe(bus, passos(e.get("dura", 1)), t, 0.6)
        elif k == "pula":
            d = e.get("dura", 1); j = 0.0
            while j < d - 0.2: poe(bus, chip(660, 0.06), t + j, 0.4); poe(bus, chip(990, 0.06), t + j + 0.05, 0.4); j += 0.45
        elif k == "brilho": poe(bus, brilho_item(), t, 0.7)
        elif k in ("nivel", "xp"): poe(bus, chip(1568, 0.08), t, 0.4)
    mus = trilha(eventos, n / SR + 0.01)[:n]
    mus = mus * 0.11 * np.clip((n / SR - np.arange(n) / SR) / 1.5, 0, 1)
    return voz + bus * 0.25 + mus


narrar(sys.argv[1], mixar)
