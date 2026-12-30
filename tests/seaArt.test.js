import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { Prop } from '../src/domain/props.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { DIVING_GEAR } from '../src/domain/sea/gearItems.js';
import { SEABED_IDS } from '../src/domain/sea/seaPlaces.js';
import { Terrain } from '../src/domain/terrain.js';
import { ANIMAL_SHEET, drawAnimals } from '../src/sea/art/animalSheet.js';
import { REEF_WALL_SHEET, drawReefWall } from '../src/sea/art/reefWall.js';
import { SEA_INKS } from '../src/sea/art/seaInks.js';
import { SEA_SHEET, drawSea, isSeaProp } from '../src/sea/art/seaSheet.js';
import { SWAY_STEPS, isSwaying, swayName } from '../src/sea/art/swaying.js';
import { SWIMMER_SHEET, drawSwimmer } from '../src/sea/art/swimmerSheet.js';

const inked = ({ cells }) => cells.filter((ink) => ink !== null).length;
const sheets = Object.entries({
  plantas: [drawSea(), SEA_SHEET],
  bichos: [drawAnimals(), ANIMAL_SHEET],
  pedras: [drawReefWall(), REEF_WALL_SHEET],
});

test('cada folha cabe no tamanho declarado, sem quadro vazio nem nome repetido', () => {
  sheets.forEach(([name, [drawings, { frame, count }]]) => {
    assert.ok(drawings.length <= count, name);
    assert.equal(new Set(drawings.map((drawing) => drawing.name)).size, drawings.length, name);
    drawings.forEach(({ name: frameName, grid }) => {
      assert.deepEqual([grid.width, grid.height], [frame.width, frame.height], frameName);
      assert.ok(inked(grid) > 8, frameName);
    });
  });
});

test('plantas e pedras só usam as cores da paleta do mar', () => {
  [drawSea(), drawReefWall()].flat().forEach(({ name, grid }) =>
    grid.cells.forEach((ink) => assert.ok(ink === null || ink in SEA_INKS, `${name} ${ink}`)),
  );
});

test('as plantas balançam a copa e deixam o pé no lugar', () => {
  const drawings = new Map(drawSea().map((drawing) => [drawing.name, drawing.grid]));
  const name = `${Prop.KELP}-0`;
  const [left, still, right] = SWAY_STEPS.map((step) => drawings.get(swayName(name, step)));
  assert.notDeepEqual(left.cells, still.cells);
  assert.notDeepEqual(right.cells, left.cells);
  const foot = (grid) => grid.cells.slice(-3 * grid.width);
  assert.deepEqual(foot(left), foot(still));
  assert.equal(isSwaying(Prop.OLD_ANCHOR), false);
});

test('todo objeto do fundo do mar tem desenho', () => {
  SEABED_IDS.forEach((regionId) =>
    regionMapOf(regionId).props.forEach((prop) => assert.ok(isSeaProp(prop), `${regionId} ${prop.type}`)),
  );
});

test('o fundo tem pedra e areia, sem grama nem flor de jardim', () => {
  SEABED_IDS.forEach((regionId) => {
    const kinds = new Set(regionMapOf(regionId).terrain.flat());
    assert.deepEqual([...kinds].sort(), [Terrain.ROCK, Terrain.SAND].sort(), regionId);
  });
});

test('quem mergulha continua com a própria aparência, e o equipamento aparece', () => {
  const [ari, bia] = [{ hairColor: 'black' }, {}].map((look) => createProtagonist({ name: 'Ari', ...look }));
  const bare = drawSwimmer(ari, []);
  assert.deepEqual(drawSwimmer(ari, []), bare);
  assert.equal(bare.length, SWIMMER_SHEET.count);
  assert.notDeepEqual(drawSwimmer(ari, DIVING_GEAR), bare);
  assert.ok(drawSwimmer(bia, DIVING_GEAR).length === SWIMMER_SHEET.count);
  assert.ok(Object.values(Direction).length === 4);
});
