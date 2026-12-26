import { BOOKS } from '../domain/library/books.js';
import { ReadingStatus, bookmarkOf, statusOf } from '../domain/library/reading.js';
import { PlaceKind } from '../domain/library/readingPlaces.js';
import { BOOK_TEXTS, CATEGORY_NAMES, chapterTextOf } from './bookCatalog.js';
import { listNotebook } from './notebook.js';
import { ReaderAction, ReaderPage, createChoice } from './readerActions.js';

const READING_SECTION = 'Em andamento';
const SHELF_TEXT =
  'Escolha um livro. Ler não gasta nada, e o relógio do vale espera por você.';
const TABLE_TEXT = 'Uma mesa clara, uma cadeira macia. Os livros guardam a página em que você parou.';
const NOTEBOOK_TEXT = 'O que você já aprendeu, e onde. Nada aqui se perde.';

export const STATUS_NAMES = Object.freeze({
  [ReadingStatus.UNREAD]: 'Nunca lido',
  [ReadingStatus.READING]: 'Em andamento',
  [ReadingStatus.DONE]: 'Concluído',
});

const describeBookmark = (state, bookId) => {
  const { chapterId, page } = bookmarkOf(state, bookId);
  return `${chapterTextOf(bookId, chapterId).title}, página ${page + 1}`;
};

const describeBook = (state, bookId, section) => {
  const { chapters, category } = BOOKS[bookId];
  const status = statusOf(state, bookId);
  const count = chapters.length === 1 ? '1 capítulo' : `${chapters.length} capítulos`;
  return createChoice(BOOK_TEXTS[bookId].title, ReaderAction.OPEN_BOOK, { bookId }, {
    bookId,
    section: section ?? CATEGORY_NAMES[category],
    detail:
      status === ReadingStatus.READING
        ? `${STATUS_NAMES[status]}: ${describeBookmark(state, bookId)}`
        : `${STATUS_NAMES[status]} · ${count}`,
  });
};

const listBooks = (state, categories) =>
  Object.keys(BOOKS)
    .filter((bookId) => categories === null || categories.includes(BOOKS[bookId].category))
    .map((bookId) => describeBook(state, bookId));

const openNotebook = () =>
  createChoice('Caderno de conhecimentos', ReaderAction.OPEN_NOTEBOOK, {}, {
    detail: 'Veja o que você já aprendeu.',
  });

const listDesk = (state) => [
  ...Object.keys(BOOKS)
    .filter((bookId) => statusOf(state, bookId) === ReadingStatus.READING)
    .sort((first, second) => Number(second === state.library.lastBookId) - Number(first === state.library.lastBookId))
    .map((bookId) => describeBook(state, bookId, READING_SECTION)),
  createChoice('Ver todo o acervo', ReaderAction.OPEN_CATALOG, {}, {
    detail: 'Todos os livros, por assunto.',
  }),
  openNotebook(),
];

export const CATALOG = Object.freeze({
  label: 'Fichário do acervo',
  placeKind: PlaceKind.INDEX,
  categories: null,
});

export const describeShelf = (state, { label, placeKind, categories }) => {
  const isTable = placeKind === PlaceKind.TABLE;
  return {
    page: ReaderPage.SHELF,
    title: label,
    text: isTable ? TABLE_TEXT : SHELF_TEXT,
    options: isTable
      ? listDesk(state)
      : [
          ...listBooks(state, categories),
          ...(placeKind === PlaceKind.INDEX ? [openNotebook()] : []),
        ],
  };
};

export const describeNotebook = (state) => ({
  page: ReaderPage.NOTEBOOK,
  title: 'Caderno de conhecimentos',
  text: NOTEBOOK_TEXT,
  options: [createChoice('Voltar', ReaderAction.OPEN_SHELF), ...listNotebook(state)],
});
