export const LEAP_SECONDS = 0.62;
export const SHOW_SECONDS = 1.35;
export const CATCH_SECONDS = LEAP_SECONDS + SHOW_SECONDS;

const LEAP_HEIGHT = 30;
const OVERHEAD = 31;
const SPIN = 540;
const POP_SECONDS = 0.22;
const FADE_SECONDS = 0.3;

const mix = (from, to, share) => from + (to - from) * share;

export const isLeaping = (age) => age < LEAP_SECONDS;

export const poseCatch = (age, water, person) => {
  const hand = { x: person.x, y: person.y - OVERHEAD };
  if (isLeaping(age)) {
    const share = age / LEAP_SECONDS;
    const side = hand.x < water.x ? -1 : 1;
    return {
      x: mix(water.x, hand.x, share),
      y: mix(water.y, hand.y, share) - Math.sin(share * Math.PI) * LEAP_HEIGHT,
      angle: side * SPIN * (share - 1),
      scale: 1,
      alpha: 1,
    };
  }
  const held = age - LEAP_SECONDS;
  const pop = Math.max(0, 1 - held / POP_SECONDS);
  const left = SHOW_SECONDS - held;
  return {
    x: hand.x,
    y: hand.y + Math.sin(held * 5),
    angle: Math.sin(held * 16) * 9 * Math.max(0, 1 - held),
    scale: 1 + pop * 0.6,
    alpha: Math.min(1, Math.max(0, left / FADE_SECONDS)),
  };
};
