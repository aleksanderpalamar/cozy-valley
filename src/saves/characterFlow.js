import { describeRevision } from '../creation/creationMessages.js';
import { createDraft } from '../creation/draft.js';
import { reviseProtagonist } from '../domain/acquaintance.js';
import { SaveChoice } from './saveMessages.js';

export const createCharacterFlow = ({ store, dialog }) => ({
  async revise() {
    const draft = createDraft(store.state.protagonist);
    const choice = await dialog.askLook(describeRevision(draft));
    if (choice !== SaveChoice.START || draft.protagonist === null) return;
    store.update(reviseProtagonist(store.state, draft.protagonist));
  },
});
