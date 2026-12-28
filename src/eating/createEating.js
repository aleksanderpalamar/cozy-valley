import { UseKind, consumeAt, useKindOf } from '../domain/consume.js';
import { FailureReason } from '../domain/failureReason.js';
import { selectedItemOf } from '../domain/selection.js';
import { isSaltWater } from '../domain/waterSources.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { liftProduce } from '../farming/actionEffects.js';
import { Gesture } from '../player/gestures.js';
import { createRawCaution } from './rawCaution.js';
import { describeMeal, warnAboutRaw } from './describeMeal.js';

const MESSAGE_DURATION_MS = 2600;
const WARNING_DURATION_MS = 6000;
const BITE_HEIGHT = 14;

export const createEating = (scene, context) => {
  const { store, player, announcer, farming, regionId, map, effects } = context;
  const caution = createRawCaution();

  const explain = ({ reason }) => {
    const isBySea = isSaltWater(regionId, map, player.target);
    return reason === FailureReason.CONTAINER_EMPTY && isBySea
      ? FAILURE_MESSAGES[FailureReason.SALT_WATER]
      : FAILURE_MESSAGES[reason];
  };

  const celebrate = ({ kind, itemId }) => {
    if (kind === UseKind.DISCARD) return;
    if (kind === UseKind.DRINK) {
      effects.showDrink();
      return;
    }
    const { x, y } = player.position;
    player.perform(Gesture.EAT);
    liftProduce(scene, x, y - BITE_HEIGHT, itemId);
  };

  return {
    celebrate,
    use() {
      const { state } = store;
      if (useKindOf(selectedItemOf(state)) === null || farming.isFacingRipe()) return false;
      const result = consumeAt(state, state.selectedSlot, Math.random());
      if (!result.ok) {
        announcer.announce(explain(result), MESSAGE_DURATION_MS);
        return true;
      }
      if (caution.stops(result.itemId)) {
        announcer.announce(warnAboutRaw(result.itemId), WARNING_DURATION_MS);
        return true;
      }
      store.update(result.state);
      celebrate(result);
      announcer.announce(describeMeal(result), MESSAGE_DURATION_MS);
      return true;
    },
  };
};
