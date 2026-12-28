import Phaser from 'phaser';
import { createOpeningSession } from './openingSession.js';
import { createOpeningStage } from './openingStage.js';

export const createOpening = (scene, context) => {
  const { store, regionId, hud, village, isBusy, visualEffects } = context;
  const session = createOpeningSession({
    store,
    regionId,
    village,
    isBusy,
    view: hud.festivalOpening,
    stage: createOpeningStage(scene, context),
    isCalm: () => visualEffects.isReduced,
  });

  hud.festivalOpening.bind({ onAdvance: session.confirm, onSkip: session.close });
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.abandon);
  return session;
};
