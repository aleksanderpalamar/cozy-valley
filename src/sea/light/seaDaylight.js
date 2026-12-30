import { readUnderwater } from '../../domain/illumination/underwaterLight.js';
import { ItemId } from '../../domain/items.js';
import { resolveLights } from '../../domain/regionLights.js';
import { hasGear } from '../../domain/sea/gear.js';
import { createDaylightView } from '../../scenes/daylightView.js';

const FULL = 255;
const STEP = 4;
const LANTERN = Object.freeze({ radius: 84, halo: 0xfff0d0, strength: 0.75, lift: 10 });
const GLOW_STRENGTH = 0.55;

const snap = (value) => Math.round(value / STEP) * STEP;

export const createSeaDaylight = (scene, { map, world, store, player, depth }) => {
  const view = createDaylightView(scene, world);
  const glows = resolveLights(map, store.state).map((light) => ({ ...light, strength: GLOW_STRENGTH }));
  let isShown = true;

  const listLantern = (isDim) => {
    if (!isDim || !hasGear(store.state, ItemId.SEA_LANTERN)) return [];
    const { x, y } = player.position;
    return [{ ...LANTERN, x: snap(x), y: snap(y - LANTERN.lift) }];
  };

  return {
    setShown(next) {
      isShown = next;
      view.setShown(next);
    },
    update() {
      if (!isShown) return;
      const { tint, isDim } = readUnderwater(store.state, depth);
      view.render(tint.map((channel) => Math.round(channel * FULL)), [...glows, ...listLantern(isDim)]);
    },
  };
};
