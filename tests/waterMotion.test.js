import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listRingPixels } from '../src/water/pixelRing.js';
import { createRipples, rippleAt } from '../src/water/ripples.js';
import { WAVE_STEPS, listWaves, waveAt, waveShare } from '../src/water/swell.js';
import { WAVE_FRAME, WAVE_INKS, WAVE_SHEET, drawWaves } from '../src/water/waveShapes.js';

const VIEW = Object.freeze({ left: 0, top: 0, right: 460, bottom: 260 });

test('a onda nasce, quebra e some, sempre em ordem', () => {
  const steps = Array.from({ length: 60 }, (_, index) => waveAt(3, 4, index * 0.1, 1).step);
  steps.slice(1).forEach((step, index) => assert.ok(step === steps[index] || step === (steps[index] + 1) % WAVE_STEPS));
  assert.ok(new Set(steps).size > 4);
});

test('o mar fica mais cheio com chuva, e a quantidade cabe na tela', () => {
  const [calm, rough] = [waveShare({}), waveShare({ cover: 1, rain: 1 })];
  const [few, many] = [calm, rough].map((share) => listWaves(VIEW, 7, share).length);
  assert.ok(few > 10 && few < many && many < 140);
});

test('os desenhos das ondas cabem na folha e usam só a própria paleta', () => {
  const drawings = drawWaves();
  assert.equal(drawings.length, WAVE_SHEET.count);
  drawings.forEach(({ name, grid }) => {
    assert.deepEqual([grid.width, grid.height], [WAVE_FRAME.width, WAVE_FRAME.height], name);
    assert.ok(grid.cells.some((ink) => ink !== null), name);
    assert.ok(grid.cells.every((ink) => ink === null || ink in WAVE_INKS), name);
  });
});

test('o anel abre, enfraquece e não pinta o mesmo pixel duas vezes', () => {
  const ring = { x: 10, y: 10, size: 20, seconds: 1 };
  const [early, late] = [0.1, 0.9].map((age) => rippleAt({ ...ring, age }));
  assert.ok(late.rx > early.rx && late.alpha < early.alpha);
  const pixels = listRingPixels(late).map(({ x, y }) => `${x},${y}`);
  assert.equal(new Set(pixels).size, pixels.length);
});

test('os anéis esperam a vez e param de ser desenhados no fim', () => {
  let drawn = 0;
  const ink = { setDepth: () => ink, clear: () => { drawn = 0; }, fillStyle: () => ink, fillRect: () => { drawn += 1; } };
  const ripples = createRipples({ add: { graphics: () => ink } }, 0);
  ripples.add({ x: 0, y: 0, seconds: 1, delay: 0.5 });
  ripples.update(0.2);
  assert.equal(drawn, 0);
  ripples.update(0.6);
  assert.ok(drawn > 0);
  ripples.update(2);
  assert.equal(drawn, 0);
});
