import { ConversationAction } from '../domain/conversationOptions.js';
import { isStarted } from '../domain/inquiry/inquiry.js';
import { askWitness, makeAmends, reportCase, shareConclusion } from '../domain/inquiry/inquiryTalk.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';

export const createInquiryConversation = ({ store, showNode, presenter }) => {
  const show = ({ state, ...node }) => {
    store.update(state);
    showNode(node);
  };

  const ask = (evidenceId) => {
    const wasStarted = isStarted(store.state, EVIDENCE[evidenceId].caseId);
    const { isNew, ...reply } = askWitness(store.state, evidenceId);
    show(reply);
    if (isNew) presenter.showEvidence(evidenceId, { isFirst: !wasStarted });
  };

  const conclude = ({ caseId, endingId }) => {
    show(shareConclusion(store.state, caseId, endingId));
    presenter.showConclusion(caseId);
  };

  return {
    perform(action) {
      const { type, caseId, evidenceId } = action;
      switch (type) {
        case ConversationAction.ASK_WITNESS:
          return ask(evidenceId);
        case ConversationAction.REPORT_CASE: {
          const { selected, ...node } = reportCase(caseId);
          return showNode(node, { selected });
        }
        case ConversationAction.CONCLUDE_CASE:
          return conclude(action);
        case ConversationAction.RECONCILE:
          return show(makeAmends(store.state, caseId));
        default:
          return undefined;
      }
    },
  };
};
