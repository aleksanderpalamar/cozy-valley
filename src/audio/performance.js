export const createPerformance = () => {
  let track = null;

  return {
    get track() {
      return track;
    },
    start(next) {
      track = next;
    },
    stop() {
      track = null;
    },
  };
};
