export const watchForUpdates = (page, search) => {
  const searchWhenVisible = () => {
    if (page.document.visibilityState === 'visible') search();
  };
  page.addEventListener('online', search);
  page.document.addEventListener('visibilitychange', searchWhenVisible);
};
