import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { FEET_CENTER_OFFSET_Y } from '../src/domain/location.js';
import { PERSON_FRAME } from '../src/people/poses.js';
import { standingDepth } from '../src/player/standingDepth.js';
import { BOAT_BLADES, BOAT_FRAME, BOAT_SHEET, BoatLayer, STROKES, drawBoats } from '../src/sea/art/boatSheet.js';
import { LAYER_ORDER, RIDER_DROP, RIDER_WATERLINE } from '../src/sea/boatLayers.js';
import { EMPTY_TRAIL, listFoam, stepTrail } from '../src/sea/wakeTrail.js';

const rider = { y: 200, height: PERSON_FRAME.height };

test('quem rema fica entre o fundo e a frente do barco', () => {
  const waterline = rider.y + FEET_CENTER_OFFSET_Y + RIDER_DROP;
  const depth = standingDepth(rider, RIDER_WATERLINE);
  assert.ok(depth > waterline + LAYER_ORDER[BoatLayer.BACK]);
  assert.ok(depth < waterline + LAYER_ORDER[BoatLayer.FRONT]);
});

test('em terra a pessoa continua na altura dos próprios pés', () => {
  assert.equal(standingDepth(rider, null), rider.y + rider.height / 2);
});

test('cada remada tem desenho próprio e a pá cabe no quadro', () => {
  const drawings = drawBoats();
  assert.equal(drawings.length, BOAT_SHEET.count);
  const fronts = drawings.filter(({ name }) => name.startsWith(`${Direction.RIGHT}-${BoatLayer.FRONT}`));
  assert.equal(new Set(fronts.map(({ grid }) => grid.cells.join())).size, STROKES.length);
  Object.values(BOAT_BLADES).flat(2).forEach(({ x }) => assert.ok(Math.abs(x) < BOAT_FRAME.width / 2));
});

const sail = (steps) => {
  let trail = EMPTY_TRAIL;
  for (let step = 0; step < steps; step += 1) trail = stepTrail(trail, { x: step * 4, y: 50, across: 1, down: 0 }, 0.05);
  return trail;
};

test('a esteira abre para os dois lados e some depois que o barco para', () => {
  const trail = sail(30);
  const rows = listFoam(trail).map(({ y }) => y);
  assert.ok(Math.min(...rows) < 42 && Math.max(...rows) > 58);
  assert.equal(stepTrail(trail, null, 5).marks.length, 0);
});

test('a esteira não cresce sem fim e só marca quando o barco anda', () => {
  assert.ok(sail(2000).marks.length < 80);
  const still = { x: 10, y: 10, across: 1, down: 0 };
  assert.equal(stepTrail(stepTrail(EMPTY_TRAIL, still, 0.01), still, 0.01).marks.length, 1);
});
