import { Prop } from '../../domain/props.js';
import { Season } from '../../domain/time/calendar.js';

const { SPRING, SUMMER, AUTUMN, WINTER } = Season;

const leaves = (a, b, c, d, e) => Object.freeze({ a, b, c, d, e });

const PINE = Object.freeze({
  [SPRING]: leaves('#7fae58', '#4f8a50', '#35704c', '#255449', '#1b3f42'),
  [SUMMER]: leaves('#86b552', '#4f8f49', '#327246', '#235543', '#1a403c'),
  [AUTUMN]: leaves('#8fa352', '#5f834a', '#446a48', '#2f5145', '#203c40'),
  [WINTER]: leaves('#f4f9fc', '#cfe0ea', '#6f9c98', '#3f6d70', '#284a57'),
});
const EVERGREEN = Object.freeze({
  [SPRING]: leaves('#93c065', '#5f9f56', '#3f8049', '#2c6147', '#1f4540'),
  [SUMMER]: leaves('#98c74e', '#63a446', '#3e8341', '#2a623e', '#1e473a'),
  [AUTUMN]: leaves('#a9b358', '#7b944d', '#577a48', '#3c5d45', '#29423f'),
  [WINTER]: leaves('#f4f9fc', '#c9dbe6', '#7ea39e', '#4b7674', '#30505c'),
});
const TURNING = Object.freeze({
  [SPRING]: leaves('#b3d874', '#7ab85a', '#4e964c', '#347148', '#235042'),
  [SUMMER]: leaves('#a4cd4c', '#74b03f', '#46923b', '#2c6b3c', '#1f4a3a'),
  [AUTUMN]: leaves('#ecc262', '#cf9a48', '#a8743f', '#7a5140', '#53393d'),
  [WINTER]: leaves('#f4f9fc', '#d6e5ef', '#a9c4d7', '#6e90ab', '#3a5670'),
});

const FOLIAGE = Object.freeze({
  [Prop.ARAUCARIA]: PINE,
  [Prop.CANOPY_TREE]: TURNING,
});

const BLOOMS = Object.freeze({
  [SPRING]: '#e8697c',
  [SUMMER]: '#e8564f',
  [AUTUMN]: '#c9803f',
  [WINTER]: '#d6e5ef',
});

const MOSS = Object.freeze({
  [SPRING]: ['#8cb85c', '#55844a'],
  [SUMMER]: ['#86b552', '#4d8046'],
  [AUTUMN]: ['#94a155', '#626f47'],
  [WINTER]: ['#eef5fa', '#b9cfdd'],
});

const COMMON = Object.freeze({
  K: '#1e303e',
  t: '#a07a5c',
  n: '#7a5748',
  u: '#4f3a3e',
  p: '#7fb069',
  P: '#4c7f55',
  w: '#cfccc4',
  l: '#a9a8a6',
  s: '#83838b',
  r: '#5b5d70',
  v: '#7fb4c4',
  g: '#6b625f',
  x: '#a86a42',
  y: '#c79a5b',
  z: '#8a5f47',
});

const SEASONAL_COMMON = Object.freeze({
  [WINTER]: Object.freeze({ p: '#a9c4d7', P: '#6e90ab', w: '#f4f9fc', x: '#8d8f93', y: '#c4cdd4', z: '#75808c', v: '#d6ecf5' }),
});

export const forestInks = (type, season) => {
  const [m, M] = MOSS[season];
  return {
    ...COMMON,
    ...SEASONAL_COMMON[season],
    ...(FOLIAGE[type] ?? EVERGREEN)[season],
    q: BLOOMS[season],
    m,
    M,
  };
};
