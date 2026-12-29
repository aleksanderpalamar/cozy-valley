import { SketchId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from './brushes.js';
import { CHAIR, OAR, SCALE } from './memorySprites.js';

const HOOD = Object.freeze(['.....e.....', '....eee....', '...ee.ee...', '..ee...ee..', '.ee.....ee.', 'ee.......ee']);
const BEADS = Object.freeze(['....ee....', '...eeee...', '....ee....', '..........', '....ee....', '...eeee...', '....ee....', '..........', '....ee....', '...eeee...', '....ee....']);
const RINGS = Object.freeze(['...eeeee...', '..e.....e..', '.e..eee..e.', '.e.e...e.e.', '.e.e...e.e.', '.e.e...e.e.', '.e..eee..e.', '..e.....e..', '...eeeee...']);
const ARCH = Object.freeze(['...eeeee...', '..ee...ee..', '.ee.....ee.', '.e.......e.', '.e.......e.', '.e.......e.', '.eeeeeeeee.']);
const FORK = Object.freeze(['ee.......ee', '.ee.....ee.', '..ee...ee..', '...ee.ee...', '....eee....', '.....e.....', '.....e.....', '.....e.....', '.....e.....']);
const LOW_NOTE = Object.freeze(['....uuuuu....', '..uu.....uu..', '.u.........u.', '.u.........u.', 'u...........u', 'u...........u', 'u...........u', '.u.........u.', '.u.........u.', '..uu.....uu..', '....uuuuu....']);
const MIDDLE_NOTE = Object.freeze(['..uuu..', '.u...u.', 'u.....u', 'u.....u', 'u.....u', '.u...u.', '..uuu..']);
const HIGH_NOTE = Object.freeze(['.u.', 'u.u', '.u.']);
const reed = (length) => sprite('lgl', ...Array.from({ length }, (_, index) => (index % 4 === 3 ? 'ttt' : 'lgt')));
const LONG_REED = reed(13);
const MIDDLE_REED = reed(9);
const SHORT_REED = reed(5);
export const CLOTH = sprite('...wwwwww..', '.wwwwwwwww.', 'wwwpwwwwww.', 'wwppwwvvww.', '.wwwwwvrww.', '.wwwwwwtwww', '..wwpwwwwww', '..wwwpwww..', '....www....');
export const CARD = sprite('.wwwwwww', '.wuuuwrw', 'wwulgwww', 'wwgggwaw', 'wwwwwww.', 'pppppp..');
export const LID = sprite('.....d.....', '....dod....', '...aaaaa...', '.aahhhaaaa.', 'aahhaaaaaaa', 'aaaaaaaaaaa', '.nnnnnnnnn.');
const FOOTPRINT = Object.freeze(['.e.e.e.', '.......', '..eee..', '.eeeee.', '.eeeee.', '..eee..', '..eee..', '.eeee..', '.eeee..', '..ee...']);
export const RIBBON = sprite('.......dd', '.......dd', 'r..rrr.dd', 'rrrrrrrdd', '.rr..rrdd', '.......dd', '.......dd', '.......dd', '......ddd');
const SHELL = sprite('...i...', '.iwiwi.', 'iwiwiwi', 'iwiwiwi', '.iwiwi.', '..iii..');
const NOTCHES = Object.freeze(['n......', 'nnnn...', 'n......', 'nnnn...', 'n......', 'nnnn...', 'n......', 'nnnn...', 'n......']);

export const FOOTPRINTS = Object.freeze(['.e.e.......', '...........', '.eee.......', '.eee...e.e.', '..e........', '.ee....eee.', '.......eee.', '........e..', '.......ee..']);

export const SKETCHES = Object.freeze({
  [SketchId.HOOD]: HOOD,
  [SketchId.BEADS]: BEADS,
  [SketchId.RINGS]: RINGS,
  [SketchId.ARCH]: ARCH,
  [SketchId.FORK]: FORK,
  [SketchId.LOW_NOTE]: LOW_NOTE,
  [SketchId.MIDDLE_NOTE]: MIDDLE_NOTE,
  [SketchId.HIGH_NOTE]: HIGH_NOTE,
  [SketchId.LONG_REED]: LONG_REED,
  [SketchId.MIDDLE_REED]: MIDDLE_REED,
  [SketchId.SHORT_REED]: SHORT_REED,
  [SketchId.CLOTH]: CLOTH,
  [SketchId.CARD]: CARD,
  [SketchId.LID]: LID,
  [SketchId.FOOTPRINT]: FOOTPRINT,
  [SketchId.RIBBON]: RIBBON,
  [SketchId.SHELL]: SHELL,
  [SketchId.CHAIR]: CHAIR,
  [SketchId.OAR]: OAR,
  [SketchId.SCALE]: SCALE,
  [SketchId.NOTCHES]: NOTCHES,
});
