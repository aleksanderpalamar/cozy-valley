import { CaseId, EvidenceId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';

const SAWN_PLANK = sprite('bbbbbbbbbbbbbb', 'dddddddddddddd', 'bbbbdmmmdbbbbb', 'bbbdmmmmmdbbbb', 'dddwmmmmmwdddd', 'bbbdmmmmmdbbbb', 'bbbbdmmmdbbbbb', 'dddddddddddddd');
const SMALL_ROW = sprite('.hhh..hhh..hhh.', 'hhhaahhhaahhhaa', '.aaa..aaa..aaa.');
const WORN_COIL = sprite('...yyyyyyy...', '.yypwpwpwpyy.', 'yypyyyyyyypyy', 'ypyy.....yypy', 'yypyyyyyyypyy', '.yypwpwpwpyy.', '...yyyyyyyyyy', '..........yy.');
const SWEPT_SHELLS = sprite('..w......i...', '.iwi..w.iwi..', '......iwi....');
const BOTTLED_PAGE = sprite('....bb.......', '....bb.......', '...ssss......', '..swwwws.....', '..swnnws.....', '..swwwws.....', '..swnnws.....', '..swwwws.....', '...ssss......');
const COPIED_NOTE = sprite('.wwwwwwwwww', '.wnnnnnnwww', 'wwwwwwwwwww', 'wnnnnnnnnww', 'wwwwwwwwwww', 'wnnnnnwwwww', 'pppppppppp.');
const SHELL_LINE = sprite('.i...w...i...w.', 'iwi.wiw.iwi.wiw', '.i...w...i...w.');

export const SEA_EVIDENCE_SPRITES = Object.freeze({
  [EvidenceId.ROUND_HOLE]: SAWN_PLANK,
  [EvidenceId.STACKED_BALLAST]: SMALL_ROW,
  [EvidenceId.COILED_ROPE]: WORN_COIL,
  [EvidenceId.LYING_JARS]: SWEPT_SHELLS,
  [EvidenceId.FERRY_PAGE]: BOTTLED_PAGE,
  [EvidenceId.ROPE_NOTE]: COPIED_NOTE,
  [`${CaseId.FERRY}-trace`]: SHELL_LINE,
});
