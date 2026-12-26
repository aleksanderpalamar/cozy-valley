import { isMet } from '../conditions.js';
import { ConversationAction, createOption } from '../conversationOptions.js';
import { CASES } from '../lore/inquiries/cases.js';
import { EVIDENCE } from '../lore/inquiries/evidence.js';
import {
  concludeCase,
  endingOf,
  findStrain,
  isNoted,
  isReadyToConclude,
  noteEvidence,
  reconcile,
} from './inquiry.js';
import { SourceKind } from './inquiryIds.js';

export const INQUIRY_SECTION = 'Investigações';

const closings = () => [
  createOption('Voltar', ConversationAction.TALK),
  createOption('Até logo', ConversationAction.CLOSE),
];

const followUps = () => [
  createOption('Perguntar mais', ConversationAction.ASK),
  createOption('Até logo', ConversationAction.CLOSE),
];

export const listTestimonies = (state, npcId) =>
  Object.entries(EVIDENCE)
    .filter(([, { source, npcId: witness, when }]) =>
      source === SourceKind.TALK && witness === npcId && isMet(state, when))
    .map(([evidenceId, { title }]) => ({
      ...createOption(title, ConversationAction.ASK_WITNESS, { evidenceId }),
      section: INQUIRY_SECTION,
    }));

const listReports = (state, npcId) =>
  Object.entries(CASES)
    .filter(([caseId, { confidantId }]) => confidantId === npcId && isReadyToConclude(state, caseId))
    .map(([caseId, { title }]) =>
      createOption(`Contar o que descobriu: ${title}`, ConversationAction.REPORT_CASE, { caseId }),
    );

const strainOf = (state, caseId) => CASES[caseId].endings[endingOf(state, caseId)].strain;

export const listInquiryOptions = (state, npcId) => {
  const strainedCase = findStrain(state, npcId);
  const repairs =
    strainedCase === null
      ? []
      : [createOption(strainOf(state, strainedCase).label, ConversationAction.RECONCILE, { caseId: strainedCase })];
  return [...repairs, ...listReports(state, npcId)];
};

export const askWitness = (state, evidenceId) => ({
  state: noteEvidence(state, evidenceId),
  isNew: !isNoted(state, evidenceId),
  text: EVIDENCE[evidenceId].text,
  options: followUps(),
});

export const reportCase = (caseId) => {
  const { report, endings } = CASES[caseId];
  const choices = Object.entries(endings).map(([endingId, { label }]) =>
    createOption(label, ConversationAction.CONCLUDE_CASE, { caseId, endingId }),
  );
  return {
    text: report,
    options: [...choices, createOption('Pensar mais um pouco', ConversationAction.CLOSE)],
    selected: choices.length,
  };
};

export const shareConclusion = (state, caseId, endingId) => ({
  state: concludeCase(state, caseId, endingId),
  text: CASES[caseId].endings[endingId].reply,
  options: closings(),
});

export const makeAmends = (state, caseId) => ({
  state: reconcile(state, caseId),
  text: strainOf(state, caseId).reply,
  options: closings(),
});
