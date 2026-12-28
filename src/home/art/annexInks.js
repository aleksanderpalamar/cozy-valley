import { Season } from '../../domain/time/calendar.js';

const HOUSE_INKS = Object.freeze({
  k: '#3a2a3d',
  a: '#e98d69',
  b: '#7c3350',
  c: '#cf6458',
  d: '#a94655',
  f: '#e8cea0',
  g: '#f8e8c4',
  m: '#a9744a',
  n: '#f7c96b',
  o: '#83543f',
  p: '#f5b9b8',
  r: '#ebc98a',
  s: '#5f3b38',
  t: '#cf9d62',
  u: '#fde7a0',
  v: '#5d6078',
  x: '#d5dbd2',
  y: '#abb4b9',
  z: '#828a9b',
  S: '#f7fbfd',
  N: '#b9cde0',
});

const leaves = (light, plain, dark) => Object.freeze({ l: light, i: plain, j: dark });

const LEAVES = Object.freeze({
  [Season.SPRING]: leaves('#8abf57', '#5f9f4c', '#3f8049'),
  [Season.SUMMER]: leaves('#a4cd4c', '#74b03f', '#46923b'),
  [Season.AUTUMN]: leaves('#cdb95a', '#b09a48', '#8f7d3c'),
  [Season.WINTER]: leaves('#e4eef5', '#c4d8e6', '#a5bfd2'),
});

export const annexInksOf = (season) => ({ ...HOUSE_INKS, ...LEAVES[season] });
