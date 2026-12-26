import { createFilter } from '../instruments.js';

const CHANGE_SECONDS = 0.6;
const REFLECTIONS = Object.freeze([
  Object.freeze({ seconds: 0.17, feedback: 0.42 }),
  Object.freeze({ seconds: 0.29, feedback: 0.36 }),
]);
const WALL_CUTOFF = 1900;

export const createRoom = (context, output) => {
  const input = context.createGain();
  const wet = context.createGain();
  wet.gain.value = 0;
  input.connect(output);
  wet.connect(output);

  REFLECTIONS.forEach(({ seconds, feedback }) => {
    const delay = context.createDelay(1);
    const wall = createFilter(context, 'lowpass', WALL_CUTOFF);
    const back = context.createGain();
    delay.delayTime.value = seconds;
    back.gain.value = feedback;
    input.connect(delay);
    delay.connect(wall).connect(back).connect(delay);
    wall.connect(wet);
  });

  return {
    input,
    setEcho: (level) => wet.gain.setTargetAtTime(level, context.currentTime, CHANGE_SECONDS),
  };
};
