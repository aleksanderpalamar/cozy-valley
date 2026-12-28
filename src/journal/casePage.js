import { PuzzleStatus, resolvePuzzleStatus } from '../domain/inquiry/casework.js';
import { endingOf, isFinished, isReadyToConclude } from '../domain/inquiry/inquiry.js';
import { NoteKind } from '../domain/journal/noteText.js';
import { CASES, PUZZLES } from '../domain/lore/inquiries/cases.js';
import { NPCS } from '../domain/npcs.js';
import { CATEGORY_NAMES, listEntries } from './entries.js';
import { BlockKind, JournalAction, JournalPage, goBack, openPage, option } from './journalPages.js';
import { NOTE_KIND_NAMES } from './listPage.js';

const QUESTIONS = 'Perguntas';
const PUZZLE_NOTES = Object.freeze({
  [PuzzleStatus.OPEN]: 'Dá para tentar',
  [PuzzleStatus.SOLVED]: 'Respondida',
});

const describePuzzle = (state, puzzleId) => {
  const { prompt, family } = PUZZLES[puzzleId];
  const status = resolvePuzzleStatus(state, puzzleId);
  if (status === PuzzleStatus.WAITING) {
    return {
      ...option('Uma pergunta que você ainda vai descobrir', JournalAction.LEAD, {
        section: QUESTIONS,
        detail: `${family} · faltam pistas`,
      }),
      isAvailable: false,
    };
  }
  return openPage(prompt, { page: JournalPage.PUZZLE, puzzleId }, {
    section: QUESTIONS,
    detail: `${family} · ${PUZZLE_NOTES[status]}`,
  });
};

const describeEntry = ({ entryId, title, category, sketches, isStack }) =>
  openPage(title, { page: JournalPage.ENTRY, entryId }, {
    section: 'O que você juntou',
    detail: CATEGORY_NAMES[category],
    sketches,
    isStack,
  });

const listNotes = ({ journal }, caseId) =>
  journal.notes
    .filter((note) => note.caseId === caseId)
    .map(({ noteId, title, kind }) =>
      openPage(title || 'Sem título', { page: JournalPage.NOTE, noteId }, {
        section: 'Suas anotações',
        detail: NOTE_KIND_NAMES[kind],
      }),
    );

const describeOutcome = (state, caseId) => {
  const { epilogue, endings, confidantId } = CASES[caseId];
  if (isFinished(state, caseId)) {
    return [
      { kind: BlockKind.SOLVED, title: 'O que se descobriu', text: epilogue },
      { kind: BlockKind.TEXT, text: `O que você escolheu: ${endings[endingOf(state, caseId)].label.toLocaleLowerCase('pt-BR')}.` },
    ];
  }
  if (!isReadyToConclude(state, caseId)) return [];
  return [{
    kind: BlockKind.SOLVED,
    title: 'Tudo respondido',
    text: `${NPCS[confidantId].name} vai querer ouvir. O que contar, e como, é com você.`,
  }];
};

export const describeCase = (state, { caseId }) => {
  const { title, goal, puzzles } = CASES[caseId];
  const draft = { caseId, kind: NoteKind.HYPOTHESIS };
  const isOpen = !isFinished(state, caseId) && !isReadyToConclude(state, caseId);
  return {
    title,
    text: goal,
    blocks: describeOutcome(state, caseId),
    options: [
      ...Object.keys(puzzles).map((puzzleId) => describePuzzle(state, puzzleId)),
      ...listEntries(state).filter((entry) => entry.caseId === caseId).map(describeEntry),
      ...listNotes(state, caseId),
      option('Escrever uma hipótese', JournalAction.WRITE, { section: 'E agora?', draft }),
      ...(isOpen ? [option('Por onde continuar?', JournalAction.LEAD, { section: 'E agora?' })] : []),
      { ...goBack(), section: 'E agora?' },
    ],
  };
};
