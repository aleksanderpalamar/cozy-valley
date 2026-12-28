import Phaser from 'phaser';
import { FishingPhase } from '../domain/fishing.js';
import { LESSON_MESSAGE_MS, describeFailure } from '../library/lessonGuide.js';
import { liftProduce } from '../farming/actionEffects.js';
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

export const createFishing = (scene, { regionId, landscape, store, player, announcer }) => {
  const view = createFishingView(scene, player);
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
        const { x, y } = player.position;
        liftProduce(scene, x, y - 14, itemId);
        announce(`Você pescou: ${ITEM_CATALOG[itemId].name}!`);
      },
      showEnd(phase, wear) {
        view.hide();
        player.relax();
        if (END_MESSAGES[phase]) announce(END_MESSAGES[phase]);
        notifyWear(announcer, wear);
      },
    },
  });

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    get prompt() {
      return PROMPTS[session.line?.phase] ?? null;
    },
    use() {
      const isHandled = session.cast(player.target);
      if (session.isOpen()) {
        announcer.clear();
        player.perform(Gesture.FISH);
      }
      return isHandled;
    },
    update(elapsedMs) {
      session.advance(elapsedMs);
      if (session.line) view.render(session.line, session.target);
    },
  };
};
