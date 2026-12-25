import { FailureReason } from '../domain/failureReason.js';
import { findHabitat } from '../domain/fish.js';
import {
  FishingPhase,
  advanceFishing,
  castLine,
  isFishingOver,
  pullLine,
} from '../domain/fishing.js';
import { addItem, countRoom } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { selectedItemOf } from '../domain/selection.js';
import { periodOf } from '../domain/time/dayPeriod.js';

const ignore = () => {};

export const createFishingSession = ({
  regionId,
  landscape,
  store,
  presenter,
  random = Math.random,
}) => {
  let line = null;
  let target = null;

  const finish = ({ phase, fishId }) => {
    line = null;
    presenter.showEnd(phase);
    if (phase !== FishingPhase.CAUGHT) return;
    const addition = addItem(store.state.inventory, fishId, 1);
    if (!addition.ok) {
      presenter.showFailure(addition.reason);
      return;
    }
    store.update({ inventory: addition.inventory });
    presenter.showCatch(fishId);
  };

  const follow = (next) => {
    line = next;
    if (isFishingOver(line)) finish(line);
  };

  return {
    get line() {
      return line;
    },
    get target() {
      return target;
    },
    isOpen: () => line !== null,
    cast(tile) {
      if (selectedItemOf(store.state) !== ItemId.FISHING_ROD) return false;
      const habitat = findHabitat(regionId, landscape.current, tile);
      if (habitat === null) {
        presenter.showFailure(FailureReason.NO_WATER);
        return true;
      }
      const cast = castLine(habitat, periodOf(store.state.clock), random);
      if (countRoom(store.state.inventory, cast.fishId) === 0) {
        presenter.showFailure(FailureReason.INVENTORY_FULL);
        return true;
      }
      target = tile;
      line = cast;
      return true;
    },
    confirm() {
      if (line) follow(pullLine(line, random));
    },
    advance(elapsedMs) {
      if (line) follow(advanceFishing(line, elapsedMs));
    },
    close() {
      if (line) follow({ ...line, phase: FishingPhase.RETRIEVED });
    },
    choose: ignore,
    navigate: ignore,
  };
};
