import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveCameraZoom } from '../src/domain/cameraZoom.js';

const world = { width: 640, height: 480 };

test('usa o maior zoom inteiro que preserva a área mínima visível', () => {
  assert.equal(resolveCameraZoom({ width: 1920, height: 1080 }, world), 6);
  assert.equal(resolveCameraZoom({ width: 1366, height: 768 }, world), 4);
});

test('amplia o mundo o bastante para cobrir telas estreitas', () => {
  assert.equal(resolveCameraZoom({ width: 390, height: 844 }, world), 2);
});

test('nunca retorna zoom menor que um', () => {
  assert.equal(resolveCameraZoom({ width: 100, height: 80 }, world), 1);
  assert.equal(resolveCameraZoom({ width: 0, height: 0 }, world), 1);
});
