import { CaseId, EvidenceId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';
import { MARKS, overlay } from './markedSlab.js';

const BOOT_PRINTS = Object.freeze(['.ee......ee..', 'eeee....eeee.', 'eeee....eeee.', '.ee......ee..', '.............', '.ee......ee..', '.ee......ee..', '....ee......e', '...eeee....ee', '...eeee....ee', '....ee......e', '.............', '....ee......e']);
const STANDING_PRINTS = Object.freeze(['.eee..eee.', 'eeeeeeeeee', 'eeeeeeeeee', '.eee..eee.', '..........', '.eee..eee.', '.eee..eee.']);
const BARE_PRINTS = Object.freeze(['e.e.......', '.ee....e.e', '.ee....ee.', '..e....ee.', '......e...', '..e.e.....', '..ee......', '..ee...e.e', '.e.....ee.', '.......ee.']);
const BENT_TWIG = sprite('b........l..', 'bb......bll.', '.b.....bb.l.', '.bb...bb....', '..b..bb.....', '..bbbb......', '...bb.......', '...b........');
const GIFT_BOWL = sprite('...w..rr....', '...ww.rrrr..', '..wrrwwrr...', 'dbbbbbbbbbbd', '.dbbbbbbbbd.', 'wwdbbbbbbdww', '.wwwppppwww.');
const PAVING = sprite('..hhhh.hhhhh..', '.hhhhhahhhhhh.', 'ghhhhhahhhhhag', 'gaaaaaaaaaaaag', 'hhhahhhhhahhhh', 'hhhahhhhhahhhh', 'gaaaaaaaaaaagg', '.ggllgggllggg.');
const RINGED_STUMP = sprite('...dddddd...', '.ddppppppdd.', 'ddppbbbbppdd', 'dppbppppbppd', 'dppbpbbpbppd', 'dppbppppbppd', 'ddppbbbbppdd', '.ddppppppdd.', 'hhhdddddahhh', 'aaaaahaaaaaa');
const EARTH_LAYERS = sprite('gglgggglgggggg', 'bbbbbbbbbbbbbb', 'kkkkkskkkkkkkk', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'aaaadaaaadaaaa', 'aadaaaaaaaaada', 'hhhahhhhahhhha');
const GROUND_LINES = Object.freeze(['..eeeeeeeeee..', '..............', '..............', '.eeeeeeeeeeee.', '.eeeeeeeeeeee.', '..............', '..............', '..............', '..eeeeeeeeee..']);
const FLAT_SLAB = sprite('.hhhhhhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhhhhhha', 'hhhhhhhhhhhhhhhhhhhhha', 'hhhhhhhhhhhhhhhhhhhhha', 'hhhhhhhhhhhhhhhhhhhhha', 'hhhhhhhhhhhhhhhhhhhhaa', '.hhhhhhhhhhhhhhhhhhaa.', '..uuusuuuuusuuuuusuu..');
const WATER_SLAB = [['rings', 3, 3], ['fork', 10, 2], ['beads', 17, 2]].reduce((slab, [mark, x, y]) => overlay(slab, MARKS[mark], x, y), FLAT_SLAB);
const NOTCHED_EDGE = sprite('.hhhhhhh.', 'nnhhhhhha', 'hhhhhhhha', 'nnhhhhhha', 'hhhhhhhha', 'nnhhhhhha', 'hhhhhhhha', 'nnhhhhhha', 'hhhhhhhha', 'nnhhhhhha', 'ghhhhhaag', 'wh.aw.hwa');
const PINNED_COPY = sprite('.wwwwwwwww', '.wnwwwwwww', '.wwwwwwwww', '.wnnwwwwww', '.wwwwhhhww', '.wnnhhhhha', '.wwwhhhhaa', '.wwwwaaaaw', '.wwwwwwwww');
const LINED_HOLLOW = sprite('..eeeeeeeeee..', '.eddddddddddee', 'eddwahwwahwdde', 'edwhwawhwawwde', 'eddahwwahwadde', '.eeddddddddee.', '...eeeeeeee...');
const ODD_STEP = sprite('hhhhhhhhhhhhhhhhhh', 'nhnhnhnhhhhhhhhhha', 'nhnhnhnhhhhhhhhhha', 'hhhhhhhhhhhhhhhhha', 'aaaaaaaaaaaaaaaaaa', 'gg.gggg.ggg.ggggg.');
const WALL_PATCH = sprite('.aaaaaaaaaaaa.', 'aagaaaaaaaagaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'agaaaaaaaaaaaa', 'aaaaaaaaaaaaga', '.aaaaaaaaaaaa.');
const OLD_MARK = overlay(WALL_PATCH, MARKS.fork, 5, 3);
const OLD_CARD = sprite('pppppppppp', 'pnnnnppppp', 'pppppppppp', 'pnnnnnnnpp', 'pnnnnnpppp', 'pnnnnnnnnp', 'pppppppppp');
const TWO_BOWLS = sprite('..r.......r...', '.rrr.....rrr..', 'dbbbbd..dbbbbd', '.dbbd....dbbd.');
const RIVER_PEBBLES = sprite('..wh....aw....', 'wa..hw....wh..', '.aw....ah...wa', '...hw....aw...');

export const FOREST_EVIDENCE_SPRITES = Object.freeze({
  [EvidenceId.INWARD_BOOTS]: BOOT_PRINTS,
  [EvidenceId.STOPPED_BOOTS]: STANDING_PRINTS,
  [EvidenceId.BENT_TWIGS]: BENT_TWIG,
  [EvidenceId.ROOT_GIFT]: GIFT_BOWL,
  [EvidenceId.SMALL_STEPS]: BARE_PRINTS,
  [EvidenceId.FITTED_PAVING]: PAVING,
  [EvidenceId.STUMP_ON_STONE]: RINGED_STUMP,
  [EvidenceId.ASH_LAYERS]: EARTH_LAYERS,
  [EvidenceId.SHADOW_MARKS]: GROUND_LINES,
  [EvidenceId.WATER_LETTERS]: WATER_SLAB,
  [EvidenceId.HILL_NOTCHES]: NOTCHED_EDGE,
  [EvidenceId.FOREST_NOTCHES]: PINNED_COPY,
  [EvidenceId.EMPTY_SOCKET]: LINED_HOLLOW,
  [EvidenceId.REUSED_STEP]: ODD_STEP,
  [EvidenceId.OLDER_MARK]: OLD_MARK,
  [EvidenceId.FIRST_CARD]: OLD_CARD,
  [`${CaseId.STEPS}-trace`]: TWO_BOWLS,
  [`${CaseId.PATH}-trace`]: PAVING,
  [`${CaseId.STANDING}-trace`]: RIVER_PEBBLES,
});
