import Phaser from 'phaser';
import { createKeyboardInput } from './input/keyboardInput.js';
import { BootScene } from './scenes/BootScene.js';
import { FarmScene } from './scenes/FarmScene.js';
import { createStatusDisplay } from './statusDisplay.js';

const status = createStatusDisplay(document.querySelector('#status'));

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
    new FarmScene({ status, createInput: createKeyboardInput }),
  ],
});

import.meta.hot?.dispose(() => game.destroy(true));
