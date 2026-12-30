import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId, SketchId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry, need, puzzle } from './describeInquiry.js';
import { HOME_STONE_TILE } from './stoneEvidence.js';

const { LAKE_STONE, DOOR_STONE, SEAT_STONE, TRACING_SHEET, NILO_TRAIL, AMORA_SAYING, BREU_LAMP, FOLDED_NOTE, HOME_STONE } =
  EvidenceId;
const STONES_LEAD = 'Há mais de uma pedra riscada nas ruínas. Uma gosta de água, uma guardava uma porta, e uma serve de assento.';
const [column, row] = HOME_STONE_TILE;

export const STONE_CASE = inquiry({
  title: 'A escrita das pedras',
  goal: 'Os sinais das ruínas querem dizer alguma coisa. O que está escrito, e quem ainda sabia ler?',
  level: 'Para ir aos poucos',
  confidantId: NpcId.CELINA,
  puzzles: {
    [PuzzleId.FIVE_MARKS]: puzzle({
      family: PuzzleFamily.LOGIC,
      mechanic: Mechanic.MATCH,
      prompt: 'O que quer dizer cada sinal?',
      needs: [
        need(STONES_LEAD, LAKE_STONE),
        need(STONES_LEAD, DOOR_STONE),
        need(STONES_LEAD, SEAT_STONE),
        need('Alguém já copiou esses sinais em papel. Papel copiado costuma ter dona.', TRACING_SHEET),
        need('Quem passa o dia no meio das pedras repara em qual sinal aparece onde.', NILO_TRAIL),
        need('Uma família que veio lá de cima ainda repete uma frase na porta.', AMORA_SAYING),
        need('Quem acende lâmpadas toda noite já ouviu alguém ler a pedra de sentar.', BREU_LAMP),
      ],
      slots: { hood: 'Telhadinho', beads: 'Três gomos', rings: 'Dois anéis', arch: 'Arco fechado', fork: 'Galho aberto' },
      slotSketches: {
        hood: [SketchId.HOOD],
        beads: [SketchId.BEADS],
        rings: [SketchId.RINGS],
        arch: [SketchId.ARCH],
        fork: [SketchId.FORK],
      },
      pieces: { house: 'Casa', wait: 'Espera', light: 'Luz', water: 'Água', path: 'Caminho' },
      accepts: { hood: ['light'], beads: ['path'], rings: ['water'], arch: ['house'], fork: ['wait'] },
      hints: [
        'As pedras se leem de baixo para cima. Comece pela que só fala de três coisas conhecidas.',
        'Ponha as três pedras lado a lado. O sinal que se repete em todas diz o que elas têm em comum.',
        'A pedra do lago começa pela água. A frase da Dona Amora, na mesma ordem, lê o batente inteiro.',
      ],
      miss: 'Com esses sentidos, uma das pedras diz uma frase torta. Leia as três de baixo para cima e compare.',
      solved: 'Anéis, água. Gomos, caminho. Telhadinho, luz. Arco, casa. Galho, espera.',
    }),
    [PuzzleId.LANTERN_COUNT]: puzzle({
      family: PuzzleFamily.MATH,
      mechanic: Mechanic.COUNT,
      prompt: 'Quantas lanternas cabiam na beira do lago, pelas contas do seu avô?',
      needs: [need('Seu avô guardava papéis em lugares estranhos. Na fazenda, alguém de chapéu de palha vive de braços abertos e nunca esvazia os bolsos.', FOLDED_NOTE)],
      lowest: 1,
      highest: 12,
      accepts: [5],
      unit: 'lanternas',
      hints: [
        'Desenhe a beira do lago numa anotação: uma linha, com marcas a cada 6 passos.',
        'Conte as marcas, e não os espaços entre elas.',
        'A primeira lanterna fica no passo zero, antes de andar.',
      ],
      miss: 'Com esse número, sobra ou falta uma lanterna numa das pontas. Desenhar ajuda.',
      solved: 'Cinco lanternas: nos passos 0, 6, 12, 18 e 24.',
    }),
    [PuzzleId.HOME_MESSAGE]: puzzle({
      family: PuzzleFamily.EXPLORATION,
      mechanic: Mechanic.ORDER,
      prompt: 'O que diz a lasca que seu avô riscou? Ponha as palavras na ordem de leitura.',
      needs: [need('O papel dobrado fala de uma fila de pedras. Contar é com você.', HOME_STONE)],
      after: [PuzzleId.FIVE_MARKS],
      pieces: { light: 'Luz', house: 'Casa', water: 'Água', path: 'Caminho', wait: 'Espera' },
      size: 4,
      solutions: [['path', 'house', 'wait', 'light']],
      hints: [
        'São quatro sinais, e uma das cinco palavras sobra.',
        'A lasca segue a mesma regra das pedras antigas. Lembra por onde se começa?',
        'O sinal de baixo é o dos três gomos.',
      ],
      miss: 'Assim a lasca foi lida por outro lado, ou com uma palavra a mais. Compare com o desenho.',
      solved: '“Caminho. Casa. Espera. Luz.” Siga o caminho: a casa espera, com a luz acesa.',
    }),
  },
  report: 'Você está com pó de pedra na manga, {nome}. Sente-se. E comece pelo fim, por favor: havia alguém que ainda sabia ler?',
  epilogue:
    'Água, caminho, luz, casa, espera: cinco sinais, lidos de baixo para cima. Seu avô aprendeu a escrita das pedras e deixou um recado na fila do pasto: “Siga o caminho. A casa espera, com a luz acesa.”',
  traceLabel: 'Pedra da fila',
  tracePlace: { regionId: RegionId.FARM, column, row },
  endings: {
    publish: ending(
      'Deixar que ela publique os sinais, mesmo incompletos',
      'Cinco sinais. Talvez fossem cinquenta. Está bem: vou escrever na primeira página “faltam muitos”. Nunca comecei um livro por uma falta. É mais leve do que eu pensava.',
      'A lasca voltou para baixo da pedra. Por cima, uma etiqueta da Celina: “Original no lugar. Não arquivar.”',
    ),
    family: ending(
      'Dar a ela os cinco sinais e guardar o recado em casa',
      'Os sinais para a estante, o recado para a família. É a divisão correta. Vou deixar uma ficha no lugar: “Existe mais, e está em boas mãos.” Não pergunte o que me custou não perguntar.',
      'A lasca ficou em casa. Embaixo da pedra sobrou o molde dela na terra, certinho, como uma gaveta.',
    ),
    answer: ending(
      'Contar que você riscou uma resposta ao lado da dele',
      'Você escreveu nessa língua? Então ela não acabou, e metade do meu capítulo está errada. Que maravilha! Não me diga o que respondeu. Só me diga se foi de baixo para cima.',
      'As duas lascas estão lado a lado. Uma é dele, a outra é sua. A chuva já começou a deixar as duas da mesma cor.',
    ),
  },
});
