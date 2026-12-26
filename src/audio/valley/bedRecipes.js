import { Bed } from '../../domain/soundscape/ambientBeds.js';

const layer = (gain, filters, swells = []) =>
  Object.freeze({ gain, filters: Object.freeze(filters), swells: Object.freeze(swells) });

const filter = (type, cutoff, q = 0.7) => Object.freeze({ type, cutoff, q });

const swell = (hertz, depth) => Object.freeze({ hertz, depth });

export const BED_LAYERS = Object.freeze({
  [Bed.DRIZZLE]: [layer(0.032, [filter('highpass', 1900), filter('lowpass', 4600)], [swell(0.31, 0.12)])],
  [Bed.DOWNPOUR]: [layer(0.085, [filter('highpass', 380), filter('lowpass', 3000)], [swell(0.13, 0.15)])],
  [Bed.WIND]: [
    layer(0.8, [filter('lowpass', 300)], [swell(0.07, 0.24), swell(0.113, 0.16)]),
    layer(0.12, [filter('bandpass', 620, 2.2)], [swell(0.09, 0.4)]),
  ],
  [Bed.LEAVES]: [
    layer(0.085, [filter('bandpass', 2500, 0.6)], [swell(0.16, 0.24), swell(0.061, 0.2)]),
  ],
  [Bed.RIVER]: [
    layer(0.15, [filter('bandpass', 560, 0.6)], [swell(0.83, 0.12)]),
    layer(0.045, [filter('bandpass', 1500, 0.9)], [swell(2.3, 0.18), swell(0.37, 0.12)]),
  ],
  [Bed.LAKE]: [layer(0.24, [filter('bandpass', 330, 0.9)], [swell(0.27, 0.26), swell(0.11, 0.18)])],
  [Bed.SEA]: [
    layer(0.34, [filter('lowpass', 520)], [swell(0.083, 0.34)]),
    layer(0.05, [filter('bandpass', 1900, 0.5)], [swell(0.083, 0.38), swell(0.21, 0.08)]),
  ],
  [Bed.FOUNTAIN]: [layer(0.07, [filter('bandpass', 1700, 0.8)], [swell(1.9, 0.12), swell(0.6, 0.1)])],
  [Bed.FIRE]: [layer(0.4, [filter('lowpass', 210)], [swell(1.3, 0.16), swell(0.4, 0.16)])],
  [Bed.ROOF]: [
    layer(0.17, [filter('bandpass', 430, 0.8)], [swell(0.21, 0.14)]),
    layer(0.02, [filter('bandpass', 1900, 1.2)], [swell(3.1, 0.2)]),
  ],
  [Bed.GROTTO]: [layer(0.6, [filter('bandpass', 150, 3)], [swell(0.05, 0.3)])],
});
