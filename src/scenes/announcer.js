export const createAnnouncer = (clock, status) => {
  let hideTimer = null;

  return {
    clear() {
      hideTimer?.remove();
      status.hide();
    },
    announce(message, durationMs) {
      hideTimer?.remove();
      status.show(message);
      hideTimer = clock.delayedCall(durationMs, () => status.hide());
    },
  };
};
