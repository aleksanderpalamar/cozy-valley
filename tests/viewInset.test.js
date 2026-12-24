import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveCameraZoom } from '../src/domain/cameraZoom.js';
import { resolveBottomInset } from '../src/hud/viewInset.js';

test('sem controles na tela, a câmera usa a janela inteira', () => {
  assert.equal(resolveBottomInset({ height: 720, hotbar: { top: 640 }, stick: null }), 0);
});

test('em pé, a câmera desconta a hotbar e o direcional acima dela', () => {
  const stick = { top: 560, bottom: 690 };
  assert.equal(resolveBottomInset({ height: 844, hotbar: { top: 710 }, stick }), 284);
});

test('deitado, o direcional fica ao lado e só a hotbar conta', () => {
  const stick = { top: 240, bottom: 370 };
  assert.equal(resolveBottomInset({ height: 390, hotbar: { top: 280 }, stick }), 110);
});

test('em telas de toque, o mundo nunca fica miúdo', () => {
  const world = { width: 2000, height: 2000 };
  assert.equal(resolveCameraZoom({ width: 390, height: 844 }, world, 2), 2);
  assert.equal(resolveCameraZoom({ width: 390, height: 844 }, world), 1);
  assert.equal(resolveCameraZoom({ width: 1366, height: 1024 }, world, 2), 3);
});
