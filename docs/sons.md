# Paisagem sonora

Todos os sons são originais e criados na hora por síntese (Web Audio): não há gravações, arquivos de áudio nem material de terceiros. Por isso funcionam offline junto com o resto do jogo.

## De onde vem cada som

| Origem | O que decide | Onde |
| --- | --- | --- |
| Mudança na partida | Ferramentas, colheita, compras, comida, portas, passos | `src/domain/soundscape/workCues.js`, `passages.js`, `footsteps.js` |
| Aviso de tela | Pesca, baú, conversas e menus | `src/audio/soundEvents.js`, `src/hud/hudSounds.js` |
| Sinais de lendas | O sinal mais próximo, de perto e com pausa entre repetições | `src/domain/soundscape/signCues.js` |
| Lugar, hora, clima e estação | Fundo contínuo e chamados da natureza | `src/domain/soundscape/soundscape.js` |

`src/audio/valley/soundDirector.js` reúne os três e entrega os sons ao motor. As ferramentas não sabem que existe som: o efeito sai da mudança que a ação causou, então uma ação recusada, que não muda nada, não toca nada.

## Gruta

Cada nível tem os seus chamados em `src/domain/soundscape/caveSounds.js`: gotas, água funda, vento nas passagens e ecos discretos, em ritmos diferentes. Gotas e eco de caverna só existem ali; nas ruínas, a céu aberto, ficam vento, folhas, bichos e fogueira. A música das estações não toca ali (`regionalMusic.js`).

## Alto da Saudade

Vento leve nas árvores, folhas, pássaros de dia, coruja e grilos à noite. De vez em quando, um galho range ou a sineta do portão balança (`GATE_CHIME`). Não há sustos nem som de caverna, e nenhuma pista depende de som.

## Mata dos Pousos

A copa muda o som. `src/domain/soundscape/canopySound.js` abafa o vento onde ela é fechada e deixa mais folhas soando. Somam-se troncos que rangem, pingos que caem da copa quando chove, o córrego e passos nas folhas secas (`TRUNK_CREAK`, `CANOPY_DRIP`, `STEP_LEAVES`). Há pausas longas, e nenhuma música toca ali. As batidas na raiz (`ROOT_KNOCK`) vêm com um tremor visível e uma legenda.

## Farol da Maré Mansa

O mar de longe, o vento no vidro da sala da lanterna e a madeira que range, em `src/domain/soundscape/lighthouseSounds.js`. Com a luz acesa, somam-se as engrenagens. A trilha das estações não entra ali.

## Mar da Maré Mansa

No barco, ondas e água batendo no casco. No fundo, as ondas ficam abafadas conforme a profundidade, e entram água, correnteza, bolhas, estalos do recife e um canto grave ao longe. O eco cresce com a profundidade. Nenhuma região do mar tem música. Remada, braçada, mergulho, subida, ar baixo e descoberta têm som próprio, e cada aviso de ar toca uma vez por degrau. Tudo segue os volumes de efeitos e ambiente.

## Quartos e tendas

Os quartos da vila são parte das casas e seguem com a trilha das estações. Nas tendas do Nilo e do Breu ficam só os sons das ruínas e da gruta, sem trilha.

## Festas

Enquanto uma festa está aberta, somam-se bandeirinhas ao vento, palmas abafadas e cadeiras se ajeitando (`src/domain/soundscape/festivalSounds.js`), com pausas longas. Não há vozes. Tudo para quando a festa termina.

## Grupos

**Música**, **Ambiente** e **Efeitos** têm volume e botão de calar próprios, e o **Geral** vale para todos, inclusive para a música da abertura. As preferências ficam no aparelho (`localStorage`), fora do save.

## Cuidados de conforto

- Os chamados variam de intervalo, altura, volume e lado, para não formar um ciclo.
- No máximo 7 sons de fundo, 11 de apoio e 15 de ação ao mesmo tempo; quando há muitos, os passos e a natureza cedem lugar às ações.
- O trovão chega aos poucos e só na tempestade de verão.
- O sino de Alto-Lume é o único efeito longo (até 5 s) e toca sempre na mesma nota, porque é sempre o mesmo sino.
- Um limitador na saída segura os picos.

## Acrescentar um som

1. Dê um nome em `src/domain/soundscape/soundCues.js`.
2. Diga quando ele acontece: em `workCues.js` (ação) ou `natureHabits.js` (natureza).
3. Escreva a receita em `src/audio/valley/recipes`.

`tests/soundRecipes.test.js` confere se todo nome tem receita e se volume, altura e duração ficam nos limites confortáveis. O martelo já usa esse caminho (`SoundCue.BUILD`).
