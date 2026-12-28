import { createBoxIndex, doOverlap } from './boxIndex.js';
import { areaOf, blocks } from './lightPlan.js';
import { listChanges } from './relief.js';
import { traceVisibility } from './visibility.js';

const LAMP_SIZE = 1.6;
const PERSON = Object.freeze({ halfWidth: 4, depth: 5, height: 60 });
const OWN_REACH = 7;

const keyOf = ({ x, y, radius, lift }) => `${x},${y},${radius},${lift}`;

const boxOfPerson = ({ x, y }) => ({
  left: Math.round(x) - PERSON.halfWidth,
  right: Math.round(x) + PERSON.halfWidth,
  top: Math.round(y) - PERSON.depth,
  bottom: Math.round(y),
  height: PERSON.height,
});

const listOrigins = ({ x, y }, softness) => {
  if (softness === 1) return [{ x, y }];
  return Array.from({ length: softness }, (_, index) => {
    const angle = (index / softness) * Math.PI * 2;
    return { x: x + Math.cos(angle) * LAMP_SIZE, y: y + Math.sin(angle) * LAMP_SIZE };
  });
};

export const createLightTracer = ({ rays, softness }) => {
  let boxes = [];
  let index = createBoxIndex(boxes);
  const known = new Map();

  const trace = (light, people) => {
    const around = light.isAerial ? [] : index.near(areaOf(light)).filter((box) => blocks(box, light));
    const obstacles = [...around, ...people];
    return listOrigins(light, softness).map((origin) => ({
      origin,
      points: traceVisibility(origin, light.radius, obstacles, rays),
    }));
  };

  const listPeople = (light, people) =>
    people
      .filter(({ x, y }) => {
        const distance = Math.hypot(x - light.x, y - light.y);
        return distance > OWN_REACH && distance < light.radius;
      })
      .map(boxOfPerson);

  return {
    get index() {
      return index;
    },
    get boxes() {
      return boxes;
    },
    setBoxes(next) {
      const changed = listChanges(boxes, next);
      if (changed.length === 0) return changed;
      boxes = next;
      index = createBoxIndex(boxes);
      known.forEach(({ light }, key) => {
        if (changed.some((box) => doOverlap(box, areaOf(light)))) known.delete(key);
      });
      return changed;
    },
    sightOf(light, people = []) {
      const around = listPeople(light, people);
      const key = keyOf(light);
      const company = around.map(({ left, bottom }) => `${left},${bottom}`).join(';');
      const seen = known.get(key);
      if (seen?.company === company) return seen.sight;
      const sight = trace(light, around);
      known.set(key, { light, company, sight });
      return sight;
    },
    forget(isStale) {
      known.forEach(({ light }, key) => {
        if (isStale(light)) known.delete(key);
      });
    },
    get size() {
      return known.size;
    },
  };
};
