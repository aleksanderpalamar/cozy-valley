import { villagerVoice } from '../domain/acquaintance.js';
import { apologize, respondToScene, shareScene } from '../domain/bonding.js';
import { ConversationAction, createOption, resolveConversation } from '../domain/conversation.js';
import { QUEST_LINES } from '../domain/dialogueLines.js';
import { introduce, resolveAboutMe, tellAboutMe } from '../domain/introductions.js';
import { describeClosure, isOpenAt } from '../domain/openingHours.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { QuestStatus, acceptQuest, completeQuest } from '../domain/quests.js';
import { RegionId } from '../domain/regionIds.js';
import { askAboutDay, askAboutLegend, askAboutNeighbor, askAboutSubject, resolveSmallTalk } from '../domain/smallTalk.js';
import { answerChoice, tellChapter } from '../domain/storytelling.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { DiningPage } from '../dining/diningActions.js';
import { createPanelSession } from '../hud/panelSession.js';
import { createInquiryConversation } from './inquiryConversation.js';
import { createShopConversation } from './shopConversation.js';

export const createVillageSession = ({ store, presenter, resolveScene = () => ({}) }) => {
  const dialog = createPanelSession({
    render: presenter.renderPanel,
    perform: (action) => perform(action),
  });
  const speaker = () => dialog.panel?.npcId ?? null;

  const showNode = ({ text, options }, npcId, details = {}) =>
    dialog.open({
      npcId,
      text: composeLine(text, villagerVoice(store.state, npcId)),
      options,
      ...details,
    });

  const inquiry = createInquiryConversation({
    store,
    presenter,
    showNode: (node, details) => showNode(node, speaker(), details),
  });

  const showReply = (text, details) =>
    showNode(
      { text, options: [createOption('Até logo', ConversationAction.CLOSE)] },
      speaker(),
      details,
    );

  const shop = createShopConversation({
    store,
    showNode: (node, details) => showNode(node, speaker(), details),
  });

  const openShop = () => {
    const { clock } = store.state;
    if (isOpenAt(RegionId.EMPORIUM, clock)) return shop.open();
    return showReply(`Agora o caixa está dormindo. A loja ${describeClosure(RegionId.EMPORIUM, clock)}!`);
  };

  const talk = (npcId) =>
    showNode(resolveConversation(store.state, npcId, resolveScene(npcId)), npcId);

  const open = ({ state, ...node }) => {
    store.update(state);
    showNode(node, speaker());
  };

  const askSubject = (factId) => {
    const { state, isNew, ...reply } = askAboutSubject(store.state, speaker(), factId);
    showNode(reply, speaker());
    if (!isNew) return;
    store.update(state);
    presenter.showFacts([factId]);
  };

  const askLegend = (accountId) => {
    const { state, isNew, ...reply } = askAboutLegend(store.state, accountId);
    showNode(reply, speaker());
    if (!isNew) return;
    store.update(state);
    presenter.showAccount(accountId);
  };

  const tell = ({ state, newFacts, selected, ...node }) => {
    const previous = store.state;
    store.update(state);
    showNode(node, speaker(), { selected });
    if (newFacts.length > 0) return presenter.showFacts(newFacts);
    return presenter.showBondChange(previous, state, speaker());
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

  const openDining = (page) => {
    dialog.close();
    presenter.openDining(page);
  };

  const perform = (action) => {
    const { type, questId, factId, neighborId } = action;
    switch (type) {
      case ConversationAction.INTRODUCE:
        return open(introduce(store.state, speaker(), action.topics));
      case ConversationAction.ABOUT_ME:
        return showNode(resolveAboutMe(store.state, speaker()), speaker());
      case ConversationAction.CONFIDE:
        return open(tellAboutMe(store.state, speaker(), action.topic));
      case ConversationAction.TALK:
        return talk(speaker());
      case ConversationAction.ASK:
        return showNode(resolveSmallTalk(store.state, speaker()), speaker());
      case ConversationAction.ASK_DAY:
        return showNode(askAboutDay(store.state, speaker(), resolveScene(speaker()).doing), speaker());
      case ConversationAction.ASK_SUBJECT:
        return askSubject(factId);
      case ConversationAction.ASK_NEIGHBOR:
        return showNode(askAboutNeighbor(store.state, speaker(), neighborId), speaker());
      case ConversationAction.ASK_LEGEND:
        return askLegend(action.accountId);
      case ConversationAction.ASK_WITNESS:
      case ConversationAction.REPORT_CASE:
      case ConversationAction.CONCLUDE_CASE:
      case ConversationAction.RECONCILE:
        return inquiry.perform(action);
      case ConversationAction.HEAR:
        return tell(tellChapter(store.state, action.chapterId, action.page));
      case ConversationAction.ANSWER:
        return tell(answerChoice(store.state, action.choiceId, action.answerId));
      case ConversationAction.SHARE:
        return tell(shareScene(store.state, action.sceneId));
      case ConversationAction.RESPOND:
        return tell(respondToScene(store.state, action.sceneId, action.virtue));
      case ConversationAction.APOLOGIZE:
        return tell(apologize(store.state, action.sceneId));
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
        return openShop();
      case ConversationAction.OPEN_MENU:
        return openDining(DiningPage.MENU);
      case ConversationAction.ORDER_MEAL:
        return openDining(DiningPage.ORDER);
      case ConversationAction.BUY:
      case ConversationAction.SELL:
      case ConversationAction.ADOPT:
      case ConversationAction.CONFIRM_PURCHASE:
      case ConversationAction.CANCEL_PURCHASE:
        return shop.perform(action);
      default:
        return dialog.close();
    }
  };

  const { isOpen, close, choose, confirm, navigate } = dialog;
  return { isOpen, speaker, talk, close, choose, confirm, navigate };
};
