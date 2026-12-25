import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NpcId } from '../src/domain/npcs.js';
import { toPixels } from '../src/people/pixelGrid.js';
import {
  VILLAGERS,
  VILLAGER_SHEET,
  drawPortrait,
  drawVillager,
  firstVillagerFrame,
  villagerPalette,
} from '../src/people/villagerSheets.js';

const npcIds = Object.values(NpcId);
const FRAMES_PER_VILLAGER = 15;

test('cada morador é gente: tem pele, cabelo, rosto e mãos', () => {
  assert.deepEqual(Object.keys(VILLAGERS).sort(), [...npcIds].sort());
  npcIds.forEach((npcId) => {
    const inks = new Set(drawPortrait(npcId).cells);
    ['b', 'c', 'e'].forEach((ink) => assert.ok(inks.has(ink), `${npcId} ${ink}`));
  });
});

test('todas as direções e passos têm quadros completos e coloridos', () => {
  npcIds.forEach((npcId) => {
    const palette = villagerPalette(npcId);
    const frames = drawVillager(npcId);
    assert.equal(frames.length, FRAMES_PER_VILLAGER);
    frames.forEach(({ width, height, cells }) => {
      assert.deepEqual({ width, height }, { ...VILLAGER_SHEET.frame });
      assert.equal(cells.length, width * height);
      cells.forEach((cell) => assert.ok(cell === null || palette[cell], `${npcId} ${cell}`));
    });
  });
});

test('ninguém se parece com ninguém', () => {
  const portraits = npcIds.map((npcId) =>
    toPixels(drawPortrait(npcId), villagerPalette(npcId)).join(),
  );
  assert.equal(new Set(portraits).size, npcIds.length);
});

test('os pés pisam na mesma linha, de gente grande a criança', () => {
  const { width, height } = VILLAGER_SHEET.frame;
  npcIds.forEach((npcId) =>
    drawVillager(npcId).forEach(({ cells }) => {
      const lowest = Math.floor(cells.findLastIndex((cell) => cell !== null) / width);
      assert.equal(lowest, height - 1, npcId);
    }),
  );
});

test('piscar, respirar e andar mudam o desenho', () => {
  npcIds.forEach((npcId) => {
    const frames = drawVillager(npcId).map(({ cells }) => cells.join());
    const [still, blink, breath, left, right] = frames;
    [breath, left, right].forEach((frame) => assert.notEqual(frame, still, npcId));
    if (npcId !== NpcId.BREU) assert.notEqual(blink, still, npcId);
  });
});

test('cada direção aponta para os próprios quadros, e a esquerda espelha a direita', () => {
  const starts = npcIds.flatMap((npcId) =>
    ['down', 'up', 'right'].map((facing) => firstVillagerFrame(npcId, facing)),
  );
  assert.equal(new Set(starts).size, starts.length);
  assert.ok(Math.max(...starts) + VILLAGER_SHEET.columns <= VILLAGER_SHEET.count);
  assert.equal(firstVillagerFrame(NpcId.CORA, 'left'), firstVillagerFrame(NpcId.CORA, 'right'));
});
