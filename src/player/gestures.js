export const Gesture = Object.freeze({
  EAT: 'eat',
  DRINK: 'drink',
  WORK: 'work',
  FISH: 'fish',
  SHOW: 'show',
});

export const GESTURE_MS = Object.freeze({
  [Gesture.EAT]: 1_100,
  [Gesture.DRINK]: 1_100,
  [Gesture.WORK]: 320,
  [Gesture.SHOW]: 1_900,
});
