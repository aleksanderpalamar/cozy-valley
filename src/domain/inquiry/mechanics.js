import { Mechanic } from './inquiryIds.js';

export const CountStep = Object.freeze({ LESS: 'less', MORE: 'more' });

const isKnown = (catalog, key) => typeof key === 'string' && Object.hasOwn(catalog, key);

const isSelection = ({ pieces, size }, answer) =>
  Array.isArray(answer) &&
  answer.length <= size &&
  answer.every((pieceId) => isKnown(pieces, pieceId)) &&
  new Set(answer).size === answer.length;

const togglePiece = ({ pieces, size }, answer, pieceId) => {
  if (answer.includes(pieceId)) return answer.filter((chosen) => chosen !== pieceId);
  if (!isKnown(pieces, pieceId) || answer.length === size) return answer;
  return [...answer, pieceId];
};

const isFull = ({ size }, answer) => answer.length === size;

const isSameList = (first, second) =>
  first.length === second.length && first.every((entry, index) => entry === second[index]);

const selection = (isSame) =>
  Object.freeze({
    empty: () => [],
    press: togglePiece,
    isAnswer: isSelection,
    isComplete: isFull,
    isRight: (puzzle, answer) => puzzle.solutions.some((solution) => isSame(solution, answer)),
  });

const cyclePiece = ({ slots, pieces }, answer, slotId, step) => {
  if (!isKnown(slots, slotId)) return answer;
  const cycle = [null, ...Object.keys(pieces)];
  const current = cycle.indexOf(answer[slotId] ?? null);
  const pieceId = cycle[(current + step + cycle.length) % cycle.length];
  const { [slotId]: _, ...others } = answer;
  return pieceId === null ? others : { ...others, [slotId]: pieceId };
};

const isMatching = ({ slots, pieces }, answer) =>
  typeof answer === 'object' &&
  answer !== null &&
  !Array.isArray(answer) &&
  Object.entries(answer).every(([slotId, pieceId]) => isKnown(slots, slotId) && isKnown(pieces, pieceId));

const COUNT_CHANGES = Object.freeze({ [CountStep.LESS]: -1, [CountStep.MORE]: 1 });

export const MECHANICS = Object.freeze({
  [Mechanic.ORDER]: selection(isSameList),
  [Mechanic.PICK]: selection((solution, answer) => isSameList(solution.toSorted(), answer.toSorted())),
  [Mechanic.MATCH]: Object.freeze({
    empty: () => ({}),
    press: cyclePiece,
    isAnswer: isMatching,
    isComplete: ({ slots }, answer) => Object.keys(slots).every((slotId) => slotId in answer),
    isRight: ({ accepts }, answer) =>
      Object.entries(accepts).every(([slotId, pieceIds]) => pieceIds.includes(answer[slotId])),
  }),
  [Mechanic.COUNT]: Object.freeze({
    empty: ({ lowest }) => lowest,
    press: ({ lowest, highest }, answer, key) =>
      Math.min(highest, Math.max(lowest, answer + (COUNT_CHANGES[key] ?? 0))),
    isAnswer: ({ lowest, highest }, answer) =>
      Number.isSafeInteger(answer) && answer >= lowest && answer <= highest,
    isComplete: () => true,
    isRight: ({ accepts }, answer) => accepts.includes(answer),
  }),
});

export const pressPiece = (puzzle, answer, key, step = 1) =>
  MECHANICS[puzzle.mechanic].press(puzzle, answer, key, step);
