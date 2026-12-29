import assert from 'node:assert/strict';
import { test } from 'node:test';
import { indexCrowns, listHiding } from '../src/domain/forest/crowns.js';
import { FOREST_VISITS } from '../src/domain/forest/visits.js';
import { CaseId } from '../src/domain/inquiry/inquiryIds.js';
import { ANCESTORS, AncestorId } from '../src/domain/cemetery/ancestors.js';
import { CASES } from '../src/domain/lore/inquiries/cases.js';
import { CHRONOLOGY } from '../src/domain/lore/chronology.js';
import { FOREST_POINTS } from '../src/domain/lore/forest/forestPoints.js';
import { FOREST_SEATS } from '../src/domain/lore/forest/forestSeats.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { FOREST_CLUES, FOREST_ENCOUNTERS } from '../src/domain/lore/legends/forestSigns.js';
import { ClueId, LegendId } from '../src/domain/legends/legendIds.js';
import { Prop } from '../src/domain/props.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const { STEPS, PATH, STANDING } = CaseId;
const map = regionMapOf(RegionId.FOREST);
const originsOf = (caseId) => new Set(Object.values(EVIDENCE).filter((entry) => entry.caseId === caseId).map(({ origin }) => origin));

test('a copa some só quando cobre a personagem, e volta quando ela sai', () => {
  const tree = map.props.find(({ type }) => type === Prop.ARAUCARIA);
  const buckets = indexCrowns(map);
  const x = (tree.column + 0.5) * TILE_SIZE;
  const ground = (tree.row + 1) * TILE_SIZE;
  assert.ok(listHiding(buckets, { x, y: ground - 50 }).includes(tree));
  assert.ok(!listHiding(buckets, { x, y: ground + 4 }).includes(tree));
  assert.ok(!listHiding(buckets, { x: x + 200, y: ground - 50 }).includes(tree));
  assert.equal(indexCrowns({ props: [] }).size, 0);
});

test('cada quadro compara poucas copas, mesmo na mata inteira', () => {
  const largest = Math.max(...[...indexCrowns(map).values()].map((entries) => entries.length));
  assert.ok(largest < map.props.length / 4, String(largest));
});

test('há onde observar e onde sentar em várias partes da mata', () => {
  assert.ok(Object.keys(FOREST_POINTS).length >= 10);
  assert.ok(Object.keys(FOREST_SEATS).length >= 5);
  const reachable = reachableTiles(map);
  [...Object.values(FOREST_POINTS), ...Object.values(FOREST_SEATS)].forEach(({ label, column, row, width = 1 }) => {
    const front = Array.from({ length: width }, (_, step) => ({ column: column + step, row: row + 1 }));
    assert.ok(front.some((tile) => reachable.has(tileKey(tile))), label);
  });
});

test('as três investigações da mata juntam lugares, relatos e registros', () => {
  [STEPS, PATH, STANDING].forEach((caseId) => {
    assert.ok(Object.keys(CASES[caseId].puzzles).length >= 3, caseId);
    assert.ok(originsOf(caseId).size >= 3, caseId);
  });
  const regions = new Set(Object.values(EVIDENCE).filter(({ caseId }) => caseId === STANDING).map(({ regionId }) => regionId));
  [RegionId.FOREST, RegionId.CEMETERY, RegionId.RUINS, RegionId.CAVE, RegionId.LIBRARY].forEach((regionId) => assert.ok(regions.has(regionId), regionId));
});

test('a história da mata cabe na cronologia do vale', () => {
  const ago = (id) => CHRONOLOGY.find((event) => event.id === id).yearsAgo;
  const [first] = CHRONOLOGY;
  assert.equal(first.id, 'rest-path');
  assert.ok(ago('rest-path') > ago('quiet-rests') && ago('quiet-rests') > 300);
  const { lastYear } = ANCESTORS[AncestorId.QUITERIA];
  assert.ok(lastYear >= 19);
});

test('as lendas da mata deixam sinais, sem folha do avô nem aparição', () => {
  const legends = new Set(Object.values(FOREST_CLUES).flatMap(({ legendIds }) => legendIds));
  [LegendId.SACI, LegendId.CURUPIRA, LegendId.BOITATA].forEach((legendId) => assert.ok(legends.has(legendId), legendId));
  assert.equal(FOREST_CLUES[ClueId.SCORED_SEED].isPage, false);
  Object.values(FOREST_ENCOUNTERS).forEach(({ place }) => assert.equal(place.regionId, RegionId.FOREST));
});

test('quem visita a mata para em chão livre', () => {
  const reachable = reachableTiles(map);
  FOREST_VISITS.flatMap(({ stops }) => stops).forEach((stop) => assert.ok(reachable.has(tileKey(stop)), tileKey(stop)));
});

test('uma partida do formato anterior abre na mata sem mudar nada', () => {
  const before = { clock: { day: 4 }, wallet: 12 };
  assert.deepEqual(SAVE_MIGRATIONS[29](before), before);
});
