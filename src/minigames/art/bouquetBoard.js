import { VASES } from '../../domain/minigames/bouquet.js';
import { part } from '../../people/pixelGrid.js';
import { createBackdrop, createBoardView, createCursor } from './boardFrame.js';
import { PLANT_SHAPES, VASE_SHAPES } from './plantShapes.js';

const SIZE = Object.freeze({ width: 96, height: 72 });
const SLOT = Object.freeze({ width: 17, height: 20 });
const SLOTS = Object.freeze([
  Object.freeze({ x: 29, y: 8 }),
  Object.freeze({ x: 50, y: 8 }),
  Object.freeze({ x: 20, y: 26 }),
  Object.freeze({ x: 39, y: 29 }),
  Object.freeze({ x: 58, y: 26 }),
]);
const VASE_TOP = 53;
const VASE_LEFT = 38;
const STEMS = Object.freeze([
  part(37, 27, ['g.......', '.g......', '..g.....', '..g.....', '...g....', '...g....', '....g...', '....g...', '....g...', '.....g..', '.....g..', '.....g..', '.....g..', '.....g..', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.', '......g.']),
  part(52, 27, ['.......g', '......g.', '.....g..', '.....g..', '....g...', '....g...', '...g....', '...g....', '...g....', '..g.....', '..g.....', '..g.....', '..g.....', '..g.....', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......', '.g......']),
  part(29, 45, ['gg..............', '..gg............', '....gg..........', '......gg........', '........gg......', '..........gg....', '............gg..', '..............gg', '...............g', '...............g', '...............g', '...............g']),
  part(47, 45, ['g', 'g', 'g', 'g', 'g', 'g', 'g', 'g', 'g']),
  part(50, 45, ['..............gg', '............gg..', '..........gg....', '........gg......', '......gg........', '....gg..........', '..gg............', 'gg..............', 'g...............', 'g...............', 'g...............', 'g...............']),
]);
const DRAWING_ORDER = Object.freeze([0, 1, 2, 4, 3]);
const PLACES = Object.freeze(['Atrás, à esquerda', 'Atrás, à direita', 'Ao lado esquerdo', 'Na frente', 'Ao lado direito']);
const HOLLOW = Object.freeze(['..bbbbb..', '.b.....b.', 'b...b...b', 'b..bbb..b', 'b...b...b', '.b.....b.', '..bbbbb..']);

const slotAt = (index) => ({ ...SLOTS[index], ...SLOT });

const placeTop = ({ x, y, width }, rows) => part(x + Math.floor((width - rows[0].length) / 2), y, rows);

const drawPlant = (plantId, index) =>
  plantId === null
    ? [placeTop({ ...slotAt(index), y: SLOTS[index].y + 6 }, HOLLOW)]
    : [STEMS[index], placeTop(slotAt(index), PLANT_SHAPES[plantId])];

const drawVase = (variant) => {
  const rows = VASE_SHAPES[VASES[variant]];
  return part(VASE_LEFT, VASE_TOP, rows);
};

export const createBouquetBoard = (play, namePlant, { isEditing = true } = {}) =>
  createBoardView({
    size: SIZE,
    label: 'Vaso com cinco lugares para flores e folhas',
    parts: [
      ...createBackdrop(SIZE, 'w', 'i'),
      part(4, SIZE.height - 8, Array(4).fill('p'.repeat(SIZE.width - 8))),
      ...DRAWING_ORDER.flatMap((index) =>
        isEditing || play.filled[index] !== null ? drawPlant(play.filled[index], index) : [],
      ),
      drawVase(play.variant),
      ...(isEditing ? createCursor(slotAt(play.cursor)) : []),
    ],
    spots: isEditing
      ? play.filled.map((plantId, index) => ({
          ...slotAt(index),
          label: `${PLACES[index]}: ${plantId === null ? 'vazio' : namePlant(plantId)}`,
        }))
      : [],
  });

export const describePlace = ({ cursor }) => PLACES[cursor];
