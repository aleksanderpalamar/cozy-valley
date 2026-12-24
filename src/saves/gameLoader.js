import { RegionId } from '../domain/regions.js';
import { LoadStatus } from './loadResult.js';
import { restoreGameState } from './saveData.js';
import { Notice, START_OVER_CONFIRMATION, SaveChoice, describeRescue } from './saveMessages.js';

const createTrip = (location, notice) => ({
  regionId: location?.regionId ?? RegionId.FARM,
  resumeAt: location,
  notice,
});

export const createGameLoader = ({ store, vault, autosave, dialog, backup, importBackup }) => {
  const startNew = () => {
    autosave.start();
    return createTrip(null, Notice.CONTROLS);
  };

  const continueGame = ({ data, savedAt }, notice) => {
    store.update(restoreGameState(data));
    autosave.start(savedAt);
    return createTrip(store.state.location, notice);
  };

  const startOver = async () => {
    const choice = await dialog.ask(START_OVER_CONFIRMATION);
    return choice === SaveChoice.START_OVER ? startNew() : null;
  };

  const rescue = async ({ status, raw }) => {
    switch (await dialog.ask(describeRescue(status))) {
      case SaveChoice.START_OVER:
        return startOver();
      case SaveChoice.PLAY_UNSAVED:
        return createTrip(null, Notice.UNSAVED);
      case SaveChoice.IMPORT:
        await importBackup();
        return null;
      case SaveChoice.DOWNLOAD_RAW:
        backup.downloadRaw(raw);
        return null;
      default:
        return null;
    }
  };

  const attempt = async () => {
    const result = await vault.load();
    switch (result.status) {
      case LoadStatus.EMPTY:
        return startNew();
      case LoadStatus.LOADED:
        return continueGame(result.save, Notice.WELCOME_BACK);
      case LoadStatus.RECOVERED:
        return continueGame(result.save, Notice.RECOVERED);
      default:
        return rescue(result);
    }
  };

  return {
    async resume() {
      let trip = null;
      while (trip === null) trip = await attempt();
      return trip;
    },
  };
};
