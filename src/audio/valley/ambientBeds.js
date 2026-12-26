import { Bed } from '../../domain/soundscape/ambientBeds.js';
import { createFilter, createNoise } from '../instruments.js';
import { BED_LAYERS } from './bedRecipes.js';
import { createPanner } from './panner.js';

const LOOP_SECONDS = 9;
const CHANGE_SECONDS = 1.3;
const SMALLEST_CHANGE = 0.004;
const WEATHER_BEDS = Object.freeze([Bed.DRIZZLE, Bed.DOWNPOUR, Bed.WIND, Bed.LEAVES]);

const hasChanged = (before, { level, pan }) =>
  Math.abs(before.level - level) > SMALLEST_CHANGE ||
  Math.abs(before.pan - pan) > SMALLEST_CHANGE ||
  (level === 0 && before.level !== 0);

const createSwell = (context, swells) => {
  const output = context.createGain();
  output.gain.value = 1 - swells.reduce((sum, { depth }) => sum + depth, 0);
  swells.forEach(({ hertz, depth }) => {
    const tide = context.createOscillator();
    const amount = context.createGain();
    tide.frequency.value = hertz;
    amount.gain.value = depth;
    tide.connect(amount).connect(output.gain);
    tide.start();
  });
  return output;
};

export const createAmbientBeds = (context, { outside, inside }) => {
  const noise = createNoise(context, LOOP_SECONDS);

  const openLayer = ({ gain, filters, swells }, output) => {
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = noise;
    source.loop = true;
    volume.gain.value = gain;
    const filtered = filters.reduce((input, { type, cutoff, q }) => {
      const filter = createFilter(context, type, cutoff);
      filter.Q.value = q;
      return input.connect(filter);
    }, source);
    filtered.connect(createSwell(context, swells)).connect(volume).connect(output);
    source.start(0, Math.random() * LOOP_SECONDS);
  };

  const openBed = (bed) => {
    const fader = context.createGain();
    const panner = createPanner(context, 0);
    fader.gain.value = 0;
    fader.connect(panner.node).connect(WEATHER_BEDS.includes(bed) ? outside : inside);
    BED_LAYERS[bed].forEach((layer) => openLayer(layer, fader));
    return { fader, panner, heard: { level: 0, pan: 0 } };
  };

  const beds = new Map(Object.values(Bed).map((bed) => [bed, openBed(bed)]));

  return {
    render(levels) {
      beds.forEach((bed, name) => {
        const next = levels[name];
        if (!hasChanged(bed.heard, next)) return;
        bed.heard = next;
        bed.fader.gain.setTargetAtTime(next.level, context.currentTime, CHANGE_SECONDS);
        if (next.level > 0) bed.panner.moveTo(next.pan, CHANGE_SECONDS);
      });
    },
  };
};
