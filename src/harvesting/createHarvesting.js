import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Gesture } from '../player/gestures.js';
import { createHarvestEffects } from './harvestEffects.js';
import { createHarvestSession } from './harvestSession.js';

const MESSAGE_DURATION_MS = 2200;

const describeYields = (yields) =>
  yields.map(({ itemId, quantity }) => `+${quantity} ${ITEM_CATALOG[itemId].name}`).join(' · ');

const describeProgress = (remaining) =>
  remaining === 1 ? 'Só mais um golpe!' : `Faltam ${remaining} golpes.`;

const describeResult = ({ ok, reason, remaining, yields }) => {
  if (!ok) return FAILURE_MESSAGES[reason];
  return remaining > 0 ? describeProgress(remaining) : describeYields(yields);
};

export const createHarvesting = (scene, { regionId, landscape, store, player, announcer, props }) => {
  const effects = createHarvestEffects(scene, { props, player });
  const session = createHarvestSession({
    regionId,
    landscape,
    store,
    showResult(result, target) {
      if (result.ok) {
        player.perform(Gesture.WORK);
        effects.play(result, target);
      }
      announcer.announce(describeResult(result), MESSAGE_DURATION_MS);
    },
  });
  return { use: () => session.use(player.target) };
};
