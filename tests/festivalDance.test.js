import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { NpcId } from '../src/domain/npcs.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { FIGURE_BEATS, Figure, figureAt, placeDancers, placeSolo } from '../src/festival/dance/choreography.js';
import { STAGE_CENTER, STAGE_SIZE, drawScenery } from '../src/festival/dance/stageArt.js';
import { DanceStep, createProtagonistDancer, createVillagerDancer } from '../src/people/dancers.js';
import { PERSON_FRAME } from '../src/people/poses.js';

test('a roda alterna passos sozinha, sem depender de ninguém acertar o tempo', () => {
  const figures = [0, 1, 2, 3].map((index) => figureAt(index * FIGURE_BEATS));
  assert.deepEqual(new Set(figures), new Set(Object.values(Figure)));
});

test('ninguém sai do palco nem salta de lugar, com qualquer número de pessoas', () => {
  [1, 2, 5, 10].forEach((count) => {
    let previous = placeDancers(count, 0);
    for (let beat = 0; beat < 4 * FIGURE_BEATS * 3; beat += 0.25) {
      const placed = placeDancers(count, beat);
      assert.equal(placed.length, count);
      placed.forEach(({ x, y, facing }, index) => {
        const left = STAGE_CENTER.x + x - PERSON_FRAME.width / 2;
        const top = STAGE_CENTER.y + y - PERSON_FRAME.height;
        assert.ok(left >= 0 && left + PERSON_FRAME.width <= STAGE_SIZE.width);
        assert.ok(top >= 0 && STAGE_CENTER.y + y <= STAGE_SIZE.height);
        assert.ok(Object.values(Direction).includes(facing));
        assert.ok(Math.hypot(x - previous[index].x, y - previous[index].y) < 12, `${beat}`);
      });
      previous = placed;
    }
  });
});

test('todo mundo sabe os passos, com qualquer corpo e aparência', () => {
  const dancers = [
    ...Object.values(NpcId).map(createVillagerDancer),
    createProtagonistDancer(createProtagonist()),
  ];
  dancers.forEach(({ views, palette }) => {
    Object.values(Direction).forEach((facing) => {
      assert.equal(views[facing].length, Object.keys(DanceStep).length);
      views[facing].forEach(({ cells }) =>
        cells.forEach((ink) => assert.ok(ink === null || ink in palette, ink)),
      );
    });
  });
  assert.ok(Object.values(Direction).includes(placeSolo(3).facing));
  assert.equal(drawScenery().cells.length, STAGE_SIZE.width * STAGE_SIZE.height);
});
