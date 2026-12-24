import { resolveNpcMark } from '../domain/conversation.js';
import { NPCS, findNearbyNpc, isWithinReach } from '../domain/npcs.js';
import { QUESTS, QuestStatus } from '../domain/quests.js';
import { createVillagerCrowd } from './villagerCrowd.js';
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

export const createVillage = (scene, { map, npcIds, player, hud, announcer, store }) => {
  const crowd = createVillagerCrowd(npcIds, map);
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
    if (session.isOpen()) return;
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
  const findNearby = () => findNearbyNpc(crowd.villagers, player.position);

  hud.panel.onChoose(session.choose);

  return {
    isTalking: session.isOpen,
    findNearby,
    greet,
    confirm: session.confirm,
    navigate: session.navigate,
    close: session.close,
    update(elapsedMs) {
      crowd.advance(elapsedMs, player.position);
      view.render(crowd.villagers, {
        resolveMark: (npcId) => resolveNpcMark(store.state, npcId),
        nearbyNpcId: findNearby(),
      });
    },
  };
};
