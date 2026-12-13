"""Alternativa local ao ativos.py: gera as peças do roteiro com um modelo aberto (Z-Image Turbo), sem chave e sem rede.

Uso (de dentro da pasta do estilo): python3 ../../nucleo/ativos_local.py episodios/<slug> [nome ...] [--largura 720] [--passos 8]
Roda no processador pelo stable-diffusion.cpp, em .modelos/sdcpp (fora do git): o binário em src/build/bin/sd-cli e os
pesos em models/ (z_image_turbo-Q4_K.gguf, Qwen3-4B-Instruct-2507-Q4_K_M.gguf, split_files/vae/ae.safetensors).

Mesma lista "ativos" do ativos.py. O modelo local não recebe imagem de referência: em vez disso, a descrição de cada
peça de "refs" (o retrato do personagem) entra no prompt, e a peça usa a semente do personagem, para o rosto sair
parecido entre os planos. Peças só de referência ("…-ref") e transparentes não são geradas. Cache: peça que já existe
em ativos/<nome>.png fica (para refazer, apagar o png). Grava também ativos/<nome>.local.json (prompt e parâmetros).
É emergência, como o voz_local: a Higgsfield continua sendo o padrão do estúdio.
"""

import json
import re
import subprocess
import sys
import time
import zlib
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SD = RAIZ / ".modelos" / "sdcpp"
BIN = SD / "src" / "build" / "bin" / "sd-cli"
M = SD / "models"

args = sys.argv[1:]
opc = {"--largura": 720, "--passos": 8}
for k in list(opc):
    if k in args:
        i = args.index(k); opc[k] = int(args[i + 1]); del args[i:i + 2]
pasta = Path(args[0])
r = json.loads((pasta / "roteiro.json").read_text())
A = pasta / "ativos"; A.mkdir(exist_ok=True)
nomes = args[1:] or [n for n, p in r["ativos"].items() if not n.endswith("-ref") and not p.get("transparente")]


def descricao(ref):  # "Close-up portrait of Davi, a 19-year-old..." -> "Davi, a 19-year-old ..." (sem enquadramento nem luz)
    t = r["ativos"][ref]["prompt"]
    t = re.sub(r"^(Close-up )?[Pp]ortrait( reference)? of ", "", t)
    return re.split(r", (neutral expression|soft)", t)[0].rstrip(". ")


def tamanho(prop):
    a, b = (int(x) for x in prop.split(":"))
    w = opc["--largura"]; h = round(w * b / a / 16) * 16
    return w, h


for nome in nomes:
    p = r["ativos"][nome]
    if (A / f"{nome}.png").exists():
        print(f"{nome}: já existe", flush=True); continue
    refs = p.get("refs", [])
    quem = " ".join(f"{descricao(x)}." for x in refs)
    prompt = f"{p['prompt']} {('Characters: ' + quem) if quem else ''} {r['estilo_prompt']}".replace("  ", " ")
    w, h = tamanho(p.get("proporcao", "9:16"))
    seed = zlib.crc32(("+".join(refs) or nome).encode()) % 100000
    cmd = [str(BIN), "--diffusion-model", str(M / "z_image_turbo-Q4_K.gguf"), "--vae", str(M / "split_files/vae/ae.safetensors"),
           "--llm", str(M / "Qwen3-4B-Instruct-2507-Q4_K_M.gguf"), "-p", prompt, "--cfg-scale", "1.0", "--steps", str(opc["--passos"]),
           "-W", str(w), "-H", str(h), "-s", str(seed), "-t", "4", "-o", str(A / f"{nome}.png")]
    t0 = time.time()
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode or not (A / f"{nome}.png").exists():
        sys.exit(f"{nome}: ERRO\n{(res.stderr or res.stdout)[-800:]}")
    (A / f"{nome}.local.json").write_text(json.dumps({"modelo": "z_image_turbo-Q4_K", "prompt": prompt, "w": w, "h": h, "seed": seed,
                                                      "passos": opc["--passos"]}, ensure_ascii=False, indent=1))
    print(f"{nome}: ok ({w}x{h}, {time.time() - t0:.0f} s)", flush=True)
print("ok:", A)
