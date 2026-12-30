import { AirSource } from '../../domain/sea/seaState.js';

const BUBBLES = Object.freeze([
  '................',
  '.........kkk....',
  '........kswsk...',
  '........ksssk...',
  '.........kkk....',
  '....kkkkk.......',
  '...kswwssk......',
  '..kswwssssk.kk..',
  '..kswsssssksswk.',
  '..kssssssskssuk.',
  '..kssssssuk.kk..',
  '...kssssuk......',
  '....kkkkk.......',
  '..........kk....',
  '.........kswk...',
  '..........kk....',
]);

const TANK = Object.freeze([
  '......kkk.......',
  '....kkahakkk....',
  '....kakkkaak....',
  '.....kyyk.kak...',
  '....kwyyok.k....',
  '...kwyyyyok.....',
  '...kwyyyyok.....',
  '...kwyyyyok.....',
  '...khhhhaak.....',
  '...kwyyyyok.....',
  '...kwyyyyok.....',
  '...kwyyyyok.....',
  '...kyyyyook.....',
  '...kyyoooak.....',
  '....kkkkkk......',
  '................',
]);

export const AIR_ICONS = Object.freeze({ [AirSource.BREATH]: BUBBLES, [AirSource.TANK]: TANK });
