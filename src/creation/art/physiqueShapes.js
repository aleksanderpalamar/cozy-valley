import { Physique } from '../../domain/protagonist/physique.js';

export const PHYSIQUE_ICON_SIZE = 16;

const FEMININE = Object.freeze([
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrkkkkrrk...',
  '..krrk....krrk..',
  '..krk......krk..',
  '..krk......krk..',
  '..krrk....krrk..',
  '...krrkkkkrrk...',
  '....krrrrrrk....',
  '.....kkrrkk.....',
  '...kkkkrrkkkk...',
  '...krrrrrrrrk...',
  '...kkkkrrkkkk...',
  '......krrk......',
  '......krrk......',
  '......kkkk......',
]);

const MASCULINE = Object.freeze([
  '.........kkkkkkk',
  '.........ktttttk',
  '.........kkktttk',
  '..........kttttk',
  '....kkkkkkttkttk',
  '...kttttttttkkkk',
  '..kttkkkktttk...',
  '.kttk....kttk...',
  '.ktk......ktk...',
  '.ktk......ktk...',
  '.ktk......ktk...',
  '.kttk....kttk...',
  '..kttkkkkttk....',
  '...kttttttk.....',
  '....kkkkkk......',
  '................',
]);

export const PHYSIQUE_ICONS = Object.freeze({
  [Physique.FEMININE]: FEMININE,
  [Physique.MASCULINE]: MASCULINE,
});
