const SCHEDULE_MS = 90;
const GESTURES = Object.freeze(['pointerup', 'keydown', 'click']);

export const openBrowserContext = (page) => () => {
  const Context = page.AudioContext ?? page.webkitAudioContext;
  return Context ? new Context({ latencyHint: 'playback' }) : null;
};

export const createPageTimer = (page) => {
  let timerId = null;
  return {
    start(action) {
      timerId = page.setInterval(action, SCHEDULE_MS);
    },
    stop() {
      page.clearInterval(timerId);
      timerId = null;
    },
  };
};

export const onGesture = (page, listener) =>
  GESTURES.forEach((type) => page.addEventListener(type, listener, { capture: true, passive: true }));
