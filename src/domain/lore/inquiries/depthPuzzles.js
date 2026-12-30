import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId, SketchId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const {
  TOOL_ROW, TALLY_BEAM, PEBBLE_NICHE, STONE_BASIN, STACKED_WALL, CLOSING_SLAB, UNDATED_NOTEBOOK, BENTO_GOLD, NILO_LIGHT, AMORA_WATER,
  BREU_SHIFT,
} = EvidenceId;
const WALL_LEAD = 'No nível mais fundo há uma passagem fechada. Vale olhar como as pedras foram postas.';
const BEAM_LEAD = 'Quem cavava também fazia contas. Procure madeira riscada nas primeiras galerias.';

export const DEPTH_PUZZLES = Object.freeze({
  [PuzzleId.CALM_LEAVING]: puzzle({
    family: PuzzleFamily.OBSERVATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais dois sinais mostram que ninguém saiu correndo?',
    needs: [
      need('Antes de ir embora, alguém arrumou alguma coisa nas primeiras galerias.', TOOL_ROW),
      need(WALL_LEAD, STACKED_WALL),
      need('Na praça todo mundo tem um palpite. Quem vende de tudo tem dois.', BENTO_GOLD),
    ],
    pieces: {
      tools: 'As picaretas ficaram limpas e em fila',
      dust: 'Há muito pó em cima de tudo',
      wall: 'As pedras da passagem foram arrumadas por tamanho',
      over: 'O Bento acha que o ouro acabou',
      glint: 'Um fio amarelo aparece pela fresta',
    },
    size: 2,
    solutions: [['tools', 'wall']],
    hints: [
      'Procure gestos que pedem tempo, e não só coisas antigas.',
      'Pó mostra que faz muito tempo. Não mostra se houve pressa.',
      'Um dos gestos foi com ferramentas. O outro, com pedras.',
    ],
    miss: 'Um desses sinais é verdadeiro, mas não fala de pressa nem de calma. Escolha de novo.',
    solved: 'Ferramentas limpas e pedras arrumadas: quem saiu teve tempo de cuidar do lugar.',
  }),
  [PuzzleId.WATER_MEMORY]: puzzle({
    family: PuzzleFamily.ENVIRONMENT,
    mechanic: Mechanic.ORDER,
    prompt: 'Em que ordem as coisas aconteceram com a água?',
    needs: [
      need(BEAM_LEAD, TALLY_BEAM),
      need('Uma beira de lago guarda a altura que a água já teve. Procure bem abaixo dos cristais.', STONE_BASIN),
      need('A vila bebia da mesma água. Alguém ouviu a avó falar de um poço.', AMORA_WATER),
    ],
    pieces: {
      back: 'A água cobriu os três riscos',
      dig: 'Abriram a terceira galeria',
      rain: 'Parou de chover no vale',
      close: 'Fecharam a galeria com pedras',
      low: 'A água desceu ao risco mais baixo, e o poço virou barro',
    },
    size: 4,
    solutions: [['dig', 'low', 'close', 'back']],
    hints: [
      'Compare as linhas da viga com os riscos da bacia. Os números são os mesmos.',
      'Uma das cinco frases contradiz o que a avó da Dona Amora contava.',
      'Mais uma galeria, água mais baixa. Então o que precisou acontecer antes de a água voltar?',
    ],
    miss: 'Nessa ordem, a água sobe ou desce sem motivo. Leia de novo a viga e a bacia.',
    solved: 'A cada galeria a água descia. Fecharam a última, e ela voltou a subir.',
  }),
  [PuzzleId.SLAB_WORDS]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.MATCH,
    prompt: 'O que diz a laje da última galeria?',
    needs: [
      need('No corredor mais fundo, uma laje foi posta no meio do caminho, para ser lida.', CLOSING_SLAB),
      need(BEAM_LEAD, TALLY_BEAM),
      need('Uma família repete até hoje uma frase sobre pressa. As palavras têm uma ordem.', AMORA_WATER),
    ],
    slots: { fork: 'Galho aberto', rings: 'Dois anéis', beads: 'Três gomos' },
    slotSketches: { fork: [SketchId.FORK], rings: [SketchId.RINGS], beads: [SketchId.BEADS] },
    pieces: { gold: 'Ouro', path: 'Caminho', wait: 'Espera', fear: 'Medo', water: 'Água' },
    accepts: { fork: ['wait'], rings: ['water'], beads: ['path'] },
    hints: [
      'O sinal de baixo é o mais gasto. É por ele que se começa a ler.',
      'Na viga, os dois anéis sobem e descem junto com uma coisa só.',
      'A frase que a avó da Dona Amora dizia tem três palavras fortes, na mesma ordem da laje.',
    ],
    miss: 'Assim a laje e a viga não combinam. Veja o que os dois anéis medem na viga.',
    solved: '“Espera. Água. Caminho.” Espera, que a água acha o caminho.',
  }),
  [PuzzleId.WHY_THEY_STOPPED]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais duas razões as pistas sustentam?',
    needs: [
      need('No salão claro, alguém guardou uma conversa em forma de pedrinhas.', PEBBLE_NICHE),
      need('Na biblioteca, um caderno sem data e sem etiqueta se esconde entre os livros de quem constrói.', UNDATED_NOTEBOOK),
      need('Quem já trabalhou em mina sabe como se manda parar.', BREU_SHIFT),
      need('Quem estuda as ruínas também anota as histórias que não consegue provar.', NILO_LIGHT),
    ],
    after: [PuzzleId.CALM_LEAVING, PuzzleId.WATER_MEMORY, PuzzleId.SLAB_WORDS],
    pieces: {
      gold: 'O ouro tinha acabado',
      water: 'Cavar estava tirando a água de quem morava em cima',
      light: 'Uma luz no céu mandou parar',
      together: 'As pessoas conversaram e decidiram juntas',
      order: 'Um chefe tocou a sineta',
    },
    size: 2,
    solutions: [['water', 'together']],
    hints: [
      'Separe o que alguém contou do que deixou marca na pedra.',
      'Duas razões têm uma pista que diz o contrário. Uma terceira não tem como ser conferida.',
      'Uma razão está escrita na água. A outra, na roda de pedrinhas.',
    ],
    miss: 'Uma dessas razões não tem marca que a sustente. Volte às pistas: qual delas dá para ver?',
    solved: 'A água estava indo embora. Treze pessoas conversaram, e a galeria foi fechada por escolha.',
  }),
});
