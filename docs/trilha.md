# Trilha das estações

As oito músicas do vale são arranjos próprios, em 8 bits, dos quatro primeiros concertos de *Il cimento dell'armonia e dell'inventione*, Op. 8, de Antonio Vivaldi. Nenhuma gravação, arquivo MIDI, sample ou arranjo de terceiros foi usado: as notas foram lidas na edição histórica, escritas em `src/music/scores` e são tocadas pelo próprio navegador.

O tema da abertura é uma composição original do projeto e continua como era (`src/audio/score.js`).

## Fonte histórica

| | |
| --- | --- |
| Obra | Antonio Vivaldi (1678–1741), *Il cimento dell'armonia e dell'inventione*, Opera Ottava, Libro Primo |
| Edição | Michel-Charles Le Cène, Amsterdã, 1725, chapa nº 520 |
| Exemplar | Bibliothèque nationale de France, Vm7 1703 (RISM A/I V 2225) |
| Partes lidas | *Violino principale* (`btv1b52500220x`), *Organo e Violoncello* (`btv1b52500228h`) e *Alto Viola* (`btv1b52500229z`), em gallica.bnf.fr |
| Menção | Source gallica.bnf.fr / Bibliothèque nationale de France |

**Condição jurídica.** A obra e a edição têm cerca de trezentos anos e estão em domínio público. A Gallica permite o reuso não comercial das imagens digitalizadas com a menção acima e pede licença para o reuso comercial delas. O jogo não distribui nenhuma imagem: só a transcrição e os arranjos feitos para ele. Antes de uma publicação comercial, vale reler os termos da Gallica.

**O que não foi consultado.** As partes de *Violino primo* e *Violino secondo* não puderam ser baixadas. As vozes internas foram deduzidas do baixo cifrado, da viola e da parte principal, e a segunda voz do Outono está escrita na própria parte principal, em cordas duplas.

## As peças

| Estação | Dia | Noite |
| --- | --- | --- |
| Primavera, RV 269 | *Allegro*, Mi maior: ritornello, eco, pássaros e fontes | *Largo*, dó sustenido menor: o pastor que dorme |
| Verão, RV 315 | *Presto*, sol menor: a tempestade | *Adagio*, sol menor: o cansaço, com trovões distantes |
| Outono, RV 293 | *Allegro*, Fá maior: dança dos camponeses, compassos 1 a 32 | *Adagio molto*: os que adormecem, completo |
| Inverno, RV 297 | *Allegro non molto*, fá menor: o gelo, o vento e o bater dos pés | *Largo*, Mi bemol maior: a chuva vista de dentro, completo |

As peças tocam na fazenda, na estrada, na vila e na praia, dentro e fora das casas. O farol por dentro é a exceção.

## Que música toca em cada lugar

`src/domain/soundscape/regionalMusic.js` é o único lugar que liga região e música. Cada região declara a própria escolha:

| Região | Música |
| --- | --- |
| Fazenda, estrada, vila, praia e casas | A da estação e da hora (`seasonalTrack.js`) |
| Alto da Saudade | *Alto da Saudade*, em qualquer hora, estação ou clima |
| Mata dos Pousos, ruínas, gruta, tendas e farol por dentro | Nenhuma: só os sons do lugar |

Ao trocar de lugar, a música que toca some por inteiro antes de a próxima começar. Pedir a mesma música não recomeça nada. A abertura tem a trilha dela e não passa por aqui. Para dar música a uma região, crie a peça, registre em `songbook.js` e troque a linha da região.

## Alto da Saudade

Peça original deste projeto, em Ré menor, compasso 3/4, a 63 semínimas por minuto: 50 compassos, cerca de 2 min 23 s. Não usa nenhum trecho de Vivaldi nem de outra obra.

- **Motivo:** quarta que sobe e para (Lá, Ré, Mi, Fá), como um nome chamado de longe.
- **Forma:** portão, caminho, nomes, luz (em Fá maior), pausa, caminho e flores.
- **Vozes:** pulso macio, baixo de triângulo e arpejos de acalanto, sem percussão.
- **Pausas:** compassos inteiros quase vazios, para os sons do lugar aparecerem. O fim em Ré menor encontra o começo sem corte.

De dia, cada peça toca duas vezes antes de recomeçar: uma cheia e outra sem percussão, com timbre mais macio.

## Roda da festa de inverno

Peça original deste projeto (`src/music/scores/communityDance.js`), em Ré maior, a 100 semínimas por minuto. Não usa nenhum trecho de Vivaldi, de cantiga tradicional nem de outra obra. As seções seguem os passos: chamada, roda, todo mundo para o meio, neve e um respiro.

Ela só toca enquanto a dança está na tela e tem prioridade sobre a música da estação (`src/domain/soundscape/performance.js`). A troca é a mesma das regiões: uma some por inteiro antes de a outra começar. Ao sair, a da estação volta do começo. No resto da festa, em qualquer estação, a trilha da estação continua.

## Escolhas do arranjo

- **Cortes.** A Primavera encurta os pássaros e liga as fontes ao tema. O Verão salta do compasso 31 para o solo e o tutti finais. O Inverno deixa de fora a terceira entrada do solo, muito aguda, e une o primeiro “bater dos pés” ao tutti final. Todos os cortes caem em fim de frase.
- **Baixo do Verão diurno.** As notas repetidas em semicolcheias viram colcheias, para o grave não cansar.
- **Baixo da Primavera e do Verão noturnos.** O *Largo* não tem baixo na edição, e o do *Adagio* foi realizado a partir da harmonia. Os dois são acréscimos deste arranjo.
- **Outono, compasso 2.** A gravura traz o quarto Lá e o Si bemol com valores trocados em relação ao eco e ao baixo cifrado. O arranjo segue o eco.
- **Trinados** viram notas repetidas ou um vibrato curto.

## Som de console

Quatro canais, com uma nota por vez em cada um:

| Canal | Timbre | Papel |
| --- | --- | --- |
| Melodia | Pulso de 25% (cheio), 50% (macio) ou 12,5% (cristalino) | Violino principal |
| Harmonia | Pulso de 12,5% | Arpejos ou segunda voz |
| Baixo | Triângulo | Órgão e violoncelo |
| Percussão | Triângulo em queda e ruído | Bumbo, caixa e chimbal, só de dia |

Filtros contêm os agudos, um eco curto dá espaço e um limitador evita distorção na soma de música, efeitos e ambiente.

## Como escrever uma peça

Cada arquivo de `src/music/scores` tem o andamento (`beatsPerMinute`, em semínimas), o tamanho do compasso em fusas (`barTicks`), as seções e a ordem delas (`form`).

- Nota: nome, oitava e duração, como `F#5e`. Durações: `w` semibreve, `h` mínima, `q` semínima, `e` colcheia, `s` semicolcheia e `t` fusa. `.` aumenta, `~` liga à nota seguinte, `r` é pausa.
- Repetição: `C5e*4` ou `(E5s Bb4s)*4`. `|` separa os compassos.
- `chords` divide cada compasso em partes iguais. `figure` diz qual nota do acorde toca em cada semicolcheia, e `beat`, a percussão.

`tests/songbook.test.js` confere a conta de cada compasso, o registro das vozes e uma nota por canal.
