import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NO_RIM, readRim } from '../src/domain/illumination/rimLight.js';

const PERSON = Object.freeze({ x: 100, y: 100 });
const AMBER = Object.freeze([1, 0.7, 0.3]);
const around = (x, y, size) => [
  { x: x - size, y: y - size },
  { x: x + size, y: y - size },
  { x: x + size, y: y + size },
  { x: x - size, y: y + size },
];
const lampAt = (x, y, changes = {}) => ({
  x,
  y,
  radius: 60,
  color: AMBER,
  strength: 0.8,
  isCarried: false,
  sight: [{ origin: { x, y }, points: around(x, y, 60) }],
  ...changes,
});
const powerOf = (color) => Math.max(...color);

test('só a borda virada para a luz acende', () => {
  const rim = readRim(PERSON, [lampAt(80, 100)]);
  assert.ok(powerOf(rim.left) > 0);
  assert.equal(powerOf(rim.right), 0);
  assert.ok(rim.left[0] > rim.left[1] && rim.left[1] > rim.left[2]);
});

test('entre duas luzes acendem os dois lados', () => {
  const rim = readRim(PERSON, [lampAt(80, 100), lampAt(120, 100)]);
  assert.ok(powerOf(rim.left) > 0 && powerOf(rim.right) > 0);
});

test('o brilho cai com a distância e some fora do alcance', () => {
  const near = readRim(PERSON, [lampAt(85, 100)]);
  const far = readRim(PERSON, [lampAt(65, 100)]);
  assert.ok(powerOf(near.left) > powerOf(far.left));
  assert.equal(readRim(PERSON, [lampAt(20, 100)]), NO_RIM);
});

test('luz atrás acende o alto e luz à frente não', () => {
  assert.ok(powerOf(readRim(PERSON, [lampAt(100, 75)]).top) > 0);
  assert.equal(readRim(PERSON, [lampAt(100, 125)]), NO_RIM);
});

test('parede entre a luz e a pessoa apaga o contorno', () => {
  const hidden = [{ origin: { x: 70, y: 100 }, points: around(70, 100, 10) }];
  assert.equal(readRim(PERSON, [lampAt(70, 100, { sight: hidden })]), NO_RIM);
});

test('a luz carregada e a luz apagada não fazem contorno', () => {
  assert.equal(readRim(PERSON, [lampAt(90, 100, { isCarried: true })]), NO_RIM);
  assert.equal(readRim(PERSON, [lampAt(90, 100, { strength: 0 })]), NO_RIM);
});

test('a força usa no máximo quatro degraus', () => {
  const levels = new Set();
  for (let x = 41; x < 100; x += 1) levels.add(readRim(PERSON, [lampAt(x, 100)]).left[0]);
  levels.delete(0);
  assert.ok(levels.size > 1 && levels.size <= 4);
});
