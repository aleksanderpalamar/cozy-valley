# Cozinha

## Como funciona

| Parte | Onde | Responsabilidade |
|---|---|---|
| Receitas | `src/domain/cooking/cookbook.js` | Nível, porções e ingredientes de cada prato |
| Habilidade | `src/domain/cooking/skill.js` | Pratos preparados, níveis e o que cada um ensina |
| Preparo | `src/domain/cooking/cook.js` | Confere, gasta os ingredientes e entrega o prato |
| Alimento cru | `src/domain/cooking/rawFoods.js`, `upset.js` | O que pede fogo, o risco e o custo do mal-estar |
| Página | `src/cooking/kitchenPage.js` | Textos e opções do fogão, dentro da janela da mochila |
| Aviso | `src/eating/rawCaution.js` | Pede uma segunda confirmação em até 6 segundos |

## Níveis

| Nível | Nome | Pratos preparados |
|---|---|---|
| 1 | Primeiras panelas | 0 |
| 2 | Comida de casa | 3 |
| 3 | Mão boa | 8 |
| 4 | Mesa de festa | 15 |

Cada preparo conta um prato, não importa quantas porções renda. A contagem vai para o save em `cooking.dishes` (versão 26).

## Receitas

| Prato | Nível | Ingredientes | Porções | Saciedade | Hidratação | Energia |
|---|---|---|---|---|---|---|
| Peixe assado | 1 | 1 qualquer peixe | 1 | 36 | 0 | 18 |
| Ovo cozido | 1 | 1 ovo | 1 | 24 | 2 | 12 |
| Cogumelos salteados | 1 | 1 qualquer cogumelo | 1 | 20 | 2 | 11 |
| Pinhão cozido | 1 | 1 pinhão | 1 | 22 | 2 | 13 |
| Abóbora assada | 1 | 1 abóbora | 3 | 24 | 6 | 12 |
| Sopa da casa | 1 | 1 rabanete, 1 nabo | 2 | 28 | 14 | 10 |
| Chá de lavanda | 1 | 1 lavanda-do-mar | 1 | 2 | 26 | 4 |
| Geleia do vale | 1 | 2 morango, 1 mirtilo-do-vale | 1 | 28 | 8 | 18 |
| Caldo de inverno | 1 | 1 couve-da-geada, 1 nabo, 2 pinhão | 1 | 46 | 22 | 24 |
| Pão com ovo | 2 | 1 pão caseiro, 1 ovo | 2 | 36 | 2 | 16 |
| Salada de morango | 2 | 1 morango, 1 flor-de-mel | 2 | 22 | 22 | 12 |
| Salada de tomate | 2 | 1 tomate, 1 pão caseiro | 2 | 24 | 26 | 12 |
| Chá de flor-de-mel | 2 | 1 flor-de-mel | 1 | 6 | 28 | 8 |
| Suco de mirtilo | 2 | 2 mirtilo-do-vale | 1 | 8 | 30 | 8 |
| Chá de pinhão | 2 | 1 pinhão | 1 | 8 | 26 | 10 |
| Peixada da vila | 3 | 1 bigodudo, 1 tomate | 1 | 46 | 14 | 24 |
| Creme de abóbora | 3 | 1 abóbora, 1 cogumelo-dourado | 3 | 38 | 20 | 20 |
| Bolinho da Amora | 3 | 1 abóbora, 1 ovo | 4 | 20 | 2 | 12 |
| Torta de cogumelos | 4 | 2 cogumelo-lume, 1 ovo | 1 | 42 | 6 | 22 |
| Abóbora recheada | 4 | 1 abóbora, 1 ovo, 1 couve-da-geada | 2 | 52 | 12 | 28 |

## Comer sem cozinhar

- Peixe, ovo, abóbora, cogumelo e pinhão alimentam cerca de metade do que alimentavam antes desta etapa.
- O primeiro uso só avisa. O segundo come, com 50% de chance de mal-estar: −20 de energia e −15 de hidratação, sem baixar nenhuma das duas além de 10.
- Um teste garante que todo alimento que pede fogo entra em alguma receita do nível 1.

## Validade

| Dias na mochila | Alimentos |
|---|---|
| 2 | Peixes crus |
| 3 | Cogumelos, morango, mirtilo, flor-de-mel e os demais pratos e bebidas |
| 4 | Tomate, couve, pão, bolinho, abóbora assada, pinhão cozido e caldo de inverno |
| 5 | Ovo |
| 7 | Rabanete e nabo |
| 14 | Abóbora e pinhão |
| Não estraga | Geleia |

- Prazos em `src/domain/shelfLife.js`; textos e avisos em `src/pantry`.
- Cada pilha guarda a idade em horas (`age`, no save desde a versão 27). Pilhas que se juntam ficam com a média. Em partidas antigas, tudo começa fresco.
- Só a mochila envelhece, na virada de cada hora, inclusive dormindo. Nos baús a idade para.
- Vender, entregar e cozinhar gastam primeiro o mais antigo. Comer usa o espaço escolhido.

## Acrescentar uma receita

1. Se o prato ainda não existe, crie o item em `items.js`, `itemWeights.js`, `foods.js` e `itemCatalog.js`, com um ícone de 16×16 no fim de `public/assets/items.png`.
2. Declare nível, porções e ingredientes em `cookbook.js`, e o prazo em `shelfLife.js`. Use `anyOf` quando qualquer item de um grupo servir.
