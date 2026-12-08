#!/bin/zsh
# Anúncio do Monitor: narração -> legenda POV no tempo.json -> quadros -> batida e efeitos -> mixagem -> entrega.
# Uso: ./fazer.sh episodios/<slug> [--ate N]
# Sem chave do Fish: VOZ_LOCAL=pm_alex KOKORO_DIR=<pasta> (voz de rascunho). Fora do Mac: CHROME=<caminho do Chrome>.
set -e
cd "${0:A:h}"
EP="${1:?passe a pasta do episódio}"
SLUG="${EP:t}"
RAIZ="../.."
python3 ../../nucleo/2d/narrar.py "$EP" "${@:2}"
python3 -c "import json,sys; p=sys.argv[1]; r=json.load(open(p+'/roteiro.json')); t=json.load(open(p+'/tempo.json')); t['pov']=r.get('pov',''); json.dump(t,open(p+'/tempo.json','w'),ensure_ascii=False,indent=1)" "$EP"
node ../../nucleo/2d/capturar.mjs motor/pagina.html "$EP"
python3 som.py "$EP"
ffmpeg -loglevel error -y -i "$EP/$SLUG.mp4" -i "$EP/audio/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$EP/$SLUG-final.mp4"

[[ " $* " == *" --ate "* ]] && { echo "teste (não vai para prontos/): ${EP:A}/$SLUG-final.mp4"; exit 0; }
P="$RAIZ/prontos/monitor/$SLUG"
mkdir -p "$P"
cp "$EP/$SLUG-final.mp4" "$P/$SLUG.mp4"
cp "$EP/audio/narracao.wav" "$EP/roteiro.json" "$P/"
echo "pronto: ${P:A}"
