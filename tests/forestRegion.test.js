import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isOpenAir } from '../src/domain/climate/shelter.js';
import { canopyOf, coverAt } from '../src/domain/forest/canopy.js';
import { FOREST_AREAS, areaAt } from '../src/domain/forest/forestAreas.js';
import { AnimalOrigin, Biome, describeHabitat } from '../src/domain/forest/habitatProfile.js';
import { GATHERABLES, findGatherSpots } from '../src/domain/gathering.js';
import { createGameState } from '../src/domain/gameState.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { HARVESTABLES, strikeNode } from '../src/domain/harvesting.js';
import { ItemId } from '../src/domain/items.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { ExitId, REGIONS, RegionId, findExit, resolveArrival, resolveDestination } from '../src/domain/regions.js';
import { Terrain } from '../src/domain/terrain.js';
import { findShore } from '../src/domain/waterSources.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { FOREST, RUINS } = RegionId;
const map = regionMapOf(FOREST);
const reachable = reachableTiles(map);
const typesOf = ({ props }) => new Set(props.map(({ type }) => type));

const withoutTile = ({ column, row }) => {
  const solid = map.solid.map((cells) => [...cells]);
  solid[row][column] = true;
  return reachableTiles({ ...map, solid });
};

test('a mata é uma região própria, ligada às ruínas por um caminho de ida e volta', () => {
  assert.deepEqual(Object.keys(REGIONS[FOREST].connections), [ExitId.EAST]);
  const way = resolveDestination(RUINS, ExitId.WEST);
  const back = resolveDestination(FOREST, ExitId.EAST);
  assert.deepEqual([way.regionId, way.exitId], [FOREST, ExitId.EAST]);
  assert.deepEqual([back.regionId, back.exitId], [RUINS, ExitId.WEST]);
  assert.ok(isOpenAir(FOREST));
});

test('quem chega pisa em chão livre, e a volta nunca fica fechada', () => {
  const arrival = resolveArrival(map, ExitId.EAST);
  assert.equal(findExit(map, arrival), null);
  assert.ok(reachable.has(tileKey(arrival)));
  map.exits.forEach((exit) => assert.ok(reachable.has(tileKey(exit)), tileKey(exit)));
  const leaks = [...reachable].filter((key) => {
    const [column, row] = key.split(',').map(Number);
    const isBorder = column === 0 || row === 0 || column === map.columns - 1 || row === map.rows - 1;
    return isBorder && !map.exits.some((exit) => tileKey(exit) === key);
  });
  assert.deepEqual(leaks, []);
});

test('todo chão livre pode ser alcançado, e nenhum trecho depende de um único ladrilho', () => {
  const open = map.solid.flatMap((cells, row) =>
    cells.flatMap((isSolid, column) => (isSolid ? [] : [{ column, row }])),
  );
  assert.ok(open.length > 1000);
  open.forEach((tile) => assert.ok(reachable.has(tileKey(tile)), tileKey(tile)));
  const crossing = map.props.filter(({ type }) => type === Prop.STEPPING_STONE);
  assert.ok(crossing.length >= 10);
  crossing.forEach((stone) => assert.ok(withoutTile(stone).size > open.length - 12, tileKey(stone)));
});

test('o mapa tem camadas de vegetação, água, vestígios e lugares para sentar', () => {
  const types = typesOf(map);
  [
    Prop.ARAUCARIA, Prop.CANOPY_TREE, Prop.IMBUIA, Prop.GREAT_IMBUIA, Prop.TREE_FERN, Prop.UNDERGROWTH, Prop.YERBA_MATE,
    Prop.FERN, Prop.LEAF_LITTER, Prop.BROMELIAD, Prop.PINE_CONE, Prop.REST_STONE, Prop.RING_STONE, Prop.LEANING_STONE,
    Prop.OLD_HEARTH, Prop.GNARLED_ROOTS, Prop.GRINDING_STONE, Prop.CAIRN, Prop.LOG_SEAT, Prop.STEPPING_STONE, Prop.SIGN,
  ].forEach((type) => assert.ok(types.has(type), type));
  const ground = new Set(map.terrain.flat());
  [Terrain.PATH, Terrain.FLAGSTONE, Terrain.GRASS, Terrain.MEADOW, Terrain.WATER].forEach((terrain) =>
    assert.ok(ground.has(terrain), terrain),
  );
  assert.ok(map.props.filter(({ type }) => type === Prop.LOG_SEAT).length >= 5);
});

test('as árvores da mata são permanentes, e só pedra, toco e arbusto voltam depois da coleta', () => {
  const treeTypes = [Prop.ARAUCARIA, Prop.CANOPY_TREE, Prop.IMBUIA, Prop.GREAT_IMBUIA, Prop.TREE_FERN];
  treeTypes.forEach((type) => {
    assert.ok(!(type in HARVESTABLES), type);
    const target = map.props.find((prop) => prop.type === type);
    const result = strikeNode(createGameState(), { regionId: FOREST, map, target, itemId: ItemId.AXE, strikes: 0 });
    assert.equal(result.reason, FailureReason.PROTECTED, type);
  });
  const rock = map.props.find(({ type }) => type === Prop.ROCK);
  const struck = strikeNode(createGameState(), { regionId: FOREST, map, target: rock, itemId: ItemId.PICKAXE, strikes: 9 });
  assert.ok(struck.ok);
  assert.ok(Object.values(struck.state.land.cleared).every((renewal) => renewal > 0));
});

test('a coleta da mata reaproveita itens que o vale já tem', () => {
  const spots = findGatherSpots(FOREST, map);
  assert.ok(spots.length >= 25);
  spots.forEach((spot) => assert.ok(reachable.has(tileKey(spot)), spot.spotId));
  assert.equal(GATHERABLES[Prop.PINE_CONE].seasonalItems.winter, ItemId.PINE_NUT);
});

test('dá para beber água no córrego', () => {
  const shore = map.terrain.flatMap((cells, row) =>
    cells.flatMap((terrain, column) => (terrain === Terrain.WATER && map.solid[row][column] ? [{ column, row }] : [])),
  );
  assert.equal(findShore(FOREST, map, shore[0]).sourceId, 'river');
});

test('a copa cobre a mata fechada e deixa a luz entrar nas clareiras', () => {
  const canopy = canopyOf(map);
  const share = (areaId) => {
    const { left, right, top, bottom } = FOREST_AREAS[areaId].bounds;
    const tiles = [...reachable]
      .map((key) => key.split(',').map(Number))
      .filter(([column, row]) => column >= left && column <= right && row >= top && row <= bottom);
    return tiles.reduce((total, [column, row]) => total + coverAt(canopy, { column, row }), 0) / tiles.length;
  };
  assert.ok(share('deep-wood') > share('stone-clearing') + 0.12);
  assert.equal(canopyOf(map), canopy);
  assert.equal(coverAt(canopy, { column: -5, row: 900 }), 0);
  assert.ok(canopyOf(regionMapOf(RegionId.CAVE)).isEmpty);
});

test('cada área descreve o ambiente que um dia pode receber animais silvestres', () => {
  const areas = Object.entries(FOREST_AREAS);
  assert.ok(areas.length >= 7);
  areas.forEach(([areaId, { bounds }]) => {
    assert.ok(bounds.left >= 0 && bounds.right < map.columns && bounds.top >= 0 && bounds.bottom < map.rows, areaId);
    const inside = [...reachable].filter((key) => {
      const [column, row] = key.split(',').map(Number);
      return areaAt({ column, row })?.areaId === areaId;
    });
    assert.ok(inside.length > 20, areaId);
  });
  const profile = describeHabitat(FOREST, { column: 42, row: 44 });
  assert.equal(profile.biome, Biome.ARAUCARIA_FOREST);
  assert.equal(profile.origin, AnimalOrigin.WILD);
  assert.ok(profile.hasWater);
  assert.ok(profile.cover >= 0 && profile.cover <= 1);
  assert.equal(describeHabitat(RegionId.FARM, { column: 5, row: 5 }), null);
});
