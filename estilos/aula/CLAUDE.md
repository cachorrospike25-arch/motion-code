# Aula

Abertura de aula para canal sem rosto: fundo escuro com grade que corre devagar e um brilho laranja passeando, tipografia cinética, janela de app desenhada que a câmera percorre, lista que se marca, contador, legenda palavra por palavra e barra de progresso no topo. Cortes em chicote (entra da direita, borrada) com som, estalos nos destaques e trilha baixa. Feita para narração com a voz clonada de quem apresenta. Desenho 2D em código (Canvas JS) sobre o `nucleo/2d/`.

## Como pedir

Um tema e a voz. Ex.: "uma abertura de aula de 20 segundos sobre as novidades do Claude Code, com a minha voz". O Claude escreve o `roteiro.json` (só dados, nenhuma linha de código nova) e roda `./fazer.sh episodios/<slug>`.

## Roteiro (`episodios/<slug>/roteiro.json`)

`formato` (16:9 e 9:16; 1:1 a validar), `voz` (personagem do `nucleo/vozes.json`), `atos`. Cada ato: `cena`, `dura` (mínimo; cresce para caber a fala), `narracao` (`texto`, `direcao` entre colchetes para o Fish, `em`), `entrada` (padrão chicote; `suave` ou `flash`) e `tela`, os dados da cena:

| Cena | `tela` |
|---|---|
| `titulo` | `selo` (etiqueta acima), `texto` (quebra sozinho quando não cabe; `\n` força a quebra), `destaque` (trecho em laranja), `sub`, `tamanho` |
| `frase` | `texto` (o que aparece, curto), `destaque` (lista de palavras com marca-texto; entram no instante em que são faladas) |
| `janela` | `titulo`, `lateral` (itens; recuo de dois espaços = subitem), `ativo` (índice do item da lateral marcado), `chat` (mensagens alternadas, a primeira é da pessoa), `linhas` (tabela no meio no lugar do chat, para extrato ou planilha: `[["Aluguel", "− R$ 1.150"], ...]`, até 9; valor começando com "−" sai em laranja claro; `linhasEm`, `linhasPasso`) e `total` (`["Total", "R$ 3.990"]`, linha final em negrito), `cartoes` (`titulo`, `texto`, `barra` 0 a 1, `em`), `foco` (`lateral`, `chat` ou `cartoes`) e `focoEm` |
| `lista` | `titulo`, `itens` (até 6 cabem folgados no 16:9; com 7 ou mais os itens se aproximam), `em`, `passo` (segundos entre itens) |
| `numero` | `valor`, `rotulo`, `de` (início da contagem, padrão 0; maior que `valor` faz contagem regressiva), `conta` (segundo em que termina de contar, padrão 1,2), `prefixo`/`sufixo` (ex.: `"R$ "` e `" mil"`, menores e brancos; tudo encolhe para caber), `nota` (linha pequena e apagada embaixo, para aviso de simulação) |
| `relogio` | relógio com ponteiro em tique e arco laranja do tempo gasto: `texto` e `destaque` (palavras em laranja) embaixo, `textoEm`, `ritmo` (tiques por segundo, padrão 2, cada um com som) |
| `fim` | como `titulo`, um pouco menor |

Em qualquer cena: `zoom` (quanto a câmera empurra ao longo do ato, padrão 1,05) e `zoomEm: [x, y, escala]` com `zoomT` (aproxima num ponto do palco de 1920 × 1080).

## 9:16

Palco lógico de 1080 × 1920 (validado em 06/12/2026 nos teasers 002 a 004). Cada cena tem layout próprio: centro do conteúdo em y = 900, legenda de 4 palavras em y = 1450 (acima da interface do Reels/Shorts), lista alinhada à esquerda, título quebrando em linhas. A `janela` de 16:9 encolhe inteira para caber na largura.

## Rascunho sem chave

Quando o Fish não responde (sem chave, token recusado), `VOZ_LOCAL=pm_alex KOKORO_DIR=<pasta com kokoro-v1.0.onnx e voices-v1.0.bin> ./fazer.sh episodios/<slug>` narra com o Kokoro local (`pip install kokoro-onnx soundfile`; vozes pt-BR `pm_alex`, `pm_santa`, `pf_dora`). Não segue a direção nem a voz do elenco: serve para ver o vídeo, e o cache não se mistura com o do Fish. Fora do Mac, `CHROME=<caminho do Chrome>` para o `capturar.mjs`.

## Direção de voz

É o que separa uma aula que lê de uma aula que ensina. Uma direção por fala, escrita como para um ator: "animado, como quem conta uma novidade para um amigo", "mais baixo, quase segredo", "pausa curta antes da última palavra". Frases curtas, uma ideia por ato. Com voz clonada, pôr na `direcao_base` do elenco o jeito natural de quem gravou.

## Estado dos episódios

| Episódio | Etapa | Próximo passo |
|---|---|---|
| `000-teste` | teste do motor (29/10/2026): as seis cenas, 17 s, 16:9 | nenhum (só teste) |
| `001-claude-code-2` | entregue em 16:9 (29/10/2026): abertura sobre o Claude Code 2.0, 23,4 s, voz `eu` | o Macks ver e aprovar |
| `002-npmt-relogio` | teaser 1 do curso Não Perca Mais Tempo (o relógio), 9:16, 14,0 s; voz de rascunho Kokoro `pm_alex` (06/12/2026); **postado no Story** do @fora_do_roteiroai (06/12/2026, com a voz de rascunho); **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
| `003-npmt-o-que-vem` | teaser 2 (o que vem aí: lista do curso), 9:16, 15,9 s; voz de rascunho Kokoro; **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
| `004-npmt-agora-ou-nunca` | teaser 3 (agora ou nunca: contagem 365 → 1), 9:16, 17,0 s; voz de rascunho Kokoro; **postado no Reels** do @fora_do_roteiroai (06/12/2026); **a única entrega do curso mantida** (o mais visto: 198 views, 145 de alcance) | idem |
| `005-npmt-vsl` | vídeo de vendas (VSL) do Não Perca Mais Tempo, 16:9, sem apresentador; voz de rascunho Kokoro (07/12/2026); refeito no mesmo dia para a jornada de 7 dias (sai "mentoria, 8 semanas, primeira turma"); está no topo da página de vendas (artefato); **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
| `006-npmt-preco-de-esperar` | teaser 4 (o preço de esperar: simulação R$ 200/mês até os 60, começando aos 35 = R$ 248 mil, aos 25 = R$ 685 mil, a 0,8% ao mês, com aviso na tela), 9:16, 24,0 s; voz de rascunho Kokoro (07/12/2026); **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
| `007-npmt-tres-erros` | teaser 5 (três erros: poupança, esperar o momento certo, dica de grupo), 9:16, 17,1 s; voz de rascunho Kokoro (07/12/2026); **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
| `101` a `107` (`10N-npmt-diaN`) | **jornada de 7 dias** do curso Não Perca Mais Tempo (07/12/2026: o curso virou 7 vídeos secretos, um por dia, no lugar das 24 aulas), 16:9, animação sem apresentador, 5 a 8 min cada, voz de rascunho Kokoro. **Conteúdo pago: as pastas ficam no `.gitignore`**; o roteiro vive no repositório privado `nao-perca-mais-tempo/curso-npmt/jornada/` (gerado por `gerar.py`). Entrega em `prontos/aula/10N-npmt-diaN/`, com a versão `-720p` para subir na plataforma (limite de 50 MB); **Entrega apagada em 08/12/2026** (limpeza: ficou só o 004, o mais visto do curso, 198 views no Reels); a fonte segue em `episodios/` | refazer com `./fazer.sh` se for usar de novo
