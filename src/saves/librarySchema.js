import { BOOKS, findChapter } from '../domain/library/books.js';
import { LESSONS } from '../domain/library/lessons.js';
import { isCount, isRecord } from './schemaChecks.js';

const isUnique = (values) => new Set(values).size === values.length;

const isUniqueList = (values, isKnownValue) =>
  Array.isArray(values) &&
  values.every((value) => typeof value === 'string' && isKnownValue(value)) &&
  isUnique(values);

const isRecordOf = ([bookId, record]) => {
  const isChapter = (chapterId) => findChapter(bookId, chapterId) !== null;
  return (
    Object.hasOwn(BOOKS, bookId) &&
    isRecord(record) &&
    isChapter(record.chapterId) &&
    isCount(record.page) &&
    isUniqueList(record.done, isChapter)
  );
};

export const isLibrary = (library) =>
  isRecord(library) &&
  isRecord(library.books) &&
  Object.entries(library.books).every(isRecordOf) &&
  isUniqueList(library.lessons, (lessonId) => Object.hasOwn(LESSONS, lessonId)) &&
  (library.lastBookId === null || Object.hasOwn(library.books, library.lastBookId));

export const isLibraryCoherent = ({ library }) => {
  const isLearned = (lessonId) => library.lessons.includes(lessonId);
  const finished = Object.entries(library.books).flatMap(([bookId, { done }]) =>
    done.map((chapterId) => findChapter(bookId, chapterId).lessonId),
  );
  return (
    finished.every(isLearned) &&
    library.lessons.every((lessonId) => LESSONS[lessonId].requires.every(isLearned))
  );
};
