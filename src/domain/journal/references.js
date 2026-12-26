import { SketchId } from '../inquiry/inquiryIds.js';
import { findChapter } from '../library/books.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import { RegionId } from '../regionIds.js';
import { DAY_MINUTES } from '../time/timeConfig.js';

export const RefKind = Object.freeze({
  EVIDENCE: 'evidence',
  REGION: 'region',
  SKETCH: 'sketch',
  MOMENT: 'moment',
  CHAPTER: 'chapter',
});

const isWithin = (value, lowest, limit) =>
  Number.isSafeInteger(value) && value >= lowest && value < limit;

const CHECKS = Object.freeze({
  [RefKind.EVIDENCE]: ({ id }) => typeof id === 'string' && Object.hasOwn(EVIDENCE, id),
  [RefKind.REGION]: ({ id }) => Object.values(RegionId).includes(id),
  [RefKind.SKETCH]: ({ id }) => Object.values(SketchId).includes(id),
  [RefKind.MOMENT]: ({ day, minutes }) => isWithin(day, 1, Infinity) && isWithin(minutes, 0, DAY_MINUTES),
  [RefKind.CHAPTER]: ({ bookId, chapterId }) =>
    typeof bookId === 'string' && typeof chapterId === 'string' && findChapter(bookId, chapterId) !== null,
});

export const isReference = (reference) =>
  typeof reference === 'object' &&
  reference !== null &&
  typeof reference.kind === 'string' &&
  Object.hasOwn(CHECKS, reference.kind) &&
  CHECKS[reference.kind](reference);

const keyOf = ({ kind, id, day, minutes, bookId, chapterId }) =>
  [kind, id, day, minutes, bookId, chapterId].join('|');

export const isSameReference = (first, second) => keyOf(first) === keyOf(second);
