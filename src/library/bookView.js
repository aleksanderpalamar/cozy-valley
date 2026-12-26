import { BOOKS, findChapterAfter } from '../domain/library/books.js';
import { hasLearned } from '../domain/library/learning.js';
import {
  bookmarkOf,
  checkChapter,
  isChapterDone,
  recordOf,
  statusOf,
} from '../domain/library/reading.js';
import { BOOK_TEXTS, CATEGORY_NAMES, chapterTextOf } from './bookCatalog.js';
import { LESSON_CATALOG } from './lessonCatalog.js';
import { describeMissingLesson } from './lessonGuide.js';
import { ReaderAction, ReaderPage, createChoice } from './readerActions.js';
import { STATUS_NAMES } from './shelfView.js';

const GO_BACK = 'Voltar às estantes';

const describeProgress = (state, bookId, { chapterId, pages, lessonId }) => {
  const { chapterId: markedId, page } = bookmarkOf(state, bookId);
  const isMarked = markedId === chapterId && recordOf(state, bookId) !== null && page > 0;
  if (isMarked) return `página ${page + 1} de ${pages}`;
  if (isChapterDone(state, bookId, chapterId)) return 'concluído';
  return hasLearned(state, lessonId) ? 'você já sabe' : 'não lido';
};

const describeChapter = (state, bookId, chapter, index) => {
  const { chapterId, lessonId } = chapter;
  const check = checkChapter(state, bookId, chapterId);
  return createChoice(
    `${index + 1}. ${chapterTextOf(bookId, chapterId).title}`,
    ReaderAction.OPEN_CHAPTER,
    { bookId, chapterId },
    {
      detail: check.ok
        ? `Ensina: ${LESSON_CATALOG[lessonId].title} · ${describeProgress(state, bookId, chapter)}`
        : describeMissingLesson(state, check.lessonId),
      isAvailable: check.ok,
    },
  );
};

const findStart = (state, bookId) => {
  const { chapterId } = bookmarkOf(state, bookId);
  return BOOKS[bookId].chapters.findIndex((chapter) => chapter.chapterId === chapterId);
};

export const describeBook = (state, bookId) => ({
  page: ReaderPage.BOOK,
  bookId,
  title: BOOK_TEXTS[bookId].title,
  subtitle: `${CATEGORY_NAMES[BOOKS[bookId].category]} · ${STATUS_NAMES[statusOf(state, bookId)]}`,
  text: BOOK_TEXTS[bookId].description,
  options: [
    ...BOOKS[bookId].chapters.map((chapter, index) =>
      describeChapter(state, bookId, chapter, index),
    ),
    createChoice(GO_BACK, ReaderAction.OPEN_SHELF),
  ],
  selected: findStart(state, bookId),
});

const offerNext = (state, bookId, chapterId) => {
  const next = findChapterAfter(bookId, chapterId);
  if (next === null || !checkChapter(state, bookId, next.chapterId).ok) return [];
  return [
    createChoice(
      `Ler o próximo: ${chapterTextOf(bookId, next.chapterId).title}`,
      ReaderAction.OPEN_CHAPTER,
      { bookId, chapterId: next.chapterId },
    ),
  ];
};

export const describeLearned = (state, { bookId, chapterId, lessonId, isNew }) => ({
  page: ReaderPage.LEARNED,
  bookId,
  title: 'Capítulo concluído',
  subtitle: BOOK_TEXTS[bookId].title,
  text: isNew
    ? `${LESSON_CATALOG[lessonId].learned}\n\n${LESSON_CATALOG[lessonId].use}`
    : 'Reler também é encontrar coisa nova. O que você sabia continua com você.',
  options: [
    ...offerNext(state, bookId, chapterId),
    createChoice('Voltar ao livro', ReaderAction.OPEN_BOOK, { bookId }),
    createChoice(GO_BACK, ReaderAction.OPEN_SHELF),
    createChoice('Fechar o livro', ReaderAction.CLOSE),
  ],
});
