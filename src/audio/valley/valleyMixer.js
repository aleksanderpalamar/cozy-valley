import { Shelter } from '../../domain/soundscape/surroundings.js';
import { createFilter } from '../instruments.js';
import { Mood } from './mood.js';
import { createRoom } from './room.js';

const LEVEL_SECONDS = 0.05;
const MOOD_SECONDS = 0.5;
const ECHO = Object.freeze({ seconds: 0.27, feedback: 0.22, gain: 0.16 });
const LIMITER = Object.freeze({ threshold: -9, knee: 6, ratio: 12, attack: 0.003, release: 0.2 });

const MOOD_LEVELS = Object.freeze({
  [Mood.SILENT]: 1,
  [Mood.EXPLORING]: 1,
  [Mood.TELLING]: 0.6,
  [Mood.RESTING]: 0.35,
});

const NATURE_GAIN = 2.2;
const SHELTER_SECONDS = 0.45;
const WALLS = Object.freeze({
  [Shelter.OPEN]: Object.freeze({ cutoff: 16000, gain: 1 }),
  [Shelter.INDOORS]: Object.freeze({ cutoff: 620, gain: 0.55 }),
  [Shelter.UNDERGROUND]: Object.freeze({ cutoff: 300, gain: 0.2 }),
  [Shelter.UNDERWATER]: Object.freeze({ cutoff: 260, gain: 0.16 }),
});

const createLimiter = (context) => {
  const limiter = context.createDynamicsCompressor();
  Object.entries(LIMITER).forEach(([name, value]) => (limiter[name].value = value));
  limiter.connect(context.destination);
  return limiter;
};

const createEcho = (context, input, output) => {
  const delay = context.createDelay(1);
  const feedback = context.createGain();
  const wet = context.createGain();
  delay.delayTime.value = ECHO.seconds;
  feedback.gain.value = ECHO.feedback;
  wet.gain.value = ECHO.gain;
  input.connect(delay);
  delay.connect(feedback).connect(delay);
  delay.connect(wet).connect(output);
};

const createWall = (context, output) => {
  const filter = createFilter(context, 'lowpass', WALLS[Shelter.OPEN].cutoff);
  const volume = context.createGain();
  filter.connect(volume).connect(output);
  return {
    input: filter,
    setShelter(shelter) {
      const { cutoff, gain } = WALLS[shelter];
      filter.frequency.setTargetAtTime(cutoff, context.currentTime, SHELTER_SECONDS);
      volume.gain.setTargetAtTime(gain, context.currentTime, SHELTER_SECONDS);
    },
  };
};

export const createValleyMixer = (context, settings) => {
  const limiter = createLimiter(context);
  const openBus = ({ level }) => {
    const bus = context.createGain();
    bus.gain.value = level;
    bus.connect(limiter);
    return bus;
  };
  const buses = {
    music: openBus(settings.music),
    effects: openBus(settings.effects),
    ambience: openBus(settings.ambience),
  };
  const music = context.createGain();
  music.connect(buses.music);
  createEcho(context, music, buses.music);
  const effects = createRoom(context, buses.effects);
  const presence = context.createGain();
  presence.gain.value = NATURE_GAIN;
  presence.connect(buses.ambience);
  const nature = createRoom(context, presence);
  const wall = createWall(context, nature.input);

  return {
    music,
    effects: effects.input,
    outside: wall.input,
    inside: nature.input,
    syncLevels: () =>
      Object.entries(buses).forEach(([name, { gain }]) =>
        gain.setTargetAtTime(settings[name].level, context.currentTime, LEVEL_SECONDS),
      ),
    setPlace({ shelter, echo }) {
      wall.setShelter(shelter);
      [effects, nature].forEach((room) => room.setEcho(echo));
    },
    setMood: (mood) =>
      music.gain.setTargetAtTime(MOOD_LEVELS[mood], context.currentTime, MOOD_SECONDS),
  };
};
