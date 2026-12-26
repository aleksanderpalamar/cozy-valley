import { NOTE_LIMITS, NoteKind } from '../domain/journal/noteText.js';
import { isStarted } from '../domain/inquiry/inquiry.js';
import { CASES } from '../domain/lore/inquiries/cases.js';
import { describeReference, listReferenceGroups } from './describeReference.js';
import { NOTE_KIND_NAMES } from './listPage.js';

export const describeEditor = (state, { draft }) => ({
  title: draft.noteId === null ? 'Nova anotação' : 'Editar anotação',
  text: 'Ao fechar, a anotação fica salva.',
  options: [],
  form: {
    draft,
    limits: NOTE_LIMITS,
    kinds: Object.values(NoteKind).map((id) => ({ id, name: NOTE_KIND_NAMES[id] })),
    cases: Object.keys(CASES)
      .filter((caseId) => isStarted(state, caseId))
      .map((id) => ({ id, name: CASES[id].title })),
    refs: draft.refs.map((reference) => describeReference(state, reference)),
    referenceGroups: draft.refs.length < NOTE_LIMITS.refs ? listReferenceGroups(state) : [],
  },
});
