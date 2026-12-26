import { findToolSlot } from '../domain/durability.js';
import { FailureReason } from '../domain/failureReason.js';
import { findHabitat, readMoment } from '../domain/fish.js';
import {
  FishingPhase,
  advanceFishing,
  castLine,
  hasFought,
  isFishingOver,
  pullLine,
} from '../domain/fishing.js';
import { Practice } from '../domain/library/libraryIds.js';
import { checkPractice } from '../domain/library/learning.js';
import { ItemId } from '../domain/items.js';
import { pickUp } from '../domain/load.js';
import { selectedItemOf } from '../domain/selection.js';
import { exert } from '../domain/stamina.js';
import { Effort } from '../domain/staminaConfig.js';
import { wearTool } from '../domain/toolUse.js';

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
  let rodId = null;

  const reel = (itemId) => pickUp(store.state, [{ itemId, quantity: 1 }]);

  const wearRod = (state) => wearTool(state, findToolSlot(state.inventory, rodId));

  const land = (fishId) => {
    const addition = reel(fishId);
    const { state, wear } = wearRod({
      ...store.state,
      ...(addition.ok && { inventory: addition.inventory }),
    });
    store.update(state);
    presenter.showEnd(FishingPhase.CAUGHT, wear);
    if (addition.ok) presenter.showCatch(fishId);
    else presenter.showFailure(addition.reason);
  };

  const finish = (ended) => {
    line = null;
    if (ended.phase === FishingPhase.CAUGHT) {
      land(ended.fishId);
      return;
    }
    if (!hasFought(ended)) {
      presenter.showEnd(ended.phase, null);
      return;
    }
    const { state, wear } = wearRod(store.state);
    store.update(state);
    presenter.showEnd(ended.phase, wear);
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
      const lesson = checkPractice(store.state, Practice.FISHING);
      if (!lesson.ok) {
        presenter.showFailure(lesson.reason, lesson.lessonId);
        return true;
      }
      const habitat = findHabitat(regionId, landscape.current, tile);
      if (habitat === null) {
        presenter.showFailure(FailureReason.NO_WATER);
        return true;
      }
      const cast = castLine(habitat, readMoment(store.state), random);
      const room = reel(cast.fishId);
      const effort = room.ok ? exert(store.state, Effort.FISH) : room;
      if (!effort.ok) {
        presenter.showFailure(effort.reason);
        return true;
      }
      store.update({ stamina: effort.state.stamina, needs: effort.state.needs });
      target = tile;
      rodId = store.state.inventory[store.state.selectedSlot].toolId;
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
