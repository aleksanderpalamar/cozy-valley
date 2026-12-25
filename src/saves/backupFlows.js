import { LoadStatus } from './loadResult.js';
import { SaveChoice, IMPORT_FAILURE, describeImportProblem } from './saveMessages.js';
import { EXPORT_WITH_DAMAGED } from './recoveryMessages.js';
import { SlotPurpose, describeImportOver } from './slotMessages.js';

export const createBackupFlows = ({ store, picker, session, dialog, backup }) => {
  const placeBackup = async (save) => {
    for (;;) {
      const { slot } = await picker.pick(SlotPurpose.IMPORT);
      if (slot === null) return null;
      if (!(await picker.confirm(slot, describeImportOver(save)))) continue;
      const isReplacing = slot.status !== LoadStatus.EMPTY;
      if (await session.importTo(slot.slotId, save.data, { isReplacing })) return slot.slotId;
      await dialog.ask(IMPORT_FAILURE);
    }
  };

  const exportSlot = async ({ slotId, save, damaged }) => {
    const choice = damaged === null ? SaveChoice.EXPORT : await dialog.ask(EXPORT_WITH_DAMAGED);
    if (choice === SaveChoice.EXPORT) backup.exportSave(save, slotId);
    if (choice === SaveChoice.DOWNLOAD_RAW) backup.downloadRaw(damaged);
  };

  return {
    async exportBackup() {
      if (session.isPlaying) await session.settle();
      const { choice, slot } = await picker.pick(SlotPurpose.EXPORT);
      if (choice === SaveChoice.EXPORT_CURRENT) backup.exportCurrent(store.state);
      if (slot !== null) await exportSlot(slot);
    },
    async importBackup() {
      const picked = await backup.pick();
      if (picked === null) return null;
      if (picked.ok) return placeBackup(picked.save);
      await dialog.ask(describeImportProblem(picked.problem));
      return null;
    },
  };
};
