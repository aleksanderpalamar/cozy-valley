import Phaser from 'phaser';
import { createAudioSettings } from './audio/audioSettings.js';
import { createPerformance } from './audio/performance.js';
import { createSoundEvents } from './audio/soundEvents.js';
import { createValleySound } from './audio/valley/createValleySound.js';
import { Mood } from './audio/valley/mood.js';
import { createControls } from './controls/createControls.js';
import { createGameMenu } from './controls/gameMenu.js';
import { createValleyIntro } from './controls/valleyIntro.js';
import { watchInterruptions } from './controls/watchInterruptions.js';
import { suggestQuality } from './domain/illumination/quality.js';
import { isPrologueDone } from './domain/prologue/prologueStatus.js';
import { createGameState } from './domain/gameState.js';
import { RegionId } from './domain/regions.js';
import { createVisualEffects } from './effects/visualEffects.js';
import { createGameStore } from './gameStore.js';
import { bindStatus } from './hud/bindStatus.js';
import { createHud } from './hud/createHud.js';
import { createDialog } from './hud/dialog.js';
import { addHudSounds, bindDialogSounds } from './hud/hudSounds.js';
import { onTap } from './hud/press.js';
import { createTextSizePreference } from './hud/textSize.js';
import { createViewport } from './hud/viewport.js';
import { combineInputs } from './input/combineInputs.js';
import { createKeyboardInput } from './input/keyboardInput.js';
import { createTouchInput } from './input/touchInput.js';
import { chooseAppearance } from './illumination/appearanceMenu.js';
import { createLighting } from './illumination/lightingPreference.js';
import { createInstall } from './install/createInstall.js';
import { createOffline } from './offline/createOffline.js';
import { createPrologue } from './prologue/createPrologue.js';
import { createSaves } from './saves/createSaves.js';
import { BootScene } from './scenes/BootScene.js';
import { chooseOpening } from './scenes/chooseOpening.js';
import { watchCanvasSize } from './scenes/fitCanvas.js';
import { PrologueScene } from './scenes/PrologueScene.js';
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
const soundEvents = createSoundEvents();
const hud = addHudSounds(
  createHud(document, createTextSizePreference(() => window.localStorage)),
  soundEvents.announce,
);
const dialogElement = document.querySelector('#save-dialog');
const dialog = createDialog(dialogElement, {
  onOpen: hud.touchControls.release,
});
const viewport = createViewport({ page: window, controls });
const store = createGameStore(createGameState());
const sound = createAudioSettings(() => window.localStorage);
const prologue = createPrologue({ store, page: window, settings: sound.music });
const openTrip = (trip) => {
  const { sceneKey, data } = chooseOpening(trip, store.state);
  switchScene(game, sceneKey, data);
};
const saves = createSaves({
  store,
  dialog,
  page: window,
  onRestart: openTrip,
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
const lighting = createLighting(() => window.localStorage, {
  isSupported: () => game.renderer?.type === Phaser.WEBGL,
  suggestedQuality: suggestQuality({ isTouch: controls.isTouch, cores: navigator.hardwareConcurrency ?? 1 }),
});
const replayPrologue = () => {
  const { location } = store.state;
  const trip = { regionId: location?.regionId ?? RegionId.FARM, resumeAt: location, notice: '' };
  switchScene(game, SceneKey.PROLOGUE, { trip });
};
const gameMenu = createGameMenu({
  dialog,
  controls,
  effects,
  openAppearance: (closeChoice) => chooseAppearance({ dialog, lighting, closeChoice }),
  sound,
  openSaves: saves.openMenu,
  replayPrologue,
  leaveGame: saves.leaveGame,
});
const createInput = (scene) =>
  combineInputs([createKeyboardInput(scene), createTouchInput(hud.touchControls)]);
const stopwatch = createStopwatch({ now: () => performance.now() });
const timekeeper = createTimekeeper({
  store,
  stopwatch,
  isRunning: () =>
    saves.isPlaying() &&
    isPrologueDone(store.state) &&
    !prologue.isPlaying &&
    !dialog.isOpen &&
    !hud.reader.isOpen &&
    !hud.journal.isOpen &&
    !hud.festivalOpening.isOpen &&
    !hud.editor.isOpen &&
    !document.hidden &&
    !game.scene.isActive(SceneKey.REST),
});
const danceMusic = createPerformance();
const readMood = () => {
  const isListening = saves.isPlaying() && isPrologueDone(store.state) && !prologue.isPlaying;
  if (!isListening) return Mood.SILENT;
  if (game.scene.isActive(SceneKey.REST)) return Mood.RESTING;
  if (danceMusic.track !== null) return Mood.EXPLORING;
  return hud.panel.isOpen || hud.reader.isOpen || hud.journal.isOpen ? Mood.TELLING : Mood.EXPLORING;
};
const valleySound = createValleySound({
  store,
  page: window,
  settings: sound,
  events: soundEvents,
  readMood,
  readPerformance: () => danceMusic.track,
});
const services = {
  status,
  hud,
  store,
  controls,
  effects,
  lighting,
  viewport,
  timekeeper,
  createInput,
  soundEvents,
  performance: danceMusic,
};

bindStatus(store, hud);
bindDialogSounds(dialogElement, soundEvents.announce);
offline.connect();
onTap(document.querySelector('#menu-button'), gameMenu.open);
document.querySelector('#title-controls').addEventListener('click', gameMenu.openControls);
document.querySelector('#valley-intro').addEventListener('click', createValleyIntro(dialog).open);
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
    new TitleScene({ status, viewport, store, chooseTrip: saves.chooseTrip }),
    new PrologueScene({ director: prologue, effects, viewport, status }),
    new TravelScene(),
    new RestScene({ store, hud }),
    ...Object.values(RegionId).map((regionId) => new RegionScene(regionId, services)),
  ],
});

game.events.on(Phaser.Core.Events.STEP, timekeeper.tick);
game.events.on(Phaser.Core.Events.STEP, valleySound.tick);

const stopFitting = watchCanvasSize(game, document.querySelector('#game'));

import.meta.hot?.dispose(() => {
  stopFitting();
  saves.stop();
  game.destroy(true);
});
