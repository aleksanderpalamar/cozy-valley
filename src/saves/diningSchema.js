import { findDish } from '../domain/dining/dishes.js';
import { isRecord } from './schemaChecks.js';

const isOrder = (order) =>
  order === null ||
  (isRecord(order) && typeof order.itemId === 'string' && findDish(order.itemId) !== null);

export const isDining = (dining) => isRecord(dining) && isOrder(dining.order);
