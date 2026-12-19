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


def tema_epico(dur):
    """Ré menor, 96 bpm, marcha de guilda (série Sem Classe): tímpano em semínimas, baixo em oitavas, metais em pulso largo."""
    beat = 60 / 96; e = beat / 2; out = np.zeros(int((dur + 1) * SR))
    acordes = [("D", "F", "A"), ("A#", "D", "F"), ("C", "E", "G"), ("A", "C#", "E")]
    mel = [[0, None, 0, 1, 2, None, 1, 0], [1, None, 2, None, 3, 2, 1, None], [2, 1, 0, None, 1, 2, 3, None], [2, None, 1, None, 0, None, None, None]]
    n = 0
    while n * e < dur:
        c = (n // 8) % 4; ac = acordes[c]; k = n % 8; t = n * e
        if k % 2 == 0: poe(out, triangulo(f(ac[0], 2 if k % 4 == 0 else 3), beat * 0.95), t, 0.5)
        if k in (0, 4) or (k == 7 and c == 3):
            tom = triangulo(f(ac[0], 1) * 2, 0.22) * np.exp(-np.arange(int(0.22 * SR)) / SR * 14)
            poe(out, tom + chiado(0.22, 25, n) * 0.4, t, 0.55)
        m = mel[c][k]
        if m is not None:
            nome = ac[m % 3]; oit = 5 + (1 if m == 3 else 0)
            poe(out, quadrada(f(nome, oit), e * 1.8, 0.5, 2.5), t, 0.16)
            poe(out, quadrada(f(nome, oit - 1), e * 1.8, 0.25, 2.5), t, 0.08)
        if k in (2, 6): poe(out, chiado(0.08, 40, n), t, 0.12)
        n += 1
    return out[:int(dur * SR)]


def tema_tensao(dur):
    """batida de coração (duas pancadas graves) sobre um zumbido baixo que sobe."""
    n = int((dur + 1) * SR); out = np.zeros(n); x = np.arange(n) / SR
    out += (np.sin(2 * np.pi * 55 * x) + 0.5 * np.sin(2 * np.pi * 55.6 * x * 2)) * 0.25 * np.clip(x / 1.0, 0, 1)
    pulso = lambda: np.sin(2 * np.pi * 48 * np.arange(int(0.18 * SR)) / SR) * np.exp(-np.arange(int(0.18 * SR)) / SR * 22)
    t = 0.05
    while t < dur: poe(out, pulso(), t, 1.4); poe(out, pulso(), t + 0.22, 1.0); t += 0.82
    return out[:int(dur * SR)]


def tema_drone(dur):
    """mistério: dois triângulos graves batendo devagar e um sino de pulso espaçado."""
    n = int((dur + 1) * SR); out = np.zeros(n); x = np.arange(n) / SR
    out += (np.sin(2 * np.pi * f("D", 2) * x) + np.sin(2 * np.pi * f("D#", 2) * x * 1.002)) * 0.22 * np.clip(x / 0.8, 0, 1)
    t = 0.3
    for j, nome in enumerate(["D", "A", "D#", "A", "D", "C#"] * 4):
        if t > dur: break
        poe(out, quadrada(f(nome, 5), 0.9, 0.125, 3.5), t, 0.12); t += 0.95
    return out[:int(dur * SR)]


def trilha(eventos, dur):
    """um tema por trecho; com eventos `musica` {valor} a música segue eles, senão a `tela`. Corte com fade curto."""
    mus = [(e["t"], e["valor"]) for e in eventos if e["tipo"] == "musica"]
    if mus:
        mus.sort(); n = int(dur * SR); out = np.zeros(n)
        TEMA = {"epico": tema_epico, "tensao": tema_tensao, "drone": tema_drone, "batalha": tema_batalha}
        for j, (t0, v) in enumerate(mus):
            t1 = mus[j + 1][0] if j + 1 < len(mus) else dur
            d = t1 - t0
            if d <= 0.05 or v not in TEMA: continue
            seg = TEMA[v](d); x = np.arange(len(seg)) / SR
            seg = seg * np.clip(x / 0.12, 0, 1) * np.clip((d - x) / 0.2, 0, 1)
            poe(out, seg, t0, 0.9 if v == "batalha" else 1.0)
        return out
    telas = [(0.0, "titulo")] + [(e["t"], e["valor"]) for e in eventos if e["tipo"] == "tela"]
    telas.sort(); n = int(dur * SR); out = np.zeros(n)
    for j, (t0, v) in enumerate(telas):
        t1 = telas[j + 1][0] if j + 1 < len(telas) else dur
        d = t1 - t0
        if d <= 0.05 or v == "levelup": continue
        seg = tema_batalha(d) if v == "batalha" else tema_cidade(d, suave=v in ("escolha", "fim", "produto", "titulo", "mapa", "vota3"))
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


def coro(notas, d=1.4):
    """acorde de órgão/coro em pulso largo, com ataque lento: o cristal despertando."""
    x = np.arange(int(d * SR)) / SR; y = np.zeros(len(x))
    for fr in notas: y += np.sign(np.sin(2 * np.pi * fr * x)) * 0.5 + np.sin(2 * np.pi * fr * 2 * x) * 0.3
    return y / len(notas) * np.clip(x / 0.15, 0, 1) * np.exp(-x * 1.6)


def falha():
    """o cristal falha: arpejo descendo e um estalo."""
    out = arpejo([f("E", 6), f("C", 6), f("G#", 5), f("E", 5), f("C", 5), f("G#", 4)], 0.06, 0.1)
    out = np.concatenate([out, np.zeros(int(0.6 * SR))]); poe(out, chiado(0.3, 14, 5), 0.38, 1.2); poe(out, chip(80, 0.3), 0.38, 1.0)
    return out


def glitch(seed=0):
    r = np.random.default_rng(seed); out = np.zeros(int(0.5 * SR))
    for j in range(7): poe(out, chip(float(r.choice([110, 220, 880, 1760, 3520])), 0.035), j * 0.055, 0.6)
    return out


def tambor():
    x = np.arange(int(0.6 * SR)) / SR
    return np.sin(2 * np.pi * (70 - 30 * x) * x) * np.exp(-x * 7) * 1.4 + chiado(0.6, 9, 4) * 0.3


def sussurro(d):
    r = np.random.default_rng(7); n = int(d * SR); x = np.arange(n) / SR
    y = r.uniform(-1, 1, n); y = np.convolve(y, np.ones(9) / 9, mode="same")
    return y * np.sin(np.pi * np.clip(x / d, 0, 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * x))


def risada():
    out = np.zeros(int(0.7 * SR))
    for j in range(4): poe(out, quadrada(330 - j * 20, 0.09, 0.5, 18), j * 0.13, 0.8)
    return out


def jingle_chip():
    return arpejo([f("C", 5), f("E", 5), f("G", 5), f("C", 6), f("G", 5), f("C", 6), f("E", 6)], 0.09, 0.2)


def mixar(voz, eventos, dur):
    n = len(voz); bus = np.zeros(n)
    medieval = any(e["tipo"] == "musica" for e in eventos)  # série Sem Classe (motor masmorra)
    for e in eventos:
        t, k = e.get("t", 0), e["tipo"]
        if k == "tela":
            v = e["valor"]
            if v == "batalha": poe(bus, encontro(), t - 0.3, 1.0)
            elif v == "levelup":
                poe(bus, levelup(), t + 0.2, 1.6)
                if medieval: poe(bus, coro([f("D", 4), f("F#", 4), f("A", 4), f("D", 5)], 3.2), t + 1.0, 1.1)  # segura o fim do level up
            elif v in ("fim", "produto"): poe(bus, jingle_chip(), t, 0.9)
            elif v == "titulo": poe(bus, arpejo([f("C", 5), f("G", 5), f("C", 6), f("E", 6), f("G", 6)], 0.07, 0.2), t + 0.1, 0.9)
            elif v == "escada": poe(bus, tambor(), t + 0.45, 1.2)
            elif v in ("escolha3", "vota3"): poe(bus, arpejo([f("D", 5), f("F", 5), f("A", 5), f("D", 6)], 0.06, 0.12), t, 0.8)
            elif e.get("rebobina"): poe(bus, arpejo([f("C", 7), f("A", 6), f("F", 6), f("D", 6)] * 3, 0.05, 0.05), t, 0.4)
            elif e.get("gancho"): poe(bus, chiado(0.8, 4, 2), t, 0.25)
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
            if em == "riso": poe(bus, risada(), t, 0.7)
            elif em == "!": poe(bus, chip(1568, 0.08), t, 0.7); poe(bus, chip(2093, 0.1), t + 0.06, 0.7)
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
        # série Sem Classe (motor masmorra)
        elif k == "desperta":
            if e.get("falha"): poe(bus, falha(), t, 1.0)
            else: poe(bus, coro([f("D", 4), f("A", 4), f("D", 5), f("F#", 5)]), t, 1.0); poe(bus, brilho_item(), t + 0.1, 0.5)
        elif k == "sistema": poe(bus, glitch(int(t * 10)) if e.get("glitch") else chefao(), t, 0.8 if e.get("glitch") else 0.9)
        elif k == "missao": poe(bus, whoosh(0.3), t, 0.5); poe(bus, golpe(), t + 2.1, 0.8)
        elif k == "monstro": poe(bus, encontro(), t - 0.1, 1.0)
        elif k == "golpe":
            poe(bus, whoosh(0.2), t, 0.6)
            if e.get("de") == "kael": poe(bus, chip(1200, 0.05), t + 0.3, 0.7); poe(bus, risada(), t + 0.5, 0.8)
            else: poe(bus, golpe(), t + 0.3, 1.3); poe(bus, chip(98, 0.2), t + 0.32, 0.8)
        elif k == "farinha": poe(bus, whoosh(0.4), t, 0.8); poe(bus, chiado(0.5, 8, 6), t + 0.45, 0.9)
        elif k == "critico":
            poe(bus, whoosh(0.5), t, 1.0); poe(bus, golpe(), t + 0.5, 1.8); poe(bus, clang(), t + 0.5, 1.2)
            poe(bus, arpejo([f("A", 5), f("C#", 6), f("E", 6), f("A", 6)], 0.05, 0.12), t + 0.75, 0.9)
        elif k == "derrota": poe(bus, arpejo([f("E", 5), f("D#", 5), f("D", 5), f("C#", 5)], 0.08, 0.1), t, 0.8); poe(bus, chiado(0.7, 5, 8), t + 0.4, 0.5)
        elif k == "ganho":
            if e.get("secreta"): poe(bus, brilho_item(), t, 1.0); poe(bus, jingle_chip(), t + 0.1, 0.6)
            else: poe(bus, moedas(6), t, 0.7)
        elif k == "alma": poe(bus, sussurro(e.get("dura", 1.5)), t, 1.1)
        elif k == "invoca": poe(bus, sussurro(1.4), t, 1.1); poe(bus, coro([f("D", 3), f("A", 3), f("C", 4)], 1.6), t + 0.2, 0.7)
        elif k == "bloqueio": poe(bus, clang(), t, 1.1); poe(bus, chiado(0.3, 12, 9), t, 0.5)
        # A Vila dos Seguidores (motor vila)
        elif k == "luzes":
            d = e.get("dura", 3.0); notas = [f(n_, o) for o in (5, 6) for n_ in ("C", "E", "G", "A")]
            for j in range(14): poe(bus, marimba(notas[j % len(notas)] * (1 + (j // 8)), 0.35), t + d * (j / 14) ** 1.25, 0.55)
        elif k == "pop":
            d = e.get("dura", 0.5)
            if d < 1: poe(bus, chip(1568, 0.07), t + d, 0.6); poe(bus, chip(2093, 0.12), t + d + 0.07, 0.6)
        elif k == "comentario":
            poe(bus, chip(1318.5, 0.07), t, 0.6); poe(bus, chip(1760, 0.1), t + 0.08, 0.6)
            if e.get("vezes"):
                for j in range(12): poe(bus, chip(1200 + 60 * j, 0.03), t + 0.3 + j * 0.115, 0.35)
        elif k == "zoom": poe(bus, whoosh(0.5), t, 0.7)
        elif k == "lote": poe(bus, arpejo([f("G", 5), f("C", 6)], 0.08, 0.1), t, 0.7)
        elif k == "camera":
            if e.get("dura", 0) > 0.3: poe(bus, passos(e["dura"]), t, 0.35)
        elif k == "chute": poe(bus, chiado(0.05, 80, int(t * 7)), t, 0.8); poe(bus, chip(220, 0.06), t, 0.6)
        elif k == "terreno": poe(bus, chip(880 + 220 * e.get("i", 0), 0.07), t, 0.6); poe(bus, chiado(0.06, 60, 2), t, 0.4)
        elif k == "constroi":
            d = e.get("dura", 3.0); j = 0.0
            while j < d * 0.8: poe(bus, clang() * 0.5, t + j, 0.6); poe(bus, chip(165, 0.05), t + j, 0.5); j += 0.32
            poe(bus, jingle_chip(), t + d, 0.9); poe(bus, brilho_item(), t + d, 0.6)
    mus = trilha(eventos, n / SR + 0.01)[:n]
    mus = mus * (0.09 if any(e["tipo"] == "musica" for e in eventos) else 0.11) * np.clip((n / SR - np.arange(n) / SR) / 1.5, 0, 1)
    return voz + bus * 0.25 + mus


narrar(sys.argv[1], mixar)
