import { readAir } from '../domain/sea/air.js';
import { isAtSea } from '../domain/sea/seaPlaces.js';
import { describeSeaSign } from '../domain/sea/seaSign.js';

const SILENT_GUIDE = Object.freeze({ update: () => {}, close: () => {} });

export const createSeaGuide = (_scene, { regionId, player, store, hud }) => {
  if (!isAtSea(regionId)) return SILENT_GUIDE;
  let shown = null;

  const renderSign = () => {
    const sign = describeSeaSign(store.state, regionId, player.location);
    const key = JSON.stringify(sign);
    if (key === shown) return;
    shown = key;
    hud.caveSign.render(sign);
  };

  return {
    update() {
      renderSign();
      hud.air.render(readAir(store.state));
    },
    close() {
      hud.caveSign.render(null);
      hud.air.render(null);
    },
  };
};
