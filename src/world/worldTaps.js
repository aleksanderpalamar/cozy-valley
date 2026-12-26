import Phaser from 'phaser';
import { createMapPress, isMapPress } from './mapPress.js';

const MESSAGE_DURATION_MS = 2200;
const TOO_FAR_MESSAGE = 'Chegue mais perto para alcançar.';

export const bindWorldTaps = (scene, { player, landscape, gameplay, interactions, announcer }) => {
  const press = createMapPress({
    player,
    gameplay,
    interactions,
    listProps: () => landscape.current.props,
    showTooFar: () => announcer.announce(TOO_FAR_MESSAGE, MESSAGE_DURATION_MS),
  });

  scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer, touchedObjects) => {
    if (!isMapPress(pointer) || touchedObjects.length > 0) return;
    const { x, y } = scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    press({ point: { x, y }, isTouch: pointer.wasTouch });
  });
};
