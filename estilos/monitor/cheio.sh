#!/bin/zsh
# Versão cheia: o anúncio ocupando o vídeo inteiro, sem a sala. Reaproveita a narração e a mixagem do fazer.sh.
# Uso: ./cheio.sh episodios/<slug>   (depois do ./fazer.sh do mesmo episódio)
set -e
cd "${0:A:h}"
EP="${1:?passe a pasta do episódio}"; SLUG="${EP:t}"
python3 -c "import json,sys; p=sys.argv[1]+'/tempo.json'; t=json.load(open(p)); t['cheio']=True; json.dump(t,open(p,'w'),ensure_ascii=False,indent=1)" "$EP"
node ../../nucleo/2d/capturar.mjs motor/pagina.html "$EP"
python3 -c "import json,sys; p=sys.argv[1]+'/tempo.json'; t=json.load(open(p)); t.pop('cheio',None); json.dump(t,open(p,'w'),ensure_ascii=False,indent=1)" "$EP"
P="../../prontos/monitor/$SLUG"; mkdir -p "$P"
ffmpeg -loglevel error -y -i "$EP/$SLUG.mp4" -i "$EP/audio/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$P/$SLUG-cheio.mp4"
ffmpeg -loglevel error -y -i "$P/$SLUG-cheio.mp4" -c:v libx264 -crf 25 -preset slow -maxrate 4M -bufsize 8M -pix_fmt yuv420p -c:a copy -movflags +faststart "$P/$SLUG-cheio-instagram.mp4"
echo "pronto: ${P:A}/$SLUG-cheio.mp4"
