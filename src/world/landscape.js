import { resolveLand } from '../domain/land.js';

const describeLayout = ({ land, homestead, plots }) =>
  JSON.stringify([
    Object.keys(land.cleared),
    homestead.buildings.map(({ buildingId, column, row }) => [buildingId, column, row]),
    [...plots.keys()],
  ]);

export const createLandscape = ({ regionId, map, store }) => {
  let layout = describeLayout(store.state);
  let current = resolveLand(map, regionId, store.state);
  let notify = () => {};

  const refresh = () => {
    const nextLayout = describeLayout(store.state);
    if (nextLayout === layout) return;
    layout = nextLayout;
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
