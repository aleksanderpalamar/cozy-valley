import { addReference, createDraft, dropReference, isBlank, saveNote } from '../domain/journal/journal.js';
import { JournalPage } from './journalPages.js';

export const createNoteDesk = ({ store, current, change, push, back, refuse }) => {
  const isEditing = () => current()?.page === JournalPage.EDIT;

  const commit = () => {
    const { draft } = current();
    const result = saveNote(store.state, draft);
    if (!result.ok) return result;
    store.update({ journal: result.state.journal });
    return result;
  };

  const isUntouched = () => {
    const { draft, original } = current();
    return draft === original || isBlank(draft);
  };

  const keepOpen = () => {
    if (!isEditing() || isUntouched()) return true;
    const before = current().before ?? store.state.journal;
    const result = commit();
    if (!result.ok) return false;
    const draft = { ...current().draft, noteId: result.noteId };
    Object.assign(current(), { draft, original: draft, before });
    return true;
  };

  return {
    keepOpen,
    keep() {
      if (!isEditing() || isUntouched()) return true;
      const result = commit();
      if (!result.ok) refuse(result.reason);
      return result.ok;
    },
    write(details) {
      const draft = createDraft(details);
      push({ page: JournalPage.EDIT, draft, original: draft });
    },
    draft(changes) {
      if (isEditing()) Object.assign(current(), { draft: { ...current().draft, ...changes } });
    },
    addReference(reference) {
      if (isEditing()) change({ draft: addReference(current().draft, reference) });
    },
    dropReference(index) {
      if (isEditing()) change({ draft: dropReference(current().draft, index) });
    },
    save() {
      if (!isEditing()) return;
      const result = commit();
      if (result.ok) back('Anotação salva.');
      else refuse(result.reason);
    },
    discard() {
      if (!isEditing()) return;
      const { before } = current();
      if (before) store.update({ journal: before });
      back();
    },
  };
};
