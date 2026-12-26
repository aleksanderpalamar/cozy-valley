import { hasEvidence } from '../domain/inquiry/casework.js';
import { isStarted } from '../domain/inquiry/inquiry.js';
import { NOTE_LIMITS, NoteKind, cleanLine, cleanText } from '../domain/journal/noteText.js';
import { isBlank } from '../domain/journal/journal.js';
import { RefKind, isReference } from '../domain/journal/references.js';
import { CASES } from '../domain/lore/inquiries/cases.js';
import { DAY_MINUTES } from '../domain/time/timeConfig.js';
import { isCount, isKnown, isRecord } from './schemaChecks.js';

const isCaseLink = (caseId) =>
  caseId === null || (typeof caseId === 'string' && Object.hasOwn(CASES, caseId));

const isReferenceList = (refs) =>
  Array.isArray(refs) && refs.length <= NOTE_LIMITS.refs && refs.every(isReference);

const isNote = (note) =>
  isRecord(note) &&
  isCount(note.noteId) &&
  note.noteId >= 1 &&
  note.title === cleanLine(note.title, NOTE_LIMITS.title) &&
  note.text === cleanText(note.text, NOTE_LIMITS.text) &&
  isKnown(NoteKind, note.kind) &&
  isCaseLink(note.caseId) &&
  isReferenceList(note.refs) &&
  isCount(note.day) &&
  note.day >= 1 &&
  isCount(note.minutes) &&
  note.minutes < DAY_MINUTES &&
  !isBlank(note);

export const isJournal = (journal) =>
  isRecord(journal) &&
  isCount(journal.lastNoteId) &&
  Array.isArray(journal.notes) &&
  journal.notes.length <= NOTE_LIMITS.notes &&
  journal.notes.every(isNote) &&
  new Set(journal.notes.map(({ noteId }) => noteId)).size === journal.notes.length;

const isReferenceKnown = (data) => (reference) =>
  reference.kind !== RefKind.EVIDENCE || hasEvidence(data, reference.id);

export const isJournalCoherent = (data) =>
  data.journal.notes.every(
    ({ noteId, day, caseId, refs }) =>
      noteId <= data.journal.lastNoteId &&
      day <= data.clock.day &&
      (caseId === null || isStarted(data, caseId)) &&
      refs.every(isReferenceKnown(data)),
  );
