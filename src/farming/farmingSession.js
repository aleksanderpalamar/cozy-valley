import { applyItem } from '../domain/farmActions.js';
import { createGameState } from '../domain/gameState.js';
import { advancePlots, parsePlotKey, plotKey } from '../domain/plots.js';
import { Terrain } from '../domain/terrain.js';
import { createGameStore } from '../gameStore.js';

const createTillableCheck =
  (map) =>
  ({ column, row }) =>
    map.terrain[row]?.[column] === Terrain.SOIL && !map.solid[row][column];

export const createFarmingSession = ({
  map,
  presenter,
  store = createGameStore(createGameState()),
}) => {
  const isTillable = createTillableCheck(map);

  const renderInventory = ({ inventory, selectedSlot }) =>
    presenter.renderInventory(inventory, selectedSlot);

  const visiblePlots = (plots) =>
    new Map([...plots].filter(([key]) => isTillable(parsePlotKey(key))));

  const renderPlots = (plots) => presenter.renderPlots(visiblePlots(plots));

  const attempt = (target) => {
    const { plots, inventory, selectedSlot } = store.state;
    const itemId = inventory[selectedSlot]?.itemId ?? null;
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
    isTillable,
    hasCrop: (target) => isTillable(target) && Boolean(store.state.plots.get(plotKey(target))?.crop),
    canUse: (target) => attempt(target).ok,
    selectSlot(slot) {
      if (slot in store.state.inventory) store.update({ selectedSlot: slot });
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
