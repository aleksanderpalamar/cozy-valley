import { ItemId } from '../domain/items.js';
import { selectedItemOf } from '../domain/selection.js';

export const createHammerUse = ({ store, farming, openPlans }) => ({
  use() {
    if (selectedItemOf(store.state) !== ItemId.HAMMER || farming.isFacingRipe()) return false;
    openPlans();
    return true;
  },
});
