import Phaser from 'phaser';
import { findCastSpot } from '../domain/castSpot.js';
import { findHabitat } from '../domain/fish.js';
import { FishingPhase } from '../domain/fishing.js';
import { LESSON_MESSAGE_MS, describeFailure } from '../library/lessonGuide.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Gesture } from '../player/gestures.js';
import { notifyWear } from '../tools/notifyWear.js';
import { createFishingSession } from './fishingSession.js';
import { createFishingView } from './fishingView.js';

const MESSAGE_DURATION_MS = 2600;
const END_MESSAGES = Object.freeze({
  [FishingPhase.ESCAPED]: 'O peixe escapou… Tudo bem, dá para tentar de novo.',
  [FishingPhase.RETRIEVED]: 'Você recolheu a linha.',
});
const PROMPTS = Object.freeze({
  [FishingPhase.WAITING]: 'Espere a boia afundar…',
  [FishingPhase.BITE]: 'Fisgou! Puxe agora!',
  [FishingPhase.REELING]: 'Puxe quando o marcador estiver no verde',
});

export const createFishing = (scene, { regionId, landscape, store, player, announcer, visualEffects }) => {
  const view = createFishingView(scene, { player, visualEffects });
  let spots = null;
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);
  const session = createFishingSession({
    regionId,
    landscape,
    store,
    presenter: {
      showFailure(reason, lessonId = null) {
        const text = describeFailure(store.state, { reason, lessonId });
        announcer.announce(text, lessonId === null ? MESSAGE_DURATION_MS : LESSON_MESSAGE_MS);
      },
      showCatch(itemId) {
        view.showCatch(itemId);
        player.perform(Gesture.SHOW);
        announce(`Você pescou: ${ITEM_CATALOG[itemId].name}!`);
      },
      showEnd(phase, wear) {
        if (phase === FishingPhase.ESCAPED) view.showEscape();
        else view.hide();
        player.relax();
        if (END_MESSAGES[phase]) announce(END_MESSAGES[phase]);
        notifyWear(announcer, wear);
      },
    },
  });

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  const isWater = (tile) => findHabitat(regionId, landscape.current, tile) !== null;
  const aim = (near) => ({ near, far: findCastSpot(near, player.tile, isWater) });

  return {
    session,
    get prompt() {
      return PROMPTS[session.line?.phase] ?? null;
    },
    use() {
      const isHandled = session.cast(player.target);
      if (session.isOpen()) {
        announcer.clear();
        spots = aim(session.target);
        view.startCast();
        player.perform(Gesture.FISH);
      }
      return isHandled;
    },
    update(elapsedMs) {
      session.advance(elapsedMs);
      const seconds = Math.min(elapsedMs, 100) / 1000;
      if (session.line) view.render(session.line, spots, seconds);
      view.update(seconds);
    },
  };
};
