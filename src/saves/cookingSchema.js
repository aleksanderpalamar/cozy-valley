import { isCount, isRecord } from './schemaChecks.js';

export const isCooking = (cooking) => isRecord(cooking) && isCount(cooking.dishes);
