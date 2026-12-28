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

As peças tocam na fazenda, na estrada, na vila e na praia, dentro e fora das casas. Nas ruínas e na gruta ficam só os sons do lugar (`PLACES_WITH_MUSIC`, em `src/domain/soundscape/seasonalTrack.js`).

De dia, cada peça toca duas vezes antes de recomeçar: uma cheia e outra sem percussão, com timbre mais macio.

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
