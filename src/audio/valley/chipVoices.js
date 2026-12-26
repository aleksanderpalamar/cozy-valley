import { Timbre } from '../../music/figures.js';
import { toHertz } from '../instruments.js';

const HARMONICS = 20;
const SILENT = 0;
const ATTACK_SECONDS = 0.004;
const RELEASE_SECONDS = 0.018;
const TAIL_SECONDS = 0.1;
const GATE = 0.88;
const DECAY = Object.freeze({ share: 0.55, seconds: 0.12 });
const VIBRATO = Object.freeze({ hertz: 5.2, cents: 9, delay: 0.32, longNote: 0.6 });

const DUTY = Object.freeze({
  [Timbre.THIN]: 0.125,
  [Timbre.BRIGHT]: 0.25,
  [Timbre.HOLLOW]: 0.5,
});

const createPulse = (context, duty) => {
  const cosines = new Float32Array(HARMONICS + 1);
  const sines = new Float32Array(HARMONICS + 1);
  for (let harmonic = 1; harmonic <= HARMONICS; harmonic += 1) {
    cosines[harmonic] = (2 * Math.sin(Math.PI * harmonic * duty)) / (Math.PI * harmonic);
  }
  return context.createPeriodicWave(cosines, sines);
};

const createVibrato = (context) => {
  const oscillator = context.createOscillator();
  oscillator.frequency.value = VIBRATO.hertz;
  oscillator.start();
  return oscillator;
};

export const createChipVoices = (context) => {
  const pulses = Object.fromEntries(
    Object.entries(DUTY).map(([timbre, duty]) => [timbre, createPulse(context, duty)]),
  );
  const vibrato = createVibrato(context);

  const shape = (oscillator, { gain, when, seconds, sustain }, output) => {
    const envelope = context.createGain();
    const closesAt = when + seconds * GATE;
    envelope.gain.setValueAtTime(SILENT, when);
    envelope.gain.linearRampToValueAtTime(gain, when + ATTACK_SECONDS);
    envelope.gain.setTargetAtTime(gain * sustain, when + ATTACK_SECONDS, DECAY.seconds);
    envelope.gain.setTargetAtTime(SILENT, closesAt, RELEASE_SECONDS);
    oscillator.connect(envelope).connect(output);
    oscillator.start(when);
    oscillator.stop(closesAt + TAIL_SECONDS);
  };

  const sway = (oscillator, { when, seconds }) => {
    if (seconds < VIBRATO.longNote) return;
    const depth = context.createGain();
    depth.gain.setValueAtTime(SILENT, when + VIBRATO.delay);
    depth.gain.linearRampToValueAtTime(VIBRATO.cents, when + seconds);
    vibrato.connect(depth).connect(oscillator.detune);
    oscillator.onended = () => vibrato.disconnect(depth);
  };

  const createTone = (pitch) => {
    const oscillator = context.createOscillator();
    oscillator.frequency.value = toHertz(pitch);
    return oscillator;
  };

  return {
    playPulse({ pitch, timbre }, moment, output) {
      const oscillator = createTone(pitch);
      oscillator.setPeriodicWave(pulses[timbre]);
      sway(oscillator, moment);
      shape(oscillator, { ...moment, sustain: DECAY.share }, output);
    },
    playTriangle({ pitch }, moment, output) {
      const oscillator = createTone(pitch);
      oscillator.type = 'triangle';
      shape(oscillator, { ...moment, sustain: 1 }, output);
    },
  };
};
