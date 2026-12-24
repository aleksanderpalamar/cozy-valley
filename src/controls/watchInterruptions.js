export const watchInterruptions = (page, release) => {
  const { document } = page;
  ['blur', 'pagehide', 'orientationchange'].forEach((type) => page.addEventListener(type, release));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') release();
  });
};
