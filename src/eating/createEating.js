import { eat, isFood } from '../domain/foods.js';
import { selectedItemOf } from '../domain/selection.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { liftProduce } from '../farming/actionEffects.js';
import { describeMeal } from './describeMeal.js';

const MESSAGE_DURATION_MS = 2200;
const BITE_HEIGHT = 14;

export const createEating = (scene, { store, player, announcer, farming }) => ({
  use() {
    const itemId = selectedItemOf(store.state);
    if (!isFood(itemId) || farming.isFacingRipe()) return false;
    const result = eat(store.state, itemId);
    if (!result.ok) {
      announcer.announce(FAILURE_MESSAGES[result.reason], MESSAGE_DURATION_MS);
      return true;
    }
    store.update(result.state);
    const { x, y } = player.position;
    liftProduce(scene, x, y - BITE_HEIGHT, itemId);
    announcer.announce(describeMeal(result), MESSAGE_DURATION_MS);
    return true;
  },
});
