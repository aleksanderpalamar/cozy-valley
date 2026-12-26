import { Drum, Voice } from './score.js';

const CONCERT_PITCH = Object.freeze({ midi: 69, hertz: 440 });
const SILENT = 0.0001;
const NOISE_SECONDS = 2;
const KICK = Object.freeze({ from: 110, to: 42, seconds: 0.16, gain: 0.3 });
const BRUSH = Object.freeze({ cutoff: 5200, seconds: 0.07, gain: 0.05 });
const HISS = Object.freeze({ cutoff: 3400, gain: 0.006 });

const TIMBRES = Object.freeze({
  [Voice.LEAD]: Object.freeze({ wave: 'square', cutoff: 1500, gain: 0.11, attack: 0.025, release: 0.5 }),
  [Voice.PAD]: Object.freeze({ wave: 'triangle', cutoff: 1100, gain: 0.1, attack: 0.02, release: 0.7 }),
  [Voice.BASS]: Object.freeze({ wave: 'triangle', cutoff: 420, gain: 0.26, attack: 0.03, release: 0.4 }),
});

export const toHertz = (midi) => CONCERT_PITCH.hertz * 2 ** ((midi - CONCERT_PITCH.midi) / 12);

export const createNoise = (context, seconds = NOISE_SECONDS) => {
  const length = seconds * context.sampleRate;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) samples[index] = Math.random() * 2 - 1;
  return buffer;
};

export const createFilter = (context, type, cutoff) => {
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = cutoff;
  return filter;
};

export const createInstruments = (context, wobble) => {
  const noise = createNoise(context);

  const createGain = (value) => {
    const gain = context.createGain();
    gain.gain.value = value;
    return gain;
  };

  const createNoiseSource = () => {
    const source = context.createBufferSource();
    source.buffer = noise;
    return source;
  };

  const playTone = ({ voice, pitch }, { when, seconds, output }) => {
    const { wave, cutoff, gain, attack, release } = TIMBRES[voice];
    const oscillator = context.createOscillator();
    const envelope = createGain(SILENT);
    const endsAt = when + seconds + release;

    oscillator.type = wave;
    oscillator.frequency.value = toHertz(pitch);
    wobble.connect(oscillator.detune);
    envelope.gain.setValueAtTime(SILENT, when);
    envelope.gain.linearRampToValueAtTime(gain, when + attack);
    envelope.gain.setTargetAtTime(SILENT, when + attack, (seconds + release) / 4);
    oscillator.connect(createFilter(context, 'lowpass', cutoff)).connect(envelope).connect(output);
    oscillator.onended = () => wobble.disconnect(oscillator.detune);
    oscillator.start(when);
    oscillator.stop(endsAt);
  };

  const playKick = ({ when, output }) => {
    const oscillator = context.createOscillator();
    const envelope = createGain(KICK.gain);
    oscillator.frequency.setValueAtTime(KICK.from, when);
    oscillator.frequency.exponentialRampToValueAtTime(KICK.to, when + KICK.seconds);
    envelope.gain.setValueAtTime(KICK.gain, when);
    envelope.gain.exponentialRampToValueAtTime(SILENT, when + KICK.seconds);
    oscillator.connect(envelope).connect(output);
    oscillator.start(when);
    oscillator.stop(when + KICK.seconds);
  };

  const playBrush = ({ when, output }) => {
    const source = createNoiseSource();
    const envelope = createGain(BRUSH.gain);
    envelope.gain.setValueAtTime(BRUSH.gain, when);
    envelope.gain.exponentialRampToValueAtTime(SILENT, when + BRUSH.seconds);
    source.connect(createFilter(context, 'highpass', BRUSH.cutoff)).connect(envelope).connect(output);
    source.start(when);
    source.stop(when + BRUSH.seconds);
  };

  return {
    play(note, place) {
      if (note.voice !== Voice.BEAT) playTone(note, place);
      else if (note.pitch === Drum.KICK) playKick(place);
      else playBrush(place);
    },
    startHiss(output) {
      const source = createNoiseSource();
      source.loop = true;
      source.connect(createFilter(context, 'lowpass', HISS.cutoff)).connect(createGain(HISS.gain)).connect(output);
      source.start();
      return source;
    },
  };
};
