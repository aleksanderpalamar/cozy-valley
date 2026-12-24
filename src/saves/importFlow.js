import {
  IMPORT_FAILURE,
  SaveChoice,
  describeImport,
  describeImportProblem,
} from './saveMessages.js';
import { SaveOutcome } from './saveVault.js';

export const createImportFlow =
  ({ backup, dialog, vault }) =>
  async () => {
    const picked = await backup.pick();
    if (picked === null) return false;
    if (!picked.ok) {
      await dialog.ask(describeImportProblem(picked.problem));
      return false;
    }
    if ((await dialog.ask(describeImport(picked.save))) !== SaveChoice.REPLACE) return false;
    if ((await vault.replace(picked.save.data)) === SaveOutcome.SAVED) return true;
    await dialog.ask(IMPORT_FAILURE);
    return false;
  };
