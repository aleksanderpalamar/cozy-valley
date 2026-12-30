# Mata dos Pousos

Guia da floresta: lugares, plantas, vestígios, sons e o que ficou preparado para depois. **Contém revelações.** As soluções das investigações estão em [investigacoes.md](investigacoes.md).

## Onde fica

A mata começa na borda oeste das ruínas de Alto-Lume, pelos dois lados da trilha. As duas passagens estão sempre abertas: nenhuma pede ferramenta, moeda, conversa, estação ou desafio. Todo chão livre da mata tem caminho de volta, e um teste percorre o mapa inteiro para garantir isso.

## Áreas

| Área | O que há |
| --- | --- |
| Boca da Mata | Entrada, placa do Nilo e a primeira pedra em pé |
| Pedra do Alto | Morro ao norte, com vista e um tronco para sentar |
| Mata Fechada | A imbuia velha, xaxins, bromélias e a copa mais densa |
| Clareira das Cinco Pedras | A roda de pedras e o céu aberto |
| Pouso Velho | Fogão de pedras, calçada e a pedra mais antiga |
| Beira do Córrego | Dois vaus de pedra, sempre rasos |
| Remanso | Água parada, troncos e a pilha de pedrinhas |
| Pinhal | Araucárias mais abertas e pinhas no chão |

As áreas estão em `src/domain/forest/forestAreas.js`. O mapa é desenhado linha a linha em `forestRows.js`.

## Plantas

A mata segue uma formação real: a **Floresta Ombrófila Mista**, ou mata de araucária, do planalto sul do Brasil. Ela combina com o frio e com o pinhão que o jogo já tinha.

| Andar | No jogo | No mapa |
| --- | --- | --- |
| Alto | Araucária | Permanente |
| Copa | Canelas e imbuias | Permanentes; o machado não corta |
| Meio | Erva-mate, xaxim, arbustos | Permanentes |
| Galhos e chão | Bromélias, samambaias, folhas | Decorativos |
| Colheita | Pinhas caídas | Graveto na primavera e no verão, pinhão no outono e no inverno, uma vez por dia |
| Colheita | Pedras soltas, cogumelos e flores que o jogo já tinha | Voltam com o tempo |

Nenhum item novo entrou na mochila nem na loja. Assim, a mata não cria um jeito de ganhar moedas sem fim.

## História

A **gente dos pousos** é uma invenção deste jogo. Há uns 420 anos, antes de Alto-Lume, ela abriu um caminho calçado da mata até a ladeira onde hoje fica o Alto da Saudade. Havia cinco pousos, um a cada meia hora de caminhada, e uma pedra em cada um. Uns oitenta anos depois, os pousos pararam de receber gente, e o mato fechou o caminho.

| Vestígio | O que se sabe | O que fica em aberto |
| --- | --- | --- |
| Pedras em pé | Uma por pouso, com talhos de 1 a 5 na quina | Quem gravou |
| Fogão do Pouso Velho | Muita gente comeu ali, muitas vezes | Quem se reunia |
| Roda das cinco pedras | Marca as estações pela sombra do meio-dia | Por que falta uma pedra |
| Laje do córrego | “Tem água. Descanse. O caminho segue.” | Se os sinais viraram a escrita de Alto-Lume ou só se parecem |
| Imbuia velha | É mais antiga que as pedras | Tudo o que ela viu |
| Pilha de pedrinhas | Alguém mexeu nela há pouco tempo | Se foi o avô |

- A quarta pedra virou degrau nas ruínas. A quinta é a que “já estava” no Alto da Saudade.
- Não há sinal de briga nem de fuga, e nenhum texto conta por que foram embora.
- O sumiço do avô continua sem resposta. A mata só mostra que ele talvez tenha passado por ali, como tanta gente.
- Nada pode ser levado, cavado ou vendido. Os vestígios são para olhar e anotar.

## Povos de verdade

A gente dos pousos não representa nenhum povo indígena. O livro *Caminhos que o mato guardou* fala, à parte, dos Kaingang e dos Laklãnõ-Xokleng, que vivem hoje no sul do Brasil. O jogo não põe palavras, rituais nem objetos deles na mata.

## Lendas

Saci, Curupira e Boitatá deixam sinais, nunca uma aparição. Condições, respostas e fontes: [lendas.md](lendas.md).

## Luz, sombra e copa

- `canopy.js` mede quanto de copa cobre cada ponto. A mesma medida escurece o chão, abafa o vento e escolhe os sons.
- `src/forest/canopyShade.js` desenha essa sombra uma vez, em baixa resolução, ao abrir a região.
- `src/forest/canopyFade.js` deixa transparente a árvore que cobre a personagem. As copas ficam num índice por faixas do mapa, para comparar só as vizinhas a cada quadro.
- As quatro estações têm texturas próprias. A araucária continua verde no inverno.

## Som

Não há música na mata. A trilha some aos poucos na entrada e volta na região seguinte. Ficam o vento na copa, mais forte nas clareiras, os troncos que rangem, os pingos que atrasam depois da chuva, o córrego, os passos nas folhas e o silêncio. Detalhes em [sons.md](sons.md).

Para dar uma peça própria à mata, troque `silentMusic` em `src/domain/soundscape/regionalMusic.js`.

## Preparada para os animais

Ainda não há fauna. `src/domain/forest/habitatProfile.js` descreve cada área com bioma, cobertura, água, abrigo e horas calmas, e separa animais silvestres de domésticos. Uma etapa futura pode perguntar onde uma espécie viveria sem mexer no mapa.

## Visitas

Em dias secos, Nilo mede a roda, Jasmim pinta a clareira e Breu passa pela imbuia. Os horários ficam em `src/domain/forest/visits.js`.

## Acrescentar algo

1. Lugar de observar: `src/domain/lore/forest/forestPoints.js`. Lugar de sentar: `forestSeats.js`.
2. Fato sobre a história: `factIds.js`, `facts.js` e pelo menos dois moradores com opiniões diferentes em `forestKnowledge.js`.
3. Pista: `src/domain/lore/inquiries`, em chão livre e longe dos outros objetos, ou dentro de um deles com `host`.
4. Identificador publicado não muda de nome: ele está nos saves.

## Save

O formato 30 só reconhece os lugares, fatos, pistas e pedras novas. Uma partida anterior abre sem mudança nenhuma. O que se coleta, descobre e resolve na mata fica no mesmo registro das outras regiões, separado por slot.

## Fontes

Os textos e desenhos são originais. As fontes serviram para conferir fatos.

- Estrutura da mata de araucária: [Floresta, UFPR](https://revistas.ufpr.br/floresta/article/download/2291/1913/4368), [Ciência Florestal](https://scielo.br/pdf/cflo/v22n1/1980-5098-cflo-22-01-00079.pdf) e [Pesquisa Florestal Brasileira, Embrapa](https://pfb.sede.embrapa.br/pfb/article/download/898/428/11948).
- Pinhão, expansão da mata e povos do sul: [Pesquisa Fapesp](https://revistapesquisa.fapesp.br/povos-pre-colombianos-podem-ter-evitado-extincao-da-araucaria/), [Embrapa](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1071142/1/AraucariaCapitulo1.pdf), [UFSC](https://repositorio.ufsc.br/handle/123456789/254383) e [Mongabay](https://news.mongabay.com/2022/10/loss-of-brazilian-pines-threatens-kaingang-indigenous-culture/).
- Curupira: [Revista de Letras, UFC](https://periodicos.ufc.br/revletras/article/download/92286/250594/362066) e as fontes de [lendas.md](lendas.md).
