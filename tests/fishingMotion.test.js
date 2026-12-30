import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAST_REACH, findCastSpot } from '../src/domain/castSpot.js';
import { CAST_MS, FishingPhase } from '../src/domain/fishing.js';
import { FISH } from '../src/domain/fish.js';
import { CATCH_SECONDS, LEAP_SECONDS, poseCatch } from '../src/fishing/catchMotion.js';
import { APPROACH_MS, nibblesPassed, placeFloat, placeShadow } from '../src/fishing/floatMotion.js';
import { rodAngle, rodTip } from '../src/fishing/rodMotion.js';

const { CASTING, WAITING, BITE, REELING } = FishingPhase;
const [fishId] = Object.keys(FISH);
const spots = Object.freeze({ tip: { x: 10, y: 0 }, rest: { x: 60, y: 20 }, near: { x: 28, y: 20 } });
const casting = (progress) => ({ phase: CASTING, remainingMs: CAST_MS * (1 - progress) });
const waiting = (remainingMs) => ({ phase: WAITING, remainingMs, waitMs: 2000 });

test('a isca vai mais longe só enquanto houver água', () => {
  const water = new Set(['5,4', '6,4', '7,4', '8,4']);
  const isWater = ({ column, row }) => water.has(`${column},${row}`);
  const from = { column: 4, row: 4 };
  assert.deepEqual(findCastSpot({ column: 5, row: 4 }, from, isWater), { column: 4 + CAST_REACH, row: 4 });
  water.delete('6,4');
  assert.deepEqual(findCastSpot({ column: 5, row: 4 }, from, isWater), { column: 5, row: 4 });
});

test('a vara vai para trás, chicoteia para a frente e volta', () => {
  assert.ok(rodAngle(casting(0.35), 0) < -40);
  assert.ok(rodAngle(casting(0.56), 0) > 25);
  assert.ok(Math.abs(rodAngle(casting(0.99), 0)) < 3);
});

test('a ponta da vara é espelhada quando se pesca para a esquerda', () => {
  const [right, left] = [false, true].map((isFlipped) => rodTip({ x: 0, y: 0 }, 20, isFlipped));
  assert.equal(right.x, -left.x);
  assert.equal(right.y, left.y);
});

test('a isca pende da vara, voa em arco e cai no lugar', () => {
  assert.equal(placeFloat(casting(0.2), spots, 0).x, spots.tip.x);
  assert.ok(placeFloat(casting(0.7), spots, 0).y < spots.tip.y);
  const landed = placeFloat(casting(1), spots, 0);
  assert.ok(Math.hypot(landed.x - spots.rest.x, landed.y - spots.rest.y) < 0.01);
});

test('o peixe só se aproxima no fim da espera, e belisca antes de fisgar', () => {
  const float = spots.rest;
  assert.equal(placeShadow(waiting(APPROACH_MS + 1), float), null);
  const [far, close] = [1400, 50].map((left) => Math.abs(placeShadow(waiting(left), float).x - float.x));
  assert.ok(far > close);
  assert.deepEqual([1400, 900, 100].map((left) => nibblesPassed(waiting(left))), [0, 1, 2]);
  assert.ok(placeFloat({ phase: BITE }, spots, 0).y > spots.rest.y + 3);
});

test('cada puxada certa traz o peixe para mais perto', () => {
  const at = (hits) => placeFloat({ phase: REELING, fishId, hits, reelMs: 0 }, spots, 0).x;
  assert.ok(at(1) < at(0));
  assert.ok(at(FISH[fishId].hits) >= spots.near.x);
});

test('o peixe salta da água, chega acima da cabeça e some no fim', () => {
  const [water, person] = [{ x: 60, y: 20 }, { x: 10, y: 20 }];
  assert.deepEqual([poseCatch(0, water, person).x, poseCatch(0, water, person).y], [60, 20]);
  assert.ok(poseCatch(LEAP_SECONDS / 2, water, person).y < person.y - 30);
  const held = poseCatch(LEAP_SECONDS + 0.5, water, person);
  assert.equal(held.x, person.x);
  assert.ok(held.y < person.y - 20);
  assert.ok(poseCatch(CATCH_SECONDS - 0.01, water, person).alpha < 0.1);
});
