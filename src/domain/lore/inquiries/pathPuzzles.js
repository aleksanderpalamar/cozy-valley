import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId, SketchId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const { FITTED_PAVING, STUMP_ON_STONE, ASH_LAYERS, SHADOW_MARKS, WATER_LETTERS, NILO_PACES, AMORA_ROAST, CORA_MAST, OLD_PATHS_CHAPTER } = EvidenceId;
const BOOK_LEAD = 'Um livro de história da biblioteca fala de sombras. Quem passa o dia num barco também entende delas.';
const HEARTH_LEAD = 'Perto do fogão de pedras, a terra mostra as próprias camadas.';

export const PATH_PUZZLES = Object.freeze({
  [PuzzleId.LAYERS_OF_TIME]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.ORDER,
    prompt: 'O que chegou primeiro? Ponha do mais antigo ao mais novo.',
    needs: [
      need('A noroeste da clareira o musgo cobre alguma coisa plana.', FITTED_PAVING),
      need(HEARTH_LEAD, ASH_LAYERS),
      need('Na trilha entre o córrego e o pinhal, uma árvore caída mostra a idade.', STUMP_ON_STONE),
      need('Quem entende de fogão sabe o que é casca de pinhão na cinza.', AMORA_ROAST),
    ],
    pieces: {
      forest: 'O mato fecha o caminho',
      crystal: 'Alguém de Alto-Lume acende um fogo pequeno',
      paving: 'A calçada é encaixada',
      feasts: 'Muita gente cozinha no pouso, muitas vezes',
    },
    size: 4,
    solutions: [['paving', 'feasts', 'forest', 'crystal']],
    hints: [
      'O que está embaixo chegou antes.',
      'A cinza com casca de pinhão está pousada em cima da calçada.',
      'O caco de cristal está em cima da terra de folhas, e folha demora a virar terra.',
    ],
    miss: 'Uma camada ficou trocada. Confira o que estava em cima do quê.',
    solved: 'Primeiro a calçada, depois os anos de encontro, depois o mato. Quando Alto-Lume acendeu o seu foguinho, a mata já tinha coberto quase tudo.',
  }),
  [PuzzleId.REST_COUNT]: puzzle({
    family: PuzzleFamily.MATH,
    mechanic: Mechanic.COUNT,
    prompt: 'Uma pedra a cada meia hora, num caminho de duas horas. Quantas pedras eram, contando as duas pontas?',
    needs: [need('Alguém nas ruínas mede caminho andando.', NILO_PACES)],
    lowest: 1,
    highest: 9,
    accepts: [5],
    unit: 'pedras',
    hints: [
      'Desenhe uma linha de duas horas e marque de meia em meia hora.',
      'Conte os espaços primeiro. São quatro.',
      'Uma fila com quatro espaços também tem uma pedra em cada ponta.',
    ],
    miss: 'Quase. Repare que as duas pontas também contam.',
    solved: 'Cinco pedras: quatro trechos e as duas pontas. Três estão na mata. Falta descobrir onde foram parar as outras duas.',
  }),
  [PuzzleId.NOON_SHADOWS]: puzzle({
    family: PuzzleFamily.ENVIRONMENT,
    mechanic: Mechanic.MATCH,
    prompt: 'Que época do ano cada risco marca?',
    needs: [need('Olhe o chão no meio da roda de pedras.', SHADOW_MARKS), need(BOOK_LEAD, OLD_PATHS_CHAPTER, CORA_MAST)],
    slots: { near: 'O risco perto da pedra', middle: 'O risco do meio, mais gasto', far: 'O risco longe' },
    pieces: {
      winter: 'Inverno',
      summer: 'Verão',
      both: 'Primavera e outono',
      night: 'Noite de lua',
    },
    accepts: { near: ['summer'], middle: ['both'], far: ['winter'] },
    hints: [
      'Ao meio-dia, sol alto faz sombra curta.',
      'No inverno o sol passa mais baixo, e a sombra se estica.',
      'O risco do meio foi usado o dobro de vezes. Há duas estações com a mesma sombra.',
    ],
    miss: 'Alguma sombra ficou do tamanho errado. Imagine o sol do verão, bem em cima da pedra.',
    solved: 'A roda é um calendário de sombra. No risco do meio, a sombra passa duas vezes por ano: uma indo, outra voltando.',
  }),
  [PuzzleId.WET_SIGNS]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.MATCH,
    prompt: 'O que a laje do córrego diz a quem chega?',
    needs: [
      need('Há uma laje riscada na margem direita do córrego. Pedra seca esconde muita coisa.', WATER_LETTERS),
    ],
    after: [PuzzleId.LAYERS_OF_TIME],
    slots: { rings: 'Dois anéis', fork: 'Galho aberto', beads: 'Três gomos' },
    slotSketches: { rings: SketchId.RINGS, fork: SketchId.FORK, beads: SketchId.BEADS },
    pieces: {
      water: 'Aqui tem água',
      rest: 'Pare e descanse',
      way: 'O caminho segue',
      danger: 'Não passe',
      home: 'Casa de alguém',
    },
    accepts: { rings: ['water'], fork: ['rest'], beads: ['way'] },
    hints: [
      'Leia cada sinal junto com o lugar para onde ele está virado.',
      'Embaixo do galho aberto há um lugar gasto de tanta gente se sentar.',
      'Água de um lado, trilha do outro. O que sobra é o meio.',
    ],
    miss: 'Um dos sinais ficou longe do seu lugar. Veja de novo o que cada lado da laje tem por perto.',
    solved: '“Tem água. Descanse. O caminho segue.” Era um convite, e continua valendo.',
  }),
});
