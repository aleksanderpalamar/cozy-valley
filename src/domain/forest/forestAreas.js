import { isWithin } from '../tiles.js';

export const DayPart = Object.freeze({ DAWN: 'dawn', DAY: 'day', DUSK: 'dusk', NIGHT: 'night' });

const { DAWN, DAY, DUSK, NIGHT } = DayPart;

const area = (name, [left, top, right, bottom], { hasWater = false, hasShelter = false, quietHours }) =>
  Object.freeze({
    name,
    bounds: Object.freeze({ left, top, right, bottom }),
    hasWater,
    hasShelter,
    quietHours: Object.freeze(quietHours),
  });

export const FOREST_AREAS = Object.freeze({
  'old-rest': area('Pouso Velho', [6, 6, 20, 18], { hasShelter: true, quietHours: [DAWN, NIGHT] }),
  'deep-wood': area('Mata Fechada', [21, 6, 40, 24], { hasShelter: true, quietHours: [DAY, NIGHT] }),
  'high-stone': area('Pedra do Alto', [53, 4, 66, 20], { quietHours: [DAWN, DUSK] }),
  'stone-clearing': area('Clareira das Cinco Pedras', [4, 20, 24, 37], { quietHours: [DAWN, DUSK, NIGHT] }),
  'forest-edge': area('Boca da Mata', [54, 21, 71, 34], { quietHours: [DAWN, DUSK] }),
  'still-pool': area('Remanso', [34, 37, 52, 50], { hasWater: true, hasShelter: true, quietHours: [DAWN, DUSK, NIGHT] }),
  'pine-grove': area('Pinhal', [5, 38, 33, 50], { hasShelter: true, quietHours: [DAWN, NIGHT] }),
  stream: area('Beira do Córrego', [41, 14, 53, 36], { hasWater: true, quietHours: [DAWN, DUSK, NIGHT] }),
});

export const areaAt = (tile) => {
  const found = Object.entries(FOREST_AREAS).find(([, { bounds }]) => isWithin(bounds, tile));
  return found === undefined ? null : { areaId: found[0], ...found[1] };
};
