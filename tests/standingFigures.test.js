import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listStanding } from '../src/illumination/standing.js';

const VIEW = Object.freeze({ left: 0, top: 0, right: 400, bottom: 300 });
const FRAME = Object.freeze({
  x: 0,
  y: 0,
  realWidth: 28,
  realHeight: 32,
  cutWidth: 28,
  cutHeight: 32,
  u0: 0,
  v0: 0,
  u1: 0.5,
  v1: 0.25,
  source: { glTexture: { webGLTexture: 'folha' } },
});
const spriteAt = (x, y, changes = {}) => ({
  type: 'Sprite',
  visible: true,
  alpha: 1,
  depth: 120,
  x,
  y,
  scaleX: 1,
  scaleY: 1,
  originX: 0.5,
  originY: 0.5,
  flipX: false,
  frame: FRAME,
  texture: { key: 'player' },
  ...changes,
});
const READERS = Object.freeze({
  measure: () => ({ foot: 32, isThin: false }),
  isPerson: ({ texture }) => texture.key === 'player',
  isAfloat: ({ texture }) => texture.key === 'rowboat',
  isImmersed: ({ texture }) => texture.key === 'swimmer',
});
const readOne = (sprite) => listStanding({ children: { list: [sprite] } }, VIEW, READERS)[0];

test('a luz ocupa os mesmos pixels em que a figura é desenhada', () => {
  [0, 0.34, 0.5, 0.7, 0.99].forEach((part) => {
    const { left, top, right, bottom } = readOne(spriteAt(100 + part, 104 + part));
    assert.deepEqual([left, top, right, bottom], [86, 88, 114, 120]);
  });
});

test('o barco não faz sombra em quem está dentro dele', () => {
  assert.equal(readOne(spriteAt(100, 104, { texture: { key: 'rowboat' } })).isThin, true);
  assert.equal(readOne(spriteAt(100, 104)).isThin, false);
});

test('o que flutua se reflete a partir da linha da água', () => {
  assert.equal(readOne(spriteAt(100, 104, { depth: 127, texture: { key: 'rowboat' } })).base, 127);
  assert.equal(readOne(spriteAt(100, 104, { depth: 127 })).base, 120);
});

test('a figura diz se é uma pessoa', () => {
  assert.equal(readOne(spriteAt(100, 104)).isPerson, true);
  assert.equal(readOne(spriteAt(100, 104, { texture: { key: 'props' } })).isPerson, false);
});

test('a figura espelhada anda no sentido contrário dentro da folha', () => {
  assert.ok(readOne(spriteAt(100, 104)).texel[0] > 0);
  assert.ok(readOne(spriteAt(100, 104, { flipX: true })).texel[0] < 0);
});

test('quem está dentro da água não faz sombra nem reflexo', () => {
  const swimmer = readOne(spriteAt(100, 104, { texture: { key: 'swimmer' } }));
  assert.deepEqual([swimmer.isThin, swimmer.isImmersed], [true, true]);
  assert.equal(readOne(spriteAt(100, 104)).isImmersed, false);
});
