export const HUD_ICON_SIZE = 16;

const BACKPACK = Object.freeze([
  '.....kkkkkk.....',
  '....kk....kk....',
  '....kbbbbbbk....',
  '...kbyybbbbbk...',
  '..kbybbbbbbbdk..',
  '..kbbbbbbbbbdk..',
  '..kkkkkkkkkkkk..',
  '.kdkbbkyykbbkdk.',
  '.kdkbbkookbdkdk.',
  '.kdkbbbkkbbdkdk.',
  '.kdkbbbbbbbdkdk.',
  '.kdkbkkkkkkdkdk.',
  '.kkkbkppppkdkkk.',
  '...kbkkkkkkdk...',
  '...kbdddddddk...',
  '...kkkkkkkkkk...',
]);

const JOURNAL = Object.freeze([
  '..kkkkkkkkkkkk..',
  '.kdgggggggggttk.',
  '.kdgttttttttttk.',
  '.kdttyyyyyytttk.',
  '.kdttyppppytttk.',
  '.kdttypggpytttk.',
  '.kdttypgppytttk.',
  '.kdttyyyyyytttk.',
  '.kdtttttttttttk.',
  '.kdtttttttttttk.',
  '.kdkkkkkkkkkkkk.',
  '.kdpwpwpwpwpwhk.',
  '.kkhhhhhhhhhhhk.',
  '..kkkrrkkkkkkk..',
  '....krrk........',
  '....kkkk........',
]);

const GEAR = Object.freeze([
  '......kkkk......',
  '......kwhk......',
  '..kkk.khhk.kkk..',
  '..kwhkhhhhkhhk..',
  '..khhhhhhhhhak..',
  '...khhhhhhhak...',
  'kkkhhhkkkkhhakkk',
  'kwhhhk....khhhak',
  'khhhhk....khhaak',
  'kkkhhhkkkkhaakkk',
  '...khhhhhhaak...',
  '..khhhhhhhhaak..',
  '..khhkhhaakaak..',
  '..kkk.khak.kkk..',
  '......khak......',
  '......kkkk......',
]);

export const HUD_ICONS = Object.freeze({
  'bag-button': BACKPACK,
  'journal-button': JOURNAL,
  'menu-button': GEAR,
});
