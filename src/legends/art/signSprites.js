import { sprite } from '../../library/art/brushes.js';
import { ClueId, EncounterId } from '../../domain/legends/legendIds.js';
import { EVIDENCE_SPRITES } from '../../inquiry/art/evidenceSprites.js';

const PAPER = sprite('.wwwwww', '.waaaww', 'wwwwwww', 'waaaaww', 'wwwwww.', 'waaaww.', 'wwwwwp.', 'ppppp..');

const KNOTTED_STRING = sprite(
  'e..........e', '.ee......ee.', '...eeeeee...', '.....y......', '....yyy.....', '.....y......', '.....y......',
  '....yyy.....', '.....y......', '....yyy.....', '.....y......', '....ooo.....', '...ooooo....', '....oo......',
);

const SMALL_BIRD = sprite(
  '...bb.......', '..bbbb......', '..bkbbo.....', '..pbbb......', '..ppbbbb....', '..pppbbdbb..', '...pppbddbbb',
  '....ppp..ddd', '....o.o.....', '.tt.eeee.tt.', '.ttteeeettt.', '..tteeeett..',
);

const WARM_GRASS = Object.freeze([
  '....yy..........yyyy....', '..yylly.......yyllllyy..', '.yll.lly.....yll....lly.', '.yl...lly...yll......ly.',
  '.yly...llyyyll.......yy.', '..yy....lllll...........', '.........yyy............',
]);

const WET_FOOTPRINTS = Object.freeze([
  '...uu................', '..ussu......uu.......', '..ussu.....ussu......', '...uu......ussu....uu', '............uu....uss',
  '.....uu...........uss', '....ussu.......uu..uu', '....ussu......ussu...', '.....uu.......ussu...', '...............uu....',
]);

const COMB = sprite('...iiiiii...', '..iwwwwwwi..', '..iiiiiiii..', '..ihihihih..', '.hihihihihh.', 'hhhhhhhhhhha', 'hhhhhhhhaaaa', '.aaaaaaaaaa.');

const HOOFPRINTS = Object.freeze([
  '..eee...........eee...', '.e...e.........e...e..', '.e...e...eee...e...e..', '..e.e...e...e...e.e...', '........e...e.........',
  '.........e.e......bbbb', '................b....b', '..................bbbb',
]);

const STONES = Object.freeze([
  '...........................hh.', '....................hh....hhha', '.............hh....hhha....aa.', '......hh....hhha....aa........',
  '.hh..hhha....aa...............', 'hhha..aa......................', '.aa...........................',
]);

const PILE = sprite('...hhh......', '..hhhaa.hh..', '.hhhaaahhha.', '.haaakrkaaa.', 'hhhakrrrkhha', 'hhaaakrkahaa', '.aaa.....aa.');
const COLD_PILE = PILE.map((row) => row.replaceAll('r', 'd'));

const WHIRL = Object.freeze([
  '....wwwwwwwwwwwwwwww....', '..wwaaaaaaaaaaaaaaaaww..', '.wa...o.........y....aw.', '..wwaaaaaaaaaaaaaaaaww..', '....wwwwwwwwwwwwwwww....',
  '.....wa..y.......aw.....', '......wwwwwwwwwwww......', '.....waaaaaaaaaaaaw.....', '......wwwwwwwwwwww......', '.......wa..o...aw.......',
  '........wwwwwwww........', '.......waaaaaaaaw.......', '........wwwwwwww........', '.........wa..aw.........', '..........wwww..........',
  '.........waaaaw.........', '..........wwww..........', '...........ww...........', '.....gg....ww....gg.....', '......ggggggggggg.......',
]);

const COMBED_GRASS = Object.freeze([
  '......gggggggg......', '...gggllllllllggg...', '..ggll..gggg..llgg..', '.ggl..gglllgg...lgg.', '.gl..ggl...lgg...lg.',
  '.ggl..gglllgg...lgg.', '..ggll..gggg..llgg..', '...gggllllllllggg...', '......gggggggg......',
]);

const BARE_CIRCLE = Object.freeze([
  '........h.hh..hh.h......', '....hh.pppppppppp.hh....', '..hh.pppppppppppppp.h...', '.h.pppppppppppppppppp.h.', '.h.ppppppbppppppppppp.hh',
  'hh.pppppppppppppbpppp..h', '.h.pppppppppppppppppp.h.', '..h.pppbpppppppppppp.hh.', '...hh.pppppppppppp.hh...', '......h.hh....hh.h......',
]);
const SPROUT = Object.freeze(['..........gg.gg.........', '..........glglg.........', '............g...........']);
const SPROUTING = BARE_CIRCLE.map((row, index) => {
  const plant = SPROUT[index - 3];
  return plant ? [...row].map((ink, at) => (plant[at] === '.' ? ink : plant[at])).join('') : row;
});

const LEAF_RING = Object.freeze([
  '......oo..yo.........', '...yo........oy......', '..oo...........oo....', '.o...............o...', '.yo.............oy...',
  '..oo...........oy....', '...oy..oo..yo.oo.....', '......oy...oo........',
]);
const WATER_LIGHT = Object.freeze(['yy.............yyy...', '.yww.........yywwyy..', '...wwyy...yywwy..yy..', '.....ywwwwwwy.......y', '.......yyyy..........']);
const TURNED_FERNS = sprite('..............l', 'll...........ll', '.lll....ll..lg.', '..lgll...lllg..', '...gglll..lgg..', '.....ggg...g...');
const KNOCKED_ROOT = sprite('......ddddd........', '...dddbbbbbdd......', '.ddbbbbbbbbbbdd....', 'dbbyybbyybbyybbddd.', 'bbbyybbyybbyybbbbbd', 'dbbbbbbbbbbbbbbbbbb', '.ddd.dbbd..dbbbd.dd', '......dd....ddd....');

const EMPTY_BOWL = sprite('bbbbbbbbb', 'byyyyyyyb', '.bbbbbbb.', '..bbbbb..');

export const SIGN_SPRITES = Object.freeze({
  [ClueId.FIRST_PAGE]: PAPER,
  [ClueId.KNOTTED_STRING]: KNOTTED_STRING,
  [ClueId.NIGHT_WHISTLE]: SMALL_BIRD,
  [ClueId.WARM_GRASS]: WARM_GRASS,
  [ClueId.WET_FOOTPRINTS]: WET_FOOTPRINTS,
  [ClueId.LONE_HORSESHOE]: HOOFPRINTS,
  [ClueId.TENDED_STONES]: STONES,
  [ClueId.LEAF_RING]: LEAF_RING,
  [ClueId.WATER_LIGHT]: WATER_LIGHT,
  [ClueId.TURNED_LEAVES]: TURNED_FERNS,
  [EncounterId.WHIRLWIND]: WHIRL,
  [EncounterId.LOW_LIGHT]: PILE,
  [EncounterId.RIVER_SONG]: COMB,
  [EncounterId.FAR_HOOVES]: EMPTY_BOWL,
  [EncounterId.BARE_GROUND]: BARE_CIRCLE,
  [EncounterId.ROOT_KNOCKS]: KNOCKED_ROOT,
  ...EVIDENCE_SPRITES,
});

export const TRACE_SPRITES = Object.freeze({
  [EncounterId.WHIRLWIND]: COMBED_GRASS,
  [EncounterId.LOW_LIGHT]: COLD_PILE,
  [EncounterId.RIVER_SONG]: COMB,
  [EncounterId.FAR_HOOVES]: HOOFPRINTS,
  [EncounterId.BARE_GROUND]: BARE_CIRCLE,
  [EncounterId.ROOT_KNOCKS]: KNOCKED_ROOT,
});

const ANSWER_SPRITES = Object.freeze({ [EncounterId.BARE_GROUND]: { water: SPROUTING } });

export const spriteOf = ({ signId, isTrace, answerId }) =>
  isTrace ? (ANSWER_SPRITES[signId]?.[answerId] ?? TRACE_SPRITES[signId]) : SIGN_SPRITES[signId];
