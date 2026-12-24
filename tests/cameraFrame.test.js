import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRoomArea, resolveCameraFrame } from '../src/domain/cameraFrame.js';
import { Terrain } from '../src/domain/terrain.js';

const { VOID, FLOOR, GRASS } = Terrain;

test('uma sala menor que a tela fica centralizada', () => {
  const area = { x: 100, y: 50, width: 80, height: 60 };

  assert.deepEqual(resolveCameraFrame(area, { width: 200, height: 100 }), {
    x: 40,
    y: 30,
    width: 200,
    height: 100,
  });
});

test('uma área maior que a tela limita a câmera às próprias bordas', () => {
  const area = { x: 0, y: 0, width: 500, height: 400 };

  assert.deepEqual(resolveCameraFrame(area, { width: 200, height: 100 }), area);
});

test('a área visível ignora o vazio ao redor da sala e reserva espaço para a interface', () => {
  const indoors = { terrain: [[VOID, VOID, VOID], [VOID, FLOOR, VOID], [VOID, VOID, VOID]] };
  const outdoors = { terrain: [[GRASS, GRASS], [GRASS, GRASS]] };

  assert.deepEqual(findRoomArea(indoors), { x: 0, y: 0, width: 48, height: 80 });
  assert.deepEqual(findRoomArea(outdoors), { x: 0, y: 0, width: 32, height: 32 });
});
