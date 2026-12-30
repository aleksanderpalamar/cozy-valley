const DARK = Object.freeze([0, 0, 0]);
const LEVELS = 4;
const GAIN = 1.5;
const SIDE_SHARE_FROM_BEHIND = 0.45;
const OWN_BODY = 9;

export const NO_RIM = Object.freeze({ left: DARK, right: DARK, top: DARK });

const isInside = ({ x, y }, points) => {
  let isIn = false;
  points.forEach((point, index) => {
    const before = points[(index + points.length - 1) % points.length];
    if (point.y > y === before.y > y) return;
    const crossing = ((before.x - point.x) * (y - point.y)) / (before.y - point.y) + point.x;
    if (x < crossing) isIn = !isIn;
  });
  return isIn;
};

const seenShare = (place, sight) => sight.filter(({ points }) => isInside(place, points)).length / sight.length;

const beside = (person, light, distance) => {
  const step = Math.min(OWN_BODY, distance) / distance;
  return { x: person.x + (light.x - person.x) * step, y: person.y + (light.y - person.y) * step };
};

const readPower = (person, light, distance) => {
  const reach = 1 - (distance / light.radius) ** 2;
  return light.strength * reach * reach * seenShare(beside(person, light, distance), light.sight);
};

const readSides = (person, light) => {
  const distance = Math.hypot(light.x - person.x, light.y - person.y);
  if (light.isCarried || distance === 0 || distance >= light.radius) return null;
  const across = (light.x - person.x) / distance;
  const behind = Math.max(0, (person.y - light.y) / distance);
  const power = readPower(person, light, distance);
  return {
    left: power * Math.max(-across, behind * SIDE_SHARE_FROM_BEHIND),
    right: power * Math.max(across, behind * SIDE_SHARE_FROM_BEHIND),
    top: power * behind,
  };
};

const addTo = (color, light, power) => color.map((channel, index) => channel + light.color[index] * power);

const toLevel = (color) => {
  const power = Math.max(...color);
  const level = Math.min(LEVELS, Math.round(power * GAIN * LEVELS)) / LEVELS;
  return level === 0 ? DARK : color.map((channel) => (channel / power) * level);
};

export const readRim = (person, lights) => {
  let { left, right, top } = NO_RIM;
  lights.forEach((light) => {
    const sides = readSides(person, light);
    if (sides === null) return;
    left = addTo(left, light, sides.left);
    right = addTo(right, light, sides.right);
    top = addTo(top, light, sides.top);
  });
  const rim = { left: toLevel(left), right: toLevel(right), top: toLevel(top) };
  return Object.values(rim).every((color) => color === DARK) ? NO_RIM : rim;
};
