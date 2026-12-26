import { Mood } from './mood.js';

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

  return {
    music,
    effects: buses.effects,
    ambience: buses.ambience,
    syncLevels: () =>
      Object.entries(buses).forEach(([name, { gain }]) =>
        gain.setTargetAtTime(settings[name].level, context.currentTime, LEVEL_SECONDS),
      ),
    setMood: (mood) =>
      music.gain.setTargetAtTime(MOOD_LEVELS[mood], context.currentTime, MOOD_SECONDS),
  };
};
