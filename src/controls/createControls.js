import { createControlsPreference } from './controlsPreference.js';
import { InputKind, createControlsState } from './controlsState.js';

const TOUCH_FIRST_QUERY = '(pointer: coarse)';
const POINTER_KINDS = Object.freeze({ touch: InputKind.TOUCH, mouse: InputKind.MOUSE });

export const createControls = (page) => {
  const { document } = page;
  const device = page.matchMedia(TOUCH_FIRST_QUERY);
  const preference = createControlsPreference(() => page.localStorage);
  const state = createControlsState({ preference, isTouchFirst: device.matches });

  const showMode = () => {
    document.body.dataset.controls = state.isTouch ? 'touch' : 'keys';
  };
  const notePointer = ({ pointerType }) => {
    if (pointerType in POINTER_KINDS) state.noteInput(POINTER_KINDS[pointerType]);
  };

  state.onChange(showMode);
  showMode();
  device.addEventListener('change', ({ matches }) => state.noteDevice(matches));
  page.addEventListener('pointerdown', notePointer, { capture: true });
  page.addEventListener('keydown', () => state.noteInput(InputKind.KEYBOARD), { capture: true });
  return state;
};
