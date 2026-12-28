import { StructureKind } from '../structures.js';
import { LessonId, Practice } from './libraryIds.js';

const NONE = Object.freeze([]);

const lesson = ({ requires = NONE, practices = NONE, structures = NONE } = {}) =>
  Object.freeze({
    requires: Object.freeze(requires),
    practices: Object.freeze(practices),
    structures: Object.freeze(structures),
  });

const PRACTICAL_LESSONS = Object.freeze({
  [LessonId.FISHING_BASICS]: lesson({ practices: [Practice.FISHING] }),
  [LessonId.BUILDING_BASICS]: lesson(),
  [LessonId.SIMPLE_STRUCTURES]: lesson({
    requires: [LessonId.BUILDING_BASICS],
    structures: [StructureKind.FENCE, StructureKind.GATE],
  }),
  [LessonId.STORAGE]: lesson({
    requires: [LessonId.BUILDING_BASICS],
    structures: [StructureKind.CHEST],
  }),
  [LessonId.RURAL_BUILDINGS]: lesson({
    requires: [LessonId.BUILDING_BASICS, LessonId.SIMPLE_STRUCTURES],
    structures: [StructureKind.SHED, StructureKind.COOP],
  }),
  [LessonId.STONE_CRAFT]: lesson({
    requires: [LessonId.BUILDING_BASICS],
    structures: [StructureKind.IRON_LAMP, StructureKind.CRYSTAL_BED, StructureKind.SUNDIAL],
  }),
  [LessonId.MINERALS]: lesson(),
  [LessonId.CRYSTALS]: lesson({ requires: [LessonId.MINERALS] }),
  [LessonId.METAL_VEINS]: lesson({ requires: [LessonId.MINERALS] }),
});

const OPEN_LESSON = lesson();

export const LESSONS = Object.freeze({
  ...Object.fromEntries(Object.values(LessonId).map((lessonId) => [lessonId, OPEN_LESSON])),
  ...PRACTICAL_LESSONS,
});

export const isPractical = (lessonId) => lessonId in PRACTICAL_LESSONS;

const findLesson = (matches) =>
  Object.keys(LESSONS).find((lessonId) => matches(LESSONS[lessonId])) ?? null;

export const lessonForStructure = (kind) =>
  findLesson(({ structures }) => structures.includes(kind));

export const lessonForPractice = (practice) =>
  findLesson(({ practices }) => practices.includes(practice));
