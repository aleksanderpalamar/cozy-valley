import { createBrowserFiles } from '../hud/browserFiles.js';
import { createDialog } from '../hud/dialog.js';
import { createSaveButton } from '../hud/saveButton.js';
import { createAutosave } from './autosave.js';
import { createBackup } from './backup.js';
import { createGameLoader } from './gameLoader.js';
import { createImportFlow } from './importFlow.js';
import { createIndexedDbStorage } from './indexedDbStorage.js';
import { createSaveCodec } from './saveCodec.js';
import { createSaveMenu } from './saveMenu.js';
import { STATUS_LABELS } from './saveMessages.js';
import { createSaveVault } from './saveVault.js';

const saveWhenLeaving = (page, save) => {
  const saveIfHidden = () => {
    if (page.document.visibilityState === 'hidden') save();
  };
  page.document.addEventListener('visibilitychange', saveIfHidden);
  page.addEventListener('pagehide', save);
  return () => {
    page.document.removeEventListener('visibilitychange', saveIfHidden);
    page.removeEventListener('pagehide', save);
  };
};

export const createSaves = ({ store, page }) => {
  const codec = createSaveCodec();
  const storage = createIndexedDbStorage({ factory: page.indexedDB });
  const vault = createSaveVault({ storage, codec });
  const autosave = createAutosave({ store, vault });
  const dialog = createDialog(page.document.querySelector('#save-dialog'));
  const backup = createBackup({ codec, files: createBrowserFiles() });
  const importBackup = createImportFlow({ backup, dialog, vault });
  const reload = () => page.location.reload();
  const menu = createSaveMenu({ store, dialog, autosave, backup, importBackup, reload });
  const loader = createGameLoader({ store, vault, autosave, dialog, backup, importBackup });
  const button = createSaveButton(page.document.querySelector('#save'), {
    labels: STATUS_LABELS,
    onPress: menu.open,
  });
  const stopWatching = saveWhenLeaving(page, autosave.leave);

  return {
    async resume() {
      const trip = await loader.resume();
      autosave.onStatus(button.render);
      button.render(autosave.status);
      return trip;
    },
    stop() {
      stopWatching();
      return autosave.stop();
    },
  };
};
