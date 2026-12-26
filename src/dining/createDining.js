import Phaser from 'phaser';
import { findDiningPlaces } from '../domain/dining/diningPlaces.js';
import { chooseSeat } from '../domain/dining/seats.js';
import { describeCompany } from '../domain/dining/tableTalk.js';
import { NpcId } from '../domain/npcs.js';
import { RegionId } from '../domain/regionIds.js';
import { UseKind } from '../domain/consume.js';
import { describeMeal } from '../eating/describeMeal.js';
import { createDiningSession } from './diningSession.js';
import { MEAL_MS, createMealSession } from './mealSession.js';
import { createMealView } from './mealView.js';

const MESSAGE_DURATION_MS = 3_500;
const RESUME_MS = 500;

export const createDining = (scene, context) => {
  const { hud, regionId, store, village, player, announcer, soundEvents } = context;
  const { reader } = hud;
  const view = createMealView(scene, { player, announce: soundEvents.announce });
  const resolveScene = () => ({
    regionId,
    companions: village.villagers.map(({ npcId }) => npcId),
  });
  const delay = (ms, run) => scene.time.delayedCall(ms, run);

  const meal = createMealSession({
    store,
    delay,
    stage: {
      serve(order) {
        hud.showDining(true);
        view.serve(order, chooseSeat(player.position, village.villagers));
      },
      taste({ itemId }) {
        view.taste();
        announcer.announce(describeCompany(store.state, { ...resolveScene(), itemId }), MEAL_MS);
      },
      clear() {
        hud.showDining(false);
        view.clear();
      },
    },
    onDone: (result) =>
      announcer.announce(describeMeal({ kind: UseKind.EAT, ...result }), MESSAGE_DURATION_MS),
  });

  const session = createDiningSession({
    store,
    render: reader.render,
    resizeText: reader.resizeText,
    resolveScene,
    onServed: meal.start,
    onTalk: () => village.session.talk(NpcId.AMORA),
  });

  if (regionId === RegionId.CANTINA) delay(RESUME_MS, meal.start);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    session.close();
    meal.interrupt();
  });

  return {
    sessions: [session, meal],
    places: findDiningPlaces(regionId),
    open(page) {
      reader.bind({ onChoose: session.choose, onClose: session.close });
      session.open(page);
    },
  };
};
