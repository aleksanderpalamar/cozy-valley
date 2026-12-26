import { findNote } from '../domain/journal/journal.js';
import { CASES } from '../domain/lore/inquiries/cases.js';
import { REGIONS } from '../domain/regions.js';
import { describeMoment, describeReference } from './describeReference.js';
import { CATEGORY_NAMES, Category, findEntry } from './entries.js';
import { BlockKind, JournalAction, JournalPage, goBack, openPage, option } from './journalPages.js';
import { NOTE_KIND_NAMES } from './listPage.js';

const QUOTED = Object.freeze([Category.ACCOUNT, Category.TALE, Category.RECORD, Category.BOOK]);
const LONGEST_QUOTE = 280;

const quote = ({ category, text, context }) => {
  if (!QUOTED.includes(category)) return '';
  const excerpt = text.length > LONGEST_QUOTE ? `${text.slice(0, LONGEST_QUOTE)}…` : text;
  return `${context}: “${excerpt}”\n\n`;
};

const describeCard = ({ category, title, text, context, regionId, sketches, isStack }) => ({
  kind: BlockKind.CARD,
  badge: CATEGORY_NAMES[category],
  title,
  text,
  sketches,
  isStack,
  footnote: [context, regionId && REGIONS[regionId].name].filter(Boolean).join(' · '),
});

export const describeEntry = (state, { entryId }) => {
  const entry = findEntry(state, entryId);
  if (entry === null) return null;
  const draft = { title: entry.title, text: quote(entry), caseId: entry.caseId, refs: entry.refs };
  const write = option('Anotar sobre isto', JournalAction.WRITE, { draft });
  return { title: entry.title, text: null, blocks: [describeCard(entry)], options: [write, goBack()] };
};

const describeNoteCard = (state, { title, text, kind, caseId, refs, day, minutes }) => ({
  kind: BlockKind.CARD,
  badge: NOTE_KIND_NAMES[kind],
  title: title || 'Sem título',
  text,
  sketches: [],
  isStack: false,
  refs: refs.map((reference) => describeReference(state, reference)),
  footnote: [describeMoment(state, { day, minutes }), caseId && CASES[caseId].title].filter(Boolean).join(' · '),
});

export const describeNote = (state, { noteId }) => {
  const note = findNote(state, noteId);
  if (note === null) return null;
  return {
    title: 'Anotação',
    text: null,
    blocks: [describeNoteCard(state, note)],
    options: [
      option('Editar', JournalAction.WRITE, { draft: note }),
      option('Subir na lista', JournalAction.MOVE, { noteId, step: -1 }),
      option('Descer na lista', JournalAction.MOVE, { noteId, step: 1 }),
      openPage('Apagar', { page: JournalPage.REMOVE, noteId }),
      goBack(),
    ],
  };
};

export const describeRemoval = (state, { noteId }) => {
  const note = findNote(state, noteId);
  if (note === null) return null;
  return {
    title: 'Apagar esta anotação?',
    text: 'Ela sai do diário de vez. As pistas e os relatos continuam guardados.',
    blocks: [describeNoteCard(state, note)],
    options: [goBack('Manter a anotação'), option('Apagar', JournalAction.REMOVE, { noteId })],
  };
};
