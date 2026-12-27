import { createAudioSettings } from '../../src/audio/audioSettings.js';
import { Mood } from '../../src/audio/valley/mood.js';
import { createValleyAudio } from '../../src/audio/valley/valleyAudio.js';
import { SILENT_SOUNDSCAPE } from '../../src/domain/soundscape/soundscape.js';
import { openSong } from '../../src/music/songbook.js';
import { createFakeContext, createFakeStorage } from './fakeAudio.js';

export const sceneOf = (track, changes = {}) => ({ track, mood: Mood.EXPLORING, soundscape: SILENT_SOUNDSCAPE, ...changes });
export const settle = () => new Promise((resolve) => setImmediate(resolve));

export const setUp = ({ open = createFakeContext } = {}) => {
  const contexts = [];
  const timers = [];
  const opened = [];
  const settings = createAudioSettings(createFakeStorage);
  const audio = createValleyAudio({
    settings,
    openContext() {
      const context = open();
      contexts.push(context);
      return context;
    },
    timer: { start: (action) => timers.push(action), stop: () => (timers.length = 0) },
    openSong(track) {
      opened.push(track);
      return openSong(track);
    },
  });
  const run = (seconds) => {
    const [context] = contexts;
    const end = context.currentTime + seconds;
    for (let now = context.currentTime; now < end; now += 0.1) {
      context.advanceTo(now);
      timers.forEach((action) => action());
    }
  };
  return { audio, settings, contexts, timers, opened, run };
};
