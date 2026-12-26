import { createMusicSettings } from '../audio/musicSettings.js';
import { createPageTimer, onGesture, openBrowserContext } from '../audio/browserAudio.js';
import { createSoundtrack } from '../audio/soundtrack.js';
import { createDirector } from './director.js';
import { bindPrologueControls } from './prologueControls.js';
import { createPrologueView } from './prologueView.js';
import { bindSoundControls } from './soundControls.js';

export const createPrologue = ({ store, page }) => {
  const settings = createMusicSettings(() => page.localStorage);
  const soundtrack = createSoundtrack({
    settings,
    openContext: openBrowserContext(page),
    timer: createPageTimer(page),
  });
  const director = createDirector({ store, view: createPrologueView(page.document), soundtrack });

  page.document.addEventListener('visibilitychange', () => {
    if (page.document.hidden) director.pause();
  });
  onGesture(page, soundtrack.unlock);
  bindPrologueControls(page, { director, settings });
  bindSoundControls(page.document, settings);
  return director;
};
