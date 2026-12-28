# Cantina

## Como funciona

| Parte | Onde | Responsabilidade |
|---|---|---|
| Regras | `src/domain/dining` | Cardápio, horários, preços, pedido, lugares à mesa, sem textos nem tela |
| Valores | `src/domain/foods.js`, `itemWeights.js` | Efeito e peso, os mesmos na cantina, na mochila e no [fogão](cozinha.md) |
| Falas | `src/domain/lore/tableLines.js` | Recepção e cenas da mesa, por hora, estação, prato e companhia |
| Páginas | `src/dining/diningSession.js` | Transforma escolhas em regras e entrega uma visão pronta |
| Refeição | `src/dining/mealSession.js`, `mealView.js` | Tempo da refeição e o que aparece na sala |
| Ilustrações | `src/dining/art` | Pratos desenhados por código |

## Cardápio

| Item | Preço | Saciedade | Hidratação | Energia | Horário | Estação |
|---|---|---|---|---|---|---|
| Sopa da casa | 22 | 28 | 14 | 10 | todos | todas |
| Peixada da vila | 44 | 46 | 14 | 24 | almoço, jantar | todas |
| Abóbora recheada | 50 | 52 | 12 | 28 | almoço | todas |
| Torta de cogumelos | 38 | 42 | 6 | 22 | jantar | todas |
| Salada de morango | 28 | 22 | 22 | 12 | todos | primavera |
| Salada de tomate | 30 | 24 | 26 | 12 | todos | verão |
| Creme de abóbora | 40 | 38 | 20 | 20 | todos | outono |
| Caldo de inverno | 84 | 46 | 22 | 24 | todos | inverno |
| Pão com ovo | 24 | 36 | 2 | 16 | café, lanche | todas |
| Bolinho da Amora | 14 | 20 | 2 | 12 | café, lanche | todas |
| Geleia do vale | 80 | 28 | 8 | 18 | todos | primavera |
| Chá de lavanda | 7 | 2 | 26 | 4 | todos | todas |
| Chá de flor-de-mel | 11 | 6 | 28 | 8 | todos | primavera |
| Suco de mirtilo | 13 | 8 | 30 | 8 | todos | verão |
| Chá de pinhão | 13 | 8 | 26 | 10 | todos | outono e inverno |

O prato do dia alterna Peixada da vila, Abóbora recheada e Torta de cogumelos pelo número do dia. Ele é servido em qualquer horário, com 20% de desconto.

## Pedido

1. A página do prato mostra preço e efeito. Voltar ou fechar não muda nada.
2. **Comer aqui** confere horário, estação, moedas e se a refeição faria diferença. Se tudo servir, cobra e registra `dining.order` na mesma atualização.
3. A refeição termina, aplica o efeito e apaga `dining.order`, também em uma só atualização.
4. **Levar para viagem** cobra e guarda na mochila de uma vez, ou não faz nada.

O pedido vai para o save da partida (versão 19). Se o jogo fechar entre os passos 2 e 3, a cantina retoma a refeição sem cobrar de novo. Com um pedido na mesa, outro não é aceito.

## Preços

- Nenhum preço, nem o do prato do dia, fica abaixo do valor de revenda no empório em nenhum dia do ano. Um teste confere.
- Comer fora custa mais por ponto recuperado do que cozinhar ou comer a própria colheita. É conveniência, não obrigação.
- Sopa e chá juntos cabem nas 30 moedas iniciais.
- Comprar comida não muda reputação nem carma.

## Acrescentar um prato

1. Crie o item em `items.js`, `itemWeights.js`, `foods.js` e `itemCatalog.js`. Bebidas entram também em `BEVERAGES`.
2. Declare preço, ingredientes, horários e estações em `dishes.js`.
3. Escreva a descrição em `dishDescriptions.js` e desenhe em `art/dishSprites.js`.
4. Acrescente o ícone de 16×16 no fim de `public/assets/items.png`.

Os ingredientes de cada prato já ficam no catálogo, prontos para uma etapa futura em que a cantina compre a colheita. Hoje eles são informativos.
