import { CaseId, EvidenceId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';

const TWIG_CHAIRS = sprite('b...........b....', 'bb....b.....bb...', 'b.....bb....b....', 'bbb...b.....bbbl.', 'b.b...bbb...b.b..', 'b.b...b.b...b.b..');
const SOFT_NOTEBOOK = sprite('.iiiiiiii.', 'iiwwwwwiiw', 'iiwnnnwiiw', 'iiwwwwwiiw', 'iiiiiiiiiw', 'iiiiiiiiiw', '.wwwwwwwww');
const LOOSE_PAGE = sprite('...wwwwww.', '..wwnnnww.', '.wwwwwwww.', '.wnnnnnww.', 'wwwwwwww..', 'wnnnwwww..', 'wwwwwwpp..');
const PEBBLES = sprite('ww.....................aa', 'wa..ww..........aa..ah.aa', '....wa..ww..ha..ha..aa...', '........wa..aa...........');
const COPY_BOOK = sprite('.wwwww..wwwww.', 'wwnnnwwwwnnwww', 'wwwwwwwwwwwwww', 'wwnnnwwwwnnnww', 'wwwwwwwwwwwwww', 'wwnnwwwwwnnwww', 'uwwwwwwwwwwwwu', '.uuuuuuuuuuuu.');
const BOAT_LOG = sprite('dddddddddddd', 'db..eeeee.bd', 'db.eewwwe.bd', 'dbbeewwwebbd', 'dbbbeeeebbbd', 'dddddddddddd', 'dbbbbbbbbbbd', 'dddddddddddd');
const STAINED_PAGE = sprite('.wwwwwwwww', '.wnnnnnpww', '.wwwwwpppw', '.wnnnpppww', '.wwwwwppww', 'bbbbbbbbbb', 'pppppppppp', 'dddddddddd', 'pppppppppp');
const TWO_CHAIRS = sprite('b.........', 'bb........', 'b.........', 'bbbb...b..', 'b..b...bb.', 'b..b...b.b');

export const MEMORY_EVIDENCE_SPRITES = Object.freeze({
  [EvidenceId.TWIG_CHAIRS]: TWIG_CHAIRS,
  [EvidenceId.BIRTH_NOTEBOOK]: SOFT_NOTEBOOK,
  [EvidenceId.FAREWELL_PAGE]: LOOSE_PAGE,
  [EvidenceId.PEBBLE_PATH]: PEBBLES,
  [EvidenceId.COPIED_MESSAGE]: COPY_BOOK,
  [EvidenceId.CROSSING_LOG]: BOAT_LOG,
  [EvidenceId.FLOOD_PAGE]: STAINED_PAGE,
  [`${CaseId.CHAIR}-trace`]: TWO_CHAIRS,
  [`${CaseId.BANKS}-trace`]: PEBBLES,
});
