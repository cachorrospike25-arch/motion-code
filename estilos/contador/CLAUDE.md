# Contador

Reels de fábula social em cartum 2D vertical (1080x1920, 30 fps, Canvas): uma cidade onde todo mundo anda com o **número de seguidores em cima da cabeça**, num balãozinho branco. O número decide tudo: entrar no café ("SÓ +1.000"), pegar o ônibus ("MÍN. 50"). Quem tem **0 é cinza** (filtro `grayscale` no Canvas). No fim do dia passa o **caminhão do Apagador**, com uma borracha gigante num braço, e apaga de cima para baixo quem ainda tem 0. A virada: o número do protagonista sobe para 1, a cor volta numa onda a partir do balão, o caminhão passa reto, e a narração diz que esse 1 foi alguém que seguiu o perfil. Fecha com o apelo ("ajuda o Tito a subir: segue o perfil e comenta SUBIU"), uma meta ("PRO ÔNIBUS 1/50") e o cartão "SEGUE O PERFIL @fora_do_roteiroai".

Origem: um reel que o Macks mandou em 05/12/2026 (link do Instagram, inacessível daqui; ele descreveu: sem cor porque tem 0, número na cabeça, caminhão que apaga quem tem 0, sobe para 1, apelo, sociedade em que se precisa de X seguidores para pegar ônibus). Estilo novo próprio, a pedido dele; não é a Lojinha.

## Decisões

- Só 9:16 (feito para reels).
- Visual: contorno azul-noite `#1c2033`, gente "feijão" (cabeça grande, moletom com bolso), cidade de dia que entardece (céu, sol descendo, estrelas, janelas e postes acendendo, tom `multiply` por cima). Fontes Titan One e Fredoka de `nucleo/fontes/`. Legenda palavra a palavra igual à da Lojinha (é a cara do perfil).
- Narração: Kokoro local (`pf_dora`), pelo núcleo `nucleo/reels/narrar.py`; trilha marimba em **menor e lenta** até o número subir, depois **maior e mais rápida**; efeitos sintetizados (ronco do ônibus e do caminhão, freio a ar, porta, bipe do caminhão, borracha esfregando, batida de tensão, arpejo quando sobe). Tudo em `narrar.py` (`mixar`).
- Fases fixas no motor (o roteiro só marca o instante): ônibus chega em 1,6 s e abre a porta em 1,7 s, a fila embarca a cada 0,35 s; borracha desce em 0,5 s e esfrega por 2 s; caminhão leva 1,8 s do primeiro ao Tito.

## Estado dos episódios

| Episódio | Etapa |
|---|---|
| `001-o-zero` (Tito tem 0, o Apagador, sobe para 1; 47 s) | postado (05/12/2026, instagram.com/reel/Dgka-c8RdOO) |
| `002-o-beto-volta` (dia seguinte: o Beto é só um contorno de giz, a Lia segue e ele se redesenha; o Tito chega; gancho: o Apagador volta à noite; 44,5 s, termina com cartão do produto: "Quer um vídeo assim?", 48 h, sem gravar, teste de 15 s grátis, link na bio) | postado (05/12/2026) |
| `003-os-catorze` (3ª noite: o caminhão trava na rua, 14 novos seguidores entram como uma multidão colorida, o Apagador dá ré; meta 135/150; dados reais de seguidores; 46,7 s, termina com cartão do produto) | postado (05/12/2026, instagram.com/reel/DglDfExxhGU) |
| `004-cento-e-noventa` (4ª noite: a cidade pula de 135 para 190, notificações com os nomes de quem pediu para entrar (Lucas, Ana Clara, Isa, Yasmim), o Apagador dá ré sem desligar o motor, ideia da Luana (perfil do Tito), meta 190/200; o balão do Tito rola de 135 para 190 junto com o +55; 44,3 s, cartão do produto) | postado (06/12/2026, instagram.com/reel/Dgnj-3RNSeW) |
| `005-o-onibus` (5ª manhã: o Tito dorme com 190 e acorda com 192 (dado real), a Naara dentista pede pra morar na cidade, o ônibus "SÓ +50" que barrou o Tito no 001 para, ele embarca e aparece na janela; meta 192/200; 46,5 s, cartão do produto) | postado (07/12/2026, instagram.com/reel/DgpPYXlhd0A) |
| `006-duzentos-e-catorze` (6ª manhã, dia do lançamento do curso: o Tito precisava de 8 pra 200 e acorda com 214 (dado real de 12/12, eram 192), notificação "+22"; olha pro Café VIP "SÓ +1.000"; meta PRO CAFÉ VIP 214/1000; apelo único COMENTA SUBIU + "manda pra alguém que tá começando do zero"; final do curso "abre hoje"; 35,7 s) | postado (12/12/2026, media 18103447316155263) |
| `007-duzentos-e-dez` (7ª manhã: o Tito tinha 214 e acorda com 210 (dado real de 17/12/2026), o balão cai piscando vermelho e a notificação mostra "-4"; "Dói? Dói. Mas 210 continuam aqui": a multidão entra e ele decide cuidar de quem ficou; meta PRO CAFÉ VIP 210/1000; apelo único COMENTA FIQUEI + "manda pra quem não desiste fácil"; final do curso "já está aberto"; 33,5 s; feito e postado sem revisão prévia, por autorização do Macks) | postado (17/12/2026, media 17884249056632057) |
| `008-duzentos-e-oito` (8ª manhã: o Tito tinha 214, depois 210, acorda com 208 (dado real de 21/12/2026, lido sem cache), notificação "-2"; o farol do Apagador acende no fim da rua, mas ele só leva quem chega a zero e 208 ainda estão aqui (a multidão entra); a conta: se cada um trouxer 1, vira 416; meta PRO CAFÉ VIP 208/1000; apelo único COMENTA ENTREI com o seu nome + "manda pra quem ainda não chegou"; **promessa: quem comentar ENTREI com o nome aparece na cidade no 009**; nenhum FIQUEI do 007 apareceu nos dados, por isso o 008 não cita comentários; final do curso "já está aberto"; 35 s; feito e postado sem revisão prévia, por autorização do Macks) | postado (21/12/2026, media 18433854658154264) |

## Como roda (de dentro desta pasta)

`./fazer.sh episodios/<slug>`: `narrar.py` (núcleo `nucleo/reels/narrar.py`: uma fala por vez no Kokoro, cache por fala, legendas e eventos em tempo absoluto em `audio/linha.json`) -> `nucleo/reels/render.mjs` (Playwright/Chromium, quadro a quadro, ffmpeg) -> `../../prontos/contador/<slug>/`.
Quadro solto: `node ../../nucleo/reels/render.mjs motor/pagina.html episodios/<slug> <pasta> --still 3,16,31`.

## roteiro.json

`cena`: `tito` (protagonista: `x`, `v`), `beto` (o outro 0, que o caminhão apaga: `x`, `v`), `fila` (quem embarca: `x`, `num`, `v`), `passantes` (andam ao fundo e vão embora quando escurece: `x`, `vel` px/s, `num`, `v`). `v` = `pele`, `cor` (moletom), `calca`, `cabelo` (`topete|curto|longo|afro|careca`), `cabCor`, `oculos`.
`falas[]`: `texto` (legenda), `voz` (grafia para o TTS, números por extenso), `destaque`, `pausa`, `eventos[]` com `em` (segundos desde o início da fala; negativo = antes do fim):
`numeros` (balões aparecem; sem ele os balões não aparecem), `pulsa`, `placa` (`alvo`: `cafe|ponto`), `camera` (`x`, `y`, `z`, `dura`; aberto = 540, 1060, 1.12), `pulsa_tito`, `expr` (`quem: tito`, `neutro|triste|choque|feliz`), `onibus`, `porta`, `entardece`, `caminhao`, `apaga`, `chega`, `sobe`, `passa`, `notifica` (`texto`), `acena`, `meta` (`rotulo`, `atual`, `total`), `fim` (`titulo`, `linha`).

Do 002 em diante: `cena.beto.modo: "contorno"` (Beto em giz, só a borda de fora, desenhada num canvas à parte por `contorno()`), `cena.restos` (migalhas da borracha no chão), `cena.lia` (`x`, `de`, `num`, `v`; entra com `entra` `quem: lia`), `cena.tito.cor: true` (Tito já colorido com `num`, entra com `entra` `quem: tito`), passantes com `frente: true`, `y`, `s` (passam na frente de todo mundo). Eventos novos: `pulsa_beto`, `seguir` (botão SEGUIR com o dedo que toca, vira SEGUINDO), `redesenha` (0 vira 1, o Beto se preenche de baixo para cima e a cor volta do balão), `farol` (giroflex e farol do Apagador entrando pela esquerda), `acena` e `expr` com `quem` (`tito`, `beto`, `lia`).

## Ideias para os próximos

- **🔥 O NÚMERO EM CIMA DA CABEÇA DO TITO É O NÚMERO REAL DE SEGUIDORES DO @fora_do_roteiroai** (ordem do Macks, 06/12/2026). O Tito é o próprio perfil: cada pessoa nova que segue vira número na cabeça dele. Antes de cada episódio, ler o `followers_count` do Instagram e pôr em `cena.tito.num`; quando o episódio conta os seguidores novos, o evento `tito_num` (`de`, `para`, `em`) rola o balão do Tito do número antigo para o novo (0,5 s, cresce e pisca verde; se o número cai, pisca vermelho, rola para baixo e toca uma batida grave). `notifica` com `mais` começando por "-" fica vermelho. Nunca deixar o Tito com "1" quando o perfil já tem mais.
- Série: o número do Tito acompanha o perfil (próximo episódio mostra quanto subiu com os comentários "SUBIU"; os nomes de quem comentou podem aparecer como balões).
- 003: a noite em que o Apagador volta (o nome mais comentado no 002 vira o próximo personagem com 0).


Evento novo do 005: `embarca` (`quem: tito`): o Tito anda até a porta do ônibus, some e aparece na primeira janela com o número dele; marcar `onibus` antes (a porta abre 1,7 s depois) e `porta` (fecha) uns 1,3 s depois do `embarca`. `titoNum(t)` dá o número do Tito no instante.

Eventos novos do 003: `trava` (caminhão para em x até `volta`), `volta`, `multidao` (n pessoas entram dos lados), `cena.beto.cor`, `fixo` (personagem parado), `produto` (cartão final do serviço), `notifica` com `nome`/`mais`, `meta` com `marca`.