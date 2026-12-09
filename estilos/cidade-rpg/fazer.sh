#!/bin/bash
# Episódio completo da Cidade RPG: narração (Kokoro, repositório tts-video-pipeline) -> linha do tempo -> render em pixel art -> entrega.
# Uso: ./fazer.sh episodios/<slug>
set -e
cd "$(dirname "$0")"
EP="${1:?passe a pasta do episódio}"; SLUG=$(basename "$EP")
PY="${TTSVP_PY:-../../../tts-video-pipeline/.venv/bin/python}"
"$PY" narrar.py "$EP" 2>&1 | grep -v -i "warn\|super()\|WeightNorm"
mkdir -p "../../prontos/cidade-rpg/$SLUG"
node ../../nucleo/reels/render.mjs motor/pagina.html "$EP" "../../prontos/cidade-rpg/$SLUG/$SLUG.mp4"
cp "$EP/audio/narracao.wav" "../../prontos/cidade-rpg/$SLUG/narracao.wav"
echo "pronto: prontos/cidade-rpg/$SLUG"
