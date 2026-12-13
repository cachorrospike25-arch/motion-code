"""Voz local, sem chave nem internet na hora de falar: Kokoro-82M (Apache-2.0) em ONNX, com as vozes pt-BR.

Alternativa ao Fish quando a chave falta ou falha (VOZ=kokoro no .env ou no ambiente). Vozes pt-BR: pm_alex e
pm_santa (masculinas), pf_dora (feminina). Fonemas pelo espeak-ng (instalar: apt-get install espeak-ng / brew install espeak-ng).
Roda num venv próprio em .modelos/kokoro-venv (Python 3.12: o kokoro-onnx ainda não sai no 3.13), com o modelo em .modelos/kokoro.

Preparar uma vez: python3 nucleo/voz_local.py preparar
Falar: python3 nucleo/voz_local.py falar "<texto>" <voz> <velocidade> <saida.wav>   (o voz.py chama sozinho)
"""

import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
MOD = RAIZ / ".modelos" / "kokoro"
VENV = RAIZ / ".modelos" / "kokoro-venv"
PY = VENV / "bin" / "python"
REPO = "onnx-community/Kokoro-82M-v1.0-ONNX"
VOZES = ["pm_alex", "pm_santa", "pf_dora"]


def preparar():
    if not PY.exists():
        subprocess.run(["python3.12", "-m", "venv", str(VENV)], check=True)
        subprocess.run([str(PY), "-m", "pip", "install", "-q", "kokoro-onnx", "soundfile", "huggingface_hub"], check=True)
    if not (MOD / "voices.npz").exists():
        subprocess.run([str(PY), "-c", f"""
import numpy as np
from huggingface_hub import hf_hub_download
for f in ["onnx/model.onnx"] + [f"voices/{{v}}.bin" for v in {VOZES!r}]:
    hf_hub_download({REPO!r}, f, local_dir={str(MOD)!r})
np.savez({str(MOD / "voices.npz")!r}, **{{v: np.fromfile({str(MOD)!r} + f"/voices/{{v}}.bin", dtype=np.float32).reshape(-1, 1, 256) for v in {VOZES!r}}})
"""], check=True)
    print("ok: Kokoro pronto em", MOD)


def falar(texto, voz, velocidade, saida):
    if not PY.exists() or not (MOD / "voices.npz").exists():
        preparar()
    subprocess.run([str(PY), "-c", f"""
import soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro({str(MOD / "onnx" / "model.onnx")!r}, {str(MOD / "voices.npz")!r})
a, sr = k.create(sys.argv[1], voice=sys.argv[2], speed=float(sys.argv[3]), lang="pt-br")
sf.write(sys.argv[4], a, sr, format="WAV")
""", texto, voz, str(velocidade), str(saida)], check=True)


if __name__ == "__main__":
    if sys.argv[1] == "preparar":
        preparar()
    else:
        falar(*sys.argv[2:6])
