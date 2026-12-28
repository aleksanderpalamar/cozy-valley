import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { RepairId } from '../src/domain/lighthouse/repairIds.js';
import { kindle } from '../src/domain/lighthouse/repairs.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { LIGHTHOUSE_FRAME } from '../src/lighthouse/art/canvasSize.js';
import { LIGHTHOUSE_LOOKS } from '../src/lighthouse/art/lighthouseLooks.js';
import { drawLighthouse } from '../src/lighthouse/art/lighthouseSheet.js';
import { ROOM_PALETTES, drawRoomTiles } from '../src/lighthouse/art/roomTiles.js';
import { frameOf, isStateful } from '../src/lighthouse/lighthouseFrames.js';
import { restoreLighthouse } from './support/lighthouseScenario.js';

const drawn = drawLighthouse();
const names = drawn.map(({ name }) => name);
const floors = [RegionId.LIGHTHOUSE, RegionId.LIGHTHOUSE_WORKS, RegionId.LANTERN_ROOM];
const stateful = floors.flatMap((regionId) => regionMapOf(regionId).props).filter(isStateful);

test('todo desenho do farol usa a paleta do jogo e cabe no quadro', () => {
  drawn.forEach(({ name, grid }) => {
    assert.deepEqual([grid.width, grid.height], [LIGHTHOUSE_FRAME.width, LIGHTHOUSE_FRAME.height]);
    const used = grid.cells.filter((ink) => ink !== null);
    assert.ok(used.length > 60, name);
    used.forEach((ink) => assert.ok(ink in ART_PALETTE, `${name} ${ink}`));
  });
  Object.keys(LIGHTHOUSE_LOOKS).forEach((type) => assert.ok(names.includes(`${type}-0`), type));
});

test('quebrado, consertado e aceso são desenhos diferentes, e todos existem', () => {
  const broken = createGameState();
  const restored = restoreLighthouse(broken);
  const { state: lit } = kindle(restored);
  const pictureOf = (name) => drawn.find((drawing) => drawing.name === name).grid.cells.join();
  stateful.forEach(({ type }) => {
    const frames = [broken, restored, lit].map((state) => frameOf(state, type, 0));
    frames.forEach((frame) => assert.ok(names.includes(frame), frame));
    assert.notEqual(pictureOf(frames[0]), pictureOf(frames[1]), type);
  });
  assert.equal(frameOf(restoreLighthouse(broken, [RepairId.STAIRS]), 'great-lens', 0), 'great-lens-0');
  assert.notEqual(frameOf(lit, 'great-lens', 0), frameOf(restored, 'great-lens', 0));
});

test('as engrenagens só giram com a luz acesa', () => {
  const restored = restoreLighthouse(createGameState());
  const { state: lit } = kindle(restored);
  const framesOf = (state) => new Set([0, 300, 600, 900].map((now) => frameOf(state, 'gear-works', now)));
  assert.equal(framesOf(restored).size, 1);
  assert.equal(framesOf(lit).size, 4);
  framesOf(lit).forEach((frame) => assert.ok(names.includes(frame), frame));
});

test('os pisos e paredes próprios preenchem os seis quadros sem falha', () => {
  ROOM_PALETTES.forEach((palette) => {
    const pixels = drawRoomTiles(palette);
    assert.equal(pixels.length, 6 * 16 * 16);
    pixels.forEach(({ color }) => assert.match(color, /^#[0-9a-f]{6}$/));
  });
});
