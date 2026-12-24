import { SaveChoice, describeMenu } from './saveMessages.js';

export const createSaveMenu = ({ store, dialog, autosave, backup, importBackup, reload }) => {
  let isOpen = false;

  const importAndReload = async () => {
    const { isActive } = autosave;
    await autosave.stop();
    if (await importBackup()) reload();
    else if (isActive) autosave.start();
    return false;
  };

  const perform = async (choice) => {
    switch (choice) {
      case SaveChoice.SAVE:
        await autosave.save();
        return true;
      case SaveChoice.EXPORT:
        backup.exportGame(store.state);
        return true;
      case SaveChoice.IMPORT:
        return importAndReload();
      default:
        return false;
    }
  };

  return {
    async open() {
      if (isOpen) return;
      isOpen = true;
      while (await perform(await dialog.ask(describeMenu(autosave))));
      isOpen = false;
    },
  };
};
