import { hasLearned } from '../domain/library/learning.js';
import { LESSONS } from '../domain/library/lessons.js';
import { LessonId } from '../domain/library/libraryIds.js';
import { sourceOf } from '../domain/library/books.js';
import { ItemId } from '../domain/items.js';
import { OPENING_HOURS } from '../domain/openingHours.js';
import { RegionId } from '../domain/regionIds.js';
import { formatTime } from '../domain/time/clock.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { BOOK_TEXTS } from './bookCatalog.js';
import { joinWords } from './wording.js';

export const LESSON_MESSAGE_MS = 6500;

const TOOL_LESSONS = Object.freeze({
  [ItemId.FISHING_ROD]: LessonId.FISHING_BASICS,
  [ItemId.HAMMER]: LessonId.BUILDING_BASICS,
  [ItemId.DIVING_MASK]: LessonId.DIVING_BASICS,
  [ItemId.DIVING_SUIT]: LessonId.DIVING_GEAR,
  [ItemId.FINS]: LessonId.DIVING_BASICS,
  [ItemId.AIR_TANK]: LessonId.DIVING_GEAR,
  [ItemId.SEA_LANTERN]: LessonId.DIVING_GEAR,
});

const nameChapters = (numbers) =>
  `${numbers.length > 1 ? 'capítulos' : 'capítulo'} ${joinWords(numbers)}`;

const listMissing = (state, lessonId) =>
  [...LESSONS[lessonId].requires, lessonId].filter((required) => !hasLearned(state, required));

export const describeSource = (lessonId) => {
  const { bookId, number } = sourceOf(lessonId);
  return `“${BOOK_TEXTS[bookId].title}”, ${nameChapters([number])}`;
};

const nameReading = (state, lessonId) => {
  const { bookId } = sourceOf(lessonId);
  const numbers = listMissing(state, lessonId).map((missing) => sourceOf(missing).number);
  return `“${BOOK_TEXTS[bookId].title}”, ${nameChapters(numbers)}`;
};

export const describeMissingLesson = (state, lessonId = null) =>
  lessonId === null || hasLearned(state, lessonId)
    ? null
    : `Leia antes na biblioteca: ${nameReading(state, lessonId)}`;

export const describeToolLesson = (state, itemId) =>
  describeMissingLesson(state, TOOL_LESSONS[itemId]);

export const describeLibraryHours = () => {
  const { opensAt, closesAt } = OPENING_HOURS[RegionId.LIBRARY];
  return `das ${formatTime(opensAt)} às ${formatTime(closesAt)}`;
};

export const describeFailure = (state, { reason, lessonId = null }) =>
  lessonId === null
    ? FAILURE_MESSAGES[reason]
    : `Isso se aprende lendo ${nameReading(state, lessonId)}. A biblioteca da vila abre ${describeLibraryHours()}.`;
