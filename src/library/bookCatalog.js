import { BookCategory, BookId } from '../domain/library/libraryIds.js';
import { BUILDING_BOOK } from './books/building.js';
import { COIN_MATH_BOOK } from './books/coinMath.js';
import { ANIMALS_BOOK, SOIL_BOOK } from './books/farming.js';
import { DIVING_BOOK } from './books/diving.js';
import { FISHING_BOOK } from './books/fishing.js';
import { FOREST_LEGENDS_BOOK, WATER_LEGENDS_BOOK } from './books/folklore.js';
import { FOREST_LIFE_BOOK } from './books/forestLife.js';
import { VILLAGE_BOOK, VIVALDI_BOOK } from './books/history.js';
import { MEMORY_BOOK } from './books/memory.js';
import { ROCKS_BOOK } from './books/minerals.js';
import { SEASONS_BOOK } from './books/nature.js';
import { OLD_PATHS_BOOK } from './books/oldPaths.js';
import { ROAD_LEGENDS_BOOK, WHISTLES_BOOK } from './books/oralTradition.js';
import { PATH_SIGNS_BOOK } from './books/pathSigns.js';
import { NEIGHBORS_BOOK, TIME_BOOK } from './books/philosophy.js';
import { RESOURCES_BOOK } from './books/resources.js';
import { VALLEY_TALES_BOOK } from './books/valleyTales.js';
import { YARD_MATH_BOOK } from './books/yardMath.js';

export const CATEGORY_NAMES = Object.freeze({
  [BookCategory.FISHING]: 'Pesca',
  [BookCategory.BUILDING]: 'Construção',
  [BookCategory.FARMING]: 'Agricultura',
  [BookCategory.NATURE]: 'Natureza',
  [BookCategory.RESOURCES]: 'Gerenciamento de recursos',
  [BookCategory.MATH]: 'Matemática',
  [BookCategory.PHILOSOPHY]: 'Filosofia',
  [BookCategory.HISTORY]: 'História e cultura',
  [BookCategory.FOLKLORE]: 'Folclore brasileiro',
  [BookCategory.ORAL_TRADITION]: 'Tradições orais',
  [BookCategory.VALLEY_TALES]: 'Histórias do vale',
  [BookCategory.SEA]: 'Mergulho e mar',
});

export const BOOK_TEXTS = Object.freeze({
  [BookId.FISHING]: FISHING_BOOK,
  [BookId.BUILDING]: BUILDING_BOOK,
  [BookId.SOIL]: SOIL_BOOK,
  [BookId.ANIMALS]: ANIMALS_BOOK,
  [BookId.SEASONS]: SEASONS_BOOK,
  [BookId.RESOURCES]: RESOURCES_BOOK,
  [BookId.YARD_MATH]: YARD_MATH_BOOK,
  [BookId.COIN_MATH]: COIN_MATH_BOOK,
  [BookId.TIME]: TIME_BOOK,
  [BookId.NEIGHBORS]: NEIGHBORS_BOOK,
  [BookId.VILLAGE]: VILLAGE_BOOK,
  [BookId.VIVALDI]: VIVALDI_BOOK,
  [BookId.FOREST_LEGENDS]: FOREST_LEGENDS_BOOK,
  [BookId.WATER_LEGENDS]: WATER_LEGENDS_BOOK,
  [BookId.WHISTLES]: WHISTLES_BOOK,
  [BookId.ROAD_LEGENDS]: ROAD_LEGENDS_BOOK,
  [BookId.VALLEY_TALES]: VALLEY_TALES_BOOK,
  [BookId.PATH_SIGNS]: PATH_SIGNS_BOOK,
  [BookId.ROCKS]: ROCKS_BOOK,
  [BookId.MEMORY]: MEMORY_BOOK,
  [BookId.FOREST_LIFE]: FOREST_LIFE_BOOK,
  [BookId.OLD_PATHS]: OLD_PATHS_BOOK,
  [BookId.DIVING]: DIVING_BOOK,
});

export const chapterTextOf = (bookId, chapterId) => BOOK_TEXTS[bookId].chapters[chapterId];
