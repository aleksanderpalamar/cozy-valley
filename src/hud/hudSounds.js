import { BagPage } from '../bag/bagSession.js';
import { createCueFollower } from '../audio/createCueFollower.js';
import { createBagCue, cueOfPanel, cueOfReader } from '../domain/soundscape/screenCues.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';

const withSound = (view, nameCue, announce) => {
  const follow = createCueFollower(nameCue, announce);
  const render = (content) => {
    view.render(content);
    follow(content);
  };
  return Object.create(view, { render: { value: render } });
};

export const addHudSounds = (hud, announce) => ({
  ...hud,
  panel: withSound(hud.panel, cueOfPanel, announce),
  bag: withSound(hud.bag, createBagCue(BagPage.CHEST), announce),
  reader: withSound(hud.reader, cueOfReader, announce),
  journal: withSound(hud.journal, cueOfReader, announce),
});

export const bindDialogSounds = (dialog, announce) => {
  dialog.addEventListener('click', ({ target }) => {
    if (target.closest('button')) announce(SoundCue.CONFIRM);
  });
  dialog.addEventListener('cancel', () => announce(SoundCue.CLOSE));
};
