import { BookCategory, BookId } from '../domain/library/libraryIds.js';
import { BUILDING_BOOK } from './books/building.js';
import { COIN_MATH_BOOK } from './books/coinMath.js';
import { ANIMALS_BOOK, SOIL_BOOK } from './books/farming.js';
import { FISHING_BOOK } from './books/fishing.js';
import { VILLAGE_BOOK, VIVALDI_BOOK } from './books/history.js';
import { SEASONS_BOOK } from './books/nature.js';
import { NEIGHBORS_BOOK, TIME_BOOK } from './books/philosophy.js';
import { RESOURCES_BOOK } from './books/resources.js';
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
});

export const chapterTextOf = (bookId, chapterId) => BOOK_TEXTS[bookId].chapters[chapterId];
