import Phaser from 'phaser';
import { ASSETS_PATH } from './assets.js';
import { createHotbar } from './hud/hotbar.js';
import { createKeyboardInput } from './input/keyboardInput.js';
import { BootScene } from './scenes/BootScene.js';
import { FarmScene } from './scenes/FarmScene.js';
import { createStatusDisplay } from './statusDisplay.js';

const status = createStatusDisplay(document.querySelector('#status'));
const hotbar = createHotbar(document.querySelector('#hotbar'), `${ASSETS_PATH}/items.png`);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#234f36',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.RESIZE },
  physics: { default: 'arcade' },
  scene: [
    new BootScene({ status }),
    new FarmScene({ status, hotbar, createInput: createKeyboardInput }),
  ],
});

import.meta.hot?.dispose(() => game.destroy(true));
