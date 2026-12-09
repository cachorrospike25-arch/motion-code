"""Sons de videogame sintetizados (onda quadrada suave), comuns aos reels em Canvas (Lojinha no modo RPG, Cidade RPG)."""
import numpy as np

from nucleo.reels.narrar import SR, marimba


def chip(f, d=0.12, vol=1.0):
    """onda quadrada suave (harmônicos ímpares), som de videogame."""
    x = np.arange(int(d * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * k * x) / k for k in (1, 3, 5, 7))
    return y * np.minimum(1, x / 0.004) * np.exp(-3.5 * x) * vol * 0.8


def arpejo(notas, passo, d=0.16):
    out = np.zeros(int((len(notas) * passo + d + 0.1) * SR))
    for k, f in enumerate(notas):
        m = chip(f, d); i = int(k * passo * SR); out[i:i + len(m)] += m
    return out


def levelup():
    a = arpejo([523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0], 0.07)
    x = np.arange(int(1.3 * SR)) / SR; vib = 1 + 0.004 * np.sin(2 * np.pi * 6 * x)
    acorde = sum(sum(np.sin(2 * np.pi * f * k * vib * x) / k for k in (1, 3, 5)) for f in (1046.5, 1318.5, 1568.0)) * np.exp(-1.6 * x) * np.minimum(1, x / 0.01) * 0.35
    out = np.zeros(len(a) + len(acorde)); out[:len(a)] += a; i = int(0.42 * SR); out[i:i + len(acorde)] += acorde
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        m = marimba(f, 0.4) * 0.5; j = int((0.5 + k * 0.09) * SR); out[j:j + len(m)] += m
    return out


def brilho_item():
    out = np.zeros(int(1.6 * SR))
    for k, f in enumerate([3136, 2637, 2093, 2637, 3136, 4186, 3520, 4186]):
        m = marimba(f, 0.5) * 0.6; i = int(k * 0.08 * SR); out[i:i + len(m)] += m
    x = np.arange(len(out)) / SR; out += np.sin(2 * np.pi * 220 * x) * np.exp(-2 * x) * 0.3
    return out


def chefao():
    x = np.arange(int(1.8 * SR)) / SR
    boom = np.sin(2 * np.pi * (48 + 40 * np.exp(-8 * x)) * x) * np.exp(-2.2 * x) * 1.4
    r = np.convolve(np.random.default_rng(5).normal(0, 1, len(x)), np.ones(60) / 60, mode="same") * np.exp(-5 * x) * 2
    out = boom + r
    for k, f in enumerate([146.83, 138.59]):
        m = chip(f, 0.45, 0.9); i = int((0.25 + k * 0.42) * SR); out[i:i + len(m)] += m
    return out


def rosnado():
    x = np.arange(int(0.6 * SR)) / SR
    f = 90 + 30 * np.sin(2 * np.pi * 7 * x)
    y = sum(np.sin(2 * np.pi * f * k * x) / k for k in (1, 2, 3, 5)) * np.minimum(1, x / 0.03) * np.exp(-3 * x)
    return y * 0.9


def clang():
    x = np.arange(int(0.8 * SR)) / SR
    return sum(np.sin(2 * np.pi * f * x) for f in (880, 1320, 2217, 3100)) * np.exp(-5 * x) * 0.4
