# Monitor

Anúncio em motion design passando num monitor vertical numa mesa escura, como se alguém filmasse a tela com o celular: legenda "POV: ..." fixa no topo, câmera na mão, luz da tela vazando na parede e na mesa, teclado com luz laranja desfocado no primeiro plano. Na tela, o anúncio: palavras grandes que entram no instante em que são faladas, campos de cor chapada (noite, laranja, creme), celular com a interface do produto, etiquetas que pulam, preço riscado, fecho com marca e chamada. Locução de comercial por cima de uma batida em código que abaixa quando a voz fala.

## Referência analisada (08/12/2026)

Três vídeos que o Macks mandou: anúncios refeitos em motion (um app de delivery, uma lanchonete, um site de cookies) passando num monitor filmado. Em comum: legenda POV fixa no topo, locução rápida de comercial com o texto cinético acompanhando a fala, um corte por frase (soco de zoom, flash), cor da marca chapada na tela inteira, produto no centro, fecho com logo e o @ do Instagram, e a tela apagando no fim. Nada das peças de marca foi copiado: só o formato.

## Decisões

- **Formato**: só 9:16 (é o formato do Reels/anúncio).
- **Tudo num canvas** (`motor/cena.js`): a tela é desenhada num canvas fora da página e entra no monitor em 216 fatias verticais (perspectiva de giro no eixo vertical: o lado esquerdo está mais perto). Brilho, desfoque e grão saem dos filtros do canvas; nada de OpenCV.
- **Voz**: `narrador` do Fish. Sem chave do Fish, rascunho local com o Kokoro (`VOZ_LOCAL=pm_alex`, `VOZ_LOCAL_VELOCIDADE=1.15` dá ritmo de comercial).
- **Som** (`som.py`): batida a 118 bpm em Lá menor (bumbo, palmas, chimbal, baixo, acorde), abaixada pela envoltória da voz; efeitos dos `eventos()` do motor (chicote nos cortes, estalo nas etiquetas, clique do cadeado, caixa no preço). Nunca silêncio digital.

## Roteiro (`episodios/<slug>/roteiro.json`)

`fps` 30, `voz`, `respiro` (0,25 deixa o ritmo de comercial), `pov` (a legenda do topo) e `atos`. Cada ato: `cena`, `dura` (mínimo), `narracao` (`texto`, `voz_texto` para acertar a pronúncia, `em`), `entrada` (`suave` no fecho) e `tela` com `fundo` (`escuro`, `laranja`, `creme`):

| Cena | `tela` |
|---|---|
| `frase` | `texto`, `destaque` (palavras na cor de destaque), `tamanho` |
| `celular` | `texto` (em cima), `destaque`, `app` (`extrato`, `trilha` com `abre` = dia de hoje, `planilha`, `carteira`) |
| `chips` | `titulo` (+ `tituloFixo` para não esperar a fala), `itens` (entram quando são ditos; `sincronizar: false` + `passo` para entrar em sequência), `y` |
| `cadeado` | `texto`, `abre` (palavra em que o cadeado abre), `conta` (rótulo de uma contagem regressiva), `segundos` (de onde a contagem parte; padrão 6h12min40s) |
| `relogio` | `texto`, `hora` (padrão 7), `gira` (palavra em que o ponteiro chega na hora) |
| `barras` | `titulo`, `itens` `[nome, 0 a 1, "apagado" ou "laranja"]` (cada barra cresce quando o nome é dito), `nota` |
| `preco` | `de`, `por`, `sub`, `palavraDe`, `palavraPor` (palavras da fala em que cada um entra) |
| `fim` | `botao` (palavra em que a chamada entra), `cta`; marca, @ e aviso de conteúdo educacional |

O fecho precisa de `dura` maior que a fala (3,8) para a chamada ficar na tela antes de apagar.

## Versão cheia

`./cheio.sh episodios/<slug>` (depois do `fazer.sh`): o anúncio ocupando o vídeo inteiro, sem a sala, o monitor e a legenda POV. Reaproveita a narração e a mixagem; entrega `<slug>-cheio.mp4` e `<slug>-cheio-instagram.mp4` (leve) em `prontos/monitor/<slug>/`. O modo é `tempo.cheio` no motor, ligado só durante a captura.

## Comandos

`VOZ_LOCAL=pm_alex KOKORO_DIR=<pasta> VOZ_LOCAL_VELOCIDADE=1.15 CHROME=<chrome> ./fazer.sh episodios/<slug>`. Quadros soltos: `node ../../nucleo/2d/capturar.mjs motor/pagina.html episodios/<slug> --still 1,5,9 <pasta>` (depois do `narrar.py` e de pôr `pov` no `tempo.json`, como o `fazer.sh` faz). Entrega em `prontos/monitor/<slug>/`.

## Estado dos episódios

| Episódio | Etapa | Próximo passo |
|---|---|---|
| `001-extrato` | anúncio do Não Perca Mais Tempo ("abri o extrato e levei um susto"), 9:16, voz de rascunho Kokoro (08/12/2026) | o Macks ver; trocar a voz pelo Fish quando a chave voltar |
| `002-cofre` | anúncio ("esse curso tem um cofre": um vídeo abre por manhã), 9:16, voz de rascunho | idem |
| `003-poupanca` | anúncio ("sem enrolação": poupança × Tesouro Selic, renda fixa, renda variável), 9:16, voz de rascunho | idem |
| `004-pre-venda` | pré-venda: "hoje às 20h o curso abre", R$ 50 de desconto para quem compra antes (R$ 297 → R$ 247), 9:16, voz de rascunho (08/12/2026) | postar antes das 20h |
| `005-ultima-chamada` | última chamada: contagem de 2h30 para as 20h, o desconto acaba na abertura, 9:16, voz de rascunho | postar às 17h30 |
