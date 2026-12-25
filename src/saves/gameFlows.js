import { describeCreation } from '../creation/creationMessages.js';
import { createDraft } from '../creation/draft.js';
import { LoadStatus } from './loadResult.js';
import { describeRecovery } from './recoveryMessages.js';
import { SAVE_FAILURE, SaveChoice, describeRescue } from './saveMessages.js';
import { SlotPurpose, describeNewGameOver, describeSaveOver } from './slotMessages.js';

export const createGameFlows = ({ picker, session, dialog, backup, backups }) => {
  const isOccupied = ({ status }) => status !== LoadStatus.EMPTY;

  const acceptsRecovery = async ({ status, save, damaged }) => {
    if (status !== LoadStatus.RECOVERED || damaged === null) return true;
    const choice = await dialog.ask(describeRecovery(save));
    if (choice === SaveChoice.DOWNLOAD_RAW) backup.downloadRaw(damaged);
    return choice === SaveChoice.RECOVER;
  };

  const open = async (slot) => {
    if (!(await acceptsRecovery(slot))) return null;
    const { trip, status, raw } = await session.resume(slot.slotId);
    if (trip !== null || status === LoadStatus.EMPTY) return trip;
    const choice = await dialog.ask(describeRescue(status));
    if (choice === SaveChoice.DOWNLOAD_RAW) backup.downloadRaw(raw);
    return null;
  };

  const isCreated = async (draft, place) =>
    (await dialog.askLook(describeCreation(draft, place))) === SaveChoice.START &&
    draft.protagonist !== null;

  const startUnsaved = async (draft) =>
    (await isCreated(draft)) ? session.playUnsaved(draft.protagonist) : null;

  const startIn = async (slot, draft) => {
    const place = { slotId: slot.slotId, isOccupied: isOccupied(slot) };
    while (await isCreated(draft, place)) {
      if (!(await picker.confirm(slot, describeNewGameOver))) continue;
      const trip = await session.startNew(slot.slotId, {
        isReplacing: place.isOccupied,
        protagonist: draft.protagonist,
      });
      if (trip === null) await dialog.ask(SAVE_FAILURE);
      return trip;
    }
    return null;
  };

  const startWith = ({ choice, slot }, draft) =>
    choice === SaveChoice.PLAY_UNSAVED ? startUnsaved(draft) : startIn(slot, draft);

  const continueWith = async ({ choice, slot }) => {
    switch (choice) {
      case SaveChoice.PLAY_UNSAVED:
        return startUnsaved(createDraft());
      case SaveChoice.PICK:
        return open(slot);
      case SaveChoice.IMPORT:
        await backups.importBackup();
        return null;
      case SaveChoice.EXPORT:
        await backups.exportBackup();
        return null;
      default:
        return null;
    }
  };

  return {
    async startNew() {
      const draft = createDraft();
      for (;;) {
        const answer = await picker.pick(SlotPurpose.NEW_GAME);
        if (answer.choice === SaveChoice.CLOSE) return null;
        const trip = await startWith(answer, draft);
        if (trip !== null) return trip;
      }
    },
    async continueGame() {
      for (;;) {
        const answer = await picker.pick(SlotPurpose.CONTINUE);
        if (answer.choice === SaveChoice.CLOSE) return null;
        const trip = await continueWith(answer);
        if (trip !== null) return trip;
      }
    },
    async saveNow() {
      for (;;) {
        const { slot } = await picker.pick(SlotPurpose.SAVE);
        if (slot === null) return false;
        const isCurrent = session.isAutosaving(slot.slotId);
        if (!isCurrent && !(await picker.confirm(slot, describeSaveOver))) continue;
        if (await session.saveTo(slot.slotId, { isReplacing: isOccupied(slot) })) return true;
        await dialog.ask(SAVE_FAILURE);
      }
    },
  };
};
