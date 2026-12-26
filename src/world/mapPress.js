import { coveredTiles } from '../domain/structures.js';
import { TapKind, resolveTap, toTile } from '../domain/tapTarget.js';

const PRIMARY_BUTTON = 0;

export const isMapPress = ({ wasTouch, button }) => wasTouch || button === PRIMARY_BUTTON;

const isOnPreview = (point, preview) => {
  if (preview === null) return false;
  const { column, row } = toTile(point);
  return coveredTiles(preview).some((tile) => tile.column === column && tile.row === row);
};

export const createMapPress = ({ player, gameplay, interactions, listProps, showTooFar }) => {
  const { building, fishing, tools, isBusy } = gameplay;

  const useTile = (direction) => {
    if (direction !== null) player.face(direction);
    if (building.isActive()) return;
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

  const finishWithMouse = (point) => {
    if (fishing.session.isOpen()) {
      fishing.session.confirm();
      return true;
    }
    if (isBusy() || !building.isActive() || !isOnPreview(point, building.preview)) return false;
    building.confirm();
    return true;
  };

  return ({ point, isTouch }) => {
    if (!isTouch && finishWithMouse(point)) return;
    if (isBusy()) return;
    act(
      resolveTap({
        point,
        position: player.position,
        tile: player.tile,
        places: building.isActive() ? {} : interactions.listPlaces(),
        props: listProps(),
      }),
    );
  };
};
