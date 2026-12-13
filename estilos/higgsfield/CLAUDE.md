# Higgsfield

Estilo-mãe da soma **pintura da Higgsfield + animação em código**. A Higgsfield pinta as peças paradas (fundo, personagem em partes, texturas) e o código faz tudo o que acontece no tempo (câmera, movimento, brilho, profundidade, diagrama, sincronia com a fala). Uma não substitui a outra: a IA entra onde o código puro fica pobre (textura, material, luz, forma orgânica) e o código entra onde a IA não tem controle (tempo, geometria exata, consistência entre quadros).

Nome dado pelo Macks em 21/10/2026. O roteiro escolhe a **variação** (`"variacao"`). `prancha` mantém o motor Canvas existente, em `motor/`. `motion-pro` é a variação de produto 3D em bancada, com motor Blender separado em `motor-motion-pro/`; usa modelos e vistas da Higgsfield, com animação e interface em código. `cinema` é a série realista em 9:16 (peças fotorrealistas da Higgsfield, câmera, luz de tela, chuva, apps, grão e legenda em código), motor em `motor-cinema/`.

## Estado dos episódios

| Episódio | Etapa | Próximo passo |
|---|---|---|
| `000-prova-abelha` | **prova aprovada** (21/10/2026), variação `prancha`: a abertura da Prancha Viva 001, 6 s, 16:9 | nenhum (continua rodando no motor de atos: só usa a cena `favo`) |
| `001-ciclo-da-abelha` | **aprovado** (21/10/2026): os 13 atos da Prancha Viva 001 com a mesma narração, 62,8 s, 16:9; 17 peças pintadas; renderizado como teste, ainda não entregue | 9:16 e 1:1 e entregar em `prontos/higgsfield/` |
| `003-pix-das-3-ep1` | **entregue com voz local, provisório** (13/12/2026), variação `cinema`: PIX DAS 3, ep. 1 "Oito mil", 11 atos, 9:16, 56,6 s, em `prontos/higgsfield/003-pix-das-3-ep1/` (vídeo + narração, trilha e efeitos separados). Voz pelo Kokoro (`VOZ=kokoro`: narrador `pm_alex`, Nando `pm_santa`), porque o Fish deste ambiente na nuvem falhou (o proxy responde "upstream auth failed" para api.fish.audio). As 9 peças da Higgsfield não foram pintadas (a nuvem não alcança a Higgsfield): o motor desenha todas em código | 1) o Macks ver e ouvir; 2) voz do Fish: com a chave funcionando, apagar `audio/[0-9]*_*.mp3` e rodar `./fazer-cinema.sh episodios/003-pix-das-3-ep1` sem `VOZ` (ouvir antes as vozes provisórias `narrador-noite` e `nando`); 3) pintar as peças (`python3 ../../nucleo/ativos.py episodios/003-pix-das-3-ep1`, ~34 créditos: 3 em 2k e 6 em 4k) e renderizar de novo; 4) ler `followers_count` no Windsor na hora de postar |
| `004-do-pouco-ep1` | **entregue com fotos realistas, aguardando ver** (13/12/2026), variação `cinema`: troca a história do 003 a pedido do Macks. DO POUCO, ep. 1 "O primo": o Davi, de CLT, conversa com o primo Rafa, que oferece ensinar; SEGUE = aprende com o primo, CURTE = continua na CLT. 11 atos, 9:16, 47,6 s, em `prontos/higgsfield/004-do-pouco-ep1/`. Voz Kokoro (`davi` = `pm_santa`, `primo` = `pm_alex`). As 8 fotos de cinema saíram do Z-Image Turbo local (`nucleo/ativos_local.py`, 576×1024, ~8 min cada no processador), porque a Higgsfield não é alcançada daqui; o rosto do Davi e do Rafa se manteve entre os planos pela descrição fixa e a mesma semente. `quarto` e `aprende` saíram claros: o código escurece para a noite (`noite`) e acende a tela | 1) o Macks ver; 2) se quiser mais definição, repintar na Higgsfield no Mac (`ativos.py`, com `davi-ref` e `rafa-ref`) ou gerar aqui em 720 de largura; 3) voz do Fish quando a chave funcionar; 4) ler `followers_count` no Windsor na hora de postar |
| `002-motion-pro-picape` | **prova renderizada e verificada** (22/10/2026), variação `motion-pro`: Toyota 4×4 original da Higgsfield; 12 s, Full HD, 24 fps, montagem em bancada, interface, trilha e efeitos | avaliação do Macks; MP4 na pasta do episódio |

## Variação Motion Pro

- Referência: `~/Downloads/Motion pro.mp4`. Análise de todos os 288 frames e pranchas em `referencia/motion-pro/analise.md`.
- Linguagem: bancada 3D bege, luz quente, materiais físicos, movimentos rápidos de câmera com desaceleração, cartões que saem da tela, componentes que se encaixam e encerramento em pedestal. Grafismos marfim, coral, grafite e verde-lima. O material de risografia da `prancha` não se aplica automaticamente a esta variação.
- Identidade do produto vem do ativo existente. No 002, conservar pintura creme, faixas marrom/laranja/dourado, cromados, proporções e pneus da Toyota; não transformá-la em monster truck.
- O GLB original é preservado. O motor cria malhas de trabalho para rodas, carroceria e faróis, mantendo as UVs, e uma estrutura interna demonstrativa para a montagem. Não se trata de um modelo CAD mecânico.
- `motor-motion-pro/cena.py`: cenário, câmera, interface, separação de componentes e linha do tempo. Cada frame é função do tempo; pode renderizar quadros isolados com `--frames` ou os 288 com `--render all`.
- `motor-motion-pro/som.py`: efeitos sincronizados. A trilha do 002 foi recuperada de uma geração Sonilo existente na Higgsfield.
- `bash fazer-motion-pro.sh episodios/002-motion-pro-picape`: render e composição; `--montar` reaproveita os PNGs. A prova permanece na oficina do episódio até avaliação; só entrega aprovada vai para `prontos/`.

## Variação Cinema (série realista, 9:16)

Cenas de cada série num arquivo próprio carregado pelo `pagina.html`: `cenas.js` (PIX DAS 3, e a infraestrutura: quarto, celular, apps, rua, silhuetas) e `cenas-do-pouco.js` (DO POUCO: `foto(c, u, nome)` põe a peça com a câmera andando e devolve `false` se ela não existe, para cair no desenho em código). Legenda azul-clara para a fala do outro personagem (`nando`, `primo`).

Primeiro episódio: `003-pix-das-3-ep1` (PIX DAS 3, série interativa sobre golpe de Pix; ficção às claras, nomes e rostos originais, app de banco genérico). Linguagem: noite, luz fria da tela do celular e poste de LED branco (nada de laranja no Nando nem na rua, pedido do Macks em 13/12/2026; a lembrança é lavada, quase sem cor, com névoa fria), câmera na mão bem leve e sempre andando devagar, soco de câmera no número que importa, grão de película a 24 poses/s, faixas pretas de cinema (6,2% em cima e embaixo) com a hora digitada na faixa de cima, legenda curta com tarja.

- **Peças** (`ativos` do roteiro, `estilo_prompt` fotográfico 35 mm): `davi-ref` (referência do rosto, vai como `refs` em todas com ele), `quarto` (fundo 4k), `davi-cama` e `nando` (recortados), `davi-rosto`, `mao-celular` (tela branca: o código desenha a tela), `rua-noite`, `bike`, `porta-mae`. **Toda peça tem a versão em código** no `motor-cinema/cenas.js`, no mesmo lugar e na mesma luz: o episódio roda inteiro antes de pintar, e cada png que cai em `ativos/` entra no lugar da versão em código no próximo render. Depois de pintar a `mao-celular`, medir onde fica a tela na pintura para encaixar o app (hoje o celular é sempre o de código, com a mão em código por cima).
- **Telas de app são sempre código** (`appBanco`, `appChat`, `appComprovante`): saldo que conta, notificação que desce com mola, "digitando…", mensagem que pula, realce no nome do comprovante. Nada de marca real.
- **Tempo** (`motor-cinema/tempo.py`): narração pelo `nucleo/2d/narrar.py` (cada ato pode ter a sua voz: `"voz": "nando"` na narração), palavras pelo faster-whisper (grafia do roteiro), frases da legenda de até ~24 letras que não terminam em palavra de ligação. `"mostrar"` no roteiro troca o falado pelo lido na legenda ("quarenta e sete reais" → "R$ 47"). `--sem-voz` estima o tempo pelas sílabas para testar o desenho sem o Fish.
- **Cena** = `{desenha(c, u, d), sons(d), marcas(d), ambiente, entrada, trilha}` em `CENAS`. `d.pal("oito")` é quando a palavra é dita (segundos do ato): o soco, a notificação, a mensagem, o realce e os cartões da escolha caem na palavra. `entrada`: `clarao-branco` (vai para a lembrança), `clarao-frio` (volta), `preto`. `trilha`: `corta` (silêncio seco no ato, volta no seguinte), `some` (desce 0,6 s antes e não volta), `fora`.
- **Som** (`motor-cinema/som.py`): `eventos()` do motor vira `eventos.json` (o som nasce do desenho); efeitos sintetizados (vibração, notificação, soco com puxada, coração, título, clarão, brilho da corrente, papel, mensagem, porta rangendo, toque, tique, virada do relógio, pop, subida); ambiente por cena (chuva, rua, casa, tom de sala) correndo o vídeo inteiro, sem silêncio digital; trilha `tensao` do `nucleo/trilha.py` (drone em Ré com a segunda menor, pulso de coração a 40 bpm, piano solto) a -17 dB da voz; mix final em -14 LUFS (Reels). `tweaks.json`: `voz`, `trilha`, `efeitos` em dB.
- **Voto** (`"voto"` no roteiro): a escolha boa no SEGUIR, a menos boa no CURTIR. Antes de postar, ler `followers_count` do Instagram no Windsor (conector `instagram`, conta fora_do_roteiroai) e anotar no roteiro; 24 h depois, ler de novo. Subiu 10 ou mais: o ep. 2 segue o SEGUIR e abre mostrando o número real. Nenhum número inventado.
- **Duração**: o texto do roteiro manda. O 003 pedia ~40 s, mas a escolha (36 palavras) e o fecho (24) não cabem em 6 s cada: saiu com 56,6 s. `"cauda"` no roteiro segura o último cartão depois da última palavra (1,6 s no 003, para o "LINK NA BIO" ficar na tela antes do escuro).
- `./fazer-cinema.sh episodios/<slug> [--ate N] [--sem-voz]` (bash): tempo → `capturar.mjs` → som → montagem; sem teste, entrega `<slug>-9x16.mp4` + faixas em `prontos/higgsfield/<slug>/`. Na nuvem: `CHROME_BIN=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. Render: ~5 min para 54 s.

## Regras da soma

1. **A geometria vem do código antes da pintura.** `guias.py` desenha a planta (ex.: o favo, célula por célula, com o tipo de cada uma) e grava as coordenadas (`favo.json`). A planta vai como imagem de referência para a Higgsfield, que pinta por cima dela. Resultado da prova: as células pintadas caem exatamente nas da planta, e o motor anima em cima de cada uma (o brilho do mel, o hexágono do "aqui").
2. **A IA entrega peças, nunca o quadro pronto.** Fundo em 4k (maior que o quadro, para a câmera andar), personagem recortado e **em partes** (a abelha sem asas e as asas soltas, com o ponto de giro na raiz). `background: transparent` do GPT Image 2.5 já entrega o recorte.
3. **Uma referência de estilo para tudo.** A primeira pintura aprovada (o favo) é a referência de todas as outras peças (`--image favo.png`). Prompt de estilo comum: ilustração científica de naturalista, prancha editorial à mão, textura de risografia, hachura fina, paleta de mel e âmbar, luz suave do alto à esquerda.
4. **Uma passada final de código por cima de tudo**: o grão de risografia do `nucleo/2d/base.js` e a vinheta quente, sobre a pintura e o desenho de código juntos, para virar um material só.
5. **Profundidade**: lente macro (centro nítido, bordas do quadro desfocadas por máscara radial), sombra das peças no fundo, coisas perto da lente grandes e desfocadas, partículas em várias distâncias.

## Motor e peças

- `guias.py`: plantas geradas por código antes da pintura (`favo`). `python3 guias.py favo episodios/<slug>/ativos`.
- `python3 ../../nucleo/ativos_local.py episodios/<slug> [nome ...] [--largura 576]`: alternativa sem rede nem chave (Z-Image Turbo no stable-diffusion.cpp, em `.modelos/sdcpp`, fora do git). Sem imagem de referência: a descrição das peças de `refs` entra no prompt e a semente é a do personagem, para o rosto se manter entre os planos. ~8 min por foto 576×1024 em 4 núcleos.
- `python3 ../../nucleo/ativos.py episodios/<slug> [nome ...]` (comum a todo estilo que usa a Higgsfield): pinta as peças da lista `ativos` do roteiro (prompt, `refs` para outras peças, `proporcao`, `res`, `transparente`), com o `estilo_prompt` do roteiro no fim de cada prompt. Peças sem dependência pendente saem em paralelo; peça que já existe não é pintada de novo (para refazer, apagar o png). Uma peça pode partir de outra por edição (`celula-fechada` é a `celula` com a tampa; `pupa-olhos` é a `pupa` dias depois): sai alinhada com a original.
- `episodios/<slug>/ativos/`: as peças pintadas, a planta (`favo-guia.png`, `favo.json`) e a resposta de cada geração (`*.resposta.json`, com o prompt e a URL).
- `motor/cena.js` (o motor): carrega as peças (o `fazer.sh` grava em `tempo.json` o caminho, `ativos`, e a lista, `pecas`), desenha o ato da vez e as passagens da Prancha Viva (`iris`, `funde`/`forma`, `afasta`), depois a lente macro, a poeira, o grão e a vinheta. Peças de apoio: `vista` (câmera sobre uma pintura), `abelha` (`ABELHA` guarda onde ficam tórax, ombros e raiz da asa no recorte), `sprite`, `brilhoMel`, `hexLuz`, `linhaGiz`.
- `motor/cenas.js`: uma função por cena, `CENAS[nome](c, u, d)`. `PECA` guarda onde as coisas ficam em cada pintura (centro e raio da célula, a colmeia e as macieiras no mapa, as flores do galho), medido com uma grade sobre a pintura depois de pintar.
- `fazer.sh episodios/<slug> [--ate N]`: narração (`nucleo/2d/narrar.py`), desenho, trilha `contos` como na Prancha Viva, mixagem e entrega em `prontos/higgsfield/`. Com `--ate` é teste.
- Render: ~20 s por segundo de vídeo em 16:9 (fundo em 4k e desfoque em tela cheia a cada quadro). Ainda não otimizado.

## Custos (21/10/2026)

GPT Image 2.5: qualidade alta em 2k = 2,75 créditos; em 4k = 4,25. A prova gastou 3 imagens (~10 créditos: o favo em 4k, a abelha e as asas em 2k). O 001 pintou mais 14 (46,5 créditos).

## A fazer

- Abelha andando: as patas são fixas (o passo é só a velocidade pulsando). Se incomodar, gerar as patas em partes também.
