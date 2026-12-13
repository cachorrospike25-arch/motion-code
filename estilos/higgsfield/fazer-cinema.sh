#!/bin/bash
# Higgsfield, variação cinema: ./fazer-cinema.sh episodios/<slug> [--ate N] [--sem-voz]
# tempo (narração Fish, palavras, legenda) -> desenho quadro a quadro (motor-cinema/) -> som (trilha tensao, ambientes, efeitos
# vindos do desenho) -> montagem -> entrega em prontos/higgsfield/<slug>/. --ate N e --sem-voz são teste (não entregam).
# As peças da Higgsfield não saem daqui (custam crédito): python3 ../../nucleo/ativos.py episodios/<slug>, antes.
# Na sessão na nuvem: CHROME_BIN=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome ./fazer-cinema.sh ...
set -e
cd "$(dirname "$0")"
EP="${1:?passe a pasta do episódio}"
EP="${EP%/}"; SLUG="$(basename "$EP")"
mkdir -p "$EP/audio"
python3 motor-cinema/tempo.py "$EP" "${@:2}"
node ../../nucleo/2d/capturar.mjs motor-cinema/pagina.html "$EP"
python3 motor-cinema/som.py "$EP"
ffmpeg -loglevel error -y -i "$EP/$SLUG.mp4" -i "$EP/audio/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k \
  -shortest -movflags +faststart "$EP/$SLUG-final.mp4"
[[ " $* " == *" --ate "* || " $* " == *" --sem-voz "* ]] && { echo "teste (não vai para prontos/): $PWD/$EP/$SLUG-final.mp4"; exit 0; }
P="../../prontos/higgsfield/$SLUG"
mkdir -p "$P"
cp "$EP/$SLUG-final.mp4" "$P/$SLUG-9x16.mp4"
cp "$EP/audio/narracao.wav" "$EP/audio/trilha.wav" "$EP/audio/efeitos.wav" "$EP/roteiro.json" "$P/"
echo "pronto: $(cd "$P" && pwd)"
