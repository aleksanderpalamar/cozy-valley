import { MomentId } from './storyIds.js';

const moment = (title, memory) => Object.freeze({ title, memory });

export const MOMENTS = Object.freeze({
  [MomentId.PORCH_DAWN]: moment(
    'Amanhecer na varanda',
    'O orvalho acendeu a fazenda inteira por um instante, e depois foi só manhã.',
  ),
  [MomentId.HEARTH_NIGHT]: moment(
    'Noite junto à lareira',
    'A lenha estalou três vezes. A casa respondeu com aquele silêncio de quem está bem.',
  ),
  [MomentId.ROAD_BENCH]: moment(
    'Pausa na estrada',
    'O caminho continuou no mesmo lugar enquanto você descansava. Não se ofendeu.',
  ),
  [MomentId.PLAZA_DUSK]: moment(
    'Fim de tarde na praça',
    'As lâmpadas acenderam uma por uma, e alguém riu dentro da cantina.',
  ),
  [MomentId.RUINS_NIGHT]: moment(
    'Noite em Alto-Lume',
    'Os vaga-lumes subiram e, por um segundo, pareceram uma fila de lanternas.',
  ),
  [MomentId.CAVE_STILLNESS]: moment(
    'Silêncio na gruta',
    'Três gotas, uma pausa, três gotas. Você parou de contar e continuou ouvindo.',
  ),
  [MomentId.BEACH_DUSK]: moment(
    'Pôr do sol na praia',
    'Era quase lilás, com um fio de laranja que não queria ir embora.',
  ),
  [MomentId.SPRING_PETALS]: moment(
    'Pétalas na estrada',
    'O vale voltou a ter cor sem pedir licença. Uma pétala pousou no seu nariz e ficou.',
  ),
  [MomentId.SUMMER_SHADE]: moment(
    'Sombra de verão',
    'Estava quente demais para fazer qualquer coisa. Então você não fez, e o dia não reclamou.',
  ),
  [MomentId.AUTUMN_LEAVES]: moment(
    'Folhas na praça',
    'As árvores soltaram o que não precisavam mais. Ninguém achou que fosse uma perda.',
  ),
  [MomentId.FIRST_SNOW]: moment(
    'Neve em Alto-Lume',
    'A neve cobriu as ruínas e as casas novas do mesmo jeito, como quem não vê diferença.',
  ),
  [MomentId.RAIN_PORCH]: moment(
    'Chuva na varanda',
    'A terra bebeu, o telhado cantou, e não havia nada para regar.',
  ),
  [MomentId.WINTER_HEARTH]: moment(
    'Inverno em volta do fogo',
    'O estoque estava cheio, a janela, branca, e o tempo, finalmente, todo seu.',
  ),
  [MomentId.FIRST_TOLL]: moment(
    'O sino, por nós dois',
    'A corda era áspera, e o bronze, morno. Quando o eco voltou, parecia que vinha com mais alguém.',
  ),
  [MomentId.FIRST_LIGHT]: moment(
    'A primeira volta da luz',
    'Ninguém estava esperando por ela no escuro. Ela veio assim mesmo, porque alguém quis.',
  ),
  [MomentId.HILL_DAWN]: moment(
    'Orvalho no Alto da Saudade',
    'Cada nome tinha uma gota na última letra. Quando o sol chegou, elas foram embora sem fazer barulho.',
  ),
  [MomentId.HILL_DUSK]: moment(
    'Fim de tarde no Alto da Saudade',
    'A luz passou pelos nomes devagar, como quem lê. Você leu junto.',
  ),
  [MomentId.CLEARING_DAWN]: moment(
    'Névoa na clareira',
    'As cinco pedras boiaram por alguns minutos. Depois a névoa subiu, e elas voltaram a ter pé.',
  ),
  [MomentId.IMBUIA_LIGHT]: moment(
    'Luz embaixo da imbuia',
    'Um fio de sol desceu por muitos andares de folhas e parou na sua mão, como se tivesse o endereço.',
  ),
  [MomentId.FLOWERS_FEAST]: moment(
    'Festa das Primeiras Flores',
    'O seu arranjo ficou entre os outros, na mesa da praça. Nenhum era igual, e a mesa parecia uma só.',
  ),
  [MomentId.SUN_FEAST]: moment(
    'Festa da Chegada do Sol',
    'Todo mundo virou para o mesmo lado e esperou. O sol não fez nada de novo. Foi por isso que vocês vieram.',
  ),
  [MomentId.HARVEST_FEAST]: moment(
    'Festa da Colheita',
    'Os pratos deram a volta na mesa e voltaram misturados. Você comeu um pouco da horta de cada pessoa.',
  ),
  [MomentId.LIGHTS_FEAST]: moment(
    'Festa das Luzes e do Aconchego',
    'Uma lanterna acendeu a outra e continuou do mesmo tamanho. Você guardou isso para um dia comprido.',
  ),
});
