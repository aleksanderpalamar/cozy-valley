import { applyItem } from '../domain/farmActions.js';
import { HOTBAR_SIZE, createGameState } from '../domain/gameState.js';
import { ItemId } from '../domain/items.js';
import { advancePlots, isMature, plotKey } from '../domain/plots.js';
import { PROPERTY_ID, createArableCheck } from '../domain/property.js';
import { selectedItemOf } from '../domain/selection.js';
import { Terrain } from '../domain/terrain.js';
import { createGameStore } from '../gameStore.js';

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
    const { plots, inventory } = store.state;
    const itemId = selectedItemOf(store.state);
    return applyItem({ plots, inventory, itemId, target, isTillable });
  };

  const unsubscribe = store.subscribe((state, previous) => {
    const isSame =
      state.inventory === previous.inventory && state.selectedSlot === previous.selectedSlot;
    if (!isSame) renderInventory(state);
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
      if (result.ok) {
        store.update({ plots: result.plots, inventory: result.inventory });
        renderPlots(result.plots);
      }
      presenter.showResult(result, target);
    },
    advance(elapsedMs) {
      const { plots, changed } = advancePlots(store.state.plots, elapsedMs);
      store.update({ plots });
      if (changed) renderPlots(plots);
    },
    destroy: unsubscribe,
  };
};
