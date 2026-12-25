import { toGameTime } from '../domain/time/clock.js';
import { passTime } from '../domain/time/passTime.js';

export const createTimekeeper = ({ store, stopwatch, isRunning }) => {
  let elapsedMs = 0;

  return {
    get elapsedMs() {
      return elapsedMs;
    },
    tick() {
      const lapMs = stopwatch.lap();
      elapsedMs = isRunning() ? lapMs : 0;
      if (elapsedMs > 0) store.update(passTime(store.state, toGameTime(elapsedMs)));
    },
  };
};
