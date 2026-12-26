import { isWeed } from '../domain/wilds.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Gesture } from '../player/gestures.js';
import { notifyWear } from '../tools/notifyWear.js';
import { createHarvestEffects } from './harvestEffects.js';
import { createHarvestSession } from './harvestSession.js';
import { noteAboutWeeds } from './weedNotes.js';

const MESSAGE_DURATION_MS = 2200;
const NOTE_DURATION_MS = 4500;
const CLEAN_MESSAGE = 'Terra limpa outra vez.';

const describeYields = (yields) =>
  yields.map(({ itemId, quantity }) => `+${quantity} ${ITEM_CATALOG[itemId].name}`).join(' · ');

const describeProgress = (remaining) =>
  remaining === 1 ? 'Só mais um golpe!' : `Faltam ${remaining} golpes.`;

const describeCleaning = ({ prop, yields }, day) => {
  const note = noteAboutWeeds(prop, day);
  if (note !== null) return `${describeYields(yields)}. ${note}`;
  return yields.length > 0 ? describeYields(yields) : CLEAN_MESSAGE;
};

const describeResult = (result, day) => {
  const { ok, reason, remaining } = result;
  if (!ok) return FAILURE_MESSAGES[reason];
  return remaining > 0 ? describeProgress(remaining) : describeCleaning(result, day);
};

const durationOf = ({ ok, prop, remaining }) =>
  ok && remaining === 0 && isWeed(prop) ? NOTE_DURATION_MS : MESSAGE_DURATION_MS;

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
      announcer.announce(describeResult(result, store.state.clock.day), durationOf(result));
      notifyWear(announcer, result.wear);
    },
  });
  return { use: () => session.use(player.target) };
};
