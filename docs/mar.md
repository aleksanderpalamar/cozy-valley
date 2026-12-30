# Mar da Maré Mansa

Guia do mar: lugares, mergulho, bote, vida marinha, luz, som e vestígios. **Contém revelações.** As soluções da investigação estão em [investigacoes.md](investigacoes.md).

## Ideia central

O mar é um lugar para olhar com calma. Não há combate, coleta de bichos, perda de itens nem prazo. O que chama de volta é a curiosidade: quem mora ali, quem passou por ali e o que muda de noite.

O ar, a profundidade e o equipamento são regras deste jogo. **Não servem como orientação para mergulhar de verdade.**

## Lugares

| Lugar | Fundo | Pede | O que há |
| --- | --- | --- | --- |
| Mar da Maré Mansa | Superfície | Nada para remar | O bote, golfinhos, uma tartaruga e a sombra do que está embaixo |
| Raso do Píer | 4 m | A leitura | Pernas do píer, capim-marinho, cardumes pequenos, siris |
| Recife das Sete Cores | 9 m | Máscara | Corais, canais de areia, polvo, budiões |
| Jardim das Âncoras | 14 m | Máscara, traje e cilindro | O barco da cheia, potes, lajes, garoupa |
| Planície Azul | 18 m | Máscara, traje e cilindro | Cardume grande, raias, tartarugas, lulas |
| Vale do Lume Fundo | 32 m | Tudo, com a lanterna | Escuro, plantas e bichos que fazem luz |

Os mapas são desenhados à mão, linha a linha, em `src/domain/sea/maps`. **Cada fundo ocupa na superfície o mesmo tamanho que tem embaixo** (`SEABEDS`, em `seaPlaces.js`): quem desce a leste de uma pedra aparece a leste dela, e quem sobe volta ao mesmo ponto. Um teste confere que dois fundos nunca ocupam o mesmo pedaço de mar.

A praia, o píer e o farol não mudaram.

## Entrar na água

| Onde | O que **E** oferece |
| --- | --- |
| No píer | Pescar, nadar ou embarcar no Volta-Já |
| Nadando | Mergulhar. Perto do píer ou do bote, também subir nele |
| No bote | Pescar ou mergulhar. Perto do píer, também desembarcar |
| No fundo | Subir |

Nadar não pede leitura. Quem escolhe **Nadar** pula para o lado em que há água mais perto. **Pescar** usa a vara que estiver na mochila, sem precisar escolhê-la antes, e do bote saem os peixes de mar. Conversar com quem está no píer passa na frente do menu.

As regras ficam em `src/domain/sea/crossings.js`, o menu em `src/sea/seaMenu.js`, e o pulo e o mergulho em `src/sea/plunge.js`. Com o movimento reduzido, a troca de lugar acontece sem o pulo.

### Desenho do nado

O corpo é desenhado em `src/sea/art/swimmer`, em um quadro maior que o de quem anda:

- **no fundo**: nado de peito em oito tempos, com o corpo deitado e as pernas batendo; parado, a pessoa flutua mexendo braços e pernas;
- **na superfície**: crawl em oito tempos, com um braço fora da água de cada vez; parado, a pessoa boia com a cabeça e os ombros de fora. O que está abaixo da linha da água aparece com a cor da água;
- **passagens**: o pulo tem três tempos, e o mergulho a partir da superfície, cinco.

A aparência, o cabelo, a barba e o equipamento de quem joga aparecem em todos eles.

## Aprender e se equipar

Mergulhar se aprende no livro **Descer e voltar**, na biblioteca. O capítulo 1 libera o mergulho, e o 2, o cilindro. Ter o equipamento não basta. Antes da leitura, a tentativa mostra o livro, o capítulo e o horário da biblioteca. Remar não pede leitura.

| Item | Receita | Para quê |
| --- | --- | --- |
| Máscara | Quartzo, minério de cobre, corda | Enxergar no recife |
| Nadadeiras | 2 tábuas, 6 fibras, corda | Nadar 35% mais rápido |
| Traje | 16 fibras, 4 cordas, 2 conchas | Descer às partes frias |
| Cilindro | 3 minérios de ferro, 2 de cobre, 4 pregos | Trocar o fôlego por uma reserva de ar |
| Lanterna submarina | Quartzo, minério de cobre, 2 cogumelos-lume | Ver no vale fundo e à noite |

Tudo se faz na bancada, com o que o vale já tinha. Basta levar na mochila: o que você leva aparece no desenho de quem mergulha.

## Fôlego e cilindro

- A barra azul só aparece embaixo da água, acima da energia, com ícone e nome próprios: **Fôlego** ou **Ar do cilindro**.
- O fôlego dura 55 minutos do jogo, e o cilindro, 300.
- Os avisos vêm em três degraus: metade, pouco e no fim. Cada um tem texto, som curto e desenho listrado na barra, e só toca uma vez por degrau.
- Com pouco ar, **E** vira **Subir**, na frente de qualquer outra ação.
- O fôlego volta na superfície. O cilindro só enche no bote ou no píer, nunca no fundo nem boiando longe do bote.
- Se o ar acaba, você sobe devagar até o bote ou, sem bote na água, até o píer. Nada se perde: item, moeda, energia ou descoberta.

## O bote

O **Volta-Já** é da Cora e fica ao lado do píer. Ele desliza um pouco depois da última remada, para nas pedras e fica exatamente onde você mergulhou. O quadro do canto mostra a direção e a distância dele, na superfície e no fundo, e a sombra do casco aparece na areia. Desembarcar no píer amarra o bote de volta. No mar, as ferramentas ficam na mochila; pescar, comer e beber a bordo continua possível.

O casco tem duas camadas, e quem rema fica entre elas (`src/sea/boatLayers.js`). A remada tem quatro tempos. O bote andando deixa uma esteira que se abre e some; parado, solta anéis de água. As ondas (`src/water`) aparecem em alto-mar e no mar da praia, e aumentam com nuvem e chuva. Com o movimento reduzido, as ondas ficam paradas e não há esteira.

## Vida no mar

São trinta espécies, 21 de bichos e nove de plantas, corais e parentes. Chegar perto e usar **Observar** anota a espécie no diário, em **Vida no mar**. Nenhuma vira item, criação ou missão de coleta, e um teste garante isso.

| Jeito | Quem | O que faz |
| --- | --- | --- |
| Cardume | Sargentinho, manjubinha, xaréu, peixe-lanterna | Segue quem vai na frente e se abre quando você passa |
| Passeio | Tartaruga, raia, golfinho, garoupa | Cruza a região sem pressa |
| Areia | Siri, estrela, camarão, ouriço | Anda um pouco e para muito |
| Flutuar | Cavalo-marinho, carambola-do-mar | Balança quase no mesmo lugar |
| Toca | Polvo, moreia | Some quando você chega nadando |

Quem fica parado não assusta ninguém. De noite, polvo, moreia, siri, camarão, lula e ouriço ficam mais ativos, e os peixes do recife descansam.

As espécies vivem no litoral do Brasil. **Alga-lume** é invenção do jogo.

## Luz

Usa o mesmo sistema do resto do vale ([iluminacao.md](iluminacao.md)), com um humor próprio, `Shelter.UNDERWATER`:

- a água tira primeiro o vermelho, e o fundo escurece conforme a profundidade;
- os feixes de sol descem em pontos fixos do mapa e param nas pedras;
- a rede de luz dança na areia, mais fraca com nuvem, à noite e no fundo;
- pedras, corais, estruturas e quem mergulha fazem sombra;
- lanterna, algas-lume, penas-do-mar e peixes-lanterna são luzes de verdade.

Com a iluminação avançada desligada, a rede e os feixes viram imagens simples, com o mesmo véu azul e os mesmos brilhos da gruta. Com **efeitos reduzidos**, as plantas param de balançar.

## Som

Nenhuma região do mar tem música. No bote há ondas e casco. Ao descer, as ondas ficam abafadas, e entram água, bolhas, estalos do recife e, longe, um canto grave. Quanto mais fundo, mais corrente e mais eco. Ver [sons.md](sons.md).

## Vestígios e história

- **As pedras com sinais.** Sete pedras em pé, com telhadinhos ou galho aberto, os mesmos desenhos das pedras de Alto-Lume. Cora diz que servem para achar o caminho. Nilo diz que são mais velhas. Celina diz que parecer não é prova. **O jogo não responde.**
- **As lajes.** Há três, com letras quase lisas e beirada chanfrada. Podem ter relação com a metade de Alto-Lume que atravessou o mar. O texto trata isso como palpite de quem lê.
- **O pote com iniciais.** O treino dos três amigos para a viagem “na próxima lua”.
- **O barco da cheia.** A investigação opcional do mar. É o único mistério que se resolve, e foi criado nesta etapa.

O livro lembra a festa de **Iemanjá** como fé viva, de matriz africana. Ela não aparece como personagem, encontro nem mistério. O costume de pedir licença ao mar é mostrado como costume.

## Save

O formato 31 guarda, em cada slot, `sea`: se você está no bote, onde ele ficou, a fonte de ar, o fôlego, o cilindro e as espécies vistas. Partidas antigas recebem o mar vazio e não perdem nada. Uma partida salva no fundo abre no bote, com o cilindro cheio, ou no píer, se o bote não estiver na água. Exportar e importar seguem a mesma regra.

## Desempenho

Os bichos têm número fixo por região (no máximo 50), e os que estão longe da tela se atualizam quatro vezes por segundo. Plantas só balançam quando aparecem. Tudo é desfeito ao trocar de região.

## Como acrescentar

- **Espécie**: `speciesIds.js`, ficha em `src/sea/speciesCatalog.js`, desenho em `src/sea/art` e grupo em `seaLife.js`.
- **Lugar no fundo**: mapa em `maps`, entrada em `seaRegions.js`, área em `SEABEDS`, exigência em `depthRules.js`, cor em `seabedLooks.js`, som em `seaSounds.js`.
- **Vestígio**: `src/domain/lore/sea/seaPoints.js`.
