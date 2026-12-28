import { openSong } from '../../music/songbook.js';
import { createPageTimer, onGesture, openBrowserContext } from '../browserAudio.js';
import { createSoundDirector } from './soundDirector.js';
import { createValleyAudio } from './valleyAudio.js';

const followVisibility = (page, audio) => {
  const { document } = page;
  document.addEventListener('visibilitychange', () => audio.setVisible(!document.hidden));
  page.addEventListener('pagehide', () => audio.setVisible(false));
  page.addEventListener('pageshow', () => audio.setVisible(!document.hidden));
};

export const createValleySound = ({ store, page, settings, events, readMood, readPerformance }) => {
  const audio = createValleyAudio({
    settings,
    openSong,
    openContext: openBrowserContext(page),
    timer: createPageTimer(page),
  });
  onGesture(page, audio.unlock);
  followVisibility(page, audio);
  return createSoundDirector({
    store,
    audio,
    events,
    readMood,
    readPerformance,
    now: () => page.performance.now(),
  });
};
