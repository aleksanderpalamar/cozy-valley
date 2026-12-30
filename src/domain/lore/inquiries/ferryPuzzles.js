import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const { ROUND_HOLE, STACKED_BALLAST, COILED_ROPE, LYING_JARS, FERRY_PAGE, ROPE_NOTE, CORA_FERRY, BENTO_STORM } = EvidenceId;
const HULL_LEAD = 'No Jardim das Âncoras, dê a volta no barco e olhe o casco.';
const STONE_LEAD = 'A leste do barco há pedras que não parecem ter caído.';
const ROPE_LEAD = 'Ao sul do barco alguém deixou uma corda.';
const PAGE_LEAD = 'Na praia, o mar deixou um vidro com uma folha embaixo de um tronco.';

export const FERRY_PUZZLES = Object.freeze({
  [PuzzleId.NO_WRECK]: puzzle({
    family: PuzzleFamily.OBSERVATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais dois sinais não combinam com um naufrágio?',
    needs: [need(HULL_LEAD, ROUND_HOLE), need(STONE_LEAD, STACKED_BALLAST)],
    pieces: {
      hole: 'O furo redondo, de serra',
      stones: 'As pedras em fileiras',
      moss: 'As algas no casco',
      sand: 'A areia dentro do barco',
      tilt: 'O barco um pouco inclinado',
    },
    size: 2,
    solutions: [['hole', 'stones']],
    hints: [
      'Separe o que o mar faz sozinho do que precisa de mão.',
      'Alga, areia e inclinação chegam com o tempo.',
      'Um sinal pede uma serra. O outro pede paciência.',
    ],
    miss: 'O mar faria uma dessas coisas sem ajuda. Procure as que precisam de gente.',
    solved: 'Onda não usa serra nem arruma pedra. Este barco não caiu no mar: foi levado até lá.',
  }),
  [PuzzleId.CALM_WORK]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.ORDER,
    prompt: 'Em que ordem o serviço foi feito?',
    after: [PuzzleId.NO_WRECK],
    needs: [need(PAGE_LEAD, FERRY_PAGE), need('O correio guarda cópias de recados antigos.', ROPE_NOTE), need(ROPE_LEAD, COILED_ROPE)],
    pieces: {
      coil: 'Enrolar a corda',
      clean: 'Tirar vidro, breu e pregos',
      stones: 'Descer as pedras no cesto',
      hole: 'Abrir o furo e deixar o barco assentar',
      row: 'Esperar a calmaria e remar até o lugar',
    },
    size: 5,
    solutions: [['clean', 'row', 'hole', 'stones', 'coil']],
    hints: [
      'A folha do diário diz o que já estava pronto antes de sair da praia.',
      'As pedras estão ao lado do barco. Primeiro ele, depois elas.',
      'A corda está em cima de lascas de pedra. Só se guarda a ferramenta no fim.',
    ],
    miss: 'Alguma coisa foi feita antes da hora. Veja o que está em cima e o que está embaixo.',
    solved: 'Limpar, remar, assentar, descer as pedras, enrolar a corda. Um dia inteiro de trabalho, sem pressa nenhuma.',
  }),
  [PuzzleId.WHO_LIVES_WHERE]: puzzle({
    family: PuzzleFamily.ENVIRONMENT,
    mechanic: Mechanic.MATCH,
    prompt: 'Para quem serve cada canto deste lugar?',
    needs: [
      need('Os potes do Jardim das Âncoras têm dono. Olhe a entrada.', LYING_JARS),
      need(STONE_LEAD, STACKED_BALLAST),
      need(HULL_LEAD, ROUND_HOLE),
    ],
    slots: { jars: 'Potes deitados', stones: 'Vãos de dois dedos', hull: 'Sombra do casco' },
    pieces: {
      octopus: 'Polvo, que procura toca',
      shrimp: 'Camarão e siri, que procuram fresta',
      grouper: 'Garoupa, que procura sombra',
      dolphin: 'Golfinho, que procura companhia',
    },
    accepts: { jars: ['octopus'], stones: ['shrimp'], hull: ['grouper'] },
    hints: [
      'Um dos quatro não mora em lugar nenhum. Está sempre de passagem.',
      'Quem é mole deixa conchas vazias na porta.',
      'Meça pelo tamanho: dois dedos, uma boca de pote, um casco inteiro.',
    ],
    miss: 'Alguém ficou apertado ou com espaço demais. Compare o tamanho do bicho e o do abrigo.',
    solved: 'Toca, fresta e sombra. Cada canto tem a medida de alguém.',
  }),
  [PuzzleId.THREE_TELLINGS]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.MATCH,
    prompt: 'De onde vem cada versão da história?',
    needs: [
      need('A barqueira da praia ouvia uma frase em casa.', CORA_FERRY),
      need('Na feira, contam que houve uma onda.', BENTO_STORM),
      need(PAGE_LEAD, FERRY_PAGE),
    ],
    slots: { page: 'A folha do diário', cora: 'A lembrança da Cora', bento: 'A onda do Bento' },
    pieces: {
      there: 'De quem estava lá e escreveu',
      half: 'De quem ouviu só metade da frase',
      grown: 'De quem ouviu contar e foi aumentando',
      lie: 'De quem quis enganar a vila',
    },
    accepts: { page: ['there'], cora: ['half'], bento: ['grown'] },
    hints: [
      'Pergunte quem viu, quem ouviu e quem repetiu.',
      'Nenhuma dessas pessoas quis enganar ninguém.',
      '“Tomou” e “tomou conta” quase soam iguais.',
    ],
    miss: 'Uma das versões ficou com a origem de outra. Releia como cada pessoa ficou sabendo.',
    solved: 'Uma escreveu, outra ouviu pela metade, a terceira cresceu na feira. Todas falam do mesmo barco.',
  }),
});
