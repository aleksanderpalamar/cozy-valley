# Festas das estações

Quatro festas por ano, uma no começo de cada estação. Ir, chegar tarde, sair e voltar, só olhar ou não aparecer: tudo é igualmente bem recebido, e nada muda laço, reputação ou história.

| Festa | Quando | Onde | Minijogo | Também há |
| --- | --- | --- | --- | --- |
| Primeiras Flores | Dia 6 da primavera, 10h às 18h | Praça da vila | Arranjo de flores | Troca de sementes, canteiro da vila |
| Chegada do Sol | Dia 5 do verão, 14h às 20h | Praia do farol | Mosaico na areia | Comidas frescas, pôr do sol |
| Colheita | Dia 5 do outono, 10h às 18h | Praça da vila | Cestas da colheita | Mesa comprida |
| Luzes e Aconchego | Dia 5 do inverno, 15h às 20h | Praça, e caldeirão na cantina | Fileiras de lanternas | Caldo, dança, momento das luzes |

## Regras do calendário

- `src/domain/festival/festivals.js` é o catálogo: nome, dia, horário, lugar, atividades, enfeite e lembrança. Mudar uma data é mudar uma linha.
- O quadro de avisos, o almanaque e as conversas falam da festa alguns dias antes. Não há contagem regressiva nem missão.
- Na véspera começam os preparativos, e na abertura aparecem as atividades. No encerramento, objetos, colisões, luzes, sons e rotinas voltam ao que eram.
- Se a previsão do horário tiver chuva, a festa inteira vai para dentro da cantina, e o quadro, as conversas e um aviso na praça contam isso. No inverno só neva, e a festa fica na praça.
- Se um enfeite surgir onde a personagem está, ela dá um passo para o lado livre mais próximo (`src/domain/stepAside.js`).
- Cada edição é identificada por festa e ano, como `lights-2`. No ano seguinte tudo recomeça, sem apagar nem repetir o que já foi recebido.

## Cena de abertura

Na primeira vez que a pessoa está no lugar da festa durante o horário dela, uma cena de menos de 20 segundos apresenta a edição: a câmera passeia, os convidados chegam andando e quem recebe dá as boas-vindas.

- Falas em `src/domain/festival/openingLines.js`, uma versão ao ar livre e outra para a cantina. Quem recebe precisa estar na festa durante todo o horário.
- `src/domain/festival/openingGuests.js` traz os moradores de verdade para a festa. Quem teria outro compromisso fica um pouco e depois segue a própria rotina.
- O relógio para durante a cena. E, Enter, espaço ou toque avançam; Esc ou **Pular** encerram. Fechar o jogo no meio não conta como vista.
- Com **Efeitos reduzidos**, a câmera fica parada, os convidados já estão nos lugares e nada voa pela tela.

## Minijogos

Regras puras em `src/domain/minigames`, telas em `src/minigames`. Não conhecem cena, calendário nem moradores. Nenhum tem tempo, pontos ou derrota: há dica, conferir, recomeçar, concluir do jeito que está e guardar para depois. O relógio do vale para enquanto a tela está aberta.

- **Arranjo de flores**: cinco lugares, oito plantas e três vasos. Não há resposta certa; o comentário fala do que a pessoa fez com cor, altura e folhagem. O arranjo fica na mesa da festa.
- **Mosaico na areia**: completar a metade que falta, como em um espelho. As conchas são emprestadas e voltam para a areia.
- **Cestas da colheita**: repartir por quantidade, metades e proporções pequenas. Os alimentos são da feira.
- **Fileiras de lanternas**: descobrir o que se repete em cada fio, com os moradores já tendo pendurado uma parte.

As peças se distinguem por forma e nome, e não só pela cor. Tudo funciona com teclado, mouse e toque.

## Dança comunitária

Na festa de inverno, a roda gira em volta do fogo. Dá para entrar na roda, dançar no próprio canto, convidar alguém, aceitar um convite ou só olhar. Não há comando no ritmo: a dança acontece, e a pessoa fica o quanto quiser. Quem usa **Efeitos reduzidos** vê a mesma roda, bem mais calma, e a cena não depende de ouvir a música.

O convite pode ser recusado pelos dois lados, com carinho e sem consequência. Nenhum par depende de aparência, identidade ou pronomes: só de quem está por perto e do quanto se conhecem. A tela não se fecha sozinha, e a festa segue até as luzes, com um lugar para ficar em silêncio.

## O que entra e sai da mochila

| Atividade | Custo, sempre com confirmação | O que fica |
| --- | --- | --- |
| Troca de sementes | 3 sementes | 3 sementes de outro tipo |
| Ajudar na banca | Nada | 2 sementes à escolha |
| Canteiro da vila | 1 semente, ou nada para quem ajuda a regar | A lembrança do gesto |
| Mesa comprida | 1 comida, ou nada para quem ajuda a servir | A mesma refeição para os dois |
| Comidas frescas e caldo | Nada | Uma porção, na hora |
| Lembrança da festa | Nada | Um enfeite em casa e um presente pequeno |

Cada linha vale uma vez por edição. Repetir um minijogo é livre e não rende nada.

## Moradores

`gatherings.js` acrescenta às rotinas quem vai, quando e para onde. Ninguém é obrigado a estar em tudo: Cora recebe na praia e quase não aparece na praça, e Breu só vai à festa das luzes, no canto mais escuro. As falas ficam em `src/domain/lore/festivals`. As que tocam em um segredo só aparecem para quem já o conhece, e nenhuma pista existe apenas em uma festa.

## Save

O formato 24 acrescenta `festivals`: as edições visitadas, com atividades, trabalhos, par da dança e lembrança, e o rascunho do minijogo aberto. Partidas antigas começam com o registro vazio.

## Acrescentar uma festa

1. Dê um nome em `festivalIds.js` e uma linha em `festivals.js`.
2. Desenhe a disposição em `layouts` e, se preciso, os objetos em `src/festival/art`.
3. Escreva quem vai em `gatherings.js` e as falas em `src/domain/lore/festivals`.
4. Para um minijogo novo, escreva as regras em `src/domain/minigames` e a mesa em `src/minigames/desks`.

`tests/festivalPlaces.test.js` confere se todos os caminhos e saídas continuam livres.

## Tradição e ficção

As quatro festas, seus nomes e a roda em volta do fogo são invenção do jogo. A inspiração é real:

- **Dança de roda.** A ciranda do Nordeste é Patrimônio Cultural do Brasil desde 2021. A dança do vale não é uma ciranda nem pretende representá-la: aproveita só a ideia de uma roda de mãos dadas. Fontes: [Iphan](https://www.gov.br/iphan/pt-br/assuntos/noticias/ciranda-do-nordeste-ganha-plano-de-salvaguarda/plano_ciranda_do_nordeste_compressed.pdf), [Jornal do Comércio](https://www.jornaldocomercio.com/_conteudo/cultura/2021/08/809409-ciranda-do-nordeste-passa-a-ser-considerada-patrimonio-cultural-do-brasil.html)
- **Troca de sementes.** Feiras de sementes crioulas mantêm variedades cuidadas por famílias agricultoras. Fontes: [Embrapa](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1169958/1/O-papel-da-agrobiodiversidade-e-dos-guardioes-de-sementes-na-construcao.pdf), [Revista Cultivar](https://www.revistacultivar.com.br/noticias/artigo-feiras-de-sementes-crioulas-bancos-dinamicos-de-germoplasma)
- **Mutirão.** Trabalho coletivo seguido de comida e música. Fontes: [Iluminuras, UFRGS](https://seer.ufrgs.br/index.php/iluminuras/article/download/42354/26749/169086), [Élisée, UEG](https://www.revista.ueg.br/index.php/elisee/article/view/10859/7756)
- **Conchas ficam na praia.** Elas servem de abrigo e voltam para a areia. Fonte: [Diário do Nordeste](https://diariodonordeste.verdesmares.com.br/ceara/saiba-por-que-nao-se-deve-catar-e-tirar-conchas-das-praias-1.3467456)
