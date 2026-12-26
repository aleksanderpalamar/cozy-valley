import { createFilter, createNoise } from '../instruments.js';

const LOOP_SECONDS = 7;
const CHANGE_SECONDS = 1.2;
const RAIN = Object.freeze({ lowest: 700, highest: 4600, gain: 0.16 });
const WIND = Object.freeze({ cutoff: 340, gain: 0.3 });
const GUST = Object.freeze({ hertz: 0.11, cutoff: 130 });

export const createWeatherSound = (context, output) => {
  const source = context.createBufferSource();
  const rain = context.createGain();
  const wind = context.createGain();
  const windFilter = createFilter(context, 'lowpass', WIND.cutoff);
  const gust = context.createOscillator();
  const gustDepth = context.createGain();

  source.buffer = createNoise(context, LOOP_SECONDS);
  source.loop = true;
  rain.gain.value = 0;
  wind.gain.value = 0;
  gust.frequency.value = GUST.hertz;
  gustDepth.gain.value = GUST.cutoff;
  gust.connect(gustDepth).connect(windFilter.frequency);
  source
    .connect(createFilter(context, 'highpass', RAIN.lowest))
    .connect(createFilter(context, 'lowpass', RAIN.highest))
    .connect(rain)
    .connect(output);
  source.connect(windFilter).connect(wind).connect(output);
  source.start();
  gust.start();

  const drift = (param, value) => param.setTargetAtTime(value, context.currentTime, CHANGE_SECONDS);

  return {
    render(levels) {
      drift(rain.gain, levels.rain * RAIN.gain);
      drift(wind.gain, levels.wind * WIND.gain);
    },
  };
};
