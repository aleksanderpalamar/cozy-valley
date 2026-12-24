import { buyItem, sellItem } from '../domain/commerce.js';
import { ConversationAction, createOption, resolveConversation } from '../domain/conversation.js';
import { QUEST_LINES } from '../domain/dialogueLines.js';
import { QuestStatus, acceptQuest, completeQuest } from '../domain/quests.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { createShopOptions } from './shopPanel.js';

const SHOP_GREETING = 'Fique à vontade! Tudo fresquinho, menos eu.';

export const createVillageSession = ({ store, presenter }) => {
  let panel = null;

  const show = (nextPanel) => {
    panel = nextPanel;
    presenter.renderPanel(panel);
  };

  const showNode = ({ text, options }, npcId, details = {}) =>
    show({ npcId, text, options, selected: 0, isError: false, ...details });

  const showReply = (text, details) =>
    showNode({ text, options: [createOption('Até logo', ConversationAction.CLOSE)] }, panel.npcId, details);

  const showShop = (text, details) =>
    showNode({ text, options: createShopOptions(store.state) }, panel.npcId, details);

  const close = () => {
    if (panel) show(null);
  };

  const talk = (npcId) => showNode(resolveConversation(store.state, npcId), npcId);

  const continueTalk = () => {
    const { npcId } = panel;
    store.update({ metNpcs: [...store.state.metNpcs, npcId] });
    talk(npcId);
  };

  const changeQuest = (transition, questId, status, reply) => {
    const result = transition(store.state, questId);
    if (!result.ok) {
      showReply(FAILURE_MESSAGES[result.reason], { isError: true });
      return;
    }
    store.update(result.state);
    showReply(reply);
    presenter.showQuestChange(questId, status);
  };

  const trade = (transaction, itemId, describe) => {
    const { selected } = panel;
    const result = transaction(store.state, itemId);
    if (!result.ok) {
      showShop(FAILURE_MESSAGES[result.reason], { selected, isError: true });
      return;
    }
    store.update(result.state);
    showShop(describe(ITEM_CATALOG[itemId].name, result.price), { selected });
  };

  const perform = ({ type, questId, itemId }) => {
    switch (type) {
      case ConversationAction.CONTINUE:
        return continueTalk();
      case ConversationAction.ACCEPT_QUEST:
        return changeQuest(acceptQuest, questId, QuestStatus.ACTIVE, QUEST_LINES[questId].accepted);
      case ConversationAction.DELIVER_QUEST:
        return changeQuest(
          completeQuest,
          questId,
          QuestStatus.COMPLETED,
          QUEST_LINES[questId].delivered,
        );
      case ConversationAction.OPEN_SHOP:
        return showShop(SHOP_GREETING);
      case ConversationAction.BUY:
        return trade(buyItem, itemId, (name, price) => `Comprado: ${name} (−${price} moedas).`);
      case ConversationAction.SELL:
        return trade(sellItem, itemId, (name, price) => `Vendido: ${name} (+${price} moedas).`);
      default:
        return close();
    }
  };

  const choose = (index) => {
    const option = panel?.options[index];
    if (!option) return;
    panel = { ...panel, selected: index };
    perform(option.action);
  };

  return {
    isOpen: () => panel !== null,
    speaker: () => panel?.npcId ?? null,
    talk,
    close,
    choose,
    confirm: () => choose(panel?.selected),
    navigate(step) {
      if (!panel) return;
      const { length } = panel.options;
      show({ ...panel, selected: (panel.selected + step + length) % length });
    },
  };
};
