import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBoxIndex } from '../src/domain/illumination/boxIndex.js';
import { castRay, isLit } from '../src/domain/illumination/rays.js';
import { traceVisibility } from '../src/domain/illumination/visibility.js';
import { splitByOpening } from '../src/domain/illumination/openings.js';

const box = (left, top, right, bottom, height = 99) => ({ left, top, right, bottom, height });
const near = (value, wanted, slack = 0.6) => assert.ok(Math.abs(value - wanted) <= slack, `${value} ≠ ${wanted}`);
const reachAt = (points, angle) => {
  const turn = (from, to) => Math.abs(Math.atan2(Math.sin(from - to), Math.cos(from - to)));
  return points.reduce((best, point) => (turn(point.angle, angle) < turn(best.angle, angle) ? point : best)).distance;
};

test('um raio para na primeira aresta que encontra', () => {
  const boxes = [box(40, -4, 44, 4), box(20, -4, 24, 4)];
  assert.equal(castRay({ x: 0, y: 0 }, { x: 1, y: 0 }, 100, boxes), 20);
  assert.equal(castRay({ x: 0, y: 0 }, { x: 0, y: 1 }, 100, boxes), 100);
  assert.equal(castRay({ x: 0, y: 0 }, { x: -1, y: 0 }, 100, boxes), 100);
  assert.equal(castRay({ x: 0, y: 6 }, { x: 1, y: 0 }, 100, boxes), 100);
});

test('o raio que passa exatamente no canto não escapa', () => {
  const corner = [box(10, 0, 20, 10), box(0, 10, 10, 20)];
  assert.ok(castRay({ x: 0, y: 0 }, { x: Math.SQRT1_2, y: Math.SQRT1_2 }, 100, corner) < 15);
});

test('a luz chega em volta e para atrás do obstáculo', () => {
  const points = traceVisibility({ x: 0, y: 0 }, 60, [box(20, -10, 30, 10)], 32);
  near(reachAt(points, 0), 20);
  near(reachAt(points, Math.PI), 60);
  near(reachAt(points, Math.PI / 2), 60);
  assert.ok(isLit({ x: 0, y: 0 }, { x: 15, y: 0 }, [box(20, -10, 30, 10)]));
  assert.ok(!isLit({ x: 0, y: 0 }, { x: 50, y: 0 }, [box(20, -10, 30, 10)]));
});

test('uma sala fechada segura a luz inteira, sem frestas nas junções', () => {
  const room = [box(-40, -40, 40, -30), box(-40, 30, 40, 40), box(-40, -30, -30, 30), box(30, -30, 40, 30)];
  const points = traceVisibility({ x: 3, y: -7 }, 200, room, 64);
  points.forEach(({ x, y }) => assert.ok(Math.abs(x) <= 31 && Math.abs(y) <= 31, `${x},${y}`));
});

test('a mesma passagem deixa a luz sair quando aberta e a segura quando fechada', () => {
  const wall = box(-50, 20, 50, 28);
  const reachDown = (opening) =>
    reachAt(traceVisibility({ x: 0, y: 0 }, 90, splitByOpening(wall, opening), 48), Math.PI / 2);
  near(reachDown(16), 90);
  near(reachDown(0), 20);
  assert.equal(splitByOpening(wall, 0).length, 1);
  assert.equal(splitByOpening(wall, 16).length, 2);
  assert.deepEqual(splitByOpening(wall, 200), []);
});

test('os pontos saem em ordem de ângulo e ninguém passa do alcance', () => {
  const points = traceVisibility({ x: 5, y: 5 }, 40, [box(10, 10, 20, 20), box(-9, -9, -2, -2)], 24);
  points.reduce((last, point) => {
    assert.ok(point.angle >= last);
    assert.ok(point.distance <= 40.001);
    return point.angle;
  }, -Infinity);
});

test('a busca espacial só traz os obstáculos por perto', () => {
  const far = Array.from({ length: 400 }, (_, index) => box(1000 + index * 20, 0, 1010 + index * 20, 10));
  const close = box(10, 10, 20, 20);
  const index = createBoxIndex([...far, close, box(-30, -30, 90, 5)]);
  assert.deepEqual(index.near({ left: 0, top: 6, right: 40, bottom: 40 }), [close]);
  assert.equal(index.near({ left: -10, top: -10, right: 40, bottom: 40 }).length, 2);
});
