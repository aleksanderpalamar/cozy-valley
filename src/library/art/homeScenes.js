import { MEADOW, PAGE, SCENE_SIZE, TABLE_TOP } from './backdrops.js';
import { block, lineUp, put, sprite } from './brushes.js';
import { SceneId } from './sceneIds.js';
import { SUN, TREE } from './natureSprites.js';

const { height: H } = SCENE_SIZE;

const STOOL = sprite('bbbbbbbbbb', 'dddddddddd', '.dd....dd.', '.dd....dd.', '.dddddddd.', '.dd....dd.', '.dd....dd.');
const CHAIR = sprite('bb....bb', 'bbbbbbbb', 'bdddddbb', 'bbbbbbbb', 'bb....bb', 'rrrrrrrr', 'dddddddd', 'dd....dd', 'dd....dd', 'dd....dd');
const HAMMOCK = sprite('d..........................d', 'dpp......................ppd', 'd.pwp..................pwp.d', 'd..prrp..............prrp..d', 'd...wwwwpp........ppwwww...d', 'd....rrrrrrrrrrrrrrrrrr....d', 'd......wwwwwwwwwwwwww......d', 'd........p.p.p.p.p.p.......d', 'd..........................d');
const HOUSE = sprite('......rrrrrrrrrrrrrr....aa..', '....rrrrrrrrrrrrrrrrrr..aa..', '..rrrrrrrrrrrrrrrrrrrrrrrr..', 'rrrrrrrrrrrrrrrrrrrrrrrrrrrr', '.pppppppppppppppppppppppppp.', '.ppsssppppppdddppppppssspp..', '.ppsssppppppdddppppppssspp..', '.ppppppppppddddppppppppppp..', '.aaaaaaaaaaddddaaaaaaaaaaa..');
const WING = sprite('....rrrrrrrrrr', '..rrrrrrrrrrrr', 'rrrrrrrrrrrrrr', '.ppppppppppppp', '.ppsspppsspppp', '.ppsspppsspppp', '.ppppppppppppp', '.aaaaaaaaaaaaa');

const ROOM = [
  block(16, 6, 64, 36, 'k'), block(18, 8, 60, 32, 'w'),
  block(40, 8, 2, 12, 'k'), block(40, 28, 2, 12, 'k'), block(60, 40, 10, 2, 'w'),
];
const GRID = [
  ...lineUp(['h'], { x: 18, y: 14, columns: 30, lines: 5, stepX: 2, stepY: 6 }),
  block(28, 8, 1, 32, 'h'), block(52, 8, 1, 32, 'h'), block(64, 8, 1, 32, 'h'),
];
const PLANNED = [block(20, 10, 8, 12, 'g'), block(48, 10, 14, 5, 'o'), block(66, 24, 8, 6, 'b'), block(48, 26, 10, 7, 'i')];

export const HOME_SCENES = Object.freeze({
  [SceneId.FURNITURE]: () => [...TABLE_TOP, put(STOOL, 8, 29), put(CHAIR, 26, 26), put(HAMMOCK, 48, 24)],
  [SceneId.FLOOR_PLAN]: () => [...PAGE, block(0, 0, 4, H, 'i'), ...ROOM, ...GRID, ...PLANNED],
  [SceneId.HOUSE_WINGS]: () => [...MEADOW, put(WING, 26, 27), put(HOUSE, 38, 26), put(TREE, 6, 22), put(SUN, 78, 4)],
});
