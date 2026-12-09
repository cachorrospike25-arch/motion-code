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

## Como roda (de dentro desta pasta)

`./fazer.sh episodios/<slug>` -> `../../prontos/cidade-rpg/<slug>/`. Quadro solto: `node ../../nucleo/reels/render.mjs motor/pagina.html episodios/<slug> <pasta> --still 1,8,20`.

## Estado dos episódios

| Episódio | Etapa |
|---|---|
| `001-nivel-1` (o Léo, LV 1 GASTADOR, ganha R$ 2.000 no dia 5; no dia 6 o Aluguel LV 9, o Cartão LV 15 (chefe) e os Deliverys LV 2 levam R$ 1.700 numa batalha em que ele não tem escudo; o Caio LV 3 PARCELADOR chama para um tênis em 10x; a Dona Neide LV 47 INVESTIDORA bloqueia o Cartão com o escudo, que é a reserva de emergência; o Léo sobe para o nível 2 e ganha a habilidade ESCUDO; voto 1 TÊNIS EM 10X ou 2 COMEÇAR O ESCUDO; final do curso; 70,5 s) | renderizado (09/12/2026), aguardando o Macks ver |
