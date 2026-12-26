import { NatureCall, SoundCue } from './soundCues.js';

const isSameChoice = (screen, previous) =>
  screen.selected === previous.selected && screen.held === previous.held;

const cueInside = (screen, previous) => {
  if (screen.isError) return SoundCue.REFUSE;
  const isSamePage = screen.page === previous.page && screen.text === previous.text;
  if (!isSamePage) return SoundCue.CONFIRM;
  return isSameChoice(screen, previous) ? null : SoundCue.SELECT;
};

export const cueOfPanel = (panel, previous) => {
  if (panel === previous) return null;
  if (panel === null) return SoundCue.CLOSE;
  return previous === null ? SoundCue.OPEN : cueInside(panel, previous);
};

const isSamePlace = (view, previous) =>
  view.page === previous.page && view.number === previous.number && view.title === previous.title;

export const cueOfReader = (view, previous) => {
  if (view === null || previous === null || isSamePlace(view, previous)) {
    return cueOfPanel(view, previous);
  }
  return NatureCall.PAGE;
};

export const createBagCue = (chestPage) => (view, previous) => {
  if (view === null && previous?.page === chestPage) return SoundCue.CHEST_CLOSE;
  if (previous === null && view?.page === chestPage) return SoundCue.CHEST_OPEN;
  return cueOfPanel(view, previous);
};
