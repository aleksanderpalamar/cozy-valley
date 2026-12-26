import { FailureReason, failure } from '../failureReason.js';
import { BOOKS, findChapter, findChapterAfter } from './books.js';
import { checkLesson, findMissingLesson, hasLearned, learn } from './learning.js';

export const ReadingStatus = Object.freeze({
  UNREAD: 'unread',
  READING: 'reading',
  DONE: 'done',
});

const FIRST_PAGE = 0;

export const createLibrary = () => ({ books: {}, lessons: [], lastBookId: null });

export const recordOf = ({ library }, bookId) => library.books[bookId] ?? null;

export const isChapterDone = (state, bookId, chapterId) =>
  recordOf(state, bookId)?.done.includes(chapterId) ?? false;

export const statusOf = (state, bookId) => {
  const record = recordOf(state, bookId);
  if (record === null) return ReadingStatus.UNREAD;
  return BOOKS[bookId].chapters.every(({ chapterId }) => record.done.includes(chapterId))
    ? ReadingStatus.DONE
    : ReadingStatus.READING;
};

const clampPage = (page, { pages }) => Math.min(page, pages - 1);

export const bookmarkOf = (state, bookId) => {
  const { chapterId, page } = recordOf(state, bookId) ?? {
    chapterId: BOOKS[bookId].chapters[0].chapterId,
    page: FIRST_PAGE,
  };
  return { chapterId, page: clampPage(page, findChapter(bookId, chapterId)) };
};

const withRecord = (state, bookId, changes) => {
  const record = { done: [], ...recordOf(state, bookId), ...changes };
  return {
    ...state,
    library: {
      ...state.library,
      lastBookId: bookId,
      books: { ...state.library.books, [bookId]: record },
    },
  };
};

export const checkChapter = (state, bookId, chapterId) => {
  const chapter = findChapter(bookId, chapterId);
  if (chapter === null) return failure(FailureReason.NOT_USABLE);
  if (isChapterDone(state, bookId, chapterId) || hasLearned(state, chapter.lessonId)) {
    return { ok: true };
  }
  return checkLesson(state, findMissingLesson(state, chapter.lessonId));
};

export const openChapter = (state, bookId, chapterId) => {
  const check = checkChapter(state, bookId, chapterId);
  if (!check.ok) return check;
  const bookmark = bookmarkOf(state, bookId);
  const page = bookmark.chapterId === chapterId ? bookmark.page : FIRST_PAGE;
  return { ok: true, page, state: withRecord(state, bookId, { chapterId, page }) };
};

const isAt = (state, bookId, chapterId) =>
  recordOf(state, bookId) !== null && bookmarkOf(state, bookId).chapterId === chapterId;

export const turnPage = (state, { bookId, chapterId, page }) => {
  const chapter = findChapter(bookId, chapterId);
  if (chapter === null || !isAt(state, bookId, chapterId)) return failure(FailureReason.NOT_USABLE);
  const isNeighbor = Math.abs(page - bookmarkOf(state, bookId).page) === 1;
  if (!isNeighbor || page < FIRST_PAGE || page >= chapter.pages) {
    return failure(FailureReason.NOT_USABLE);
  }
  return { ok: true, page, state: withRecord(state, bookId, { chapterId, page }) };
};

const moveBookmark = (bookId, chapterId) => ({
  chapterId: findChapterAfter(bookId, chapterId)?.chapterId ?? BOOKS[bookId].chapters[0].chapterId,
  page: FIRST_PAGE,
});

export const finishChapter = (state, { bookId, chapterId }) => {
  const chapter = findChapter(bookId, chapterId);
  if (chapter === null || !isAt(state, bookId, chapterId)) return failure(FailureReason.NOT_USABLE);
  if (bookmarkOf(state, bookId).page !== chapter.pages - 1) return failure(FailureReason.NOT_USABLE);

  const { done } = recordOf(state, bookId);
  const read = withRecord(state, bookId, {
    ...moveBookmark(bookId, chapterId),
    done: done.includes(chapterId) ? done : [...done, chapterId],
  });
  const learned = learn(read, chapter.lessonId);
  return {
    ok: true,
    lessonId: chapter.lessonId,
    isNew: learned !== read,
    state: learned,
  };
};
