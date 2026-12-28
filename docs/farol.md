# O farol da Maré Mansa

O farol da praia pode ser visitado, consertado e aceso de novo. Nada tem prazo, e o conserto pode começar antes de alguém pedir.

## Os três andares

| Andar | O que tem |
| --- | --- |
| Térreo: **Farol da Maré Mansa** | A casa da Cora e do Pingo, com as duas camas, os degraus soltos, o diário do faroleiro e a escada |
| Meio: **Casa das máquinas** | As engrenagens que giram a lente, a forja do canto e a escada para o topo |
| Topo: **Sala da lanterna** | A lente, o tanque de óleo, as janelas para o mar e um banco para ficar um pouco |

A porta da praia está sempre aberta. A escada do térreo só deixa subir depois de consertada; descer sempre é possível.

## A missão

**Uma luz para a Maré Mansa** é pedida pelo Pingo a quem já conhece a história do farol que acende sozinho. O quadro da missão mostra o próximo conserto e quanto falta de cada recurso.

| Conserto | Onde | Recursos |
| --- | --- | --- |
| Escada | Térreo | 6 tábuas, 8 pregos, 2 cordas |
| Engrenagens | Casa das máquinas | 3 minérios de ferro, 3 minérios de cobre |
| Lente | Sala da lanterna | 3 quartzos |
| Lamparina | Sala da lanterna | 4 sardinhas-maré, 4 fibras |

Cada conserto gasta os recursos uma única vez e só depois de confirmado. Com os quatro prontos, a lente oferece **Acender a luz**. Contar ao Pingo rende 180 moedas, também para quem acendeu antes de ele pedir.

## O que muda depois

- O facho gira sobre a areia e o mar quando as lâmpadas do vale acendem. Com os efeitos reduzidos, ele fica parado.
- As engrenagens passam a girar e a lente fica dourada.
- Cora sobe à sala da lanterna em alguns fins de tarde e ganha o capítulo **Outra luz**.
- Pingo, Breu, Celina e a placa ao lado da porta comentam a luz.
- O cristal azul continua ao lado da lamparina, e ninguém sabe quem o deixou ali.

## Som

Dentro do farol não toca a trilha das estações. Ouvem-se o mar de longe, o vento no vidro, a madeira e, depois da luz, as engrenagens (`src/domain/soundscape/lighthouseSounds.js`).

## Onde está no código

- `src/domain/lighthouse`: consertos, recursos, passos da missão, escadas e mapas dos andares.
- `src/domain/lore/lighthousePoints.js` e `lighthousePages.js`: lugares e textos.
- `src/lighthouse`: painel de conserto, facho, vidros e quadros animados.
- `src/lighthouse/art`: desenho dos objetos, pisos e paredes.
- `src/saves/lighthouseSchema.js`: validação do que foi consertado.
