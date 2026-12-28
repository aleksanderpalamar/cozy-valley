import { BOOKS, findChapter } from '../../src/domain/library/books.js';
import { LessonId } from '../../src/domain/library/libraryIds.js';
import { LESSONS, isPractical } from '../../src/domain/library/lessons.js';
import { finishChapter, openChapter, turnPage } from '../../src/domain/library/reading.js';

export const PRACTICAL_LESSONS = Object.keys(LESSONS).filter(isPractical);

export const LESSONS_BEFORE_THE_LIBRARY = Object.freeze([
  LessonId.FISHING_BASICS,
  LessonId.BUILDING_BASICS,
  LessonId.SIMPLE_STRUCTURES,
  LessonId.STORAGE,
  LessonId.RURAL_BUILDINGS,
]);

const withLessons = (state, lessons) => ({ ...state, library: { ...state.library, lessons: [...lessons] } });

export const withPracticalLessons = (state) => withLessons(state, PRACTICAL_LESSONS);

export const withOldLessons = (state) => withLessons(state, LESSONS_BEFORE_THE_LIBRARY);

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
