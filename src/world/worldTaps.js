import Phaser from 'phaser';
import { TapKind, resolveTap } from '../domain/tapTarget.js';

const MESSAGE_DURATION_MS = 2200;
const TOO_FAR_MESSAGE = 'Chegue mais perto para alcançar.';

export const bindWorldTaps = (scene, { player, landscape, gameplay, interactions, announcer }) => {
  const { building, tools, isBusy } = gameplay;

  const useTile = (direction) => {
    if (direction !== null) player.face(direction);
    if (building.isActive()) return undefined;
    const shore = interactions.findShore();
    return shore ? interactions.perform(shore) : tools.use();
  };

  const perform = (tap) => {
    switch (tap?.kind) {
      case TapKind.INTERACT:
        return interactions.perform(tap.interaction);
      case TapKind.TILE:
        return useTile(tap.direction);
      case TapKind.TOO_FAR:
        return announcer.announce(TOO_FAR_MESSAGE, MESSAGE_DURATION_MS);
      default:
        return undefined;
    }
  };

  scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer, touchedObjects) => {
    if (!pointer.wasTouch || touchedObjects.length > 0 || isBusy()) return;
    const { x, y } = scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    perform(
      resolveTap({
        point: { x, y },
        position: player.position,
        tile: player.tile,
        places: building.isActive() ? {} : interactions.listPlaces(),
        props: landscape.current.props,
      }),
    );
  });
};
