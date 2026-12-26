import { FailureReason } from '../domain/failureReason.js';
import { selectedItemOf } from '../domain/selection.js';
import { canRefill, isWateringCan, refillCan } from '../domain/wateringCan.js';
import { findBarrels, findWaterAt, isSaltWater } from '../domain/waterSources.js';

const NONE = Object.freeze([]);

export const createRefillSession = ({ regionId, map, store, presenter }) => {
  const barrels = findBarrels(map).map((barrel) => ({ ...barrel, isRefill: true }));

  const refill = () => {
    const result = refillCan(store.state);
    if (!result.ok) {
      presenter.showFailure(result.reason);
      return;
    }
    store.update(result.state);
    presenter.showRefill(result);
  };

  return {
    get isReady() {
      return canRefill(store.state);
    },
    get barrels() {
      return canRefill(store.state) ? barrels : NONE;
    },
    findSource(target) {
      const source = canRefill(store.state) ? findWaterAt(regionId, map, target) : null;
      return source && { ...source, isRefill: true };
    },
    refill,
    use(target) {
      if (!isWateringCan(selectedItemOf(store.state))) return false;
      if (isSaltWater(regionId, map, target)) {
        presenter.showFailure(FailureReason.SALTY_FOR_PLANTS);
        return true;
      }
      if (findWaterAt(regionId, map, target) === null) return false;
      refill();
      return true;
    },
  };
};
