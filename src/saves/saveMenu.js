import { SaveChoice, UNSAVED_WARNING, describeMenu } from './saveMessages.js';

export const createSaveMenu = ({
  dialog,
  session,
  autosave,
  games,
  backups,
  character,
  onRestart,
  onLeave,
}) => {
  let isOpen = false;

  const importBackup = async () => {
    const slotId = await backups.importBackup();
    if (slotId === null || slotId !== session.activeSlotId) return true;
    const { trip } = await session.resume(slotId);
    if (trip !== null) onRestart(trip);
    return false;
  };

  const isSafeToLeave = async () => {
    if (await session.settle()) return true;
    switch (await dialog.ask(UNSAVED_WARNING)) {
      case SaveChoice.SAVE:
        return games.saveNow();
      case SaveChoice.LEAVE:
        return true;
      default:
        return false;
    }
  };

  const leaveGame = async () => {
    if (!(await isSafeToLeave())) return true;
    await session.close();
    onLeave();
    return false;
  };

  const perform = async (choice) => {
    switch (choice) {
      case SaveChoice.SAVE:
        await games.saveNow();
        return true;
      case SaveChoice.CHARACTER:
        await character.revise();
        return false;
      case SaveChoice.EXPORT:
        await backups.exportBackup();
        return true;
      case SaveChoice.IMPORT:
        return importBackup();
      case SaveChoice.TITLE:
        return leaveGame();
      default:
        return false;
    }
  };

  return {
    leaveGame,
    async open() {
      if (isOpen) return;
      isOpen = true;
      while (await perform(await dialog.ask(describeMenu(autosave, session.activeSlotId))));
      isOpen = false;
    },
  };
};
