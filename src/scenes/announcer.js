export const createAnnouncer = (clock, status) => {
  let hideTimer = null;

  const hide = () => {
    hideTimer?.remove();
    hideTimer = null;
    status.hide();
  };

  return {
    get isShowing() {
      return hideTimer !== null;
    },
    clear: hide,
    announce(message, durationMs) {
      hideTimer?.remove();
      status.show(message);
      hideTimer = clock.delayedCall(durationMs, hide);
    },
  };
};
