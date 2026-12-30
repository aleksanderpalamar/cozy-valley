import { BOOKS } from '../../domain/library/books.js';
import { BookCategory, BookId } from '../../domain/library/libraryIds.js';
import { compose } from '../../people/pixelGrid.js';
import { block, put } from './brushes.js';
import { CHEST, LANTERN } from './farmSprites.js';
import { ARAUCARIA, REST_STONE } from './forestSceneSprites.js';
import { BIRD, CANDLE, CAP, FIRE, PINK_DOLPHIN } from './legendSprites.js';
import { CHAIR } from './memorySprites.js';
import { FOOTPRINTS } from './signSketches.js';
import { FISH, HEN, LEAF, RADISH_PLANT } from './natureSprites.js';
import { MASK } from './seaSprites.js';
import { AMETHYST_CLUSTER } from './stoneSprites.js';
import { COIN, CUP, HAMMER, HOURGLASS, NOTE } from './thingSprites.js';

export const COVER_SIZE = Object.freeze({ width: 26, height: 32 });

const cloth = (base, spine) => Object.freeze({ base, spine });

const CLOTHS = Object.freeze({
  [BookCategory.FISHING]: cloth('s', 'n'),
  [BookCategory.BUILDING]: cloth('o', 'd'),
  [BookCategory.FARMING]: cloth('g', 't'),
  [BookCategory.NATURE]: cloth('l', 't'),
  [BookCategory.RESOURCES]: cloth('y', 'b'),
  [BookCategory.MATH]: cloth('h', 'v'),
  [BookCategory.PHILOSOPHY]: cloth('v', 'm'),
  [BookCategory.HISTORY]: cloth('r', 'e'),
  [BookCategory.FOLKLORE]: cloth('t', 'm'),
  [BookCategory.ORAL_TRADITION]: cloth('i', 'r'),
  [BookCategory.VALLEY_TALES]: cloth('u', 'n'),
  [BookCategory.SEA]: cloth('n', 'm'),
});

const PLOTS = Object.freeze(['eee.eee.eee', 'eee.eee.eee', '...........', 'eee.eee.eee', 'eee.eee.eee', '...........', 'eee.eee.eee', 'eee.eee.eee']);

const EMBLEMS = Object.freeze({
  [BookId.FISHING]: FISH,
  [BookId.BUILDING]: HAMMER,
  [BookId.SOIL]: RADISH_PLANT,
  [BookId.ANIMALS]: HEN,
  [BookId.SEASONS]: LEAF,
  [BookId.RESOURCES]: CHEST,
  [BookId.YARD_MATH]: PLOTS,
  [BookId.COIN_MATH]: COIN,
  [BookId.TIME]: HOURGLASS,
  [BookId.NEIGHBORS]: CUP,
  [BookId.VILLAGE]: LANTERN,
  [BookId.VIVALDI]: NOTE,
  [BookId.FOREST_LEGENDS]: CAP,
  [BookId.WATER_LEGENDS]: PINK_DOLPHIN,
  [BookId.WHISTLES]: BIRD,
  [BookId.ROAD_LEGENDS]: CANDLE,
  [BookId.VALLEY_TALES]: FIRE,
  [BookId.PATH_SIGNS]: FOOTPRINTS,
  [BookId.ROCKS]: AMETHYST_CLUSTER,
  [BookId.MEMORY]: CHAIR,
  [BookId.FOREST_LIFE]: ARAUCARIA,
  [BookId.OLD_PATHS]: REST_STONE,
  [BookId.DIVING]: MASK,
});

const SPINE_WIDTH = 4;

const center = (emblem) => {
  const { width, height } = COVER_SIZE;
  const left = SPINE_WIDTH + 1;
  return put(
    emblem,
    left + Math.floor((width - 1 - left - emblem[0].length) / 2),
    Math.floor((height - emblem.length) / 2),
  );
};

export const drawCover = (bookId) => {
  const { width, height } = COVER_SIZE;
  const { base, spine } = CLOTHS[BOOKS[bookId].category];
  return compose(COVER_SIZE, [
    block(0, 0, width, height, 'k'),
    block(1, 1, width - 2, height - 2, base),
    block(1, 1, SPINE_WIDTH, height - 2, spine),
    block(7, 4, width - 10, 1, 'w'),
    block(7, height - 5, width - 10, 1, 'w'),
    center(EMBLEMS[bookId]),
  ]);
};
