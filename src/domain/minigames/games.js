import { baskets } from './baskets.js';
import { bouquet } from './bouquet.js';
import { GameId } from './gameIds.js';
import { lanterns } from './lanterns.js';
import { mosaic } from './mosaic.js';

export const GAMES = Object.freeze({
  [GameId.BOUQUET]: bouquet,
  [GameId.MOSAIC]: mosaic,
  [GameId.BASKETS]: baskets,
  [GameId.LANTERNS]: lanterns,
});
