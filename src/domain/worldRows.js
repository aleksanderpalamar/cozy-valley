import { FARM_ROWS } from './farmRows.js';
import { VILLAGE_ROWS } from './villageRows.js';

export const WORLD_ROWS = Object.freeze(FARM_ROWS.map((row, index) => row + VILLAGE_ROWS[index]));
