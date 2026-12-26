import { COAT_OPENING, WIDE_SHIRT } from './parts/clothes.js';
import { BROWS, MOUSTACHE, MOUSTACHE_SIDE, WRINKLES } from './parts/faces.js';
import { SHORT } from './parts/hair/short.js';
import { CHEEKS, SIDE_CHEEK } from './parts/head.js';
import { part } from './pixelGrid.js';
import { PERSON_FRAME } from './poses.js';
import { createVillager } from './villagers/createVillager.js';
import { FRAMES_PER_VIEW, VILLAGER_FACINGS, drawFigure, figurePalette } from './villagerSheets.js';

const COAT_SIDE = part(15, 22, ['AB', 'BB', 'BB', 'BB', 'BB', 'BB', 'BB', 'CC']);

const GRANDFATHER = Object.freeze({
  skin: 'fair',
  hair: 'copper',
  inks: Object.freeze({
    t: '#28573a',
    u: '#3c7f4c',
    v: '#5f9f5c',
    1: '#28573a',
    2: '#3c7f4c',
    3: '#5f9f5c',
  }),
  person: createVillager({
    reach: 1,
    front: {
      torso: [WIDE_SHIRT, COAT_OPENING],
      face: [CHEEKS, WRINKLES, BROWS, MOUSTACHE],
      hair: SHORT.front,
    },
    side: {
      torso: [WIDE_SHIRT, COAT_SIDE],
      face: [SIDE_CHEEK, MOUSTACHE_SIDE],
      hair: SHORT.side,
    },
    back: { torso: [WIDE_SHIRT], hair: SHORT.back },
  }),
});

export const GRANDFATHER_SHEET = Object.freeze({
  frame: PERSON_FRAME,
  columns: FRAMES_PER_VIEW,
  count: VILLAGER_FACINGS.length * FRAMES_PER_VIEW,
});

export const drawGrandfather = () => drawFigure(GRANDFATHER);

export const grandfatherPalette = () => figurePalette(GRANDFATHER);
