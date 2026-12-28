import { dressRegion } from '../domain/festival/decoration.js';
import { resolveLand } from '../domain/land.js';
import { HOUR_MINUTES } from '../domain/time/timeConfig.js';

const describeLayout = ({ land, homestead, home, plots, clock, festivals }) =>
  JSON.stringify([
    clock.day,
    Math.floor(clock.minutes / HOUR_MINUTES),
    Object.keys(land.cleared),
    homestead.buildings.map(({ buildingId, column, row }) => [buildingId, column, row]),
    home.level,
    home.furniture.map(({ furnitureId, column, row, facing }) => [furnitureId, column, row, facing]),
    [...plots.keys()],
    festivals.editions,
  ]);

const readTerrain = (state) => ({ layout: describeLayout(state), tended: state.wilds.tended });

export const createLandscape = ({ regionId, map, store }) => {
  let shown = readTerrain(store.state);
  const resolve = () => dressRegion(resolveLand(map, regionId, store.state), regionId, store.state);
  let current = resolve();
  let notify = () => {};

  const refresh = () => {
    const next = readTerrain(store.state);
    if (next.layout === shown.layout && next.tended === shown.tended) return;
    shown = next;
    current = resolve();
    notify(current);
  };

  return {
    get current() {
      return current;
    },
    onChange(listener) {
      notify = listener;
    },
    refresh,
  };
};
