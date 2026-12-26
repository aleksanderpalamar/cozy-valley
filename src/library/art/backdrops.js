import { block } from './brushes.js';

export const SCENE_SIZE = Object.freeze({ width: 96, height: 48 });

const { width: W, height: H } = SCENE_SIZE;
const HORIZON = 30;

const TABLE_EDGE = 23;

export const land = (sky, ground, shade, horizon = HORIZON) => [
  block(0, 0, W, horizon, sky),
  block(0, horizon, W, H - horizon, ground),
  block(0, horizon, W, 1, shade),
];
const ripples = (ink) =>
  [[8, 28], [40, 32], [70, 27], [20, 40], [56, 43], [82, 38]].map(([x, y]) => block(x, y, 8, 1, ink));
export const water = (sky, body, ripple) => [
  block(0, 0, W, 20, sky),
  block(0, 20, W, H - 20, body),
  ...ripples(ripple),
];
const drops = (ink) =>
  Array.from({ length: 22 }, (_, index) => block((index * 17) % W, (index * 11) % 40, 1, 3, ink));
const stars = Array.from({ length: 9 }, (_, index) => block((index * 23 + 5) % W, (index * 7) % 17, 1, 1, 'w'));

export const MEADOW = land('s', 'l', 'g');
export const FIELD = land('s', 'g', 't');
export const TABLE_TOP = land('p', 'b', 'd', TABLE_EDGE);
export const SNOW = land('h', 'w', 'a');
export const NIGHT = [...land('m', 't', 'n'), ...stars];
export const LAKE = water('s', 'u', 's');
export const NIGHT_LAKE = [...water('m', 'n', 'u'), ...stars];
export const GREY_LAKE = [...water('h', 'u', 's'), ...drops('n')];
export const PAGE = [block(0, 0, W, H, 'p')];
