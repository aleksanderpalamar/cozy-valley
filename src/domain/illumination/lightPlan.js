import { doOverlap } from './boxIndex.js';
import { isInsideBox } from './rays.js';

const AERIAL_LIFT = 60;
const IN_FRONT = 2;
const STEP = 4;
const CLEARANCE = 1;
const MAX_STEPS = 14;

export const areaOf = ({ x, y, radius }) => ({ left: x - radius, right: x + radius, top: y - radius, bottom: y + radius });

const settle = (place, boxes) => {
  let { y } = place;
  for (let step = 0; step < MAX_STEPS; step += 1) {
    if (!boxes.some((box) => isInsideBox({ x: place.x, y: y - CLEARANCE }, box))) return y;
    y += STEP;
  }
  return place.y;
};

export const blocks = (box, { lift }) => box.height >= lift;

export const settleLight = ({ x, y, ground, radius, color, strength, isCarried = false }, index, reach) => {
  const lift = ground - y;
  const light = { x, headY: y, lift, color, strength, isCarried, radius: radius * reach };
  if (lift > AERIAL_LIFT) return { ...light, y, isAerial: true };
  const place = { x, y: ground + IN_FRONT };
  const around = index.near(areaOf({ ...place, radius: STEP * MAX_STEPS })).filter((box) => blocks(box, light));
  return { ...light, y: isCarried ? ground : settle(place, around), isAerial: false };
};

const isSeen = (view) => (light) => light.strength > 0 && doOverlap(areaOf(light), view);

export const chooseLights = (lights, view, limit) => {
  const [middleX, middleY] = [(view.left + view.right) / 2, (view.top + view.bottom) / 2];
  const weightOf = ({ x, y, radius, isCarried }) =>
    isCarried ? -Infinity : Math.hypot(x - middleX, y - middleY) - radius;
  return lights
    .filter(isSeen(view))
    .sort((first, second) => weightOf(first) - weightOf(second))
    .slice(0, limit);
};
