import { BOOKS, findChapter } from '../../src/domain/library/books.js';
import { LESSONS, isPractical } from '../../src/domain/library/lessons.js';
import { finishChapter, openChapter, turnPage } from '../../src/domain/library/reading.js';

export const PRACTICAL_LESSONS = Object.keys(LESSONS).filter(isPractical);

export const withPracticalLessons = (state) => ({
  ...state,
  library: { ...state.library, lessons: [...PRACTICAL_LESSONS] },
});

export const readUntilLastPage = (state, bookId, chapterId) => {
  const opened = openChapter(state, bookId, chapterId);
  let current = opened.state;
  for (let page = opened.page + 1; page < findChapter(bookId, chapterId).pages; page += 1) {
    current = turnPage(current, { bookId, chapterId, page }).state;
  }
  return current;
};

export const readChapter = (state, bookId, chapterId) =>
  finishChapter(readUntilLastPage(state, bookId, chapterId), { bookId, chapterId });

export const readBook = (state, bookId) =>
  BOOKS[bookId].chapters.reduce(
    (current, { chapterId }) => readChapter(current, bookId, chapterId).state,
    state,
  );
