import { dismantle, findBuildingAt } from '../domain/construction.js';
import { strikeNode } from '../domain/harvesting.js';
import { ItemId } from '../domain/items.js';
import { PROPERTY_ID } from '../domain/property.js';
import { selectedItemOf } from '../domain/selection.js';
import { withEffort } from '../domain/stamina.js';
import { Effort } from '../domain/staminaConfig.js';
import { STRUCTURES } from '../domain/structures.js';
import { tileKey } from '../domain/tiles.js';
import { withWear } from '../domain/toolUse.js';

const TOOL_EFFORTS = Object.freeze({
  [ItemId.HOE]: Effort.TILL,
  [ItemId.AXE]: Effort.CHOP,
  [ItemId.PICKAXE]: Effort.MINE,
});
const UNTOUCHED = Object.freeze({ key: null, strikes: 0 });

const strikeBuilding = (state, building, strikes) => {
  const result = dismantle(state, building.buildingId);
  if (!result.ok) return result;
  const remaining = Math.max(0, STRUCTURES[building.kind].strikes - strikes - 1);
  return {
    ...result,
    remaining,
    tool: ItemId.AXE,
    prop: { type: STRUCTURES[building.kind].prop, column: building.column, row: building.row },
    state: remaining > 0 ? state : result.state,
  };
};

export const createHarvestSession = ({ regionId, landscape, store, showResult }) => {
  let damage = UNTOUCHED;

  const strike = (target, strikes) => {
    const itemId = selectedItemOf(store.state);
    const isDismantling = regionId === PROPERTY_ID && itemId === ItemId.AXE;
    const building = isDismantling ? findBuildingAt(store.state.homestead, target) : null;
    if (building) return strikeBuilding(store.state, building, strikes);
    return strikeNode(store.state, { regionId, map: landscape.current, target, itemId, strikes });
  };

  return {
    use(target) {
      const key = tileKey(target);
      const strikes = damage.key === key ? damage.strikes : 0;
      const blow = strike(target, strikes);
      if (blow === null) {
        damage = UNTOUCHED;
        return false;
      }
      const effort = withEffort(store.state, blow, TOOL_EFFORTS[blow.tool] ?? null);
      const result = withWear(effort, store.state.selectedSlot);
      if (result.ok) {
        damage = result.remaining > 0 ? { key, strikes: strikes + 1 } : UNTOUCHED;
        store.update(result.state);
      }
      showResult(result, target);
      return true;
    },
  };
};
