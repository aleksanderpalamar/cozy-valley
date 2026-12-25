import { FarmAction, applyItem } from '../domain/farmActions.js';
import { HOTBAR_SIZE, createGameState } from '../domain/gameState.js';
import { ItemId } from '../domain/items.js';
import { havePlotsChanged, isMature, plotKey } from '../domain/plots.js';
import { PROPERTY_ID, createArableCheck } from '../domain/property.js';
import { selectedItemOf } from '../domain/selection.js';
import { withEffort } from '../domain/stamina.js';
import { Effort } from '../domain/staminaConfig.js';
import { Terrain } from '../domain/terrain.js';
import { seasonOf } from '../domain/time/calendar.js';
import { createGameStore } from '../gameStore.js';

const ACTION_EFFORTS = Object.freeze({
  [FarmAction.TILL]: Effort.TILL,
  [FarmAction.LEVEL]: Effort.TILL,
  [FarmAction.WATER]: Effort.WATER,
});

export const createFarmingSession = ({
  regionId = PROPERTY_ID,
  landscape,
  presenter,
  store = createGameStore(createGameState()),
}) => {
  const isTillable = (tile) => createArableCheck(regionId, landscape.current)(tile);

  const renderInventory = ({ inventory, selectedSlot }) =>
    presenter.renderInventory(inventory, selectedSlot);

  const isHome = regionId === PROPERTY_ID;
  const renderPlots = (plots) => {
    if (isHome) presenter.renderPlots(plots);
  };

  const attempt = (target) => {
    const { state } = store;
    const result = applyItem({ ...state, itemId: selectedItemOf(state), target, isTillable });
    if (!result.ok) return result;
    const { plots, inventory, ...outcome } = result;
    const changes = { ...outcome, state: { plots, inventory } };
    return withEffort(state, changes, ACTION_EFFORTS[result.action] ?? null);
  };

  const unsubscribe = store.subscribe((state, previous) => {
    const isSame =
      state.inventory === previous.inventory && state.selectedSlot === previous.selectedSlot;
    if (!isSame) renderInventory(state);
    const hasTurned = seasonOf(state) !== seasonOf(previous);
    if (hasTurned || havePlotsChanged(previous.plots, state.plots)) renderPlots(state.plots);
  });
  renderInventory(store.state);
  if (store.state.plots.size > 0) renderPlots(store.state.plots);

  return {
    isWorkable: (target) =>
      isTillable(target) &&
      (landscape.current.terrain[target.row][target.column] === Terrain.SOIL ||
        store.state.plots.has(plotKey(target)) ||
        selectedItemOf(store.state) === ItemId.HOE),
    hasCrop: (target) => isHome && Boolean(store.state.plots.get(plotKey(target))?.crop),
    hasRipeCrop(target) {
      const plot = isHome ? store.state.plots.get(plotKey(target)) : null;
      return Boolean(plot) && isMature(plot);
    },
    canUse: (target) => attempt(target).ok,
    selectSlot(slot) {
      if (slot >= 0 && slot < HOTBAR_SIZE) store.update({ selectedSlot: slot });
    },
    use(target) {
      const result = attempt(target);
      if (result.ok) store.update(result.state);
      presenter.showResult(result, target);
    },
    destroy: unsubscribe,
  };
};
