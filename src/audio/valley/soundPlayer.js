import { createPanner } from './panner.js';
import { recipeOf } from './recipes/recipeBook.js';
import { createSoundLayers, endOf } from './soundLayers.js';
import { createVoiceLimit } from './voiceLimit.js';

const VARIATION = Object.freeze({ pitch: 0.12, level: 0.25 });
const TAIL_SECONDS = 0.2;

const vary = (amount, random) => 1 + (random() - 0.5) * amount;

export const createSoundPlayer = ({ context, voices, random = Math.random }) => {
  const layers = createSoundLayers({ context, voices });
  const limit = createVoiceLimit();

  const openPlace = (pan, seconds, output) => {
    const { node } = createPanner(context, pan);
    const ending = context.createOscillator();
    const mute = context.createGain();
    mute.gain.value = 0;
    node.connect(output);
    ending.connect(mute).connect(node);
    ending.onended = () => node.disconnect();
    ending.start(context.currentTime);
    ending.stop(context.currentTime + seconds + TAIL_SECONDS);
    return node;
  };

  return {
    play({ cue, level = 1, pan = 0 }, output) {
      const { priority, compose, isTuned = false } = recipeOf(cue);
      const sounds = compose(random);
      const now = context.currentTime;
      const seconds = Math.max(...sounds.map(endOf));
      if (!limit.admit(cue, priority, { now, seconds })) return;
      const moment = {
        startsAt: now,
        level: level * vary(VARIATION.level, random),
        pitch: isTuned ? 1 : vary(VARIATION.pitch, random),
        output: openPlace(pan, seconds, output),
      };
      sounds.forEach((layer) => layers.play(layer, moment));
    },
  };
};
