import { createFilter, createNoise } from '../instruments.js';

const SILENT = 0.0001;
const GRAIN_SAMPLES = 3;

export const LayerKind = Object.freeze({ NOISE: 'noise', TONE: 'tone', NOTE: 'note' });

const coarsen = (buffer) => {
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = samples[index - (index % GRAIN_SAMPLES)];
  }
  return buffer;
};

export const endOf = ({ delay, seconds }) => delay + seconds;

export const createSoundLayers = ({ context, voices }) => {
  const grit = coarsen(createNoise(context));

  const shape = ({ gain, attack, seconds }, when, level) => {
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(SILENT, when);
    envelope.gain.linearRampToValueAtTime(gain * level, when + attack);
    envelope.gain.exponentialRampToValueAtTime(SILENT, when + seconds);
    return envelope;
  };

  const slide = (param, from, to, when, seconds) => {
    param.setValueAtTime(from, when);
    param.exponentialRampToValueAtTime(to, when + seconds);
  };

  const playNoise = (layer, { when, level, pitch, output }) => {
    const source = context.createBufferSource();
    const filter = createFilter(context, layer.filter, layer.from * pitch);
    source.buffer = grit;
    source.loop = true;
    filter.Q.value = layer.q;
    slide(filter.frequency, layer.from * pitch, layer.to * pitch, when, layer.seconds);
    source.connect(filter).connect(shape(layer, when, level)).connect(output);
    source.start(when, Math.random());
    source.stop(when + layer.seconds);
    return source;
  };

  const playTone = (layer, { when, level, pitch, output }) => {
    const oscillator = context.createOscillator();
    oscillator.type = layer.wave;
    slide(oscillator.frequency, layer.from * pitch, layer.to * pitch, when, layer.seconds);
    oscillator.connect(shape(layer, when, level)).connect(output);
    oscillator.start(when);
    oscillator.stop(when + layer.seconds);
    return oscillator;
  };

  const playNote = ({ pitch, timbre, gain, seconds }, { when, level, output }) =>
    voices.playPulse({ pitch, timbre }, { gain: gain * level, when, seconds }, output);

  return {
    play(layer, { startsAt, ...moment }) {
      const place = { ...moment, when: startsAt + layer.delay };
      switch (layer.kind) {
        case LayerKind.NOISE:
          return playNoise(layer, place);
        case LayerKind.TONE:
          return playTone(layer, place);
        default:
          return playNote(layer, place);
      }
    },
  };
};
