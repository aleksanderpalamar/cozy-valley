import { ASSETS_PATH } from '../assets.js';
import { createBag } from './bag.js';
import { createClockView } from './clock.js';
import { createHotbar } from './hotbar.js';
import { createNeedMeters } from './needMeters.js';
import { createPanel } from './panel.js';
import { createPrompt } from './prompt.js';
import { createQuestTracker } from './questTracker.js';
import { createStaminaBar } from './staminaBar.js';
import { createTouchControls } from './touchControls.js';
import { createWallet } from './wallet.js';

export const createHud = (root) => {
  root.body.style.setProperty('--items', `url("${ASSETS_PATH}/items.png")`);
  root.body.style.setProperty('--villagers', `url("${ASSETS_PATH}/villagers.png")`);
  root.body.style.setProperty('--controls', `url("${ASSETS_PATH}/controls.png")`);
  root.body.style.setProperty('--clock', `url("${ASSETS_PATH}/clock.png")`);
  root.body.style.setProperty('--seasons', `url("${ASSETS_PATH}/seasons.png")`);
  root.body.style.setProperty('--faces', `url("${ASSETS_PATH}/faces.png")`);
  root.body.style.setProperty('--needs', `url("${ASSETS_PATH}/needs.png")`);
  root.body.style.setProperty('--player', `url("${ASSETS_PATH}/player.png")`);

  return {
    showResting(isResting) {
      root.body.dataset.resting = String(isResting);
    },
    bag: createBag(root.querySelector('#bag'), root.querySelector('#bag-button')),
    clock: createClockView(root.querySelector('#clock')),
    hotbar: createHotbar(root.querySelector('#hotbar')),
    needs: createNeedMeters(root),
    panel: createPanel(root.querySelector('#panel')),
    prompt: createPrompt(root.querySelector('#prompt')),
    questTracker: createQuestTracker(root.querySelector('#quests')),
    stamina: createStaminaBar(root.querySelector('#stamina')),
    touchControls: createTouchControls(root),
    wallet: createWallet(root.querySelector('#wallet')),
  };
};
