import { CaseId, EvidenceId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';

const TWIG_CHAIRS = sprite('b...........b....', 'bb....b.....bb...', 'b.....bb....b....', 'bbb...b.....bbbl.', 'b.b...bbb...b.b..', 'b.b...b.b...b.b..');
const PEBBLES = sprite('ww.....................aa', 'wa..ww..........aa..ah.aa', '....wa..ww..ha..ha..aa...', '........wa..aa...........');
const TWO_CHAIRS = sprite('b.........', 'bb........', 'b.........', 'bbbb...b..', 'b..b...bb.', 'b..b...b.b');

export const MEMORY_EVIDENCE_SPRITES = Object.freeze({
  [EvidenceId.TWIG_CHAIRS]: TWIG_CHAIRS,
  [EvidenceId.PEBBLE_PATH]: PEBBLES,
  [`${CaseId.CHAIR}-trace`]: TWO_CHAIRS,
  [`${CaseId.BANKS}-trace`]: PEBBLES,
});
