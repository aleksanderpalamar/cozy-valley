import Phaser from 'phaser';
import { Direction } from '../domain/direction.js';
import { seasonOf } from '../domain/time/calendar.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Gesture } from '../player/gestures.js';
import { notifyWear } from '../tools/notifyWear.js';
import { createActionEffects } from './actionEffects.js';
import { describePlanting } from './describeSeed.js';
import { createFarmingSession } from './farmingSession.js';
import { createPlotsView } from './plotsView.js';
import { createTargetMarker } from './targetMarker.js';

const MESSAGE_DURATION_MS = 2200;
const PLANTING_DURATION_MS = 4500;

const createPresenter = (scene, { map, attire, player, hotbar, announcer, store }) => {
  const plotsView = createPlotsView(scene, { map, attire });
  const effects = createActionEffects(scene);

  return {
    renderPlots: (plots) => plotsView.render(plots, seasonOf(store.state)),
    renderInventory: (inventory, selectedSlot) => hotbar.render(inventory, selectedSlot),
    showResult(result, target) {
      if (!result.ok) {
        announcer.announce(FAILURE_MESSAGES[result.reason], MESSAGE_DURATION_MS);
        return;
      }
      player.perform(Gesture.WORK);
      effects.play(result, target, player.facing);
      const notice = result.planted ? describePlanting(store.state, result.planted) : null;
      if (notice !== null) {
        announcer.announce(notice, PLANTING_DURATION_MS);
        return;
      }
      if (!result.harvested) {
        announcer.clear();
        notifyWear(announcer, result.wear);
        return;
      }
      announcer.announce(`+1 ${ITEM_CATALOG[result.harvested].name}`, MESSAGE_DURATION_MS);
    },
  };
};

export const createFarming = (scene, context) => {
  const { regionId, landscape, player, hotbar, store } = context;
  const session = createFarmingSession({
    regionId,
    landscape,
    store,
    presenter: createPresenter(scene, context),
  });
  const marker = createTargetMarker(scene);

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.destroy);
  hotbar.onSelect(session.selectSlot);

  return {
    use() {
      session.use(player.target);
      return true;
    },
    selectSlot: session.selectSlot,
    isFacingRipe: () => session.hasRipeCrop(player.target),
    isFacingWeed: () => session.isOvergrown(player.target),
    update() {
      const { target } = player;
      player.revealBehind(player.facing === Direction.UP && session.hasCrop(target));
      if (session.isWorkable(target)) marker.show(target, session.canUse(target));
      else marker.hide();
    },
  };
};
