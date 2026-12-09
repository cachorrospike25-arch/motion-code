# Lojinha

Reels de dilema de negócio no visual do perfil @fora_do_roteiroai: cartum 2D vertical (1080x1920, 30 fps) de uma loja, HUD de jogo no topo (4 contadores), personagens simples, legenda grande palavra a palavra com destaque amarelo, banner vermelho, painel de enquete e cartão final "SEGUE O PERFIL". Referência: `004-quem-levou` do perfil (vídeo enviado pelo Macks em 03/12/2026).

Visual: fonte Titan One (títulos, legenda, HUD; escolhida entre Lilita One, Luckiest Guy, Baloo 2, Bungee e Rubik em 03/12/2026) e Fredoka (balões, rótulos), ambas OFL, em `nucleo/fontes/`; luz quente em soft-light e vinheta; piso em perspectiva; relógio, sino, rua viva na janela.

Narração: **Kokoro local do repositório `tts-video-pipeline`** (sem chave; voz `pf_dora`, pt-BR). O `fazer.sh` usa o venv de `../../../tts-video-pipeline/.venv` (ou `TTSVP_PY`). Voz Fish (nucleo/voz.py) pode substituir depois.

## Estado dos episódios

| Episódio | Etapa |
|---|---|
| `005-garantia` (lojinha: o chaveiro quebrou) | postado 03/12 (sem votos) |
| `006-padaria` | postado 03/12; venceu 2 (MELHORAR), 3 votos a 0 |
| `007-food-truck` | postado 03/12 20:30 |
| `008-primeiro-funcionario` | postado 03/12 21:30 |
| `009-meta-da-rita` (série interativa: meta, +seguidor = R$ 20, comentário vira roteiro) | postado 03/12 19:30; venceu 2 (SABOR NOVO), 14 comentários; sabor da @eloahluanesp |
| `010-rita-na-feira` | postado 04/12; meta R$ 282 = 140 + 14 x 5 + 72 (seguidores novos não contados) |
| `011-seu-ze-melhorou` (continuação do 006) | postado 04/12 |
| `012-decimo-terceiro` (gancho de dezembro) | postado 04/12 |
| `013-panetones` (gancho de Natal) | postado 04/12; venceu 1 (ACEITAR), 4 a 0 |
| `014-panetones-dia-7` (continuação do 013: faltam 30; Seu Zé aluga o forno por R$ 700 ou entrega 270 e arrisca o contrato) | postado (05/12/2026, instagram.com/reel/DgkbaNVCd08) |
| `015-influenciadora` (parceria de influencer de 80 mil: R$ 500 em produtos e estoque curto; aceitar ou recusar; termina com cartão do produto) | postado (05/12/2026) |
| `016-demo-acai`, `017-demo-mercado` (demonstrações do serviço para donos de negócio; o 018 restaurante foi interrompido) | renderizados; o Macks preferiu anúncio em foto (`anuncios/`, 06/12/2026) |
| `019-panetones-entregues` (continuação do 014: venceu ALUGAR 3 a 1; 300 entregues, lucro R$ 4.300, a empresa quer 600; sócio no forno de R$ 6.000 ou continuar alugando) | postado (06/12/2026, instagram.com/reel/DgnkmyKx4fY) |
| `020-rita-sozinha` (continuação do 010: venceu FICAR SOZINHA 2 a 0; o Antônio sai e a barraca vizinha vira ALUGA-SE; vendeu 40, lucro R$ 100; 222 comentários no 010 (220 da @bravinha_bloxx) x R$ 5 = R$ 1.110; meta R$ 1.492/2.000; encomenda de 200 brigadeiros por R$ 600 no sábado ou ficar na feira) | postado (07/12/2026, instagram.com/reel/DgpP2HWu0uV) |
| `021-meta-batida` (continuação do 020: venceu ACEITAR A ENCOMENDA 2 a 0; 200 brigadeiros na cozinha (pilha de brigadeiros), entrega na escola, lucro R$ 400; 110 comentários no 020 (107 da @bravinha_bloxx) x R$ 5 = R$ 550; caixa R$ 2.442, meta de R$ 2.000 batida; barraca fixa de R$ 400/mês ou carrinho de R$ 1.800 para as escolas; 63 s; primeiro com o final do curso Não Perca Mais Tempo, lista de espera) | postado (09/12/2026, media id 18133929856888581) |

## Curso de negócios (pré-lançamento, 06/12/2026)

O Macks vai vender um **curso de negócios / empreender**, no tom dos dilemas da Lojinha. Ainda sem nome, preço nem link: por enquanto só marketing de pré-lançamento (lista de espera pelos comentários "CURSO"). Os finais dos vídeos e as respostas continuam falando do serviço de vídeos até o Macks mudar.
- Peça 1: post de foto "VEM AÍ: CURSO" (`anuncios/curso.html` -> `node anuncios/gerar-curso.mjs` -> `prontos/anuncios/curso-vem-ai.jpg`), aguardando aprovação.

## Como roda (de dentro desta pasta)

`./fazer.sh episodios/<slug>`: `narrar.py` (sons da Lojinha; voz, legendas e linha do tempo no núcleo `nucleo/reels/narrar.py`: uma fala por vez no Kokoro, cache por fala, mede, monta `audio/linha.json` com legendas e eventos em tempo absoluto) -> `nucleo/reels/render.mjs` (Playwright/Chromium, quadro a quadro, ffmpeg) -> `../../prontos/lojinha/<slug>/`.
Quadro solto para conferir: `node ../../nucleo/reels/render.mjs motor/pagina.html episodios/<slug> <pasta> --still 1,8,20` (o render é comum, em `nucleo/reels/`; as fontes, em `nucleo/fontes/`).

## roteiro.json

`cena`: `tipo` (`loja` | `rua` | `calcada` | `cozinha` | `feira` (barraca da Rita + barracas ao fundo; `sabor` muda a placa e metade dos brigadeiros); troca no meio do vídeo com o evento `cenario` `{valor}`; personagem com `cenas: [...]` só aparece nesses cenários; personagem comum, em corpo inteiro, usa `x`, `y`, `s`; na `calcada`, `predios` (3 nomes) e `preco` mudam as fachadas e a placa da mesa; na `feira`, `vizinha` fixa o nome da barraca do lado), `placa`, `itens` (`paes` | `vazio`), `janela` (`concorrente`), `hud` (4x `{icone: nota|caixa|etiqueta|estrela|grafico, rotulo, valor}`), `personagens` (`dono` atrás do balcão; outros com `x`, `v` = pele/cor/cabelo `bone|espetado|afro|coque`, `de: esq` para entrar de lado).
`falas[]`: `texto` (legenda), `voz` (grafia para o TTS: números por extenso), `destaque` (palavras em amarelo), `pausa`, `eventos[]` com `em` (segundos desde o início da fala): `banner`, `balao`, `hud` (`i`, `valor`), `entra`, `sai`, `expr` (`neutro|feliz|bravo|choque|cansado`), `acena`, `chuva`, `painel` (`titulo`, `opcoes`), `meta` (barra de progresso: `rotulo`, `total`, `atual`), `comentario` (`usuario`, `texto`), `fim`; na cozinha, `cena.pilha` + `pilhaTotal` (mesa com panetones, ou brigadeiros com `pilhaItem: "brigadeiro"`; o evento `pilha` {valor} faz a pilha crescer) e o evento `fumaca` (fogão sobrecarregado); `meta` aceita `unidade` (ex.: "PANETONES") no lugar de R$.

## Pendências

- Voz Fish no lugar do Kokoro (a chave do Fish no ambiente deu 401 em 03/12/2026).
- Gesto sincronizado com a fala (a boca mexe só nos balões). Trilha marimba e efeitos são sintetizados em `narrar.py` (`mixar`).
