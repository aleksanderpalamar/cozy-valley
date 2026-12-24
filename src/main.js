import Phaser from 'phaser';
import { createGameState } from './domain/gameState.js';
import { RegionId } from './domain/regions.js';
import { createGameStore } from './gameStore.js';
import { bindStatus } from './hud/bindStatus.js';
import { createHud } from './hud/createHud.js';
import { createKeyboardInput } from './input/keyboardInput.js';
import { createOffline } from './offline/createOffline.js';
import { createSaves } from './saves/createSaves.js';
import { BootScene } from './scenes/BootScene.js';
import { RegionScene } from './scenes/RegionScene.js';
import { SceneKey } from './scenes/sceneKeys.js';
import { switchScene } from './scenes/switchScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { TravelScene } from './scenes/TravelScene.js';
import { createStatusDisplay } from './statusDisplay.js';

const status = createStatusDisplay(document.querySelector('#status'));
const hud = createHud(document);
const store = createGameStore(createGameState());
const saves = createSaves({
  store,
  page: window,
  onRestart: (trip) => switchScene(game, trip.regionId, trip),
  onLeave() {
    switchScene(game, SceneKey.TITLE);
    offline.connect();
  },
});
const offline = createOffline({
  page: window,
  baseUrl: import.meta.env.BASE_URL,
  isEnabled: import.meta.env.PROD,
  isPlaying: saves.isPlaying,
});
const services = { status, hud, store, createInput: createKeyboardInput };

bindStatus(store, hud);
offline.connect();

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
    new TitleScene({ status, chooseTrip: saves.chooseTrip }),
    new TravelScene(),
    ...Object.values(RegionId).map((regionId) => new RegionScene(regionId, services)),
  ],
});

import.meta.hot?.dispose(() => {
  saves.stop();
  game.destroy(true);
});
