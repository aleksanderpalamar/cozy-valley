import Phaser from 'phaser';
import { EffectFrame } from '../assets.js';
import { NPCS, isWithinReach } from '../domain/npcs.js';
import { QUESTS, QuestStatus } from '../domain/quests.js';
import { createVillagerCrowd } from './villagerCrowd.js';
import { resolveQuestMarkFrame } from './questMarks.js';
import { VILLAGER_ROWS } from './villagerSprites.js';
import { createVillageSession } from './villageSession.js';
import { createVillagersView } from './villagersView.js';

const MESSAGE_DURATION_MS = 3500;
const TOO_FAR_MESSAGE = 'Chegue mais perto para conversar.';

const describeQuestChange = (questId, status) => {
  const { title, reward } = QUESTS[questId];
  return status === QuestStatus.COMPLETED
    ? `Missão concluída: ${title}! +${reward.coins} moedas`
    : `Nova missão: ${title}`;
};

const describePanel = (panel) =>
  panel && {
    ...panel,
    speaker: { ...NPCS[panel.npcId], spriteRow: VILLAGER_ROWS[panel.npcId] },
  };

export const createVillage = (scene, context) => {
  const { map, npcIds, player, hud, announcer, store, gate } = context;
  const crowd = createVillagerCrowd(npcIds, map, store.state.routines);
  const session = createVillageSession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showQuestChange(questId, status) {
        announcer.announce(describeQuestChange(questId, status), MESSAGE_DURATION_MS);
        const giver = crowd.find(QUESTS[questId].giver);
        if (status === QuestStatus.COMPLETED && giver) view.celebrate(giver);
      },
    },
  });

  const greet = (npcId) => {
    if (session.isOpen() || gate.isLeaving()) return;
    if (!isWithinReach(crowd.find(npcId), player.position)) {
      announcer.announce(TOO_FAR_MESSAGE, MESSAGE_DURATION_MS);
      return;
    }
    announcer.clear();
    session.talk(npcId);
  };

  const view = createVillagersView(scene, {
    villagers: crowd.villagers,
    playerSprite: player.sprite,
    onPress: greet,
  });

  const saveRoutines = () =>
    store.update({ routines: { ...store.state.routines, ...crowd.routines } });

  const resolveMarkFrame = (nearbyNpcId) => (villager) => {
    if (villager.npcId === nearbyNpcId) return EffectFrame.MARK_TALK;
    if (crowd.isDelivering(villager)) return EffectFrame.MARK_LETTER;
    return resolveQuestMarkFrame(store.state, villager.npcId);
  };

  hud.panel.onChoose(session.choose);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    isTalking: session.isOpen,
    get talkingTo() {
      return session.speaker();
    },
    get villagers() {
      return crowd.villagers;
    },
    greet,
    confirm: session.confirm,
    navigate: session.navigate,
    close: session.close,
    update(elapsedMs, nearbyNpcId) {
      crowd.advance(elapsedMs, player.position);
      saveRoutines();
      view.render(crowd.villagers, resolveMarkFrame(nearbyNpcId));
    },
  };
};
