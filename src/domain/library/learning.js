import { FailureReason, failure } from '../failureReason.js';
import { LESSONS, lessonForFurniture, lessonForPractice, lessonForStructure } from './lessons.js';

const NOTHING_NEEDED = Object.freeze({ ok: true });

export const hasLearned = ({ library }, lessonId) => library.lessons.includes(lessonId);

export const checkLesson = (state, lessonId) =>
  lessonId === null || hasLearned(state, lessonId)
    ? NOTHING_NEEDED
    : { ...failure(FailureReason.NEEDS_LESSON), lessonId };

export const checkStructureLesson = (state, kind) => checkLesson(state, lessonForStructure(kind));

export const checkFurnitureLesson = (state, kind) => checkLesson(state, lessonForFurniture(kind));

export const checkPractice = (state, practice) => checkLesson(state, lessonForPractice(practice));

export const findMissingLesson = (state, lessonId) =>
  LESSONS[lessonId].requires.find((required) => !hasLearned(state, required)) ?? null;

export const learn = (state, lessonId) =>
  hasLearned(state, lessonId)
    ? state
    : {
        ...state,
        library: { ...state.library, lessons: [...state.library.lessons, lessonId] },
      };
