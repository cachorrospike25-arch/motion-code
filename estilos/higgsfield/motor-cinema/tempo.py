"""Tempo da variação cinema: narração (nucleo/2d/narrar.py, uma voz por ato), palavras e frases da legenda.

Uso (de dentro de estilos/higgsfield): python3 motor-cinema/tempo.py episodios/<slug> [--ate N] [--sem-voz]
--sem-voz: não chama o Fish; estima o tempo de cada fala pelo número de sílabas (para testar o desenho antes da voz).
Grava em tempo.json: atos (com "palavras" de cada fala, em segundos do vídeo), "legenda" (frases de até 4 palavras,
troca seca na pausa), "ativos" (caminho) e "pecas" (lista do roteiro). As palavras vêm do faster-whisper sobre a narração;
a grafia é sempre a do roteiro (o transcritor só dá o tempo). Se o número de palavras não bater, distribui pelo tamanho.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
NUCLEO = AQUI.parents[2] / "nucleo"
pasta = Path(sys.argv[1])
SEM_VOZ = "--sem-voz" in sys.argv
r = json.loads((pasta / "roteiro.json").read_text())


def silabas(p):
    return max(1, len(re.findall(r"[aeiouáéíóúâêôãõà]+", p.lower())))


def estimar():
    """Linha do tempo sem voz: ~6,6 sílabas por segundo, como o narrador do Fish."""
    t, atos = 0.0, []
    for a in r["atos"][: int(sys.argv[sys.argv.index("--ate") + 1]) if "--ate" in sys.argv else None]:
        n = a.get("narracao")
        fala = None
        if n:
            t0 = t + n.get("em", 0.4)
            dur = sum(silabas(p) for p in n["texto"].split()) / 6.6 + n["texto"].count(".") * 0.25
            fala = dict(t0=round(t0, 3), t1=round(t0 + dur, 3), texto=n["texto"], voz=n.get("voz") or r.get("voz", "narrador"))
        dura = max(a["dura"], (fala["t1"] - t + r.get("respiro", 0.7)) if fala else 0)
        atos.append(dict(cena=a.get("cena"), t0=round(t, 3), t1=round(t + dura, 3), fala=fala))
        t += dura
    return {"fps": r.get("fps", 30), "formato": r.get("formato", "9:16"), "atos": atos, "total": round(t, 3)}


def transcrever(wav):
    cache = pasta / "audio" / "palavras.json"
    if cache.exists() and cache.stat().st_mtime > wav.stat().st_mtime:
        return json.loads(cache.read_text())
    import numpy as np
    from faster_whisper import WhisperModel
    try:
        m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
    except Exception as e:  # sem como baixar o grande: o small já marca bem o tempo das palavras
        print(f"  transcritor large-v3-turbo indisponível ({str(e)[:80]}), uso o small")
        m = WhisperModel("small", device="cpu", compute_type="int8")
    # o áudio vai decodificado pelo ffmpeg (16 kHz mono): o PyAV de algumas instalações não abre o arquivo direto
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(wav), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), language=r.get("idioma", "pt"), word_timestamps=True, vad_filter=False)
    pals = [dict(w=w.word.strip(), t0=round(w.start, 3), t1=round(w.end, 3)) for s in segs for w in s.words]
    cache.write_text(json.dumps(pals, ensure_ascii=False, indent=0))
    return pals


def distribuir(texto, t0, t1):
    ps = texto.split()
    pesos = [silabas(p) + (0.8 if p[-1] in ".,;:!?…" else 0) for p in ps]
    tot, out, t = sum(pesos), [], t0
    for p, w in zip(ps, pesos):
        d = (t1 - t0) * w / tot
        out.append(dict(w=p, t0=round(t, 3), t1=round(t + d * 0.92, 3)))
        t += d
    return out


def palavras_do_ato(fala, trans):
    ps = fala["texto"].split()
    # palavra dentro da fala = termina depois do começo e começa antes do fim (o transcritor costuma puxar o começo
    # da primeira palavra para dentro do silêncio anterior)
    dentro = [p for p in trans if p["t1"] > fala["t0"] + 0.05 and p["t0"] < fala["t1"] - 0.05]
    if len(dentro) == len(ps):
        return [dict(w=p, t0=max(d["t0"], fala["t0"]), t1=d["t1"]) for p, d in zip(ps, dentro)]
    print(f"  aviso: transcritor deu {len(dentro)} palavras, o roteiro tem {len(ps)} ({fala['texto'][:40]}…): distribuo pelo tamanho")
    return distribuir(fala["texto"], fala["t0"], fala["t1"])


LIGA = {"e", "o", "a", "os", "as", "de", "da", "do", "das", "dos", "na", "no", "em", "se", "um", "uma", "é", "tu", "que", "ao", "com", "por", "até", "ele", "ela", "esse", "essa"}
MAX = 24  # caracteres por frase da legenda (uma linha na tela)


def mostrar(pals):
    """Grafia da tela: "mostrar" do roteiro troca o que se fala pelo que se lê ("quarenta e sete reais" -> "R$ 47"),
    e o trecho trocado vira uma peça só (nunca quebra no meio)."""
    troca = sorted(((k.split(), v) for k, v in r.get("mostrar", {}).items()), key=lambda kv: -len(kv[0]))
    limpa = lambda w: w.lower().strip(".,;:!?…")
    out, i = [], 0
    while i < len(pals):
        for chave, v in troca:
            n = len(chave)
            if [limpa(p["w"]) for p in pals[i:i + n]] == [c.lower() for c in chave]:
                fim = pals[i + n - 1]["w"]
                pont = fim[len(fim.rstrip(".,;:!?…")):]
                out.append(dict(w=v + pont, t0=pals[i]["t0"], t1=pals[i + n - 1]["t1"]))
                i += n
                break
        else:
            out.append(pals[i])
            i += 1
    return out


def frases(ato):
    """Legenda: frases curtas (até ~24 letras), quebra na pontuação; palavra de ligação não fica no fim da frase."""
    pals, grupos, atual = mostrar(ato["palavras"]), [], []
    for p in pals:
        if atual and len(" ".join(x["w"] for x in atual + [p])) > MAX:
            mover = []
            while len(atual) > 1 and atual[-1]["w"].lower().strip(".,;:!?") in LIGA:
                mover.insert(0, atual.pop())
            grupos.append(atual)
            atual = mover
        atual.append(p)
        if p["w"][-1] in ".,;:!?…":
            grupos.append(atual)
            atual = []
    if atual:
        grupos.append(atual)
    out = [dict(t0=g[0]["t0"], texto=" ".join(x["w"] for x in g).rstrip(".,;:"), voz=ato["fala"]["voz"]) for g in grupos]
    for a, b in zip(out, out[1:]):
        a["t1"] = b["t0"]
    if out:
        out[-1]["t1"] = round(min(ato["t1"], pals[-1]["t1"] + 0.45), 3)
    return out


def main():
    if SEM_VOZ:
        tempo, trans = estimar(), None
    else:
        subprocess.run([sys.executable, str(NUCLEO / "2d" / "narrar.py"), str(pasta), *sys.argv[2:]], check=True)
        tempo = json.loads((pasta / "tempo.json").read_text())
        trans = transcrever(pasta / "audio" / "narracao.wav")
    legenda = []
    for a in tempo["atos"]:
        if a.get("fala"):
            a["palavras"] = distribuir(a["fala"]["texto"], a["fala"]["t0"], a["fala"]["t1"]) if trans is None else palavras_do_ato(a["fala"], trans)
            legenda += frases(a)
    cauda = r.get("cauda", 0)  # o último cartão fica na tela depois da última palavra (o fim escurece por cima)
    if cauda:
        tempo["atos"][-1]["t1"] = round(tempo["atos"][-1]["t1"] + cauda, 3)
        tempo["total"] = round(tempo["total"] + cauda, 3)
    tempo["legenda"] = legenda
    tempo["ativos"] = str((pasta / "ativos").resolve())
    tempo["pecas"] = list(r.get("ativos", {}))
    tempo["fps"] = r.get("fps", 30)
    (pasta / "tempo.json").write_text(json.dumps(tempo, ensure_ascii=False, indent=1))
    print(f"ok: {len(tempo['atos'])} atos, {tempo['total']:.1f}s, {len(legenda)} frases de legenda{' (sem voz: tempo estimado)' if SEM_VOZ else ''}")


if __name__ == "__main__":
    main()
