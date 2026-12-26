export const createAnnouncer = (clock, status) => {
  let hideTimer = null;
  let showing = null;
  let notice = null;

  const show = (entry) => {
    hideTimer?.remove();
    showing = entry;
    status.show(entry.message);
    hideTimer = clock.delayedCall(entry.durationMs, finish);
  };

  const hide = () => {
    hideTimer?.remove();
    hideTimer = null;
    showing = null;
    status.hide();
  };

  const isNoticeShowing = () => notice !== null && showing === notice;

  const settle = () => {
    if (isNoticeShowing()) return;
    if (notice === null) hide();
    else show(notice);
  };

  const finish = () => {
    if (isNoticeShowing()) notice = null;
    settle();
  };

  return {
    get isShowing() {
      return showing !== null;
    },
    clear: settle,
    announce: (message, durationMs) => show({ message, durationMs }),
    notify(message, durationMs) {
      const canShow = showing === null || isNoticeShowing();
      notice = { message, durationMs };
      if (canShow) settle();
    },
  };
};
