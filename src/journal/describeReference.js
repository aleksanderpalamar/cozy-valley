import { listEvidence } from '../domain/inquiry/casework.js';
import { RefKind } from '../domain/journal/references.js';
import { BOOKS } from '../domain/library/books.js';
import { hasLearned } from '../domain/library/learning.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { REGIONS } from '../domain/regions.js';
import { describeDate } from '../domain/time/calendar.js';
import { formatTime } from '../domain/time/clock.js';
import { BOOK_TEXTS, chapterTextOf } from '../library/bookCatalog.js';
import { SKETCH_NAMES } from './sketchNames.js';

export const describeMoment = ({ calendar }, { day, minutes }) =>
  `${describeDate(calendar, day)}, ${formatTime(minutes)}`;

export const describeReference = (state, reference) => {
  switch (reference.kind) {
    case RefKind.EVIDENCE:
      return { label: `Pista: ${EVIDENCE[reference.id].title}`, sketches: [] };
    case RefKind.REGION:
      return { label: `Lugar: ${REGIONS[reference.id].name}`, sketches: [] };
    case RefKind.SKETCH:
      return { label: SKETCH_NAMES[reference.id], sketches: [reference.id] };
    case RefKind.MOMENT:
      return { label: describeMoment(state, reference), sketches: [] };
    default: {
      const { bookId, chapterId } = reference;
      return { label: `Livro: ${BOOK_TEXTS[bookId].title}, “${chapterTextOf(bookId, chapterId).title}”`, sketches: [] };
    }
  }
};

const listSketches = (evidenceIds) => [...new Set(evidenceIds.flatMap((id) => EVIDENCE[id].sketches))];

const listChapters = (state) =>
  Object.entries(BOOKS).flatMap(([bookId, { chapters }]) =>
    chapters
      .filter(({ lessonId }) => hasLearned(state, lessonId))
      .map(({ chapterId }) => ({ kind: RefKind.CHAPTER, bookId, chapterId })),
  );

export const listReferenceGroups = (state) => {
  const evidenceIds = listEvidence(state);
  const { day, minutes } = state.clock;
  const groups = {
    Símbolos: listSketches(evidenceIds).map((id) => ({ kind: RefKind.SKETCH, id })),
    Pistas: evidenceIds.map((id) => ({ kind: RefKind.EVIDENCE, id })),
    Lugares: state.exploration.visited.map((id) => ({ kind: RefKind.REGION, id })),
    'Data e hora': [{ kind: RefKind.MOMENT, day, minutes: Math.floor(minutes) }],
    'Páginas de livros': listChapters(state),
  };
  return Object.entries(groups)
    .filter(([, references]) => references.length > 0)
    .map(([name, references]) => ({
      name,
      choices: references.map((reference) => ({ reference, label: describeReference(state, reference).label })),
    }));
};
