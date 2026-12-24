import Phaser from 'phaser';
import { Direction } from '../domain/direction.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createActionEffects } from './actionEffects.js';
import { createFarmingSession } from './farmingSession.js';
import { createPlotsView } from './plotsView.js';
import { createTargetMarker } from './targetMarker.js';

const MESSAGE_DURATION_MS = 2200;

const createPresenter = (scene, { map, hotbar, announcer }) => {
  const plotsView = createPlotsView(scene, map);
  const effects = createActionEffects(scene);

  return {
    renderPlots: (plots) => plotsView.render(plots),
    renderInventory: (inventory, selectedSlot) => hotbar.render(inventory, selectedSlot),
    showResult(result, target) {
      if (!result.ok) {
        announcer.announce(FAILURE_MESSAGES[result.reason], MESSAGE_DURATION_MS);
        return;
      }
      effects.play(result, target);
      if (!result.harvested) {
        announcer.clear();
        return;
      }
      announcer.announce(`+1 ${ITEM_CATALOG[result.harvested].name}`, MESSAGE_DURATION_MS);
    },
  };
};

export const createFarming = (scene, { regionId, map, landscape, player, hotbar, announcer, store }) => {
  const session = createFarmingSession({
    regionId,
    landscape,
    store,
    presenter: createPresenter(scene, { map, hotbar, announcer }),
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
    update(elapsedMs) {
      const { target } = player;
      session.advance(elapsedMs);
      player.revealBehind(player.facing === Direction.UP && session.hasCrop(target));
      if (session.isWorkable(target)) marker.show(target, session.canUse(target));
      else marker.hide();
    },
  };
};
