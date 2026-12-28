import { GameId } from '../../domain/minigames/gameIds.js';
import { basketDesk } from './basketDesk.js';
import { bouquetDesk } from './bouquetDesk.js';
import { lanternDesk } from './lanternDesk.js';
import { mosaicDesk } from './mosaicDesk.js';

export const DESKS = Object.freeze({
  [GameId.BOUQUET]: bouquetDesk,
  [GameId.MOSAIC]: mosaicDesk,
  [GameId.BASKETS]: basketDesk,
  [GameId.LANTERNS]: lanternDesk,
});
