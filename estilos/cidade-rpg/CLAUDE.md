# Cidade RPG

Reels com cara de jogo de RPG em pixel art (estilo 16 bits, original): uma cidade onde todo mundo tem nível e classe, as contas do mês são monstros e a reserva de emergência é escudo. Série nova do perfil @fora_do_roteiroai, nascida do pedido do Macks em 09/12/2026 ("faça com um modelo de jogo", bonecos novos, tudo alinhado). Substitui o `022-nivel-1` da Lojinha, que era a mesma história no cartum da Lojinha.

Formato: só 9:16 (1080x1920, 30 fps).

## Visual

- **Mundo em pixel de verdade:** desenhado numa tela de 135x240 e ampliado 8x sem suavizar (`P = 8`). Tudo no mundo cai na grade: bonecos, prédios, monstros, moedas, balõezinhos.
- **Interface em alta** por cima, com fontes pixeladas OFL em `nucleo/fontes/`: **Press Start 2P** (títulos, números, HUD, menus) e **Pixelify Sans** (texto corrido da caixa de diálogo, placas). A Press Start 2P não acentua bem as maiúsculas: `escreve()` tira o acento da letra e desenha o acento em pixel (`ACENTO`).
- **Janelas de jogo** (`janela()`): borda clara de 6 px com cantos chanfrados, fundo azul-noite em degradê, sombra. Todas as telas usam a mesma janela, as mesmas margens (24 a 60 px) e a mesma grade, para tudo ficar alinhado.
- **Bonecos (modelos novos):** chibi 14x23 px, desenhados por partes (`bonecoPartes`) com contorno de 1 px; aparência no roteiro (`ap`: pele, cabelo `espetado|bone|coque|curto|trancas`, cores de roupa, `extra` `moletom|sacolas|capa_escudo|avental|mochila`, `oculos`). Piscam, andam em 2 quadros, pulam, mexem a boca quando falam, expressões `neutro|feliz|choque|cansado`. Retrato ampliado da cabeça no HUD, na ficha e na caixa de diálogo.
- **Monstros-conta** (`monstroPartes`): `boleto` (o Aluguel, com código de barras e dentes), `cartao` (cartão de crédito com asas de morcego; `chefe` ganha coroa e etiqueta CHEFE) e `sacola` (o Delivery).
- **Layout fixo (alta):** HUD 112–300 (retrato, nome, LV, classe, barra de OURO, DIA, XP); área de cena 300–1230; caixa de diálogo 1290–1610 com aba do nome; abaixo de 1610 só cenário (a interface do Instagram cobre).

## Telas (evento `tela` {valor})

`titulo` (logo CIDADE RPG, episódio, APERTE START) · `mundo` (a praça com BANCO, loja e MERCADO; `cena.predios` muda nome e cores) · `batalha` {heroi, inimigos} (fundo de fim de tarde, inimigos com etiqueta e LV, janela do herói com barra, menu LUTAR / ESCUDO / ITEM / FUGIR) · `levelup` {quem, de, para, ganhos, habilidade} · `escolha` {titulo, opcoes [{texto, sub, icone tenis|escudo|...}]} · `fim` {titulo, linha} · `produto` {titulo, itens, linha} (cartão do curso, regra de ouro). Troca de tela com transição em blocos (faixas que fecham, na batalha).

## Caixa de diálogo

É a legenda: a fala inteira, paginada em até 3 linhas, escrita letra a letra no ritmo da voz, palavras do `destaque` em amarelo, ▼ piscando no fim da página. A aba diz quem fala: `NARRADOR` ou o personagem da fala (`"quem"` na fala), que ganha o retrato dentro da caixa. A fala de personagem pode ter voz própria do Kokoro (`"locutor": "pm_alex"`).

## Eventos

Mundo: `placas` (placas de nível sobre todo mundo, em sequência; os figurantes `npc` perdem a placa depois da abertura), `anda` {quem, x, dura} (x em pixels do mundo, 0–135; fora disso entra ou sai de cena), `pula` {quem, dura}, `expr` {quem, expr}, `emote` {quem, emote `!|?|...|nota`, dura}, `brilho` {quem}, `dia` {valor} (faixa DIA N e HUD), `ouro` {valor, delta, quem} (chuva de moedas e +R$), `alarme` (céu vermelho e tremor), `ficha` {quem, atributos [[nome, valor, max=10]], habilidade} até o `fecha`, `alerta` {linha}, `item` {nome, linhas, dura} (carta de ITEM RARO).
Batalha: `cursor` {opcao, nega} (nega: a opção pisca SEM RESERVA), `ataque` {quem, dano, valor (ouro depois do golpe), bloqueado}, `escudo` {dura} (hexágono sobre o herói), `foge` {quem | "todos"}.
HUD: `nivel` {valor}, `xp` {valor}; ouro e dia vêm de `ouro`, `ataque.valor` e `dia`.

## Som

`narrar.py`: voz, legenda e linha do tempo no núcleo (`nucleo/reels/narrar.py`, Kokoro `pf_dora`); aqui a música chiptune composta em código (tema da cidade em Dó maior, tema de batalha em Lá menor, trocados pela `tela`; versão suave nas telas de menu; pausa no level up) e os efeitos (encontro, golpe, moedas, escudo, passos, cursor). Os sons de videogame comuns ficam em `nucleo/reels/chip.py` (a Lojinha também usa).

## Série A Vila dos Seguidores (motor `vila`)

Série interativa, feita para trazer seguidor novo (pedido do Macks em 10/12/2026: "totalmente interativo com os seguidores... tipo uma vila"). A vila é o perfil: **a população é o número real de seguidores** (Windsor, no dia do episódio), cada casa é uma pessoa, e quem comenta ganha casa com o @ na porta (só quem pediu nos comentários, com o @ e as palavras exatas dela: regra de autenticidade do `CLAUDE.md` da raiz). Cada episódio termina com a votação 1/2/3 do que a vila constrói e o convite "segue o perfil e comenta seu nome e profissão: a casa N+1 pode ser sua"; o mais votado é construído no episódio seguinte e os novos comentaristas viram moradores. Narradora `pf_dora`, prefeito Seu Bento em `pm_alex`. O `roteiro.json` com `"motor": "vila"` faz o `fazer.sh` usar `motor/vila.html` (`cena.js` + `vila.js`, que troca `iniciar` e `quadro`).

- **Cena:** `serie`, `dia`, `populacao` (seguidores reais), `meta`, `hud.quem` (o prefeito, para o retrato do cartão final), `personagens` com `x` na rua (0–405) e `nome` = @ da pessoa, `classe` = profissão ou o que ela fez.
- **Telas:** `mapa` (a vila de noite, vista de cima: 216 lotes em quadras, uma casa por seguidor, o lote N+1 vazio) · `rua` (rua de dia com 3 telas de largura: prefeitura, casas dos moradores com tabuleta de madeira do @ e da profissão, terrenos vazios, câmera que anda) · `vota3` {titulo, opcoes [{texto, sub, icone pao|bola|livro, cor}]} (a opção acende quando o número é dito) · `produto`.
- **Eventos:** `luzes` {dura} (as janelas acendem do centro para fora) · `pop` {valor, dura} (o contador POPULAÇÃO do HUD) · `manchete` {linhas, dura} (texto grande sobre o mapa, visível desde o quadro 0) · `zoom` {dura} (aproxima do lote livre) · `lote` (seta e janela "LOTE N+1: PODE SER SEU") · `camera` {x, dura} · `comentario` {quem, texto, vezes, dura} (balão com o @ e o texto EXATO do comentário real; `vezes` conta quantas vezes) · `chute` {quem} (a bola do craque) · `terreno` {i} (placa PADARIA? / CAMPO? / BIBLIOTECA? nos lotes vazios) · `constroi` {x, dura} (andaime, a casa sobe, confete, tabuleta "@VOCÊ / MORADOR N+1" e a faixa SEGUIU = GANHOU CASA); `anda`, `pula`, `emote` como no resto.
- HUD próprio: casa, nome da série, DIA, POPULAÇÃO, barra da META e quanto falta.

## Série Sem Classe (motor `masmorra`)

Fantasia medieval no mesmo pixel art: em Bralhem todo mundo desperta uma classe aos 16 no cristal da guilda; o Kael não desperta nenhuma, fica com Força 3 e Sorte 1 e evolui devagar, missão por missão (continuidade, consequência, rival, mistério, gancho, voto em 3 opções). Narrador masculino (Kokoro `pm_alex`); falas de personagem em `pm_santa` (Dante, Kael, a Máscara) e `pf_dora` (Lia). O `roteiro.json` com `"motor": "masmorra"` faz o `fazer.sh` usar `motor/masmorra.html`, que carrega `cena.js` e depois `masmorra.js` (só troca `iniciar` e `quadro`; reaproveita texto, janelas, bonecos, caixa de diálogo, placas, `levelup` e `produto`).

- **HUD de RPG** (`cena.hud` {quem, hp, hpMax, mp, mpMax, xp, xpMax}): retrato, LV, "CLASSE ???" com falha, barras de HP (vermelha e piscando abaixo de 20%), XP e MP.
- **Roupas novas** (`extra`): `tunica`, `armadura` (capa vermelha, ombreiras, leão), `aljava`, `capuz` (manto e máscara de prata com olhos acesos; `cabelo: "nenhum"`). Ícones `faca`, `adaga`, `caveira`. O `levelup` aceita `item` (linha ITEM com a adaga).
- **Telas:** `salao` (cristal no pedestal, estandartes, tochas; `rebobina` mostra "<< 12 HORAS ANTES" e o logo SEM CLASSE) · `balcao` (quadro de missões, Lia atrás do balcão) · `porao` (barris, sacos de farinha, goblin; `gancho` = Kael caído com o goblin no ar, em vermelho; `depois` = a fumaça que fica) · `escada` (a figura mascarada contra a porta acesa) · `escolha3` {opcoes [{texto, sub, icone, cor}]} · `levelup` · `produto`.
- **Eventos:** `musica` {valor `tensao|epico|batalha|drone|nenhuma`} (com eles a música segue a `musica`, não a `tela`) · `hp` {valor, max} · `xp` {valor, max} · `nivel` · `desperta` {quem, classe, cor | falha} · `sistema` {titulo, linhas, cor, glitch, dura, y} · `ficha` {quem, atributos, compara {nome, linha, valor}, arma, atq} + `alerta` {linha} + `fecha` · `missao` {rank, titulo, recompensa, dura} · `monstro` {id} (carta com HP) · `golpe` {de, em_quem, dano} · `farinha` (deixa o monstro CEGO) · `critico` {de, em_quem, dano} (barras de cinema, CRÍTICO! x3, CHANCE 0,5%) · `derrota` {quem} · `ganho` {texto, sub, secreta} · `alma` {quem, dura} (a fumaça entra na sombra) · `emote` {quem, emote: "riso"}.

## Como roda (de dentro desta pasta)

`./fazer.sh episodios/<slug>` -> `../../prontos/cidade-rpg/<slug>/`. Quadro solto: `node ../../nucleo/reels/render.mjs motor/pagina.html episodios/<slug> <pasta> --still 1,8,20`.

## Estado dos episódios

| Episódio | Etapa |
|---|---|
| `001-nivel-1` (o Léo, LV 1 GASTADOR, ganha R$ 2.000 no dia 5; no dia 6 o Aluguel LV 9, o Cartão LV 15 (chefe) e os Deliverys LV 2 levam R$ 1.700 numa batalha em que ele não tem escudo; o Caio LV 3 PARCELADOR chama para um tênis em 10x; a Dona Neide LV 47 INVESTIDORA bloqueia o Cartão com o escudo, que é a reserva de emergência; o Léo sobe para o nível 2 e ganha a habilidade ESCUDO; voto 1 TÊNIS EM 10X ou 2 COMEÇAR O ESCUDO; final do curso; 70,5 s) | renderizado (09/12/2026), aguardando o Macks ver |
| `002-sem-classe-1` (série **Sem Classe**, ep. 1 "Força 3, Sorte 1": gancho com o Kael caído a 3 HP; o cristal não dá classe a ele; o Dante LV 12 GUERREIRO zomba; ficha FOR 3, SORTE 1, faca de cozinha; a Lia dá a missão rank F do porão; o Goblin Ferrugem quase mata; farinha nos olhos e crítico de 0,5%; nível 2 e a Adaga Enferrujada; a alma do goblin entra na sombra dele; a figura mascarada: "Achei você, herdeiro."; voto 1 GUERREIRO, 2 ASSASSINO, 3 NECROMANTE; final do curso; 55 s) | postado (09/12/2026, media 18132622372803097); o Macks aprovou com "dá pra fazer melhor": o ep. 2 tem de subir o nível |
| `003-vila-dia-1` (série **A Vila dos Seguidores**, dia 1: as 213 luzes da vila = os 213 seguidores reais de 10/12/2026 (conferido na hora de postar; era 214 de manhã); o lote 214 vazio; o prefeito Seu Bento; moradores vindos dos comentários: @manuzinha12114, @kailz_w182, @bydemaria_, @011_mtfe01 (pediu para ser jogador de futebol, virou o craque) e @bravinha_bloxx (votou 219 vezes no ep. 20, "Ficar sozinha"), cada um com o comentário real dele num balão ("Coloca eu pfvr", "Coloca euuuuu", "Coloca eu aíiii", "Bota eu de jogador de futebol"); a vila não tem padaria, campo nem biblioteca; voto 1 PADARIA, 2 CAMPO DE FUTEBOL, 3 BIBLIOTECA; "comenta 1, 2 ou 3 com o seu nome: o mais votado vira obra amanhã, e você vira morador", a casa sobe; final do curso; refeito em 10/12/2026 pelo manual de reels do `CLAUDE.md` da raiz: manchete "213 CASAS" no quadro 0, um pedido só ("comenta 1, 2 ou 3 com o seu nome"), "manda pra alguém que merece uma casa aqui", 49 s) | postado (10/12/2026, media 18387591646236607); o dia 2 tem de construir o mais votado e pôr como morador quem comentou com o nome |
