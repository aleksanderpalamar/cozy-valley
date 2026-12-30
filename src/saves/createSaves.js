import { createBrowserFiles } from '../hud/browserFiles.js';
import { createMenuButton } from '../hud/menuButton.js';
import { createTitleView } from '../hud/titleView.js';
import { createAutosave } from './autosave.js';
import { createBackup } from './backup.js';
import { createBackupFlows } from './backupFlows.js';
import { createCharacterFlow } from './characterFlow.js';
import { createGameFlows } from './gameFlows.js';
import { createGameSession } from './gameSession.js';
import { createIndexedDbStorage } from './indexedDbStorage.js';
import { createSaveCodec } from './saveCodec.js';
import { createSaveMenu } from './saveMenu.js';
import { explainStatus, labelMenu } from './saveMessages.js';
import { createSlotPicker } from './slotPicker.js';
import { createSlotShelf } from './slotShelf.js';
import { createTitleMenu } from './titleMenu.js';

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

export const createSaves = ({ store, page, dialog, onRestart, onLeave }) => {
  const codec = createSaveCodec();
  const database = createIndexedDbStorage({ factory: page.indexedDB });
  const autosave = createAutosave({ store });
  const shelf = createSlotShelf({ database, codec });
  const session = createGameSession({ store, shelf, autosave });
  const backup = createBackup({ codec, files: createBrowserFiles() });
  const picker = createSlotPicker({ shelf, session, dialog });
  const backups = createBackupFlows({ store, picker, session, dialog, backup });
  const games = createGameFlows({ picker, session, dialog, backup, backups });
  const title = createTitleMenu({ view: createTitleView(page.document), games });
  const character = createCharacterFlow({ store, dialog });
  const menu = createSaveMenu({
    dialog,
    session,
    autosave,
    games,
    backups,
    character,
    onRestart,
    onLeave,
  });
  const button = createMenuButton(page.document.querySelector('#menu-button'), labelMenu);
  const stopWatching = saveWhenLeaving(page, autosave.leave);

  autosave.onStatus(button.render);
  button.render(autosave.status);

  const secure = async () => {
    if (!session.isPlaying) return { isSafe: true, reason: '' };
    const isSafe = await autosave.confirm();
    return { isSafe, reason: isSafe ? '' : explainStatus(autosave.status) };
  };

  return {
    secure,
    chooseTrip: title.chooseTrip,
    openMenu: menu.open,
    leaveGame: menu.leaveGame,
    isPlaying: () => session.isPlaying,
    stop() {
      stopWatching();
      return autosave.stop();
    },
  };
};
