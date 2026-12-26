import { CASES } from '../domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';

export const describeEvidence = (evidenceId, { isFirst }) => {
  const { title, caseId } = EVIDENCE[evidenceId];
  return isFirst
    ? `Nova investigação no diário: ${CASES[caseId].title}`
    : `Pista anotada no diário: ${title}`;
};

export const describeConclusion = (caseId) => `Investigação concluída: ${CASES[caseId].title}`;
