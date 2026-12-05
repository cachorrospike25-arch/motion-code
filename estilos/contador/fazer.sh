#!/bin/bash
# Episódio completo: narração (Kokoro, repositório tts-video-pipeline) -> linha do tempo -> render 2D -> entrega.
# Uso: ./fazer.sh episodios/<slug>
set -e
cd "$(dirname "$0")"
EP="${1:?passe a pasta do episódio}"; SLUG=$(basename "$EP")
PY="${TTSVP_PY:-../../../tts-video-pipeline/.venv/bin/python}"
"$PY" narrar.py "$EP" 2>&1 | grep -v -i "warn\|super()\|WeightNorm"
mkdir -p "../../prontos/contador/$SLUG"
node ../../nucleo/reels/render.mjs motor/pagina.html "$EP" "../../prontos/contador/$SLUG/$SLUG.mp4"
cp "$EP/audio/narracao.wav" "../../prontos/contador/$SLUG/narracao.wav"
echo "pronto: prontos/contador/$SLUG"
