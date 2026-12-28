const PARALLEL = 1e-9;
const EDGE_SLACK = 1e-6;

const spanOf = (position, step, low, high) => {
  if (Math.abs(step) < PARALLEL) {
    return position >= low - EDGE_SLACK && position <= high + EDGE_SLACK ? [-Infinity, Infinity] : null;
  }
  const [first, second] = [(low - position) / step, (high - position) / step];
  return first < second ? [first, second] : [second, first];
};

const enterBox = (origin, direction, { left, top, right, bottom }) => {
  const across = spanOf(origin.x, direction.x, left, right);
  const down = spanOf(origin.y, direction.y, top, bottom);
  if (across === null || down === null) return null;
  const entry = Math.max(across[0], down[0]);
  const exit = Math.min(across[1], down[1]);
  return exit >= 0 && entry <= exit + EDGE_SLACK ? Math.max(entry, 0) : null;
};

export const castRay = (origin, direction, reach, boxes) => {
  let nearest = reach;
  for (const box of boxes) {
    const distance = enterBox(origin, direction, box);
    if (distance !== null && distance < nearest) nearest = distance;
  }
  return nearest;
};

export const isInsideBox = ({ x, y }, { left, top, right, bottom }) =>
  x > left && x < right && y > top && y < bottom;

export const isLit = (light, point, boxes) => {
  const [x, y] = [point.x - light.x, point.y - light.y];
  const distance = Math.hypot(x, y);
  if (distance === 0) return true;
  return castRay(light, { x: x / distance, y: y / distance }, distance, boxes) >= distance;
};
