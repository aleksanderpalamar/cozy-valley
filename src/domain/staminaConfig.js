export const MAX_STAMINA = 100;
export const DRAIN_PER_HOUR = 2;
export const RECOVERY_PER_HOUR = 12.5;
export const HIGH_STAMINA = 60;
export const LOW_STAMINA = 25;

export const FATIGUE_PACE = Object.freeze([
  Object.freeze({ at: 0, value: 0.85 }),
  Object.freeze({ at: LOW_STAMINA, value: 1 }),
]);

export const Effort = Object.freeze({
  WATER: 'water',
  FISH: 'fish',
  TILL: 'till',
  ASSEMBLE: 'assemble',
  CHOP: 'chop',
  MINE: 'mine',
  RAISE: 'raise',
});

const effort = (cost, needs) => Object.freeze({ cost, needs });

export const EFFORTS = Object.freeze({
  [Effort.WATER]: effort(0.8, 4),
  [Effort.FISH]: effort(2, 5),
  [Effort.TILL]: effort(1.2, 8),
  [Effort.ASSEMBLE]: effort(0.8, 8),
  [Effort.CHOP]: effort(1.2, 12),
  [Effort.MINE]: effort(1.5, 15),
  [Effort.RAISE]: effort(8, 20),
});
