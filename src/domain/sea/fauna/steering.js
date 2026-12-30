import { TILE_SIZE } from '../../terrain.js';

export const toward = (from, to) => {
  const gap = { x: to.x - from.x, y: to.y - from.y };
  const length = Math.hypot(gap.x, gap.y);
  return length === 0 ? { x: 0, y: 0, length } : { x: gap.x / length, y: gap.y / length, length };
};

export const blend = (from, to, share) => ({
  x: from.x + (to.x - from.x) * share,
  y: from.y + (to.y - from.y) * share,
});

export const isOpen = ({ solid }, { x, y }) =>
  solid[Math.floor(y / TILE_SIZE)]?.[Math.floor(x / TILE_SIZE)] === false;

export const slideTo = (map, from, wanted) => {
  if (isOpen(map, wanted)) return wanted;
  const across = { x: wanted.x, y: from.y };
  if (isOpen(map, across)) return across;
  const down = { x: from.x, y: wanted.y };
  return isOpen(map, down) ? down : from;
};

export const centerOf = ({ column, row }) => ({ x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE });

export const findOpenNear = (map, home, range, random) => {
  const middle = centerOf(home);
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * range * TILE_SIZE;
    const spot = { x: middle.x + Math.cos(angle) * reach, y: middle.y + Math.sin(angle) * reach * 0.8 };
    if (isOpen(map, spot)) return spot;
  }
  return isOpen(map, middle) ? middle : null;
};
