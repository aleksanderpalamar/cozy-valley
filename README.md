# Cozy Valley

RPG de fazenda em pixel art para navegador, feito com [Phaser](https://phaser.io/). Jogue em **[cozyvalley.aleksanderpalamar.dev](https://cozyvalley.aleksanderpalamar.dev/)** ou [conheça o jogo](https://cozyvalley.aleksanderpalamar.dev/sobre.html).

## Requisitos

Node.js 22.12 ou superior.

## Comandos

| Comando | Função |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Executa os testes do domínio e do armazenamento |
| `npm run test:e2e` | Testa a atualização e as notificações no Chrome instalado |
| `npm run build` | Gera os arquivos estáticos em `dist/` |
| `npm run preview` | Serve o build localmente |

## Controles

| Tecla | Ação |
|---|---|
| WASD ou setas | Move o personagem |
| 1 a 9, 0, - e = (ou clique) | Escolhe o item do inventário |
| Espaço ou E | Usa, come ou bebe o item da mão, conversa com quem está perto, bebe ou coleta água, examina, coleta ou usa a porta |
| I ou B (ou o botão Mochila) | Abre a mochila, a fabricação e a construção |
| Q | Troca de página na mochila |
| Arrastar um item para fora da mochila | Solta uma unidade no chão |
| Ctrl + clique nos itens, depois arrastar | Marca vários espaços e solta tudo de uma vez |
| J (ou o botão Diário) | Abre e fecha o diário de descobertas |
| C | Come ou bebe o item escolhido na mochila |
| Clique no mapa | Usa a ferramenta ou o item da mão no tile ao lado, ou age na porta, no animal ou no objeto que estiver ao alcance. Na pesca, puxa a linha. No modo de edição, pega a peça e a coloca |
| Clique em um morador | Conversa, se você estiver perto |
| W/S ou setas, E ou Enter, Esc | Escolhe, confirma e sai, nos diálogos, na loja e na mochila |

### Celulares e tablets

Tudo pode ser jogado só com toque, em pé ou deitado.

| Toque | Ação |
|---|---|
| Direcional, à esquerda | Move o personagem |
| Botão grande, à direita | Faz a ação da vez: arar, plantar, colher, conversar, entrar, fisgar |
| Botão pequeno | Usa a ferramenta quando há algo para interagir por perto, ou desiste da pesca |
| Toque no mapa | Age no que está ao alcance, como uma porta, um morador, um animal ou o tile ao lado |
| Barra rápida | Escolhe o item |
| Segurar um item da mochila e arrastar para fora | Solta uma unidade no chão |
| Mochila, Diário e Configurações | Abrem cada tela; listas longas rolam com o dedo |

No modo de edição, toque ou arraste para mudar o lugar da peça e toque na prévia para confirmar. O direcional e os botões da barra também servem.

Os controles aparecem sozinhos quando a tela de toque é a entrada principal do aparelho. Em notebooks com tela de toque, eles aparecem ao tocar e somem ao usar o mouse ou o teclado. Em **Configurações → Controles**, no menu inicial e durante a partida, dá para mostrar ou esconder sempre. A escolha fica guardada no aparelho, separada dos saves.

## Sua personagem

Em **Novo jogo**, depois de escolher o slot, você dá um nome a quem herda a fazenda do avô e escolhe:

- **Aparência**: feminino ou masculino. Muda o corpo desenhado e as opções oferecidas.
- **Pele, cabelo e roupinha**, com cor do cabelo. O masculino tem cinco penteados próprios: topete, espetado, repartido, raspado e samurai.
- **Barba e bigode**, no masculino: barba curta ou cheia, bigode curto ou comprido. A cor acompanha a do cabelo até você escolher outra.
- **Acessórios**: chapéu, boné, lenço no pescoço e cachecol; no feminino, também o lacinho. Dá para combinar um na cabeça com um no pescoço, ou não usar nenhum. A cor vale para todos, e no chapéu ela pinta a fita. Chapéu, boné e lacinho saem na hora de dormir.

A prévia mostra as escolhas na hora, gira e anda. **Aparência original** desfaz essas escolhas e **Voltar** não grava nada. Se o slot já tiver uma partida, ela só é trocada depois da confirmação final.

As escolhas são só visuais: não mudam falas, história, habilidades, reputação, preços ou missões. Os moradores chamam você pelo nome depois da apresentação. Em **Configurações → Salvar → Sua personagem** dá para rever nome e aparência sem mexer no progresso.

Partidas antigas continuam com o mesmo nome, corpo, penteado, cores e cachecol. A folhinha no cabelo, a identidade de gênero e os pronomes deixaram de existir e saem do save.

### Ampliar o guarda-roupa

1. Inclua a opção em `LOOK_OPTIONS`, em `src/domain/protagonist/lookCatalog.js`. Se ela for só do feminino ou do masculino, declare em `fitting.js`, na mesma pasta.
2. Dê a ela um nome e as cores em `src/people/wardrobe.js`. A tela de criação e a validação do save usam essas listas.
3. Desenhe a peça em `src/people/parts`: `headwear.js`, `neckwear.js`, `facialHair.js` ou a pasta `hair`. Acessórios também entram em `src/creation/accessoryChoices.js`.
4. O corpo de cada aparência fica em `src/people/bodies.js`, com as peças do masculino em `src/people/parts/workwear.js`.
5. Uma categoria nova também precisa de uma migração, para as partidas que já existem.

Nas falas, `{nome}` vira o nome escolhido. Escreva o resto sem supor gênero, como em “meu bem”.

## Abertura

Toda partida nova começa com uma abertura de cerca de 100 segundos: as lembranças do avô, em sépia, e a chegada da sua personagem, já em cores. Ela termina no ponto da fazenda em que o jogo começa.

| Ação | Teclado | Mouse ou toque |
| --- | --- | --- |
| Avançar o texto | Espaço, Enter ou seta para a direita | **Avançar** ou a própria cena |
| Pausar e continuar | P | **Pausar** |
| Ligar e desligar a música | M | **Música** |
| Pular | Esc | **Pular** |

O volume fica guardado neste aparelho. O relógio, a fome e a sede não andam durante a abertura, e trocar de aba a pausa. Cada slot lembra se ela já foi vista: se você sair no meio, ela recomeça do início, com a mesma partida. Para assistir de novo, use **Configurações → Rever a abertura**; nada muda no seu progresso. Com **Efeitos visuais → Reduzidos**, a câmera fica parada e as personagens não caminham.

### Ajustar a abertura

- Cenas, textos, câmera e elenco: `src/domain/prologue/memories.js` e `arrival.js`. O tempo de cada texto acompanha o tamanho dele.
- Duração: `DEFAULT_DURATION_MS`, em `src/domain/prologue/pacing.js`, sempre entre 60 e 120 segundos.
- Música: `src/audio/score.js`. A composição é original deste projeto e tocada pelo próprio navegador, sem gravações nem amostras de terceiros.

## Dia e noite

O relógio no canto superior esquerdo mostra a estação, o dia dela, a hora e o céu do vale. As moedas ficam ao lado dele, e os ícones de Mochila, Diário e Configurações, no canto superior direito. Um dia inteiro leva 24 minutos de jogo ativo: cada segundo real é um minuto no vale.

- **Pausa**: o tempo para no menu inicial, com o menu o diário, um livro ou uma janela de confirmação abertos e quando o jogo fica em segundo plano. Com o jogo fechado, nada avança. Conversas, loja e mochila não pausam.
- **Descansar**: perto da cama, em casa, use **E** ou toque nela. Dá para cochilar 5, 10 ou 30 minutos, descansar 1 hora ou dormir até as 06:00, sempre no tempo do vale. Cada opção mostra quando ela acorda e quanta energia recupera; plantas, animais e vegetação seguem o ritmo deles enquanto isso.
- **Sem pressa**: ninguém desmaia nem perde nada por ficar acordado. A noite também é boa para passear.
- **Peixes**: cada espécie tem seu período, e toda água tem peixe a qualquer hora, estação e tempo.

| Lugar | Horário |
|---|---|
| Cantina | 06:00 às 22:00 |
| Correio | 07:00 às 19:00 |
| Empório e barraca do Bento | 08:00 às 20:00 |
| Biblioteca | 09:00 às 18:30 |
| Ateliê | 10:00 às 17:30 |

Uma porta fechada diz quando volta a abrir. Quem já está dentro pode sair quando quiser.

### Ajustar o tempo

- `src/domain/time/timeConfig.js`: duração do dia (`REAL_MINUTES_PER_DAY`), hora de acordar e primeira manhã.
- `src/domain/time/dayPeriod.js`: início de cada período, do amanhecer à madrugada.
- `src/domain/time/daylight.js`: cor da luz e horário de lâmpadas e janelas.
- `src/domain/nightLights.js`: onde cada objeto ilumina.
- `src/domain/openingHours.js`: horário dos estabelecimentos.
- `src/domain/villageAgendas.js` e `src/domain/npcSchedules.js`: o dia de cada morador.
- `src/domain/crops.js` e `src/domain/plots.js`: crescimento das plantas e umidade da terra, em horas do vale.

As falas podem depender do período (`periods`), da estação (`seasons`), do tempo que faz (`weathers`), do que o morador está fazendo (`doing`) e do dia (`fromDay`), em `src/domain/conditions.js`.

## Estações e clima

O ano do vale tem quatro estações de 28 dias: primavera, verão, outono e inverno. Elas seguem só o relógio do jogo, nunca a data do aparelho.

- **Tempo**: sol, sol entre nuvens, céu nublado, chuva, neblina e, no inverno, neve. Muda no máximo três vezes por dia, sempre aos poucos. O mesmo céu cobre todas as regiões: as ruínas pegam mais neblina e a praia, pouca neve. Casas e gruta ficam secas, e as janelas mostram o que cai lá fora.
- **Previsão**: o **Quadro do tempo**, ao lado da praça da vila, conta o tempo de hoje, o de amanhã e quanto falta para a próxima estação. O que ele diz para amanhã sempre acontece.
- **Cada partida tem o seu clima**: ele é definido no começo e guardado no save. Recarregar não muda o tempo.
- **No corpo**: o calor do verão dá um pouco mais de sede, e o frio, um pouco mais de fome. Só isso: ninguém se machuca, desmaia ou perde itens.
- **Moradores**: com chuva ou neve, quase todos procuram um teto. As rotinas e as conversas também mudam com a estação.
- **Efeitos visuais**: em **Configurações**, escolha **Reduzidos** para deixar chuva, neve e neblina leves. Quem pede menos movimento no aparelho já começa assim.
- **Iluminação avançada (Ray Tracing 2D)**: em **Configurações → Aparência**, ative para ver luz, sombras, oclusão e reflexos mais detalhados. Vem desativada e pode gastar mais placa de vídeo e bateria. Como funciona, limites e medições: [docs/iluminacao.md](docs/iluminacao.md).

### Ajustar estações e clima

- `src/domain/time/calendar.js`: duração da estação (`SEASON_DAYS`).
- `src/domain/climate/weatherConfig.js`: chances de cada tempo por estação (`SEASON_WEATHER`), intensidade, duração, transição e diferenças entre regiões.
- `src/domain/climate/fieldWeather.js`: quanto cada tempo seca ou molha a terra.
- `src/domain/climate/weatherToll.js`: sede, fome e esforço no calor e no frio.
- `src/domain/seasonalGoods.js`: sementes à venda em cada estação e preço fora de época.
- `src/domain/weatherHabits.js` e `src/domain/lore/seasonLines.js`: rotinas e falas dos moradores.

## Som

Cada estação tem a sua música, em 8 bits, a partir de *As Quatro Estações*, de Antonio Vivaldi: uma versão animada de dia e outra, tranquila, quando as lâmpadas do vale acendem. Ela toca na fazenda, na estrada, na vila e na praia, segue o relógio da partida, passa de uma faixa a outra aos poucos e não recomeça quando você passa de um desses lugares a outro ou abre um menu. No Alto da Saudade toca uma peça original, só dele, em qualquer hora e estação. Nas ruínas, na mata, na gruta e no mar ficam só os sons do lugar. Durante a dança da festa de inverno toca uma peça própria, e a da estação volta em seguida. Nas conversas e no descanso, a música fica mais baixa.

- **Lugares**: folhas e pássaros na fazenda, rio e mata na estrada, fonte e gente passando na vila, ondas e gaivotas na praia, vento, folhas e fogueira nas ruínas, vento leve, galhos e a sineta do portão no Alto da Saudade, copa, troncos e córrego na mata, gotas, nascente e cristais na gruta, casco e ondas no barco, bolhas e correnteza no fundo do mar. Água, árvores, fogo e animais soam de onde estão.
- **Estações e horas**: o amanhecer desperta os pássaros, a noite traz grilos, sapos e coruja, o verão tem cigarras, o outono, folhas caindo, e o inverno é quase silêncio.
- **Tempo**: chuva leve, chuva forte e vento são diferentes, e a tempestade de verão troveja ao longe. Dentro de casa, tudo chega abafado, e a chuva bate no telhado. A chuva acalma a percussão, e a tempestade a anima.
- **Passos e ações**: cada chão tem o seu passo, e cada ferramenta, o seu som. Uma ação que não deu certo não soa como sucesso.
- **Volumes**: em **Configurações → Som**, há um geral, um para a música, um para o ambiente e um para os efeitos, cada um com o seu botão de calar. A escolha fica neste aparelho e não muda o save.
- **Quando toca**: o navegador só libera o som depois do primeiro toque ou tecla. Com a aba escondida, tudo pausa e depois continua de onde parou. Sem áudio, o jogo funciona igual.

**Créditos.** Trilha das estações: “As Quatro Estações”, de Antonio Vivaldi, lida na edição de Le Cène (Amsterdã, 1725; Source gallica.bnf.fr / Bibliothèque nationale de France). Arranjos em 8 bits, tema da abertura e sons: Cozy Valley.

Como a paisagem sonora funciona está em [docs/sons.md](docs/sons.md). A fonte histórica, os créditos e as escolhas dos arranjos estão em [docs/trilha.md](docs/trilha.md).

### Ajustar o som

- `src/music/scores`: as oito peças, uma por arquivo.
- `src/music/songbook.js`: quantas vezes cada peça toca e o nível da noite.
- `src/domain/soundscape`: qual faixa toca, o que o tempo muda e que mudança do jogo vira som.
- `src/audio/valley/deck.js`: equilíbrio dos canais e percussão.
- `src/audio/valley/recipes`: a receita de cada som.
- `src/audio/valley/bedRecipes.js`: vento, folhas, águas, chuva e fogo.
- `src/domain/soundscape/natureHabits.js`: quando, onde e com que frequência cada bicho chama.

## Energia e carga

A barra com o rosto da personagem, acima dos itens, mostra a **energia**, de 0 a 100. A carinha, as listras e o número mudam junto com a cor.

- **O que cansa**: o passar das horas, os golpes de ferramenta, a pesca, a construção e andar com a mochila pesada. Plantar, colher, conversar e fabricar não cansam. Uma ação que não deu certo não gasta nada.
- **Pouca energia**: os esforços mais pesados param primeiro. Andar, conversar, comer e mexer na mochila é sempre possível. Ninguém desmaia nem perde nada.
- **Recuperar**: descanse na cama ou coma verduras, ovos, cogumelos e peixes, com o item na mão ou pelo botão **Comer** da mochila.
- **Peso**: cada item tem o seu, e a mochila aguenta 60 kg. A partir da metade, ela anda aos poucos mais devagar e se cansa mais. No limite, o que não couber fica onde está.
- **Baús**: o da casa e os que você fabrica têm 20 espaços e guardam até 200 kg cada; o de cada galpão, 24 espaços e 400 kg. Quando a mochila começa a pesar, o jogo avisa e lembra do baú.
- **Soltar no chão**: arraste o item para fora da mochila. Ele cai perto de você e some depois de 3 minutos de jogo; antes disso, chegue perto e use **Pegar** para levar de volta, com o mesmo desgaste, frescor e conteúdo. O badalo de bronze é o único item que não pode ser solto.

### Ajustar energia e carga

- `src/domain/itemWeights.js`: peso de cada item, em gramas.
- `src/domain/loadConfig.js`: limite da mochila por nível (`BAG_CAPACITIES`), baú da casa, velocidade e esforço conforme a carga. O limite do galpão fica em `src/domain/structures.js`.
- `src/domain/drops.js`: quanto tempo o item fica no chão (`DROP_LASTS`) e o que não pode ser solto. O formato 32 do save guarda `drops`: região, lugar, tempo que falta e o item inteiro. Partidas antigas começam com o chão vazio.
- `src/domain/staminaConfig.js`: consumo por hora e por atividade, energia mínima de cada esforço e recuperação no descanso.
- `src/domain/rest.js`: opções de descanso (`REST_CHOICES`).

## Fome e sede

A maçã e a gota ao lado da energia mostram **saciedade** e **hidratação**, de 0 a 100. Elas descem devagar com as horas do vale e um pouco mais com o esforço.

- **Sem castigo**: nada acontece quando ficam baixas. Ninguém desmaia, anda mais devagar, perde itens ou fica mal com os vizinhos. O jogo lembra uma vez, e os moradores notam quando você passa para conversar.
- **Estar bem ajuda**: cada uma a partir de 60 faz o descanso render 15% a mais. Dormir gasta metade e nunca faz acordar com fome ou sede.
- **Comer**: com o alimento na mão ou pela mochila. Verduras também hidratam, peixes sustentam mais, e o Bento vende pão. Se quase nada fosse aproveitado, ela guarda a comida.
- **Beber**: no poço da vila ou de frente para a água dos lagos, do rio e da gruta, escolha **Beber água** ou **Coletar água**. A água do mar é salgada.
- **Cantil**: feito com 1 abóbora e 4 fibras ou comprado do Bento. Leva 5 goles, de 200 g cada, para beber em qualquer lugar.
- **Barrinha de água**: o regador e o cantil mostram no ícone quanta água resta. Ela pisca com a borda vermelha quando sobra um quarto ou menos e fica hachurada quando acaba.

De frente para a margem, a vara continua pescando e a comida na mão continua sendo comida; com qualquer outro item, a ação é a da água.

### Ajustar fome e sede

- `src/domain/needsConfig.js`: consumo por hora e por esforço, faixas, gasto durante o sono e bônus de descanso.
- `src/domain/foods.js`: saciedade, hidratação e energia de cada alimento.
- `src/domain/waterSources.js`: fontes e quanto cada uma hidrata.
- `src/domain/waterContainers.js`: recipientes, capacidade, peso e hidratação de cada gole.
- `src/domain/lore/careLines.js` e `waterScenes.js`: falas de cuidado e cenas à beira d'água.

## Cultivo

1. Prepare a terra com a enxada, na horta ou em qualquer grama livre da fazenda. As cercas são opcionais.
2. Escolha as sementes e plante.
3. Regue: a planta só cresce enquanto a terra está molhada. Quando ela clarear, regue de novo.
4. Com a planta madura, use qualquer item nela para colher.

Uma rega dura 6 horas do vale: um pouco menos no sol do verão e mais nos dias frescos. A chuva rega sozinha.

| Planta | Tempo com terra molhada | Melhor época | Mais devagar | Dorme |
|---|---|---|---|---|
| Rabanete | 3 h | Primavera e outono | Verão e inverno | – |
| Nabo | 6 h | Primavera e outono | Verão e inverno | – |
| Abóbora | 12 h | Verão e outono | Primavera e inverno | – |
| Morango | 9 h | Primavera | Verão e outono | Inverno |
| Tomate | 9 h | Verão | Primavera e outono | Inverno |
| Couve-da-geada | 7,5 h | Inverno | Primavera e outono | Verão |

Uma planta que dorme fica azulada e volta a crescer quando a época dela chega. Mudar de estação nunca estraga plantas nem o que está guardado no baú. Fora de época, a colheita guardada em baús vale um pouco mais na loja.

### A natureza volta aos poucos

Terra arada ou limpa que fica sem cuidado vai esverdeando de novo, sem pressa:

| Etapa | Tempo de crescimento | O que limpa | O que rende |
|---|---|---|---|
| Brotos | 3 dias | Enxada | – |
| Grama baixa | 5 dias | Enxada | – |
| Mato alto | 8 dias | Enxada | 1 fibra |
| Moita (só em alguns pontos) | 12 dias | Machado | 1 fibra e 1 graveto |

- Arar, plantar, regar, colher ou limpar conta como cuidado e recomeça a contagem. Nada nasce antes de três dias, em nenhuma estação, e cada ponto espera até um dia a mais, para não brotar tudo junto.
- A mata cresce em ritmo 1 na primavera, 1,2 no verão, 0,7 no outono e 0,35 no inverno. A chuva acelera em 25%, e a neve freia em 30%.
- Brotos e grama não desfazem o canteiro. No mato alto ele some, e basta arar outra vez.
- Um canteiro com planta nunca vira mato, mesmo seco ou no inverno. O mato também não nasce em construções, portas e entradas, não fecha passagem e não aparece onde ninguém mexeu.
- Só o tempo do vale conta: com o jogo fechado, nada cresce.

A loja e a mochila mostram a época, a duração e a colheita prevista de cada semente. O resumo fica em **Mochila → Almanaque**.

## Pesca

Primeiro leia “O primeiro arremesso”, na estante de pesca da [biblioteca](#biblioteca). Depois, com a **vara de pesca** na mão, use **E** de frente para a água.

1. Espere a boia afundar. Uma sombra chega perto e belisca antes de fisgar.
2. Quando aparecer o `!`, use **E** para fisgar.
3. Use **E** cada vez que o marcador passar pelo verde. Três erros soltam o peixe.

São onze espécies: lagos, riacho, mar e a nascente da gruta têm peixes próprios. O peixe-geada só aparece no inverno, e o peixe-chuvisco, quando chove. **Esc** recolhe a linha.

## Coleta e fabricação

- Gravetos, pedras soltas e fibra se colhem sem ferramenta e bastam para fabricar a enxada, o regador, o machado, a picareta, o martelo e a vara. O Bento também vende as seis.
- O **machado** derruba árvores e tocos; a **picareta** quebra pedras e minério.
- Na fazenda, árvores, pedras e arbustos retirados não voltam, e o lugar deles vira terra cultivável. As cercas da horta inicial devolvem a tábua inteira, para você montar outra horta onde quiser. Fora da fazenda, só dá para coletar no bosque da estrada e na gruta. No bosque e na entrada da gruta, tudo volta depois de algumas horas do vale; nos níveis de baixo, depois de um ou mais dias.
- Os cantinhos do bosque e da vila dão uma coisa em cada estação: flor-de-mel, mirtilo-do-vale, cogumelo-dourado e pinhão.
- Receitas de ferramentas e materiais ficam em **Mochila → Fabricar**; as de comida, no [fogão de casa](#cozinha). Faltando material, espaço ou fôlego para carregar, nada é consumido.

### Água do regador

- O regador leva água para 20 regas, e cada canteiro molhado usa uma. A partida começa com ele cheio; um regador fabricado ou comprado vem vazio.
- Para encher, fique com o regador na mão, de frente para um **poço**, a beira do **lago** ou do **rio**, a nascente da gruta ou qualquer **barril**, e use **E**, a barra de espaço ou o toque. Ele enche de uma vez, sem gastar energia nem durabilidade. Há dois barris ao lado da casa da fazenda.
- A água do mar não serve para as plantas. Com o regador cheio, **E** na fonte volta a oferecer a água para beber.

### Durabilidade das ferramentas

| Ferramenta | Usos | O que gasta um uso | Na loja |
| --- | --- | --- | --- |
| Enxada | 200 | Arar um canteiro ou tirar mato | 50 |
| Regador | 300 | Regar um canteiro seco | 60 |
| Machado | 150 | Cada golpe em árvore, moita, cerca ou construção | 90 |
| Picareta | 150 | Cada golpe em pedra ou minério, ou desfazer um canteiro | 110 |
| Martelo | 100 | Cada construção erguida | 45 |
| Vara de pesca | 80 | Cada peixe fisgado e disputado até o fim, venha ele ou não | 70 |

- Só uma ação que deu certo gasta. Prévia, alvo errado, cansaço, mochila cheia, colheita à mão, linha recolhida, tempo e baú não gastam nada.
- A barrinha do ícone mostra a conservação: lisa (bem conservada), listrada (abaixo de 50%) e com `!` (15% ou menos). A mochila mostra os números. O aviso de desgaste aparece uma vez, ao chegar a 15%.
- No último uso, a ação termina, o que ela rendeu vai para a mochila e a ferramenta deixa de existir. Não há conserto: fabrique ou compre outra. Dá para carregar mais de uma igual, e cada uma tem o seu desgaste.
- Cada ferramenta ocupa um espaço e nunca se empilha. Ao abrir uma partida antiga, todas começam inteiras e as pilhas do baú se separam. Se não houver nenhum espaço livre, as que sobrarem voltam em moedas, pelo preço da loja.

## Construção e animais

- **Mochila → Construir** reúne construções, móveis, **Reorganizar a fazenda**, **Mover móveis** e **Ampliar casa**. Tudo usa o mesmo modo de edição: o tempo para, a prévia mostra com cor, símbolo e texto se cabe, e nada é gasto antes de confirmar.
- Construir pede um **martelo** na mochila, feito com 2 gravetos, 3 pedras e 1 fibra ou comprado do Bento. Ele aparece antes dos materiais em cada construção e não é consumido: só gasta um uso. Com ele na mão, usar abre direto a página **Construir**. Mudar uma construção de lugar não pede martelo nem material, e isso vale também para cercas e portões.
- Cada projeto pede também um capítulo do **Manual de quem constrói**, na [biblioteca](#biblioteca). A página **Construir** mostra qual. O que já está de pé continua funcionando, muda de lugar e é desmontado sem estudo.
- O machado desmonta uma construção vazia e devolve o material.
- O **galpão** tem baú e bancada, e a casa tem um baú desde o começo. Faltou espaço? Fabrique outros **baús** (8 tábuas e 2 pregos) e coloque onde quiser na fazenda. O machado desmonta um baú vazio, e **Mudar de lugar** leva o baú com tudo dentro. O **galinheiro** abriga até quatro galinhas, vendidas pelo Bento.
- Galinha alimentada bota um ovo no ninho. Sem ração, ela só espera: nenhum animal adoece ou vai embora.

### Casa e móveis

- São 24 móveis para fabricar, de banquinho e rede a guarda-roupa e filtro de barro. Eles vão para a mochila, têm peso e podem ser colocados, girados e guardados de novo.
- Aponte para um móvel e aperte **R** ou **Girar**: cama, cadeiras, baú, estante, guarda-roupa, fogão e cômoda viram para os quatro lados, cada um com seu desenho.
- Dá para sentar nas cadeiras, bancos e rede, guardar coisas em baús de casa, dormir em qualquer cama e consultar a estante. O que era do seu avô muda de lugar, mas fica na casa.
- A casa tem três tamanhos. Cada ampliação aumenta a fachada e o chão de verdade, pede estudo, material e moedas, e mostra a planta antes de você confirmar.

Regras, catálogo e custos: [docs/casa.md](docs/casa.md).

### Ampliar o catálogo

- `src/domain/recipes.js`: receitas.
- `src/domain/durabilityConfig.js`: usos e desgaste de cada ferramenta e os limites dos avisos.
- `src/domain/structures.js`: construções, custos e tamanho.
- `src/domain/livestock.js`: espécies, o que produzem e onde moram.
- `src/domain/fish.js`: peixes, onde vivem, em que período, estação e tempo, e a dificuldade.
- `src/domain/wildConfig.js`: etapas do mato, dias de folga e ritmo por estação e clima.
- `src/domain/harvesting.js`: o que cada ferramenta derruba e onde é permitido.

## Regiões

1. **Fazenda do Orvalho**: casa, canteiro e lago.
2. **Estrada para Flora-Lume**: bosque, riacho e ponte.
3. **Vila de Flora-Lume**: praça, casas e moradores.
4. **Ruínas de Alto-Lume**: ao norte da estrada, com a praça antiga, o mural e o sino. Quem encontrar o badalo pode prendê-lo e tocar o sino a qualquer hora.
5. **Gruta dos Ecos**: ao norte das ruínas, escura, com cristais, cogumelos-lume e a nascente. Quatro níveis descem a partir dela: **Galerias Rochosas**, **Salão dos Cristais**, **Cavernas Profundas** e **Galerias Antigas**.
6. **Praia da Maré Mansa**: a leste da vila e na outra ponta da gruta, com o farol, conchas e lavanda. O farol tem três andares e pode ser consertado e aceso: [docs/farol.md](docs/farol.md).
7. **Alto da Saudade**: ao norte da vila, o antigo cemitério, com as pedras das primeiras famílias, o mural, um ipê e bancos para ficar um pouco. Histórias e mapa: [docs/cemiterio.md](docs/cemiterio.md).
8. **Mata dos Pousos**: a oeste das ruínas, uma mata de araucária com clareiras, córrego, uma imbuia muito velha e os restos de um caminho antigo. História, plantas e mapa: [docs/floresta.md](docs/floresta.md).
9. **Mar da Maré Mansa**: do píer da praia dá para pescar, nadar ou sair de barco, e da água ou do barco, mergulhar. Embaixo há cinco lugares, do **Raso do Píer** ao **Vale do Lume Fundo**, com vida marinha para observar e vestígios antigos: [docs/mar.md](docs/mar.md).

A casa da fazenda e as cinco casas da vila têm interior: cantina, empório, correio, biblioteca e ateliê. Perto de uma porta ou escada, use **E** para passar.

Cada morador tem uma cama só sua: nas casas da vila, o quarto fica no andar de cima; Cora e Pingo dormem no farol, e Nilo e Breu, nas tendas das ruínas e da gruta. Na hora de dormir, a pessoa anda até a cama e aparece dormindo até acordar. Dá para espiar, mas a conversa fica para depois. À noite, as casas da vila continuam fechadas para quem está do lado de fora.

As regiões se ligam pelas saídas nas bordas do mapa, sempre nos dois sentidos, e formam uma volta: estrada, ruínas, gruta, praia e vila. O Alto da Saudade fica no fim da ladeira da vila, e a Mata dos Pousos, a oeste das ruínas. Inventário, plantas, moedas e missões são mantidos nas viagens, e a plantação continua crescendo em qualquer região.

## Mineração

Quanto mais fundo na gruta, mais raros os minerais: ferro e quartzo, depois ametista e quartzo-rosa, prata e turmalina, ouro e topázio-imperial.

- Pedra e cobre não pedem estudo. Os outros se aprendem em “Rochas, cristais e metais”, na biblioteca. Antes disso, a placa embaixo do relógio descreve a pedra que está à sua frente e diz o que ler.
- Cada veio pede de 4 a 9 golpes e volta depois de alguns dias.
- Os minerais viram pregos, peças de ourivesaria, um lampião de ferro, um canteiro de cristais e um relógio de sol, ou podem ser vendidos.
- Subir nunca depende de picareta, energia ou moedas.

Níveis, prazos e receitas: [docs/gruta.md](docs/gruta.md).

## Vila

Cada morador tem o próprio dia: trabalha, come, passeia, visita os amigos e volta para casa à noite, andando entre as regiões. O Bento alterna a barraca e o empório, a Dona Amora cuida da cantina e o Tico entrega cartas de porta em porta. Todos param quando você chega perto.

Na loja, escolher um produto ou um animal mostra o preço e pergunta: **Comprar** ou **Cancelar**. Sem moedas suficientes, a loja avisa quanto falta e nada é cobrado.

- **Bento**, comerciante: vende sementes e compra a colheita.
- **Dona Amora**, cozinheira: pede rabanetes para a sopa.
- **Tico**, carteiro e explorador: precisa de uma abóbora, depois da sopa pronta.

- **Celina**, bibliotecária; **Jasmim**, florista; **Nilo**, restaurador das ruínas; **Cora**, guardiã do farol; **Pingo**, catador de conchas; **Breu**, lampioneiro da gruta.

Em **E o seu dia?**, o morador conta o que está fazendo naquela hora.

Em **Conversar**, cada morador fala dos vizinhos que conhece e dos assuntos que você já descobriu, com a própria opinião.

O balão `!` indica missão nova e o `✔`, entrega pronta. No diário (**J**), a aba **Missões** separa as que estão em andamento das concluídas, com o pedido, o que falta e a recompensa. Ao concluir uma, um aviso aparece por 4 segundos embaixo do relógio.

## Cozinha

Use **E** no fogão da sua casa para cozinhar.

- Você começa com nove receitas simples, como peixe assado, ovo cozido e sopa. **Cozinhar ensina a cozinhar**: com 3, 8 e 15 pratos preparados, você sobe de nível e aprende outras, até a abóbora recheada.
- Cada receita mostra o que rende, o que recupera e o que falta. “Qualquer peixe” usa primeiro o de menor valor.
- Peixe, ovo, abóbora, cogumelo e pinhão pedem preparo. Dá para comer sem cozinhar, mas o jogo avisa antes e só come se você usar de novo. Eles alimentam menos e, em metade das vezes, fazem mal: você perde 20 de energia e 15 de hidratação. O mal-estar nunca leva nenhuma das duas abaixo de 10.
- Frutas, verduras, nabo e rabanete podem ser comidos na hora.

### Validade dos alimentos

- Na mochila, a comida envelhece com as horas do vale: peixe dura 2 dias; frutas, cogumelos e a maioria dos pratos, 3; pão, tomate e couve, 4; ovo, 5; nabo e rabanete, 7; abóbora e pinhão, 14. A geleia é uma conserva e não estraga.
- **Qualquer baú conserva**: lá dentro o tempo não passa para a comida.
- A mochila mostra quanto cada alimento ainda dura. Perto do fim, o ícone ganha um `!` e o jogo avisa.
- O que passa do prazo vira **comida estragada**, que não alimenta nem se vende. Use para devolver à terra e liberar o espaço.

Receitas, níveis e valores: [docs/cozinha.md](docs/cozinha.md).

## Cantina

A cantina da Dona Amora abre das 6h às 22h. Use **E** no balcão ou no cardápio da parede, ou converse com a Dona Amora lá dentro. Se ela saiu para o descanso da tarde, há um bilhete, e o atendimento continua.

- **Consultar o cardápio** mostra tudo, com preço, o que recupera e quando volta o que não está servido. **Fazer um pedido** mostra só o que sai agora.
- Cada prato abre uma página com o antes e o depois de saciedade, hidratação e energia. Nada é cobrado antes de **Comer aqui**, **Beber aqui** ou **Levar para viagem**.
- Comer aqui leva você a uma mesa livre. Para viagem, o prato vai para a mochila, se houver espaço e peso.
- O cardápio muda entre café da manhã (6h), almoço (11h), lanche (15h) e jantar (18h), e também com a estação. O **prato do dia** custa 20% menos e alterna entre três pratos.
- Sopa da casa (22 moedas) e chá de lavanda (7 moedas) estão sempre servidos.
- Se o jogo for fechado no meio da refeição, o prato pago espera na mesa.

Preços, efeitos e como acrescentar um prato: [docs/cantina.md](docs/cantina.md).

## Biblioteca

Na vila, a biblioteca abre das 9h às 18h30. Use **E** em uma estante, no fichário do acervo ou na mesa de leitura. O fichário mostra todos os livros, e a mesa, os que você já começou.

- São vinte e três livros curtos e ilustrados: pesca, mergulho, construção, rochas e minerais, agricultura, animais, natureza, mata de araucária, recursos, matemática, filosofia, convivência, história do vale, caminhos antigos, memória e costumes, Vivaldi, folclore brasileiro, tradições orais e causos do vale.
- Ler não gasta nada, e o relógio do vale espera. Dá para fechar quando quiser e voltar à mesma página.
- **Concluir o capítulo**, na última página, registra o conhecimento, que não se perde. Reler é livre.
- Só pesca, mergulho, construção, móveis e os minerais dos níveis de baixo da gruta pedem leitura antes. Plantar, regar, colher, comer, beber e fabricar continuam livres.

| Capítulo | Libera |
|---|---|
| A linha e a água, 1 | Pescar |
| Descer e voltar, 1 | Mergulhar |
| Descer e voltar, 1 e 2 | Usar o cilindro de ar |
| Manual de quem constrói, 1 e 2 | Cerca e portão |
| Manual de quem constrói, 1 e 3 | Baú |
| Manual de quem constrói, 1, 2 e 4 | Galpão e galinheiro |
| Manual de quem constrói, 1 e 6 | Móveis simples |
| Manual de quem constrói, 1, 6 e 7 | Todos os móveis |
| Manual de quem constrói, 1, 6 e 8 | Ampliar a casa |
| Manual de quem constrói, “Pedra, luz e enfeite” | Lampião de ferro, canteiro de cristais e relógio de sol |
| Rochas, cristais e metais, 1 | Ferro e quartzo |
| Rochas, cristais e metais, 1 e 2 | Quartzo-rosa, ametista, turmalina e topázio-imperial |
| Rochas, cristais e metais, 1 e 3 | Prata e ouro |

O que você aprendeu fica no **Caderno de conhecimentos**, na biblioteca e em **Mochila → Almanaque**. As perguntas dos livros são opcionais: não dão nota e aceitam quantas tentativas você quiser.

No teclado, **A/D** viram a página, **W/S** escolhem, **E** confirma, **Q** muda o tamanho da letra e **Esc** fecha. No toque, use os botões; **Aa** muda a letra.

Partidas anteriores à biblioteca já recebem os conhecimentos de pesca e construção.

### Ampliar o acervo

O passo a passo, as regras de escrita e as fontes estão em [docs/biblioteca.md](docs/biblioteca.md).

## Exploração

- Um brilho marca o que ainda não foi examinado. Chegue perto e use **E**.
- Conchas, lavanda-do-mar, cogumelos-lume e cristais de orvalho podem ser colhidos e nascem de novo depois de algumas horas do vale.
- As descobertas viram anotações no **caderno do avô**, na estante de casa. Não há ordem certa.

## Histórias

O vale tem uma história maior, contada aos pedaços por lugares, objetos e moradores. Ela fala de tempo, empatia, respeito, amor e perdão. Nada nela é obrigatório nem tem prazo.

- **Ouvir**: a partir do segundo dia, cada morador conta a própria história, um capítulo por dia. O capítulo seguinte espera o tempo que for.
- **Escolhas**: às vezes alguém pede a sua opinião. Não há resposta errada, dá para pensar e responder depois, e o vale se lembra dela nas falas, nos objetos e até nas rotinas.
- **Missões de vínculo**: recados, reencontros e uma carta para o outro lado do mar. Não pagam moedas.
- **Parar um pouco**: varanda, lareira, bancos, ruínas, gruta e praia têm lugares para sentar. O relógio segue andando, e cada hora mostra uma cena. Não rende nada, de propósito.
- **Caderno do avô**: além das anotações, reúne moradores, momentos guardados e a linha do tempo do vale.

A referência completa, com todas as revelações, está em [docs/lore.md](docs/lore.md).

## Festas das estações

Uma festa por estação, com enfeites, moradores reunidos, comida e um minijogo próprio:

- **Primavera, dia 6**: Festa das Primeiras Flores, na praça, com arranjos e troca de sementes.
- **Verão, dia 5**: Festa da Chegada do Sol, na praia, com mosaico de conchas e pôr do sol.
- **Outono, dia 5**: Festa da Colheita, na praça, com cestas e uma mesa comprida.
- **Inverno, dia 5**: Festa das Luzes e do Aconchego, na praça, com lanternas, caldo e uma roda de dança.

O quadro de avisos da vila e o almanaque contam quando e onde. Ninguém precisa ir: dá para chegar tarde, sair, voltar ou só olhar. Com chuva, a festa vai para dentro da cantina. Regras, minijogos e fontes: [docs/festas.md](docs/festas.md).

## Causos e lendas

O vale é inventado e inspirado no Brasil. Os moradores contam histórias de Saci, Iara, Boitatá e outras lendas, e nem sempre concordam.

- **Perguntar**: em **Conversar**, escolha um nome em “Causos e lendas”.
- **Ler**: cinco livros da biblioteca explicam a origem e as variações de cada lenda.
- **Observar**: um brilho no chão, um assobio ou um redemoinho podem ser uma pista. Chegue perto e use **E**. Uma legenda acompanha cada som.
- **Encontrar**: seis lugares da estrada, das ruínas e da mata guardam um encontro, conforme a hora e o tempo. Não há luta nem resposta errada, e **Agora não** deixa para depois.
- **Juntar**: as folhas soltas do caderno de causos do seu avô ficam na estante de casa, em **Caderno do avô → O caderno número quinze**. Elas não ocupam a mochila.
- **Folhear**: os outros catorze cadernos dele estão na gaveta da cômoda.

Fontes, conteúdo dos encontros e como acrescentar uma lenda: [docs/lendas.md](docs/lendas.md).

## Investigações e diário

O vale tem perguntas que ninguém passa como tarefa. Um pano no capim, três notas na ponte, um sinal riscado numa pedra ou uma fila de cadeirinhas de graveto bastam para começar. Cada mistério abre com uma pista só; o resto aparece quando existe uma pergunta. Investigar é opcional, não tem prazo e cabe entre uma colheita e outra.

- **Pistas**: vêm do que você vê, do que contam em **Conversar**, de registros antigos e dos livros. O diário guarda tudo o que você encontrou, com a origem de cada coisa, e nada se perde se você passar batido. Toda pista encontrada sai do cenário e fica guardada no diário, para reler quando precisar.
- **Procurar**: papéis e cadernos ficam dentro de estantes, gavetas, caixas e outros objetos. O diário dá a direção, e um brilho discreto aparece no lugar certo.
- **Diário (J)**: sete partes: missões, investigações, pistas, relatos, conhecimentos, vida no mar e as suas anotações. As cinco últimas têm busca e filtros. Ler e escrever nele pausa o relógio, a fome e a sede.
- **Anotações**: escreva o que quiser, marque como observação ou hipótese e junte símbolos, pistas, lugares, horas e páginas. O diário não diz se uma hipótese está certa. São até 80 anotações, de 1.200 caracteres cada, guardadas no save.
- **Perguntas**: errar não custa nada, e dá para mudar de ideia quantas vezes quiser. Há até três dicas por pergunta, só quando você pede.
- **Finais**: quando tudo está respondido, conte a quem se importa. O que contar, e como, muda o que as pessoas dizem depois.

Soluções, regras e como acrescentar uma investigação: [docs/investigacoes.md](docs/investigacoes.md).

## Laços

Empatia, respeito, amor e perdão também se praticam. Em “Passar um tempo junto”, cada morador divide um momento por dia, e você escolhe como responder.

- **Reputação**: os corações ao lado do nome. Crescem com histórias, missões e momentos juntos e nunca diminuem.
- **Carisma**: cresce a cada gesto cuidado e ajuda você a perceber o que o outro sente.
- **Karma**: o que ficou entre você e cada morador. Uma resposta apressada pode magoar, e “Pedir desculpas” conserta. Não há prazo, e lojas, missões e preços continuam iguais.

O caderno do avô reúne tudo em **Laços**.

### Ampliar a história

- `src/domain/lore/facts.js`: o que pode ser descoberto.
- `src/domain/lore/relations.js`: quem conhece quem, com a visão dos dois lados.
- `src/domain/lore/*Knowledge.js`: o que cada morador sabe e se viu, acredita ou duvida.
- `src/domain/lore/*Points.js`: objetos que podem ser examinados.
- `src/domain/lore/dayLines.js`: o que cada morador conta sobre o próprio dia.
- `src/domain/lore/stories/*.js`: os capítulos de cada morador.
- `src/domain/lore/choices.js` e `gatheringChoices.js`: perguntas, respostas e o que se ouve em troca.
- `src/domain/lore/storyLines.js`: falas que lembram o que já aconteceu.
- `src/domain/lore/scenes/*.js` e `bondTalk.js`: momentos com cada morador, respostas e desculpas.
- `src/domain/bondLevels.js`: níveis de reputação, carisma e karma.
- `src/domain/lore/{profiles,chronology,moments,restingPlaces}.js`: perfis, linha do tempo e lugares de descanso.
- `src/domain/habits.js`: rotinas que mudam com a história.
- `src/domain/conditions.js`: as condições que qualquer conteúdo pode usar.

Os testes acusam morador citando quem não conhece, fato sem origem e rota bloqueada.

## Progresso

O menu inicial tem **Novo jogo** e **Continuar**, com três slots independentes. **Configurações** reúne controles, aparência, efeitos visuais e som, que também podem ser mudados durante a partida. **Conheça o vale** conta de onde vem a inspiração do jogo, **Sobre** apresenta quem o fez, e o canto inferior direito mostra o link do repositório e a versão, lidos do `package.json` a cada build. Cada slot mostra onde a partida parou, quando foi salva e as moedas, e pode ser excluído.

Durante a partida, o jogo salva sozinho no slot ativo, em IndexedDB: logo após cada mudança importante, a cada 5 segundos e ao sair da página. Ao continuar, a partida volta à mesma região e posição. O dia, a hora, a estação, o tempo, a previsão, a energia, a fome, a sede e a água de cada cantil e regador, os livros e os conhecimentos ficam guardados em cada slot, e o tempo não passa enquanto o jogo está fechado.

Em **Configurações → Salvar** dá para ver o último save, salvar em um slot, exportar e importar backups ou voltar ao menu inicial. Se algo impedir o salvamento, o botão **Configurações** avisa. Salvar em outro slot faz dele o slot ativo. Limpar os dados do navegador apaga a partida, então guarde um backup de vez em quando.

- **Cópia anterior**: se o save atual estiver danificado, o jogo oferece continuar do anterior e guarda o original para você baixar.
- **Partida inconsistente**: se algo der errado durante o jogo, ele avisa e não grava por cima do último save bom.
- **Save único das versões anteriores**: vai para o primeiro slot ao abrir o jogo.
- **Save ilegível ou de versão mais nova**: nada é apagado sem a sua confirmação.
- **Duas abas no mesmo slot**: só a que salvou por último continua gravando; a outra avisa. Um slot que mudou em outra aba também não pode ser substituído ou excluído sem ser mostrado de novo.

Cada save leva um resumo SHA-256 que revela corrupção e edições casuais. Ele não é um anti-cheat: veja os limites, os cabeçalhos para publicar e a fronteira do futuro multiplayer em [docs/seguranca.md](docs/seguranca.md).

### Mudar o formato

- **Save** (`src/saves/saveMigrations.js`): aumente `SAVE_VERSION` e registre em `SAVE_MIGRATIONS`, com o número da versão antiga, a função que converte os dados para a seguinte.
- **Banco** (`src/saves/databaseSchema.js`): acrescente uma função ao fim de `DATABASE_UPGRADES`; a versão do banco é o tamanho da lista.

## Instalar como aplicativo

O jogo pode ser instalado e aberto pelo próprio ícone, em janela separada e direto no menu inicial.

| Onde | Como instalar |
|---|---|
| Chrome, Edge e outros navegadores baseados no Chromium | Botão **Instalar Cozy Valley** no menu inicial, quando o navegador permite |
| iPhone e iPad | **Compartilhar → Adicionar à Tela de Início**; o botão mostra o passo a passo |
| Safari no Mac | **Arquivo → Adicionar ao Dock**; o botão mostra o passo a passo |
| Firefox no Android | Menu do navegador; o botão mostra o passo a passo |

O botão não aparece quando o jogo já está aberto como aplicativo, quando o navegador não oferece instalação nem em endereços sem HTTPS.

**Saves:** o aplicativo pode guardar as partidas separado do navegador, como no iPhone. Para levar uma partida, exporte um backup e importe no aplicativo. Desinstalar pode apagar as partidas dele, então guarde um backup antes.

O manifest fica em `public/manifest.webmanifest` e os ícones, em `public/icons`. Mantenha o `id` do manifest: ele é a identidade do aplicativo já instalado.

## Sem internet

Depois da primeira visita com conexão, quando o menu inicial mostrar **Pronto para jogar sem internet**, o jogo inteiro abre e funciona offline. O navegador só permite isso em `localhost` ou em um endereço **HTTPS**; em HTTP comum, o jogo funciona, mas precisa do servidor e avisa isso no menu inicial. Publique sempre com HTTPS.

- **Atualizações**: a versão nova é baixada em segundo plano e só fica disponível completa. O jogo mostra as novidades e pergunta se você quer **Atualizar agora** ou **Mais tarde**; durante a partida, só avisa no canto. Antes de atualizar, a partida é salva e conferida. As outras abas do jogo precisam estar fechadas. Fechar todas as abas também aplica a atualização na próxima visita.
- **Notificações**: opcionais, só para versões novas. Ligue e desligue em **Configurações → Atualizações**. Ver [Avisos e atualização](docs/atualizacoes.md).
- **Falhas**: se a atualização não baixar inteira, o jogo segue na versão atual.
- **Saves**: ficam no IndexedDB, separados do cache do jogo. Atualizar ou apagar o cache não mexe neles.

O Service Worker só existe no build de produção. Para testar, use `npm run build` e `npm run preview`.

Ao publicar, envie todo o conteúdo de `dist/` sem alterar os arquivos: cada um é conferido por assinatura antes de entrar no cache. Evite que o servidor mande guardar o `sw.js` por muito tempo.

## Doação via Pix

O canto superior esquerdo do menu inicial traz um QR Code do Pix, sem valor definido, que abre uma janela com o código para copiar. Em telas menores aparece só a plaquinha **Doação via Pix**. A doação é voluntária e não muda nada no jogo.

A chave, o nome e a cidade ficam em `src/support/pixAccount.js`. **Quem publicar uma cópia do jogo deve trocá-los ou retirar o QR Code.** O código e a imagem são gerados pelo próprio projeto, em `src/support`, sem serviço externo, e o jogo não sabe quem doou.

## Busca e compartilhamento

O build acrescenta à página o endereço oficial, o cartão de compartilhamento e os dados estruturados do jogo, e gera `robots.txt`, `sitemap.xml` e a apresentação, `sobre.html`.

- **Endereço do site:** `homepage`, no `package.json`. Quem publicar uma cópia do jogo deve trocá-lo, ou os buscadores vão apontar para o original.
- **Títulos, descrições e imagens:** `build/search/siteIdentity.js`. O `title` e a `description` do `index.html` precisam ser iguais aos dele; um teste confere.
- **Apresentação:** `build/search/aboutPage.js` e `sobre.css`, na mesma pasta. Ao criar outra página, inclua-a no mapa do site, em `searchPlugin.js`.
- **Capturas:** `public/divulgacao`, em 1200 × 630.

Esses arquivos ficam fora do cache offline: o jogo não precisa deles, e a hospedagem pode alterar o `robots.txt`, o que faria a conferência do cache falhar.

## Organização

- `src/domain`: regras do jogo, sem dependência do Phaser.
- `src/scenes`: cenas e montagem do mundo.
- `src/player`: sprite, animações e movimento do personagem.
- `src/flora`: desenho do mato por código, com uma paleta por estação.
- `src/farming`: sessão de cultivo e sua representação visual.
- `src/world`: passagem entre regiões e interações.
- `src/exploration`: pontos de interesse, coletas e caderno.
- `src/bag`: mochila, baú, fabricação e escolha da construção.
- `src/update`, `src/push`: painel de atualização e notificações de versão nova.
- `server`: serviço que guarda as inscrições e envia as notificações.
- `e2e`: testes no Chrome, entre duas versões do jogo.
- `src/water`: ondas e anéis de água.
- `src/fishing`, `src/harvesting`, `src/building`, `src/homestead`: pesca, coleta com ferramentas, posicionamento de construções e animais.
- `src/tools`: textos de conservação, desgaste e quebra das ferramentas.
- `src/domain/climate`: sorteio do tempo por estação, previsão, abrigo e efeito na terra e no corpo.
- `src/domain/time`: relógio, calendário, períodos, luz do dia e passagem do tempo por todos os sistemas.
- `src/time`: cronômetro real que move o relógio e respeita as pausas.
- `src/rest`: a cama e o descanso.
- `src/eating`, `src/hydration` e `src/stamina`: comer e beber com o item na mão, fontes de água e avisos de cansaço, peso, fome e sede.
- `src/scenes/weather` e `src/effects`: chuva, neve, neblina, folhas e a opção de efeitos reduzidos.
- `src/village`: moradores, conversas, loja e missões.
- `src/domain/library`: livros, capítulos, conhecimentos, requisitos e progresso da leitura.
- `src/domain/legends` e `src/domain/lore/legends`: catálogo das lendas, ambientes, sinais, relatos, pistas e encontros.
- `src/domain/forest` e `src/domain/lore/forest`: mapa, copa, áreas, dados de habitat, visitas, lugares e falas da mata.
- `src/forest`: desenho das plantas e pedras, sombra e transparência da copa.
- `src/domain/sea` e `src/domain/lore/sea`: mapas, ar, profundidade, travessias, fauna e vestígios do mar.
- `src/sea`: barco, mergulho, bichos, desenho e luz clássica do fundo do mar.
- `src/domain/festival` e `src/domain/lore/festivals`: catálogo das festas, calendário, disposição, convidados, registro por edição e falas.
- `src/domain/minigames` e `src/minigames`: regras puras dos minijogos e suas telas.
- `src/festival`: atividades, dança, avisos e desenho dos objetos das festas.
- `src/domain/lighthouse` e `src/lighthouse`: consertos, andares, facho e desenho do farol.
- `src/domain/sleep` e `src/sleep`: quartos, camas e moradores dormindo.
- `src/legends`: tela, desenho e movimento dos sinais e páginas de lendas do caderno.
- `src/library`: textos e ilustrações do acervo, caderno e sessão de leitura.
- `src/hud`: relógio, inventário, carteira, missões e painel de conversa.
- `src/people`: desenho da protagonista e dos moradores em camadas de pele, cabelo, roupa e acessórios, com paletas, poses e texturas geradas por código. Cada morador tem o seu arquivo em `src/people/villagers`.
- `src/creation`: tela de criação da personagem.
- `src/domain/prologue`: roteiro, ritmo e estado da abertura.
- `src/prologue`: direção, cenário, elenco e controles da abertura.
- `src/audio`: partitura da abertura, instrumentos sintetizados e volumes.
- `src/audio/valley`: som da partida, com a trilha das estações, os efeitos e o tempo.
- `src/music`: notação, arranjo em quatro canais e partituras das estações.
- `src/domain/soundscape`: escolha da faixa, sons do tempo e dos acontecimentos.
- `src/domain/protagonist`: nome, aparência e composição das falas.
- `src/domain/acquaintance.js`: o que cada morador sabe sobre a personagem.
- `src/saves`: formato, validação, migração e gravação da partida.
- `src/install`: convite de instalação e orientações por plataforma.
- `src/offline`: Service Worker, cache versionado e avisos de atualização.
- `build`: plugins do Vite que geram o `sw.js`, com a lista de arquivos do build, e a Content Security Policy da página.
- `src/gameStore.js`: estado único do jogo.
- `src/support`: código Pix, QR Code e tela de doação.
- `src/controls`: detecção de toque, preferência dos controles e menu da partida.
- `src/input`: teclado e toque convertidos nos mesmos comandos. Uma entrada nova só precisa seguir `inputEvents.js`.
- `public/assets`: terreno em tiles de 16 × 16 (`terrain.png`: linha 0 com a grama e, nas demais, os 47 formatos de borda de cada terreno), folhas de cada estação com o mesmo recorte (`terrain-*.png` e `props-*.png`), efeitos do tempo (`weather`, `fog.png` e `clouds.png`), estações do relógio (`seasons.png`), atlas de objetos (`props`), controles de toque (`controls.png`), relógio (`clock.png`), e ícones de fome e sede (`needs.png`). A protagonista e os moradores não estão aqui: são desenhados por `src/people`.

## Licença / License

O Cozy Valley é um jogo de código aberto com duas licenças, cada uma para uma parte:

- **Código-fonte do Cozy Valley**: GNU GPL versão 3 (`GPL-3.0-only`). [Texto no repositório](LICENSE) · [página oficial](https://www.gnu.org/licenses/gpl-3.0.html)
- **Conteúdo criativo original** (arte, mapas, textos, personagens, história, músicas e sons): CC BY-SA 4.0 (`CC-BY-SA-4.0`). [Texto no repositório](LICENSES/CC-BY-SA-4.0.txt) · [página oficial](https://creativecommons.org/licenses/by-sa/4.0/legalcode)
- **Materiais de terceiros e obras históricas**: seguem os próprios termos ou estão em domínio público. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

As duas permitem uso comercial e modificação. Quem distribui o jogo oferece o código-fonte correspondente; quem compartilha a arte ou os textos dá o crédito e mantém a licença. O que vale para cada pasta e como publicar uma versão estão em [LICENSING.md](LICENSING.md).

**English.** Cozy Valley's own source code is licensed under the GNU GPL version 3 only. Its original creative content (art, maps, writing, characters, lore, music and sounds) is licensed under CC BY-SA 4.0. Third-party materials and historical works keep their own terms or are in the public domain. Both licenses allow commercial use. See [LICENSING.md](LICENSING.md) for the exact scope.
