export const APP_WINDOW_QUERY =
  '(display-mode: standalone), (display-mode: fullscreen), (display-mode: window-controls-overlay)';

export const isAppWindow = (page) =>
  page.matchMedia(APP_WINDOW_QUERY).matches || page.navigator.standalone === true;
