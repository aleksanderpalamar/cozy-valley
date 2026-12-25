import Phaser from 'phaser';
import { createControls } from './controls/createControls.js';
import { createGameMenu } from './controls/gameMenu.js';
import { watchInterruptions } from './controls/watchInterruptions.js';
import { createGameState } from './domain/gameState.js';
import { RegionId } from './domain/regions.js';
import { createVisualEffects } from './effects/visualEffects.js';
import { createGameStore } from './gameStore.js';
import { bindStatus } from './hud/bindStatus.js';
import { createHud } from './hud/createHud.js';
import { createDialog } from './hud/dialog.js';
import { onTap } from './hud/press.js';
import { createViewport } from './hud/viewport.js';
import { combineInputs } from './input/combineInputs.js';
import { createKeyboardInput } from './input/keyboardInput.js';
import { createTouchInput } from './input/touchInput.js';
import { createInstall } from './install/createInstall.js';
import { createOffline } from './offline/createOffline.js';
import { createSaves } from './saves/createSaves.js';
import { BootScene } from './scenes/BootScene.js';
import { watchCanvasSize } from './scenes/fitCanvas.js';
import { RegionScene } from './scenes/RegionScene.js';
import { RestScene } from './scenes/RestScene.js';
import { SceneKey } from './scenes/sceneKeys.js';
import { switchScene } from './scenes/switchScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { TravelScene } from './scenes/TravelScene.js';
import { createStopwatch } from './time/stopwatch.js';
import { createTimekeeper } from './time/timekeeper.js';
import { createStatusDisplay } from './statusDisplay.js';

const controls = createControls(window);
const status = createStatusDisplay(document.querySelector('#status'));
const hud = createHud(document);
const dialog = createDialog(document.querySelector('#save-dialog'), {
  onOpen: hud.touchControls.release,
});
const viewport = createViewport({ page: window, controls });
const store = createGameStore(createGameState());
const saves = createSaves({
  store,
  dialog,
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
createInstall({
  page: window,
  button: document.querySelector('#install'),
  dialog,
  isEnabled: import.meta.env.PROD,
});
const effects = createVisualEffects(() => window.localStorage, {
  prefersCalm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
});
const gameMenu = createGameMenu({ dialog, controls, effects, leaveGame: saves.leaveGame });
const createInput = (scene) =>
  combineInputs([createKeyboardInput(scene), createTouchInput(hud.touchControls)]);
const stopwatch = createStopwatch({ now: () => performance.now() });
const timekeeper = createTimekeeper({
  store,
  stopwatch,
  isRunning: () =>
    saves.isPlaying() && !dialog.isOpen && !document.hidden && !game.scene.isActive(SceneKey.REST),
});
const services = { status, hud, store, controls, effects, viewport, timekeeper, createInput };

bindStatus(store, hud);
offline.connect();
onTap(document.querySelector('#menu-button'), gameMenu.open);
document.querySelector('#title-controls').addEventListener('click', gameMenu.openControls);
controls.onChange(hud.touchControls.release);
watchInterruptions(window, () => {
  hud.touchControls.release();
  stopwatch.reset();
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#234f36',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },
  input: { windowEvents: false, activePointers: 3 },
  scale: { mode: Phaser.Scale.RESIZE },
  physics: { default: 'arcade' },
  scene: [
    new BootScene({ status, store }),
    new TitleScene({ status, viewport, chooseTrip: saves.chooseTrip }),
    new TravelScene(),
    new RestScene({ store, hud }),
    ...Object.values(RegionId).map((regionId) => new RegionScene(regionId, services)),
  ],
});

game.events.on(Phaser.Core.Events.STEP, timekeeper.tick);

const stopFitting = watchCanvasSize(game, document.querySelector('#game'));

import.meta.hot?.dispose(() => {
  stopFitting();
  saves.stop();
  game.destroy(true);
});
