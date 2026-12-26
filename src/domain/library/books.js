import { BookCategory, BookId, LessonId } from './libraryIds.js';

const chapter = (chapterId, pages, lessonId) => Object.freeze({ chapterId, pages, lessonId });

const book = (category, ...chapters) =>
  Object.freeze({ category, chapters: Object.freeze(chapters) });

const { FISHING, BUILDING, FARMING, NATURE, RESOURCES, MATH, PHILOSOPHY, HISTORY } = BookCategory;

export const BOOKS = Object.freeze({
  [BookId.FISHING]: book(
    FISHING,
    chapter('first-cast', 6, LessonId.FISHING_BASICS),
    chapter('waters-and-hours', 4, LessonId.FISH_HABITS),
  ),
  [BookId.BUILDING]: book(
    BUILDING,
    chapter('foundations', 4, LessonId.BUILDING_BASICS),
    chapter('fences-and-gates', 4, LessonId.SIMPLE_STRUCTURES),
    chapter('chests', 3, LessonId.STORAGE),
    chapter('shed-and-coop', 4, LessonId.RURAL_BUILDINGS),
  ),
  [BookId.SOIL]: book(
    FARMING,
    chapter('soil-and-water', 4, LessonId.SOIL_CARE),
    chapter('planting-seasons', 4, LessonId.HARVEST_TIMES),
  ),
  [BookId.ANIMALS]: book(FARMING, chapter('hens', 4, LessonId.ANIMAL_CARE)),
  [BookId.SEASONS]: book(
    NATURE,
    chapter('four-dresses', 5, LessonId.SEASON_SIGNS),
    chapter('reading-the-sky', 3, LessonId.SKY_SIGNS),
  ),
  [BookId.RESOURCES]: book(
    RESOURCES,
    chapter('tools-and-load', 4, LessonId.TOOL_CARE),
    chapter('food-and-rest', 3, LessonId.SELF_CARE),
  ),
  [BookId.YARD_MATH]: book(
    MATH,
    chapter('rows-and-groups', 4, LessonId.QUANTITIES),
    chapter('inside-and-around', 4, LessonId.SPACES),
  ),
  [BookId.COIN_MATH]: book(
    MATH,
    chapter('coins', 4, LessonId.BUDGETS),
    chapter('recipes', 3, LessonId.PROPORTIONS),
    chapter('clocks', 4, LessonId.TIME_SUMS),
  ),
  [BookId.TIME]: book(
    PHILOSOPHY,
    chapter('where-the-day-goes', 4, LessonId.ATTENTION),
    chapter('work-and-rest', 4, LessonId.WORK_AND_REST),
  ),
  [BookId.NEIGHBORS]: book(
    PHILOSOPHY,
    chapter('listen-and-ask', 4, LessonId.LISTENING),
    chapter('leave-and-return', 4, LessonId.MENDING),
  ),
  [BookId.VILLAGE]: book(
    HISTORY,
    chapter('around-the-fountain', 4, LessonId.VILLAGE_ROOTS),
    chapter('loan-card', 3, LessonId.LOAN_CARD),
  ),
  [BookId.VIVALDI]: book(
    HISTORY,
    chapter('red-priest', 3, LessonId.RED_PRIEST),
    chapter('listening', 4, LessonId.SEASON_MUSIC),
  ),
});

export const findChapter = (bookId, chapterId) =>
  Object.hasOwn(BOOKS, bookId)
    ? (BOOKS[bookId].chapters.find((candidate) => candidate.chapterId === chapterId) ?? null)
    : null;

export const findChapterAfter = (bookId, chapterId) => {
  const { chapters } = BOOKS[bookId];
  return chapters[chapters.findIndex((candidate) => candidate.chapterId === chapterId) + 1] ?? null;
};

export const sourceOf = (lessonId) => {
  const [bookId, { chapters }] = Object.entries(BOOKS).find(([, candidate]) =>
    candidate.chapters.some((entry) => entry.lessonId === lessonId),
  );
  const index = chapters.findIndex((entry) => entry.lessonId === lessonId);
  return { bookId, chapterId: chapters[index].chapterId, number: index + 1 };
};
