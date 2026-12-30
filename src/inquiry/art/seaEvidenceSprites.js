import { CaseId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';

const SHELL_LINE = sprite('.i...w...i...w.', 'iwi.wiw.iwi.wiw', '.i...w...i...w.');

export const SEA_EVIDENCE_SPRITES = Object.freeze({
  [`${CaseId.FERRY}-trace`]: SHELL_LINE,
});
