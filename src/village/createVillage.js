import { resolveNpcMark } from '../domain/conversation.js';
import { NPCS, findNearbyNpc, isWithinReach } from '../domain/npcs.js';
import { QUESTS, QuestStatus } from '../domain/quests.js';
import { summarizeActiveQuests } from './questSummaries.js';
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

const bindStatus = (store, { wallet, questTracker }) => {
  const renderWallet = ({ economy }) => wallet.render(economy.balance);
  const renderQuests = (state) => questTracker.render(summarizeActiveQuests(state));

  store.subscribe((state, previous) => {
    if (state.economy.balance !== previous.economy.balance) renderWallet(state);
    if (state.quests !== previous.quests || state.inventory !== previous.inventory) {
      renderQuests(state);
    }
  });
  renderWallet(store.state);
  renderQuests(store.state);
};

export const createVillage = (scene, { map, player, hud, announcer, store }) => {
  const session = createVillageSession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showQuestChange(questId, status) {
        announcer.announce(describeQuestChange(questId, status), MESSAGE_DURATION_MS);
        if (status === QuestStatus.COMPLETED) view.celebrate(QUESTS[questId].giver);
      },
    },
  });

  const greet = (npcId) => {
    if (session.isOpen()) return;
    const villager = view.villagers.find((candidate) => candidate.npcId === npcId);
    if (!isWithinReach(villager, player.position)) {
      announcer.announce(TOO_FAR_MESSAGE, MESSAGE_DURATION_MS);
      return;
    }
    announcer.clear();
    session.talk(npcId);
  };

  const view = createVillagersView(scene, map, greet);
  const findNearby = () => findNearbyNpc(view.villagers, player.position);

  hud.panel.onChoose(session.choose);
  bindStatus(store, hud);

  return {
    isTalking: session.isOpen,
    findNearby,
    greet,
    confirm: session.confirm,
    navigate: session.navigate,
    close: session.close,
    update: () => view.showMarks((npcId) => resolveNpcMark(store.state, npcId), findNearby()),
  };
};
