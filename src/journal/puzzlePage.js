import { countHints, isSolved } from '../domain/inquiry/inquiry.js';
import { hasEvidence, lastAnswerOf } from '../domain/inquiry/casework.js';
import { Mechanic } from '../domain/inquiry/inquiryIds.js';
import { CountStep } from '../domain/inquiry/mechanics.js';
import { PUZZLES } from '../domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { listEntries } from './entries.js';
import { BlockKind, JournalAction, JournalPage, goBack, openPage, option } from './journalPages.js';

const ANSWER_SECTION = 'Sua resposta';
const COMPARING_HINT = 2;
const EMPTY_SLOT = 'Toque para escolher';
const HOW_TO = Object.freeze({
  [Mechanic.ORDER]: 'Toque nas peças na ordem que fizer sentido. Tocar de novo tira a peça.',
  [Mechanic.PICK]: 'Toque para marcar ou desmarcar.',
  [Mechanic.MATCH]: 'Toque em cada linha para trocar a resposta dela.',
  [Mechanic.COUNT]: 'Aumente ou diminua até o número que fizer sentido.',
});

const press = (label, key, details) => option(label, JournalAction.PRESS, { key, section: ANSWER_SECTION, ...details });

const listPieces = (markOf) => ({ pieces, pieceSketches }, answer) =>
  Object.entries(pieces).map(([pieceId, label]) =>
    press(label, pieceId, {
      sketches: pieceSketches[pieceId],
      mark: answer.includes(pieceId) ? markOf(answer, pieceId) : ' ',
      isChosen: answer.includes(pieceId),
    }),
  );

const CONTROLS = Object.freeze({
  [Mechanic.ORDER]: listPieces((answer, pieceId) => `${answer.indexOf(pieceId) + 1}º`),
  [Mechanic.PICK]: listPieces(() => '✔'),
  [Mechanic.MATCH]: ({ slots, pieces, slotSketches }, answer) =>
    Object.entries(slots).map(([slotId, label]) =>
      press(label, slotId, {
        sketches: slotSketches[slotId],
        detail: pieces[answer[slotId]] ?? EMPTY_SLOT,
        isChosen: slotId in answer,
      }),
    ),
  [Mechanic.COUNT]: () => [press('Diminuir', CountStep.LESS), press('Aumentar', CountStep.MORE)],
});

const describeAnswer = ({ mechanic, pieces, size, unit }, answer) => {
  switch (mechanic) {
    case Mechanic.COUNT:
      return [{ kind: BlockKind.ANSWER, text: `${answer} ${unit}` }];
    case Mechanic.ORDER: {
      const places = Array.from({ length: size }, (_, index) => pieces[answer[index]] ?? '…');
      return [{ kind: BlockKind.ANSWER, text: places.join(' → ') }];
    }
    default:
      return [];
  }
};

const findComparison = (state, { needs }) => {
  const found = needs.flatMap(({ evidenceIds }) => evidenceIds).filter((id) => hasEvidence(state, id));
  const first = found.find((id) => EVIDENCE[id].relatedIds.some((relatedId) => found.includes(relatedId)));
  if (first === undefined) return null;
  const second = EVIDENCE[first].relatedIds.find((relatedId) => found.includes(relatedId));
  return `Vale pôr lado a lado: “${EVIDENCE[first].title}” e “${EVIDENCE[second].title}”.`;
};

const describeHints = (state, puzzleId) => {
  const puzzle = PUZZLES[puzzleId];
  const count = countHints(state, puzzleId);
  const comparison = count >= COMPARING_HINT ? findComparison(state, puzzle) : null;
  return [...puzzle.hints.slice(0, count), ...(comparison ? [comparison] : [])].map((text) => ({
    kind: BlockKind.HINT,
    text,
  }));
};

const listMoves = (state, puzzleId) => {
  const { hints } = PUZZLES[puzzleId];
  const count = countHints(state, puzzleId);
  const hint = count < hints.length ? [option(`Pedir uma dica (${count} de ${hints.length})`, JournalAction.HINT)] : [];
  return [option('Conferir', JournalAction.CHECK), option('Limpar', JournalAction.CLEAR), ...hint, goBack()].map(
    (move) => ({ ...move, section: 'Quando quiser' }),
  );
};

const listEvidenceToReview = (state, caseId) =>
  listEntries(state)
    .filter((entry) => entry.caseId === caseId)
    .map(({ entryId, title, sketches, isStack }) =>
      openPage(title, { page: JournalPage.ENTRY, entryId }, { section: 'Rever o que você juntou', sketches, isStack }),
    );

export const describePuzzle = (state, { puzzleId, answer }) => {
  const puzzle = PUZZLES[puzzleId];
  if (isSolved(state, puzzleId)) {
    return {
      title: puzzle.prompt,
      text: null,
      blocks: [
        { kind: BlockKind.SOLVED, title: 'O que você concluiu', text: puzzle.solved },
        ...describeAnswer(puzzle, lastAnswerOf(state, puzzleId)),
      ],
      options: [goBack()],
    };
  }
  return {
    title: puzzle.prompt,
    text: HOW_TO[puzzle.mechanic],
    blocks: [...describeAnswer(puzzle, answer), ...describeHints(state, puzzleId)],
    options: [
      ...CONTROLS[puzzle.mechanic](puzzle, answer),
      ...listMoves(state, puzzleId),
      ...listEvidenceToReview(state, puzzle.caseId),
    ],
  };
};
