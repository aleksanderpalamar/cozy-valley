import { ASSETS_PATH } from '../assets.js';
import { createAirMeter } from './airMeter.js';
import { createBag } from './bag.js';
import { createCaveSign } from './caveSign.js';
import { createClockView } from './clock.js';
import { createEditor } from './editor.js';
import { createFestivalOpening } from './festivalOpening.js';
import { createHotbar } from './hotbar.js';
import { drawHudIcons } from './hudIcons.js';
import { createJournal } from './journal.js';
import { createNeedMeters } from './needMeters.js';
import { createPanel } from './panel.js';
import { createPrompt } from './prompt.js';
import { createReader } from './reader.js';
import { createQuestTracker } from './questTracker.js';
import { createQuestToast } from './questToast.js';
import { createStaminaBar } from './staminaBar.js';
import { createTouchControls } from './touchControls.js';
import { createWallet } from './wallet.js';

export const createHud = (root, textSize) => {
  root.body.style.setProperty('--items', `url("${ASSETS_PATH}/items.png")`);
  root.body.style.setProperty('--controls', `url("${ASSETS_PATH}/controls.png")`);
  root.body.style.setProperty('--clock', `url("${ASSETS_PATH}/clock.png")`);
  root.body.style.setProperty('--seasons', `url("${ASSETS_PATH}/seasons.png")`);
  root.body.style.setProperty('--needs', `url("${ASSETS_PATH}/needs.png")`);
  drawHudIcons(root);

  return {
    showResting(isResting) {
      root.body.dataset.resting = String(isResting);
    },
    showDining(isDining) {
      root.body.dataset.dining = String(isDining);
    },
    air: createAirMeter(root.querySelector('#air'), root.body),
    bag: createBag(root.querySelector('#bag'), root.querySelector('#bag-button')),
    caveSign: createCaveSign(root.querySelector('#cave-sign')),
    clock: createClockView(root.querySelector('#clock')),
    editor: createEditor(root.querySelector('#editor')),
    festivalOpening: createFestivalOpening(root.querySelector('#festival-opening')),
    hotbar: createHotbar(root.querySelector('#hotbar')),
    journal: createJournal(root.querySelector('#journal'), root.querySelector('#journal-button')),
    needs: createNeedMeters(root),
    panel: createPanel(root.querySelector('#panel')),
    prompt: createPrompt(root.querySelector('#prompt')),
    questTracker: createQuestTracker(root.querySelector('#quests')),
    questToast: createQuestToast(root.querySelector('#quest-toast')),
    reader: createReader(root.querySelector('#reader'), textSize),
    stamina: createStaminaBar(root.querySelector('#stamina')),
    touchControls: createTouchControls(root),
    wallet: createWallet(root.querySelector('#wallet')),
  };
};
