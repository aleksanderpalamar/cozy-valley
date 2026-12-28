import { TapKind, resolveTap } from '../domain/tapTarget.js';

const PRIMARY_BUTTON = 0;

export const isMapPress = ({ wasTouch, button }) => wasTouch || button === PRIMARY_BUTTON;

export const createMapPress = ({ player, gameplay, interactions, listProps, showTooFar }) => {
  const { fishing, tools, isBusy } = gameplay;

  const useTile = (direction) => {
    if (direction !== null) player.face(direction);
    const water = interactions.findWater();
    if (water) interactions.perform(water);
    else tools.use();
  };

  const act = (tap) => {
    switch (tap?.kind) {
      case TapKind.INTERACT:
        interactions.perform(tap.interaction);
        break;
      case TapKind.TILE:
        useTile(tap.direction);
        break;
      case TapKind.TOO_FAR:
        showTooFar();
        break;
      default:
        break;
    }
  };

  const finishWithMouse = () => {
    if (!fishing.session.isOpen()) return false;
    fishing.session.confirm();
    return true;
  };

  return ({ point, isTouch }) => {
    if (!isTouch && finishWithMouse()) return;
    if (isBusy()) return;
    act(
      resolveTap({
        point,
        position: player.position,
        tile: player.tile,
        places: interactions.listPlaces(),
        props: listProps(),
      }),
    );
  };
};
