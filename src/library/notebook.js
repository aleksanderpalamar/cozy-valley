import { hasLearned } from '../domain/library/learning.js';
import { LESSONS, isPractical } from '../domain/library/lessons.js';
import { LESSON_CATALOG } from './lessonCatalog.js';
import { describeMissingLesson, describeSource } from './lessonGuide.js';

export const NotebookSection = Object.freeze({
  LEARNED: 'Caderno de conhecimentos',
  AHEAD: 'Para estudar quando quiser',
});

const describeLearned = (lessonId) => ({
  label: LESSON_CATALOG[lessonId].title,
  section: NotebookSection.LEARNED,
  detail: `${LESSON_CATALOG[lessonId].use} Fonte: ${describeSource(lessonId)}.`,
});

const describeAhead = (state, lessonId) => ({
  label: LESSON_CATALOG[lessonId].title,
  section: NotebookSection.AHEAD,
  detail: describeMissingLesson(state, lessonId),
  isAvailable: false,
});

export const listNotebook = (state) => {
  const lessonIds = Object.keys(LESSONS);
  const learned = lessonIds.filter((lessonId) => hasLearned(state, lessonId));
  const ahead = lessonIds.filter((id) => isPractical(id) && !hasLearned(state, id));
  return [...learned.map(describeLearned), ...ahead.map((id) => describeAhead(state, id))];
};
