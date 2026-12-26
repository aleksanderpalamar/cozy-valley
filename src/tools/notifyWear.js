import { describeWear } from './toolMessages.js';

const WEAR_DURATION_MS = 4500;

export const notifyWear = (announcer, wear) => {
  const text = describeWear(wear);
  if (text !== null) announcer.notify(text, WEAR_DURATION_MS);
};
