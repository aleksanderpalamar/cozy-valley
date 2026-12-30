# Biblioteca

## Como funciona

| Parte | Onde | Responsabilidade |
|---|---|---|
| Regras | `src/domain/library` | Livros, capítulos, conhecimentos, requisitos e progresso, sem textos nem tela |
| Acervo | `src/library/books`, `lessonCatalog.js` | Títulos, páginas, perguntas e o que cada conhecimento libera |
| Ilustrações | `src/library/art` | Cenas e capas desenhadas por código |
| Leitura | `src/library/readingSession.js` | Transforma ações do jogador em regras e entrega uma visão pronta |
| Tela | `src/hud/reader.js` | Mostra a visão |

Os números das páginas (receitas, preços, horas, estações, usos) vêm das regras do jogo por `src/library/valleyFacts.js`. Mudou a receita, o livro muda junto.

## Regras de progressão

- Um conhecimento é registrado ao usar **Concluir o capítulo** na última página. Abrir, fechar ou virar páginas não ensina.
- As páginas avançam uma por vez, sem cronômetro. A posição fica guardada em cada livro.
- Concluir de novo não duplica nada, e reler não apaga a conclusão.
- `lessons.js` diz o que cada conhecimento exige e o que permite. Pesca e construção consultam essa tabela no domínio; a tela só explica a resposta.
- Conhecimento não substitui ferramenta, material nem moedas.
- Mudar de lugar, usar e desmontar uma construção não pedem leitura.

## Acrescentar um livro

1. Dê identificadores estáveis em `src/domain/library/libraryIds.js`. Eles vão para o save: não renomeie nem reaproveite.
2. Declare categoria, capítulos e número de páginas em `books.js`. Se um conhecimento liberar algo, declare em `lessons.js`.
3. Ponha o livro em uma estante, em `readingPlaces.js`.
4. Escreva as páginas em `src/library/books` e registre em `bookCatalog.js`. O nome e a utilidade do conhecimento ficam em `lessonCatalog.js`.
5. Desenhe a capa em `art/covers.js` e, se precisar, cenas novas em `art/scenes.js` ou `art/legendScenes.js`.

Diminuir as páginas de um capítulo publicado ou exigir leitura para algo que já era livre pede uma migração de save.

`tests/libraryContent.test.js` confere páginas, tamanho dos textos, ilustrações, respostas das perguntas e valores.

## Como escrever

- Frases curtas e no máximo 420 caracteres por página.
- **No vale** explica a regra do jogo; **Na vida real** aponta onde a realidade é diferente ou pede cuidado.
- Textos sem supor o gênero de quem lê.
- Sem lição de moral: uma cena, uma pergunta, espaço para pensar.
- Perguntas são opcionais, com explicação e sem nota.
- Os livros não revelam os mistérios da história do vale; o que não se sabe fica como dúvida.

## Fontes

Todos os textos são originais deste projeto. Nenhuma tradução foi copiada.

- **O tempo que a gente tem**: inspirado nas ideias de *De Brevitate Vitae* (*Sobre a Brevidade da Vida*), de Sêneca, escrito por volta do ano 49 e em domínio público no original em latim.
- **O ano em quatro violinos**: fatos gerais da vida de Antonio Vivaldi (1678–1741) e de *As Quatro Estações*, publicadas em 1725. As fontes musicais estão em [trilha.md](trilha.md).
- **Perto dos outros**: apresenta o karma como um conceito com sentidos próprios no hinduísmo, no budismo e no jainismo, sem resumir essas tradições.
- **Quem mora no mato**, **Vozes de água doce**, **Assobios e cantigas** e **Causos de beira de estrada**: folclore brasileiro. As fontes e a separação entre tradição e ficção estão em [lendas.md](lendas.md).
- **Causos de Flora-Lume**: ficção do vale, e o próprio livro avisa.
- **A mata de pinheiro** e **Caminhos que o mato guardou**: plantas, preservação e povos reais do sul do Brasil. A gente dos pousos é ficção, e o livro avisa. As fontes estão em [floresta.md](floresta.md).
- **O fundo também é lugar**: vida marinha e cuidados reais, com regras de mergulho inventadas para o jogo. O livro lembra a festa de Iemanjá como fé viva, sem usá-la como personagem. Ver [mar.md](mar.md).
- **Nomes que ficaram**: junta costumes brasileiros reais e ficção do vale, e diz o que é cada coisa. As fontes estão em [cemiterio.md](cemiterio.md).

## Save

O formato 18 guarda, em cada slot, `library`: a posição e os capítulos concluídos de cada livro, os conhecimentos e o último livro aberto. Partidas de formatos anteriores recebem os cinco conhecimentos práticos, porque já podiam pescar e construir, e nenhum livro aparece como lido. Identificadores desconhecidos, repetidos ou incoerentes tornam o save inválido, e a recuperação segue as regras de sempre.

A preferência de tamanho da letra é do aparelho e não entra no save.

## Multiplayer futuro

As operações de leitura são funções puras que recebem o estado e identificadores: `openChapter`, `turnPage` e `finishChapter`. As ações protegidas validam o conhecimento em `checkLesson`, `checkStructureLesson` e `checkPractice`. Um servidor pode aplicar as mesmas funções ao próprio estado, sem confiar no que o cliente diz ter aprendido. Nada de rede foi implementado.
