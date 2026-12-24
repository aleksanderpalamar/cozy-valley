import { resolveBottomInset } from './viewInset.js';

const TOUCH_MIN_ZOOM = 2;

export const createViewport = ({ page, controls }) => {
  const { document } = page;
  const measure = (selector) => document.querySelector(selector).getBoundingClientRect();

  return {
    get minZoom() {
      return controls.isTouch ? TOUCH_MIN_ZOOM : 1;
    },
    get bottomInset() {
      return resolveBottomInset({
        height: page.innerHeight,
        hotbar: measure('#hotbar'),
        stick: controls.isTouch ? measure('#stick') : null,
      });
    },
    onChange: controls.onChange,
  };
};
