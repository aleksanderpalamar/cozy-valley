import { EventTrack } from '../../domain/soundscape/performance.js';
import { createDanceStage } from './danceStage.js';

export const createDance = ({ store, performance, visualEffects }) => {
  let stage = null;

  const clear = () => {
    stage?.stop();
    stage = null;
  };

  return {
    start(details) {
      clear();
      const { protagonist } = store.state;
      stage = createDanceStage({ ...details, protagonist, isCalm: visualEffects.isReduced });
      stage.start();
      performance.start(EventTrack.COMMUNITY_DANCE);
      return stage;
    },
    stop() {
      clear();
      performance.stop();
    },
  };
};
