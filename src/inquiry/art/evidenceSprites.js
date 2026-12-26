import { CaseId, EvidenceId, SketchId } from '../../domain/inquiry/inquiryIds.js';
import { SCENERY } from '../../domain/lore/inquiries/scenery.js';
import { sprite } from '../../library/art/brushes.js';
import { CARD, CLOTH, LID, RIBBON, SKETCHES } from '../../library/art/signSketches.js';

const CLEAR = '.';

const overlay = (base, top, x, y) =>
  base.map((row, rowIndex) =>
    [...row]
      .map((ink, column) => {
        const drawn = top[rowIndex - y]?.[column - x] ?? CLEAR;
        return drawn === CLEAR ? ink : drawn;
      })
      .join(''),
  );

const blank = (width, height) => Array(height).fill(CLEAR.repeat(width));

const SLAB = sprite(
  '...hhhhhhhh...', '..hhhhhhhhha..', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.',
  '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.', '.hhhhhhhhhhaa.',
  'ghhhhhhhhhaaag', 'gghhaahhhaaagg', '.ggg.ggg.ggg..',
);
const MARKS = Object.freeze({
  hood: ['..n..', '.n.n.', 'n...n'],
  beads: ['.n.', '...', '.n.', '...', '.n.'],
  rings: ['.nnn.', 'n.n.n', '.nnn.'],
  arch: ['.nnn.', 'n...n', 'nnnnn'],
  fork: ['n...n', '.n.n.', '..n..', '..n..'],
});
const LAKE_SLAB = [['hood', 5, 3], ['beads', 6, 7], ['rings', 5, 13]].reduce((slab, [mark, x, y]) => overlay(slab, MARKS[mark], x, y), SLAB);
const DOOR_SLAB = [['hood', 5, 3], ['beads', 6, 7], ['arch', 5, 13]].reduce((slab, [mark, x, y]) => overlay(slab, MARKS[mark], x, y), SLAB);
const SEAT = overlay(
  overlay(sprite('.hhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhha', 'hhhhhhhhhhhhhhhhha', 'aahhhhhhhhhhhhhhaa', '.aahhhhhhhhhhhhaa.', '.aahhhhhhhhhhhhaa.', '.aahhhhhhhhhhhhaa.', '.ghhhhhhhhhhhhhhg.', 'gg.gggg.ggg.gggg.g'), MARKS.hood, 5, 5),
  MARKS.fork, 11, 4,
);
const ROW_STONE = sprite('...hhhh...', '.hhhhhhha.', 'hhhhhhhaaa', 'hhhhhhaaaa', 'ghhhaaaaag', '.gg.gg.gg.');
const LID_AND_STONE = overlay(overlay(blank(22, 14), LID, 0, 3), sprite('..hhhh..', '.hhhhha.', 'hhhhhhaa', 'hhhhhaaa', 'hhhhaaaa', 'ghhaaaag'), 11, 6);
const RINGS_ON_WATER = overlay(
  overlay(overlay(blank(28, 12), SKETCHES[SketchId.LOW_NOTE], 0, 0), SKETCHES[SketchId.HIGH_NOTE], 14, 5),
  SKETCHES[SketchId.MIDDLE_NOTE], 19, 3,
);
const BEAM = sprite('ddddddddddddddddddddd', 'bbbbbbbbbbbbbbbbbbbbb');
const REEDS = [[SketchId.LONG_REED, 2], [SketchId.MIDDLE_REED, 9], [SketchId.SHORT_REED, 16]].reduce(
  (frame, [sketchId, x]) => overlay(overlay(frame, ['p', 'p'], x + 2, 4), SKETCHES[sketchId], x, 5),
  overlay(blank(23, 21), BEAM, 0, 0),
);
const PAPER_BOX = sprite('..wwwwww...', '.wpppppnn..', 'dddddddddd.', 'dbbbbbbbbd.', 'dboooooobd.', 'dbbbbbbbbd.', 'dddddddddd.');
const FOLDER = sprite('..wwwwwwww..', '.wwewwwewww.', 'rwewewwwewwr', 'rwwwwwewwwwr', 'rrrrrrrrrrrr', '.dd......dd.', '.dd......dd.');
const FOLDED_PAPER = sprite(
  'wwwwwwwp...', 'wwwwwwwpy..', 'waaaawwpyy.', 'wwwwwwwpppp', 'waaaaaaaaww', 'wwwwwwwwwww',
  'yyyyyyyyyyy', 'ppppppppppp', 'paaaaaaaapp', 'ppppppppppp', 'paaaaaapppp', 'ppppppppppp',
);
const CRATE = sprite('.....ww.....', '.....ww..y..', 'dddddddddddd', 'dbbbbbbbbbbd', 'dddddddddddd', 'dbbbbbbbbbbd', 'dddddddddddd', 'd..........d');

export const EVIDENCE_SPRITES = Object.freeze({
  [EvidenceId.CANTINA_CLOTH]: CLOTH,
  [EvidenceId.LOST_CARD]: CARD,
  [EvidenceId.POT_LID]: LID_AND_STONE,
  [EvidenceId.TREE_RIBBON]: RIBBON,
  [EvidenceId.THREE_NOTES]: RINGS_ON_WATER,
  [EvidenceId.HANGING_REEDS]: REEDS,
  [EvidenceId.FERRY_LOG]: PAPER_BOX,
  [EvidenceId.LAKE_STONE]: LAKE_SLAB,
  [EvidenceId.DOOR_STONE]: DOOR_SLAB,
  [EvidenceId.SEAT_STONE]: SEAT,
  [EvidenceId.TRACING_SHEET]: FOLDER,
  [EvidenceId.FOLDED_NOTE]: FOLDED_PAPER,
  [EvidenceId.HOME_STONE]: ROW_STONE,
  [`${CaseId.WIND}-trace`]: CRATE,
  [`${CaseId.RIVER}-trace`]: REEDS,
  [`${CaseId.STONES}-trace`]: ROW_STONE,
  ...Object.fromEntries(Object.keys(SCENERY).map((signId) => [signId, ROW_STONE])),
});
