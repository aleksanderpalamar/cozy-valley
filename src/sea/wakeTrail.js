import { grain } from '../forest/art/sketch.js';

const SPACING = 3;
const LIFE = 2.8;
const CHURN_LIFE = 0.9;
const ARM = Object.freeze({ start: 9, speed: 11 });
const GAPS = Object.freeze({ start: 0.12, growth: 0.7 });
const FLATNESS = 0.7;
const WHITE = 0xffffff;
const PALE = 0xbfe9f7;

export const EMPTY_TRAIL = Object.freeze({ marks: Object.freeze([]), count: 0 });

const isFarEnough = (last, { x, y }) => last === undefined || Math.hypot(x - last.x, y - last.y) >= SPACING;

export const stepTrail = ({ marks, count }, stern, seconds) => {
  const aged = marks.map((mark) => ({ ...mark, age: mark.age + seconds })).filter(({ age }) => age < LIFE);
  if (stern === null || !isFarEnough(marks.at(-1), stern)) return { marks: aged, count };
  return { marks: [...aged, { ...stern, age: 0, id: count }], count: count + 1 };
};

const isGap = (id, side, age) => grain(id >> 1, side, 3) < GAPS.start + (age / LIFE) * GAPS.growth;

const armShape = (fade, down) => {
  const isUpright = Math.abs(down) > 0.5;
  const long = fade > 0.6 ? 4 : fade > 0.3 ? 3 : 2;
  return isUpright ? { width: Math.min(2, long), height: Math.max(1, long - 1) } : { width: long, height: 1 };
};

const listArms = ({ x, y, across, down, age, id }) => {
  const fade = 1 - age / LIFE;
  const reach = ARM.start + age * ARM.speed;
  return [-1, 1]
    .filter((side) => !isGap(id, side, age))
    .map((side) => {
      const loose = Math.round((grain(id, side, 8) - 0.5) * (2 + age * 2));
      return {
        x: Math.round(x - down * (reach + loose) * side),
        y: Math.round(y + across * (reach + loose) * side * FLATNESS),
        ...armShape(fade, down),
        color: fade > 0.55 ? WHITE : PALE,
        alpha: fade * 0.9,
      };
    });
};

const listChurn = ({ x, y, age, id }) => {
  if (age > CHURN_LIFE) return [];
  const step = Math.floor(age * 8);
  return [0, 1, 2, 3].map((dot) => ({
    x: Math.round(x + (grain(id, step, dot) - 0.5) * 16),
    y: Math.round(y + (grain(id, step, dot + 5) - 0.5) * 9),
    width: 2 + (dot % 2),
    height: 1,
    color: WHITE,
    alpha: 0.8 * (1 - age / CHURN_LIFE),
  }));
};

export const listFoam = ({ marks }) => marks.flatMap((mark) => [...listArms(mark), ...listChurn(mark)]);
