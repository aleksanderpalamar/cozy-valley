import { ClueId, EncounterId, LegendId, Manifestation } from '../../legends/legendIds.js';
import { Weather } from '../../climate/weatherConfig.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { answer, encounter, spot } from './describeLegend.js';
import { FOREST_ENCOUNTERS } from './forestSigns.js';

const { MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { SUNNY, PARTLY_CLOUDY, CLOUDY, FOG } = Weather;

export const ENCOUNTERS = Object.freeze({
  [EncounterId.WHIRLWIND]: encounter({
    legendId: LegendId.SACI,
    clueId: ClueId.WIND_PAGE,
    label: 'Folhas que giram',
    place: spot(RegionId.ROAD, 24, 10),
    when: {
      legends: [LegendId.SACI],
      periods: [MORNING, AFTERNOON],
      weathers: [SUNNY, PARTLY_CLOUDY, CLOUDY],
    },
    manifestation: Manifestation.WHIRL,
    caption: 'Um vento curto faz as folhas girarem no capim.',
    text: 'As folhas secas giram num funil do seu tamanho. Em volta, o capim nem se mexe. Lá de dentro sai um assobio curto, como quem faz uma pergunta e já está rindo da resposta.',
    answers: {
      whistle: answer(
        'Assobiar de volta',
        'Silêncio. Depois o assobio volta igualzinho ao seu, com uma nota a mais. O vento dá uma volta em você, bagunça o que encontra e vai embora. No chão fica uma folha de caderno.',
        'O capim está penteado em roda. Quando você assobia, por costume, alguma coisa responde longe. Pode ser um passarinho.',
      ),
      yield: answer(
        'Fazer sinal: pode passar',
        'Você dá um passo para o lado. O funil se inclina, e isso parece muito uma reverência. Depois atravessa o capim, sem pressa nenhuma, e larga uma folha de caderno aos seus pés.',
        'O capim está penteado em roda, com uma entrada bem no lugar em que você abriu passagem. Parece uma porta.',
      ),
      catch: answer(
        'Pegar uma folha no ar',
        'Você estica a mão e pega. O vento para na hora. Seus cadarços estão amarrados um no outro, com dezessete nós. E a folha na sua mão não caiu de árvore: é de caderno.',
        'O capim está penteado em roda. No centro há um barbante novo, com um nó só. Deve ser para você treinar.',
      ),
    },
    traceLabel: 'Capim penteado em roda',
    traceLook: Manifestation.GLINT,
  }),
  [EncounterId.LOW_LIGHT]: encounter({
    legendId: LegendId.BOITATA,
    clueId: ClueId.EMBER_PAGE,
    label: 'Luz no capim',
    place: spot(RegionId.RUINS, 50, 18),
    when: {
      legends: [LegendId.BOITATA],
      periods: [NIGHT, LATE_NIGHT],
      weathers: [SUNNY, PARTLY_CLOUDY, CLOUDY, FOG],
    },
    manifestation: Manifestation.GLOW,
    caption: 'Uma luz comprida corre baixinho pelo capim.',
    text: 'Uma luz comprida faz curvas rente ao capim. Não solta fumaça. Ela para perto de umas pedras, vai embora, volta, para de novo. Entre as pedras há um ponto vermelho: uma brasa esquecida.',
    answers: {
      cover: answer(
        'Cobrir a brasa com terra',
        'De longe, você empurra terra com o pé até o ponto vermelho sumir. A luz dá uma volta larga, como quem confere o serviço, e se apaga no campo. Onde ela passou, nada queimou. Entre as pedras ficou uma folha de caderno.',
        'A terra que cobriu a brasa já está fria. Em volta, o capim continua inteiro.',
      ),
      watch: answer(
        'Olhar em silêncio',
        'Você não se mexe. A luz roda em volta da brasa, uma vez, muitas vezes, até o ponto vermelho dormir. Quando você pisca, só há estrelas. No capim ficou uma folha de caderno.',
        'As pedras estão frias. Um anel de capim deitado mostra quantas voltas a luz deu. Muitas.',
      ),
      warn: answer(
        'Marcar o lugar para avisar o Nilo',
        'Você põe três pedras em fila para mostrar o caminho. A luz espera você terminar, passa por cima da terceira e some. A brasa apagou sozinha. Embaixo da pedra do meio há uma folha de caderno.',
        'As suas três pedras continuam em fila. Alguém deixou um balde de areia ao lado, com um bilhete: “Obrigado. N.”',
      ),
    },
    traceLabel: 'Pedras frias',
    traceLook: Manifestation.GLINT,
  }),
  [EncounterId.RIVER_SONG]: encounter({
    legendId: LegendId.IARA,
    clueId: ClueId.RIVER_PAGE,
    label: 'Canto no rio',
    place: spot(RegionId.ROAD, 33, 14),
    when: { legends: [LegendId.IARA], periods: [DUSK, NIGHT] },
    manifestation: Manifestation.RIPPLES,
    caption: 'Vem uma melodia do rio, e os reflexos sobem junto com ela.',
    text: 'Alguém canta no meio do rio. Não há barco. A melodia sobe, e os reflexos sobem com ela. A margem é firme, e daqui dá para ouvir muito bem. Não é preciso chegar mais perto.',
    answers: {
      hum: answer(
        'Cantarolar daqui da margem',
        'Você arrisca as três notas de que se lembra. A água fica quieta para escutar. Depois a canção recomeça e deixa um espaço no meio, do tamanho das suas notas. Uma folha de caderno encosta na margem, seca.',
        'O pente de concha voltou para a pedra. Ao lado dele há três seixos, um para cada nota.',
      ),
      listen: answer(
        'Sentar e escutar',
        'Você se senta na grama. A canção não chama ninguém: conta alguma coisa, numa língua que parece água. Quando termina, você percebe que respirava no mesmo ritmo. Há uma folha de caderno na pedra.',
        'A grama ainda guarda o lugar em que você se sentou. Do outro lado do rio há um lugar igual.',
      ),
      goodnight: answer(
        'Dar boa-noite e seguir',
        '“Boa noite”, você diz para o rio, e a canção não se ofende. Ela acompanha os seus passos por um tempo, cada vez mais baixa. No caminho, você acha uma folha de caderno.',
        'Na lama da margem, letras feitas com o dedo, quase apagadas pela água: “boa noite”.',
      ),
    },
    traceLabel: 'Pedra da margem',
    traceLook: Manifestation.GLINT,
  }),
  [EncounterId.FAR_HOOVES]: encounter({
    legendId: LegendId.MULA,
    clueId: ClueId.ROAD_PAGE,
    label: 'Cascos na estrada',
    place: spot(RegionId.ROAD, 56, 16),
    when: { legends: [LegendId.MULA], periods: [NIGHT, LATE_NIGHT] },
    manifestation: Manifestation.DUST,
    caption: 'Cascos batem ao longe. A poeira da estrada se levanta devagar.',
    text: 'Os cascos chegam e param a poucos passos. A estrada está vazia. Um clarão manso ilumina a poeira, e alguém respira com o cansaço de quem correu a noite toda.',
    answers: {
      yield: answer(
        'Abrir caminho',
        'Você vai para a beira da estrada. Os cascos passam devagar, bem perto, quase com educação. Mais adiante voltam a correr, porém o som é outro. Parece menos pressa. No chão ficou uma folha de caderno.',
        'As marcas de casco passam pelo lugar em que você abriu caminho. Ali elas são mais rasas, de quem andou em vez de correr.',
      ),
      ask: answer(
        'Perguntar se precisa de ajuda',
        'Ninguém responde. A respiração fica mais calma. Por um momento, a poeira parece ter a altura de uma pessoa. Depois os cascos vão embora no passo, sem correr. Onde estavam há uma folha de caderno.',
        'Na terra, ao lado das marcas de casco, há marcas de pés. Seguem juntas por um tempo.',
      ),
      water: answer(
        'Encher a cuia da beira da estrada',
        'Você enche a cuia no rio e a deixa na beira da estrada. De costas, ouve alguém beber sem pressa. Quando olha, a cuia está vazia, e há uma folha de caderno dobrada embaixo dela.',
        'A cuia está limpa e virada para baixo, do jeito que se deixa louça lavada para quem vem depois.',
      ),
    },
    traceLabel: 'Marcas na beira da estrada',
    traceLook: Manifestation.GLINT,
  }),
  [EncounterId.BARE_GROUND]: encounter({
    legendId: LegendId.CORPO_SECO,
    clueId: ClueId.STONE_PAGE,
    label: 'Canto onde nada nasce',
    place: spot(RegionId.RUINS, 11, 14),
    when: { legends: [LegendId.CORPO_SECO], periods: [MORNING, AFTERNOON, DUSK] },
    manifestation: Manifestation.BARE_EARTH,
    caption: 'No meio do capim há uma roda de terra seca, cercada de pedrinhas.',
    text: 'O capim cresce alto por todo lado, menos aqui. A terra é clara e seca. Em volta, alguém arrumou pedrinhas. Não dá medo. Dá a sensação de uma casa em que faz tempo que ninguém bate à porta.',
    answers: {
      water: answer(
        'Molhar a terra',
        'Você traz água do lago com as mãos, e a terra bebe tudo de uma vez. Não acontece nada. Mesmo assim o lugar parece menos calado. Sob uma das pedras há uma folha de caderno.',
        'No meio da terra seca há um broto. Um só, torto e muito verde.',
      ),
      sit: answer(
        'Fazer companhia um pouco',
        'Você se senta do lado de fora das pedras e conta como foi o seu dia. O vento para, como quem presta atenção. Quando você se levanta, encontra uma folha de caderno perto da mão.',
        'Alguém colocou uma pedra maior na roda, bem onde você se sentou. Serve direitinho de banco.',
      ),
      promise: answer(
        'Prometer que volta',
        '“Eu volto”, você diz, e percebe que falou em voz alta. Uma das pedrinhas rola e para encostada no seu pé. Embaixo dela há uma folha de caderno, muito dobrada.',
        'Você voltou, como disse que ia voltar. A terra continua seca, mas nasceu um capinzinho bem na entrada.',
      ),
    },
    traceLabel: 'Roda de pedrinhas',
    traceLook: Manifestation.BARE_EARTH,
  }),
  ...FOREST_ENCOUNTERS,
});
