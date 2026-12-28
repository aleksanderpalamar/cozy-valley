import { BouquetPlant, bouquet } from '../../domain/minigames/bouquet.js';
import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { createBouquetBoard, describePlace } from '../art/bouquetBoard.js';
import { MoveKind, REVIEW_DONE, createTool } from '../moves.js';

const describe = (label, detail) => Object.freeze({ label, detail });

export const BOUQUET_PLANTS = Object.freeze({
  [BouquetPlant.SUNFLOWER]: describe('Girassol', 'Alta e quente. Novinha, ela acompanha o sol.'),
  [BouquetPlant.LAVENDER]: describe('Lavanda', 'Alta e fria. As abelhas chegam antes da gente.'),
  [BouquetPlant.PLUME]: describe('Capim-pluma', 'Alto e clarinho. Dança com qualquer vento.'),
  [BouquetPlant.DAISY]: describe('Margarida', 'Clara. Cada uma é um buquê de florzinhas.'),
  [BouquetPlant.ROSE]: describe('Rosa', 'Quente. Abre devagar, como quem escuta.'),
  [BouquetPlant.HYDRANGEA]: describe('Hortênsia', 'Fria. A cor muda com a terra onde ela mora.'),
  [BouquetPlant.HONEY_BLOSSOM]: describe('Flor-de-mel', 'Quente. O cheiro chega antes da cor.'),
  [BouquetPlant.FERN]: describe('Samambaia', 'Folha. Não tem flor, e não sente falta.'),
});

const HINTS = Object.freeze([
  'Não existe arranjo errado. Se quiser um começo, escolha uma flor que chame você e procure uma vizinha para ela.',
  'As altas costumam ir atrás, para não esconder as outras. Mas esconder também é brincadeira.',
  'Uma cor quente ao lado de uma fria faz as duas aparecerem. Uma folha no meio dá descanso para o olho.',
]);

const apply = (play, { kind, pieceId }) => {
  switch (kind) {
    case MoveKind.PLACE:
      return bouquet.place(play, pieceId);
    case MoveKind.CLEAR:
      return bouquet.clear(play);
    case MoveKind.CHANGE_VASE:
      return bouquet.changeVase(play);
    default:
      return play;
  }
};

const namePlant = (plantId) => BOUQUET_PLANTS[plantId].label;

export const bouquetDesk = Object.freeze({
  game: bouquet,
  title: 'Arranjo de flores',
  instructions:
    'Cinco lugares, oito plantas e um vaso. Escolha com três ou mais, do jeito que o seu olho gostar.\n\nAqui não há certo nem errado. As flores são do jardim da vila, e o arranjo fica na praça para todo mundo ver.',
  cue: SoundCue.PLANT,
  checkLabel: 'Pronto, é este',
  finishLabel: null,
  createBoard: (play, options) => createBouquetBoard(play, namePlant, options),
  listTools: (play) => [
    ...Object.entries(BOUQUET_PLANTS).map(([pieceId, { label, detail }]) =>
      createTool(label, MoveKind.PLACE, { pieceId, detail }),
    ),
    createTool('Tirar daqui', MoveKind.CLEAR, { isAvailable: play.filled[play.cursor] !== null }),
    createTool('Trocar o vaso', MoveKind.CHANGE_VASE),
  ],
  apply,
  describePlace: (play) => `${describePlace(play)}.`,
  hint: (_play, given) => HINTS[given % HINTS.length],
  review: () => REVIEW_DONE,
  conclude: (play) => bouquet.remarksOf(play).join('\n'),
});
