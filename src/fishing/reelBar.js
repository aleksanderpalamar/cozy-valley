import { FISH } from '../domain/fish.js';
import { resolveCursor } from '../domain/fishing.js';

const BAR = Object.freeze({ width: 56, height: 7, cursor: 2 });
const COLORS = Object.freeze({
  ink: 0x3a2a3d,
  frame: 0x83543f,
  water: 0x3d80b0,
  zone: 0x8abf57,
  cursor: 0xfff8e2,
  hit: 0xf3bb5d,
  empty: 0xcf9d62,
});

export const drawReelBar = (ink, line, { x, y }) => {
  const { width, height } = BAR;
  const left = Math.round(x - width / 2);
  const top = Math.round(y);
  const fill = (color, ...area) => ink.fillStyle(color, 1).fillRect(...area);
  fill(COLORS.ink, left - 3, top - 3, width + 6, height + 11);
  fill(COLORS.frame, left - 2, top - 2, width + 4, height + 9);
  fill(COLORS.water, left, top, width, height);
  fill(COLORS.zone, left + line.zone.start * width, top, line.zone.width * width, height);
  const cursor = left + resolveCursor(line) * (width - BAR.cursor);
  fill(COLORS.ink, cursor - 1, top - 1, BAR.cursor + 2, height + 2);
  fill(COLORS.cursor, cursor, top, BAR.cursor, height);
  for (let hit = 0; hit < FISH[line.fishId].hits; hit += 1) {
    fill(hit < line.hits ? COLORS.hit : COLORS.empty, left + hit * 6, top + height + 2, 4, 3);
  }
};
