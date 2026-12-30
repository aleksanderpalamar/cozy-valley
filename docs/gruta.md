# Gruta dos Ecos: os cinco níveis

Guia dos níveis, dos minerais e das regras de mineração. A geologia tem base real, mas a ordem das profundidades é uma progressão do jogo, e não uma regra da natureza.

## Níveis

| Nível | Lugar | O que se minera | O que mais há |
|---|---|---|---|
| 1 | Gruta dos Ecos | Pedra, cobre | Cristais, a nascente, a parede dos nomes, o Breu |
| 2 | Galerias Rochosas | Ferro, quartzo, pedra, cobre | Escoras, carrinho, ferramentas em fila, viga riscada |
| 3 | Salão dos Cristais | Ametista, quartzo-rosa, quartzo, ferro | Lago parado, cristais gigantes, roda de pedrinhas |
| 4 | Cavernas Profundas | Prata, turmalina, ferro, quartzo, pedra | Cortinas de pedra, rio, bacia com riscos |
| 5 | Galerias Antigas | Ouro, topázio-imperial, prata, quartzo, quartzo-rosa, cobre, pedra | Salão antigo, laje, parede empilhada |

As escadas ligam cada nível ao seguinte. No nível 4, uma passagem com pedras soltas leva de volta ao nível 2, e abrir esse atalho é opcional. No nível 5, outra passagem protege um canto com topázio e ouro.

**Subir nunca depende de nada.** Nenhuma escada pede picareta, moeda, energia ou resposta. O atalho só pode ser usado depois de aberto, e quem o abriu está sempre do lado da escada.

## Minerais

| Mineral | Golpes | Rende | Volta em | Leitura |
|---|---|---|---|---|
| Ferro | 5 | 2 | 2 dias | “Rochas, cristais e metais”, 1 |
| Quartzo | 4 | 2 | 2 dias | “Rochas, cristais e metais”, 1 |
| Quartzo-rosa | 5 | 1 | 3 dias | “Rochas, cristais e metais”, 2 |
| Ametista | 6 | 1 | 4 dias | “Rochas, cristais e metais”, 2 |
| Turmalina | 7 | 1 | 5 dias | “Rochas, cristais e metais”, 2 |
| Prata | 7 | 1 | 5 dias | “Rochas, cristais e metais”, 3 |
| Ouro | 8 | 1 | 8 dias | “Rochas, cristais e metais”, 3 |
| Topázio-imperial | 9 | 1 | 9 dias | “Rochas, cristais e metais”, 2 |

- Pedra e cobre continuam livres, sem leitura. Nos níveis novos, voltam uma vez por dia; na entrada, no ritmo de sempre.
- Sem a leitura, a placa descreve a pedra pela forma e pela cor, e o golpe é recusado sem gastar energia nem picareta.
- A contagem segue o calendário da partida. Sair, entrar, recarregar ou importar um backup não a adianta.
- Pedras de passagem, pistas e relíquias não voltam e não rendem nada para vender. As pistas ficam no diário, então não há como perdê-las ou vendê-las.

## Usos

- **Pregos**: 1 ferro rende 8.
- **Ourivesaria**, em **Mochila → Fabricar**: pingente de ametista, broche de turmalina e filigrana de ouro.
- **Construção**, depois do capítulo “Pedra, luz e enfeite” do Manual de quem constrói: lampião de ferro, que acende à noite, canteiro de cristais e relógio de sol.

## Placa da gruta

Embaixo do relógio, mostra o nível, o nome, as subidas, descidas e passagens já conhecidas e o depósito à sua frente. Um caminho só aparece depois de descoberto.

## Som e luz

Na gruta não toca a música das estações: ficam as gotas, a água distante, o vento e os ecos, em ritmos próprios de cada nível. Cada nível tem paleta, escuridão e poeira próprias, em `src/scenes/cave/caveLook.js`.

## Como funciona

| Parte | Onde |
|---|---|
| Níveis, nomes e ligações | `src/domain/cave/caveLevels.js`, `caveRegions.js` |
| Mapas e legenda | `src/domain/cave/rows`, `caveLegend.js` |
| Golpes, prazos, quantidades e leituras | `src/domain/cave/deposits.js` |
| Caminhos conhecidos | `src/domain/cave/caveGuide.js` |
| Nomes e descrições dos depósitos | `src/mining/depositCatalog.js` |
| Desenhos | `src/mining/art` |

Cada depósito é identificado pela região e pelo lugar no mapa, e o save guarda só quando ele volta (`land.cleared`). O formato 22 não muda dados antigos: apenas passa a aceitar os lugares, itens e pistas novos.

## Acrescentar um nível

1. Crie o identificador em `regionIds.js` e o mapa em `cave/rows`.
2. Descreva nome e ligações em `caveRegions.js` e ponha o nível em `caveLevels.js`.
3. Dê a ele um visual em `caveLook.js` e sons em `caveSounds.js`.
4. Rode `npm test`: os testes conferem se tudo é alcançável e se há sempre volta para a superfície.

A investigação que passa pelos níveis está em [investigacoes.md](investigacoes.md), e a Mãe do Ouro, em [lendas.md](lendas.md).
