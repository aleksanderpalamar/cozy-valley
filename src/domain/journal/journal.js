import { FailureReason, failure } from '../failureReason.js';
import { NOTE_LIMITS, NoteKind, cleanLine, cleanText } from './noteText.js';
import { RefKind, isReference, isSameReference } from './references.js';

export const createJournal = () => ({ lastNoteId: 0, notes: [] });

const withJournal = (state, changes) => ({ ...state, journal: { ...state.journal, ...changes } });

export const findNote = ({ journal }, noteId) =>
  journal.notes.find((note) => note.noteId === noteId) ?? null;

export const createDraft = (details = {}) => ({
  noteId: null,
  title: '',
  text: '',
  kind: NoteKind.OBSERVED,
  caseId: null,
  refs: [],
  ...details,
});

const cleanDraft = ({ title, text, kind, caseId, refs }) => ({
  title: cleanLine(title, NOTE_LIMITS.title),
  text: cleanText(text, NOTE_LIMITS.text),
  kind,
  caseId,
  refs: refs.filter(isReference).slice(0, NOTE_LIMITS.refs),
});

export const isBlank = ({ title, text, refs }) =>
  cleanLine(title, NOTE_LIMITS.title) === '' &&
  cleanText(text, NOTE_LIMITS.text) === '' &&
  refs.length === 0;

const addNote = (state, content) => {
  const { lastNoteId, notes } = state.journal;
  if (notes.length === NOTE_LIMITS.notes) return failure(FailureReason.JOURNAL_FULL);
  const noteId = lastNoteId + 1;
  const { day, minutes } = state.clock;
  const note = { noteId, ...content, day, minutes: Math.floor(minutes) };
  return { ok: true, noteId, state: withJournal(state, { lastNoteId: noteId, notes: [note, ...notes] }) };
};

const replaceNote = (state, noteId, content) => ({
  ok: true,
  noteId,
  state: withJournal(state, {
    notes: state.journal.notes.map((note) => (note.noteId === noteId ? { ...note, ...content } : note)),
  }),
});

export const saveNote = (state, draft) => {
  if (isBlank(draft)) return failure(FailureReason.NOTE_EMPTY);
  const content = cleanDraft(draft);
  return findNote(state, draft.noteId) === null
    ? addNote(state, content)
    : replaceNote(state, draft.noteId, content);
};

export const removeNote = (state, noteId) =>
  findNote(state, noteId) === null
    ? state
    : withJournal(state, { notes: state.journal.notes.filter((note) => note.noteId !== noteId) });

export const moveNote = (state, noteId, step) => {
  const { notes } = state.journal;
  const from = notes.findIndex((note) => note.noteId === noteId);
  const to = from + step;
  if (from === -1 || notes[to] === undefined) return state;
  return withJournal(state, { notes: notes.with(to, notes[from]).with(from, notes[to]) });
};

export const addReference = (draft, reference) => {
  const isRepeated =
    reference.kind !== RefKind.SKETCH && draft.refs.some((ref) => isSameReference(ref, reference));
  if (isRepeated || !isReference(reference) || draft.refs.length === NOTE_LIMITS.refs) return draft;
  return { ...draft, refs: [...draft.refs, reference] };
};

export const dropReference = (draft, index) => ({ ...draft, refs: draft.refs.toSpliced(index, 1) });
