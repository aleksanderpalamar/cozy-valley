import { Direction } from './direction.js';
import { RegionId } from './regionIds.js';

const DELIVERY_MS = 2600;

const stop = (column, row, pauseMs = 0, facing = null) =>
  Object.freeze({ regionId: RegionId.VILLAGE, column, row, pauseMs, facing, isDelivery: false });

const delivery = (column, row) =>
  Object.freeze({ ...stop(column, row, DELIVERY_MS, Direction.UP), isDelivery: true });

const through = (...corners) => corners.map(([column, row]) => stop(column, row));

export const DELIVERY_ROUTE = Object.freeze([
  stop(46, 16, 3500, Direction.DOWN),
  ...through([47, 16], [47, 23], [33, 23], [33, 12]),
  delivery(31, 12),
  ...through([32, 12], [32, 22], [29, 22], [29, 24], [21, 24], [21, 21], [20, 21], [20, 15]),
  delivery(18, 15),
  ...through([20, 15], [20, 21], [21, 21], [21, 24], [29, 24], [29, 36], [26, 36], [26, 37]),
  ...through([14, 37], [14, 35]),
  delivery(13, 35),
  ...through([14, 35], [14, 37], [26, 37], [26, 36], [29, 36], [29, 30], [33, 30], [33, 36]),
  ...through([35, 36], [35, 38], [36, 38], [36, 39], [46, 39], [46, 37]),
  delivery(45, 37),
  ...through([46, 37], [46, 39], [36, 39], [36, 38], [35, 38], [35, 36], [33, 36], [33, 29]),
  ...through([38, 29], [38, 23], [47, 23], [47, 16]),
]);
