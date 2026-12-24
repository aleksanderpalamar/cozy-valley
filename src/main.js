import Phaser from 'phaser';
import { createHud } from './hud/createHud.js';
import { createKeyboardInput } from './input/keyboardInput.js';
import { BootScene } from './scenes/BootScene.js';
import { FarmScene } from './scenes/FarmScene.js';
import { createStatusDisplay } from './statusDisplay.js';

const status = createStatusDisplay(document.querySelector('#status'));
const hud = createHud(document);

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
    new FarmScene({ status, hud, createInput: createKeyboardInput }),
  ],
});

import.meta.hot?.dispose(() => game.destroy(true));
