export const HOUR_MINUTES = 60;
export const DAY_MINUTES = 24 * HOUR_MINUTES;
export const GAME_MINUTE = 1_000;
export const GAME_HOUR = HOUR_MINUTES * GAME_MINUTE;

export const REAL_MINUTES_PER_DAY = 24;

export const atTime = (hours, minutes = 0) => hours * HOUR_MINUTES + minutes;

export const WAKE_UP_AT = atTime(6);
export const FIRST_MORNING = Object.freeze({ day: 1, minutes: WAKE_UP_AT });
