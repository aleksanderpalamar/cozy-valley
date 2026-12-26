import { createInstruments } from './instruments.js';

const LEVEL_SECONDS = 0.05;
const ECHO = Object.freeze({ seconds: 0.36, feedback: 0.28, gain: 0.22 });
const WOBBLE = Object.freeze({ hertz: 0.7, cents: 6 });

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

const createWobble = (context) => {
  const oscillator = context.createOscillator();
  const depth = context.createGain();
  oscillator.frequency.value = WOBBLE.hertz;
  depth.gain.value = WOBBLE.cents;
  oscillator.connect(depth);
  oscillator.start();
  return depth;
};

export const createMixer = (context, level) => {
  const master = context.createGain();
  const music = context.createGain();
  master.gain.value = level;
  music.connect(master).connect(context.destination);
  createEcho(context, music, master);
  const instruments = createInstruments(context, createWobble(context));

  return {
    setLevel: (next) => master.gain.setTargetAtTime(next, context.currentTime, LEVEL_SECONDS),
    openTrack(fadeSeconds) {
      const track = context.createGain();
      const now = context.currentTime;
      track.gain.setValueAtTime(0, now);
      track.gain.linearRampToValueAtTime(1, now + fadeSeconds);
      track.connect(music);
      const hiss = instruments.startHiss(track);

      return {
        play: (note, when, seconds) => instruments.play(note, { when, seconds, output: track }),
        close(closingSeconds, onSilent = () => {}) {
          const { currentTime } = context;
          track.gain.cancelScheduledValues(currentTime);
          track.gain.setTargetAtTime(0, currentTime, closingSeconds / 4);
          hiss.onended = () => {
            track.disconnect();
            onSilent();
          };
          hiss.stop(currentTime + closingSeconds);
        },
      };
    },
  };
};
