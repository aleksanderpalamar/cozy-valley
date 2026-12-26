import { resolveLand } from '../domain/land.js';
import { HOUR_MINUTES } from '../domain/time/timeConfig.js';

const describeLayout = ({ land, homestead, plots, clock }) =>
  JSON.stringify([
    clock.day,
    Math.floor(clock.minutes / HOUR_MINUTES),
    Object.keys(land.cleared),
    homestead.buildings.map(({ buildingId, column, row }) => [buildingId, column, row]),
    [...plots.keys()],
  ]);

const readTerrain = (state) => ({ layout: describeLayout(state), tended: state.wilds.tended });

export const createLandscape = ({ regionId, map, store }) => {
  let shown = readTerrain(store.state);
  let current = resolveLand(map, regionId, store.state);
  let notify = () => {};

  const refresh = () => {
    const next = readTerrain(store.state);
    if (next.layout === shown.layout && next.tended === shown.tended) return;
    shown = next;
    current = resolveLand(map, regionId, store.state);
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
