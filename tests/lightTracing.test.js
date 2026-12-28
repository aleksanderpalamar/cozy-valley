import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBoxIndex } from '../src/domain/illumination/boxIndex.js';
import { chooseLights, settleLight } from '../src/domain/illumination/lightPlan.js';
import { createLightTracer } from '../src/domain/illumination/lightTracer.js';

const LIMITS = { rays: 24, softness: 1 };
const box = (left, top, right, bottom, height = 99) => ({ left, top, right, bottom, height });
const lamp = (changes = {}) => ({ x: 100, y: 84, ground: 98, radius: 40, color: 1, strength: 0.5, ...changes });
const settled = (changes) => settleLight(lamp(changes), createBoxIndex([]), 1);
const farthest = ([{ points }]) => Math.max(...points.map(({ x }) => x));

test('a luz desce até o chão, à frente do próprio poste', () => {
  const post = box(98, 90, 102, 104);
  const light = settleLight(lamp(), createBoxIndex([post]), 1);
  assert.equal(light.x, 100);
  assert.ok(light.y > post.bottom);
  assert.equal(light.headY, 84);
});

test('uma luz muito alta ilumina por cima dos obstáculos', () => {
  const tracer = createLightTracer(LIMITS);
  tracer.setBoxes([box(110, 60, 114, 140)]);
  const beacon = settled({ y: 20 });
  assert.equal(beacon.isAerial, true);
  assert.ok(Math.abs(farthest(tracer.sightOf(beacon)) - (beacon.x + beacon.radius)) < 1);
});

test('um objeto mais baixo que a lâmpada não segura a luz', () => {
  const tracer = createLightTracer(LIMITS);
  tracer.setBoxes([box(110, 60, 114, 140, 6)]);
  assert.ok(farthest(tracer.sightOf(settled())) > 138);
  tracer.setBoxes([box(110, 60, 114, 140, 30)]);
  assert.ok(farthest(tracer.sightOf(settled())) < 111);
});

test('mudar um obstáculo refaz só as luzes que ele alcança', () => {
  const tracer = createLightTracer(LIMITS);
  const [near, far] = [settled(), settled({ x: 600 })];
  const before = [tracer.sightOf(near), tracer.sightOf(far)];
  assert.equal(tracer.sightOf(near), before[0]);
  assert.equal(tracer.setBoxes([box(110, 60, 114, 140)]).length, 1);
  assert.notEqual(tracer.sightOf(near), before[0]);
  assert.equal(tracer.sightOf(far), before[1]);
});

test('tirar o obstáculo devolve a luz sem deixar sombra', () => {
  const tracer = createLightTracer(LIMITS);
  const before = tracer.sightOf(settled());
  tracer.setBoxes([box(110, 60, 114, 140)]);
  tracer.sightOf(settled());
  tracer.setBoxes([]);
  assert.deepEqual(tracer.sightOf(settled()), before);
});

test('quem passa perto da lâmpada faz sombra, e quem está longe não', () => {
  const tracer = createLightTracer(LIMITS);
  const light = settled();
  const alone = tracer.sightOf(light);
  assert.equal(tracer.sightOf(light, [{ x: 400, y: 100 }]), alone);
  assert.ok(farthest(tracer.sightOf(light, [{ x: 118, y: 102 }])) < farthest(alone) + 0.1);
  assert.notDeepEqual(tracer.sightOf(light, [{ x: 118, y: 102 }]), alone);
});

test('fora do limite ficam as luzes mais distantes, nunca a da personagem', () => {
  const view = { left: 0, right: 400, top: 0, bottom: 200 };
  const lights = [settled({ x: 390 }), settled({ x: 190 }), settled({ x: 900 }), { ...settled({ x: 20 }), isCarried: true }];
  assert.deepEqual(chooseLights(lights, view, 2).map(({ x }) => x), [20, 190]);
  assert.deepEqual(chooseLights([settled({ strength: 0 })], view, 9), []);
});
