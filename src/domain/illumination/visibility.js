import { castRay } from './rays.js';

const PEEK = 0.0008;
const FULL_TURN = Math.PI * 2;

const cornersOf = ({ left, top, right, bottom }) => [
  { x: left, y: top },
  { x: right, y: top },
  { x: right, y: bottom },
  { x: left, y: bottom },
];

const anglesTo = (light, reach, corner) => {
  const [x, y] = [corner.x - light.x, corner.y - light.y];
  if (Math.hypot(x, y) > reach) return [];
  const angle = Math.atan2(y, x);
  return [angle - PEEK, angle, angle + PEEK];
};

const wrap = (angle) => {
  if (angle > Math.PI) return angle - FULL_TURN;
  return angle < -Math.PI ? angle + FULL_TURN : angle;
};

const edgesOf = ({ left, top, right, bottom }) => [
  [left, top, right, top],
  [right, top, right, bottom],
  [right, bottom, left, bottom],
  [left, bottom, left, top],
];

const sweepAround = (rays) =>
  Array.from({ length: rays }, (_, index) => (index / rays) * FULL_TURN - Math.PI);

const rimAngles = (light, reach, box) =>
  edgesOf(box).flatMap(([fromX, fromY, toX, toY]) => {
    const isLevel = fromY === toY;
    const offset = isLevel ? fromY - light.y : fromX - light.x;
    if (Math.abs(offset) >= reach) return [];
    const half = Math.sqrt(reach * reach - offset * offset);
    const [low, high] = isLevel ? [Math.min(fromX, toX), Math.max(fromX, toX)] : [Math.min(fromY, toY), Math.max(fromY, toY)];
    return [-half, half]
      .filter((along) => {
        const place = (isLevel ? light.x : light.y) + along;
        return place > low && place < high;
      })
      .map((along) => (isLevel ? Math.atan2(offset, along) : Math.atan2(along, offset)));
  });

export const traceVisibility = (light, reach, boxes, rays) => {
  const angles = [
    ...sweepAround(rays),
    ...boxes.flatMap((box) => cornersOf(box).flatMap((corner) => anglesTo(light, reach, corner))),
    ...boxes.flatMap((box) => rimAngles(light, reach, box)),
  ].map(wrap);
  return angles
    .sort((first, second) => first - second)
    .map((angle) => {
      const direction = { x: Math.cos(angle), y: Math.sin(angle) };
      const distance = castRay(light, direction, reach, boxes);
      return { angle, distance, x: light.x + direction.x * distance, y: light.y + direction.y * distance };
    });
};
