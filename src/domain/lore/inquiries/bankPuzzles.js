import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId, SketchId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const { MARKET_STONE, BOAT_STONE, MEETING_BENCH, COPIED_MESSAGE, CROSSING_LOG, FLOOD_PAGE, BENTO_VERSION, CORA_VERSION } = EvidenceId;
const BENTO_LEAD = 'A família do feirante ainda tem barraca na praça, e memória comprida.';
const LOG_LEAD = 'Quem rema anota. Na praia, procure um diário onde as redes secam.';
const MESSAGE_LEAD = 'Um carteiro antigo copiava os recados antes de entregar. O posto ainda guarda o livro.';
const FLOOD_LEAD = 'O ano da cheia deixou uma página manchada na biblioteca, no meio dos livros de água.';
const MARKET_LEAD = 'Siga as pedrinhas brancas até o lado da brita.';
const BOAT_LEAD = 'Siga as pedrinhas brancas até o lado dos seixos.';

export const BANK_PUZZLES = Object.freeze({
  [PuzzleId.WHO_WAITED]: puzzle({
    family: PuzzleFamily.EXPLORATION,
    mechanic: Mechanic.MATCH,
    prompt: 'Onde estava cada pessoa naquela manhã?',
    needs: [
      need(BENTO_LEAD, BENTO_VERSION),
      need(LOG_LEAD, CROSSING_LOG),
      need(FLOOD_LEAD, FLOOD_PAGE),
    ],
    slots: { damiana: 'Damiana', zeferino: 'Zeferino', firmino: 'Firmino' },
    pieces: {
      bridge: 'Em cima da ponte',
      farm: 'Na margem da fazenda',
      away: 'Longe, na serra',
      village: 'Na margem da vila',
    },
    accepts: { damiana: ['village'], zeferino: ['farm'], firmino: ['away'] },
    hints: [
      'Cada família sabe direitinho onde a sua pessoa esperou. Só não sabe da outra.',
      'Um dos quatro lugares não existia mais naquele ano.',
      'O registro da cheia diz onde estava quem depois contou a história.',
    ],
    miss: 'Alguém ficou num lugar que as pistas desmentem. Confira o diário e a página da cheia.',
    solved: 'Damiana esperou na vila. Zeferino, na fazenda. Os dois, até o meio-dia. E Firmino nem estava lá.',
  }),
  [PuzzleId.LOST_WORDS]: puzzle({
    family: PuzzleFamily.OBSERVATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais duas coisas fizeram os dois se desencontrarem?',
    needs: [
      need(MESSAGE_LEAD, COPIED_MESSAGE),
      need(LOG_LEAD, CROSSING_LOG),
      need('Na praia, alguém guarda a outra metade da história.', CORA_VERSION),
    ],
    pieces: {
      late: 'Damiana se atrasou',
      words: '“A outra margem” era uma para quem escreveu e outra para quem leu',
      price: 'Zeferino achou o preço alto',
      fog: 'A névoa não deixava ver o outro lado',
      mail: 'O recado nunca foi entregue',
    },
    size: 2,
    solutions: [['words', 'fog']],
    hints: [
      'Leia o recado duas vezes: uma na casa de quem escreveu, outra na casa de quem recebeu.',
      'O livro de cópias mostra que uma das cinco frases é falsa.',
      'Uma causa está no papel. A outra estava no ar.',
    ],
    miss: 'Uma dessas coisas não aparece em nenhum registro, ou aparece ao contrário.',
    solved: 'Quem escreveu estava de um lado do rio, e quem leu estava do outro. A névoa fez o resto.',
  }),
  [PuzzleId.OAR_AND_SCALE]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.ORDER,
    prompt: 'O que aconteceu com os dois depois? Ponha em ordem.',
    needs: [
      need(MARKET_LEAD, MARKET_STONE),
      need(BOAT_LEAD, BOAT_STONE),
      need('Perto das duas pedras há um banco gasto só nas pontas. Olhe embaixo do assento.', MEETING_BENCH),
      need(FLOOD_LEAD, FLOOD_PAGE),
    ],
    pieces: {
      scale: 'Zeferino manda gravar uma balança na pedra dela',
      never: 'Os dois nunca mais se falam',
      wait: 'Os dois esperam, cada um numa margem',
      oar: 'O remo que ela deu é gravado na pedra dele',
      bench: 'Os dois fazem um banco e um combinado',
    },
    pieceSketches: { scale: [SketchId.SCALE], oar: [SketchId.OAR] },
    size: 4,
    solutions: [['wait', 'bench', 'scale', 'oar']],
    hints: [
      'Todas as pistas têm um ano. Uma das frases não combina com nenhum deles.',
      'O banco é só dois anos mais novo do que a cheia.',
      'Quem viveu mais tempo pôde deixar um presente na pedra do outro.',
    ],
    miss: 'Ou os anos trocaram de lugar, ou o banco desmente uma das frases.',
    solved: 'Anos 33, 35, 61 e 73. Quarenta anos cabem entre uma manhã ruim e um remo na pedra.',
  }),
  [PuzzleId.BOTH_HALVES]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.PICK,
    prompt: 'O que dá para dizer às duas famílias, com o que você viu? Escolha duas frases.',
    needs: [need(BENTO_LEAD, BENTO_VERSION), need('A história do barco mora na praia.', CORA_VERSION)],
    after: [PuzzleId.WHO_WAITED, PuzzleId.LOST_WORDS, PuzzleId.OAR_AND_SCALE],
    pieces: {
      halves: 'Cada família guardou uma metade verdadeira',
      lied: 'Uma das famílias inventou a espera',
      witness: 'Firmino viu tudo do começo ao fim',
      friends: 'Os dois se entenderam, e isso ninguém contou',
      enemies: 'A mágoa durou a vida inteira dos dois',
    },
    size: 2,
    solutions: [['halves', 'friends']],
    hints: [
      'Procure frases que não precisem que alguém tenha mentido.',
      'O registro da cheia fala de Firmino. O banco fala do resto.',
      'Uma frase vem das duas esperas. A outra vem de um banco, de um remo e de uma balança.',
    ],
    miss: 'Uma dessas frases tem uma pista contra ela. Volte ao banco e à página da cheia.',
    solved: 'As duas famílias tinham razão pela metade. E faltava contar a parte boa.',
  }),
});
