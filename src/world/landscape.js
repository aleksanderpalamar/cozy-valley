import { toSpotId } from '../domain/gathering.js';
import { advanceAnimals } from '../domain/husbandry.js';
import { advanceLand, resolveLand } from '../domain/land.js';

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

  const advance = (elapsedMs, occupiedTiles) => {
    const { land, homestead } = store.state;
    const occupied = occupiedTiles.map((tile) => toSpotId(regionId, tile));
    const next = {
      land: advanceLand(land, elapsedMs, occupied),
      homestead: advanceAnimals(homestead, elapsedMs),
    };
    if (next.land !== land || next.homestead !== homestead) store.update(next);
  };

  return {
    get current() {
      return current;
    },
    onChange(listener) {
      notify = listener;
    },
    refresh,
    update(elapsedMs, occupiedTiles) {
      advance(elapsedMs, occupiedTiles);
      refresh();
    },
  };
};
