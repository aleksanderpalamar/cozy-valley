import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { READING_PLACES, findReadingPlaces } from '../src/domain/library/readingPlaces.js';
import { LESSONS, isPractical } from '../src/domain/library/lessons.js';
import { isOpenAt } from '../src/domain/openingHours.js';
import { POINTS } from '../src/domain/points.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { FIRST_MORNING, atTime } from '../src/domain/time/timeConfig.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { describeInteraction } from '../src/world/describeInteraction.js';
import { performInteraction } from '../src/world/performInteraction.js';

const map = regionMapOf(RegionId.LIBRARY);
const centerOf = ({ column, row }) => ({ x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE });
const freeTiles = map.solid.flatMap((cells, row) =>
  cells.flatMap((isSolid, column) => (isSolid ? [] : [{ column, row }])),
);
const points = Object.values(POINTS)
  .filter(({ regionId }) => regionId === RegionId.LIBRARY)
  .map(({ column, row, width, label }) => ({ x: (column + width / 2) * TILE_SIZE, y: (row + 1) * TILE_SIZE, label }));

test('cada estante e mesa corresponde a um móvel do mapa, e só a biblioteca tem leitura', () => {
  READING_PLACES.forEach(({ prop, column, row, label }) =>
    assert.ok(map.props.some((entry) => entry.type === prop && entry.column === column && entry.row === row), label),
  );
  assert.deepEqual(findReadingPlaces(RegionId.FARM), []);
});

test('dá para alcançar cada lugar de leitura a pé, mesmo com os objetos por perto', () => {
  READING_PLACES.forEach(({ placeId }) =>
    assert.ok(
      freeTiles.some((tile) => {
        const found = resolveInteraction(centerOf(tile), { points, books: READING_PLACES });
        return found?.placeId === placeId;
      }),
      placeId,
    ),
  );
});

test('o registro dos fundadores e o globo continuam ao alcance', () => {
  points.forEach(({ label }) =>
    assert.ok(
      freeTiles.some((tile) => resolveInteraction(centerOf(tile), { points, books: READING_PLACES })?.label === label),
      label,
    ),
  );
});

test('tecla, toque na tela e botão levam ao mesmo lugar', () => {
  const [shelf] = READING_PLACES;
  const tile = { column: shelf.column, row: shelf.row + 1 };
  const position = centerOf(tile);
  const interaction = resolveInteraction(position, { books: [shelf] });
  assert.equal(interaction.kind, InteractionKind.BOOKS);
  assert.equal(describeInteraction(interaction), shelf.label);
  const opened = [];
  performInteraction(interaction, { reading: { open: (place) => opened.push(place.placeId) } });
  assert.deepEqual(opened, [shelf.placeId]);
  const tap = resolveTap({ point: { x: shelf.x, y: shelf.y - 8 }, position, tile, places: { books: READING_PLACES }, props: [] });
  assert.equal(tap.kind, TapKind.INTERACT);
  const { primary } = describeTouchActions({ fishingPhase: null, isBuilding: false, interaction, itemId: null });
  assert.equal(primary.label, 'Ler');
});

test('a biblioteca abre no primeiro dia, então nada essencial fica fora de alcance', () => {
  assert.equal(isOpenAt(RegionId.LIBRARY, { day: FIRST_MORNING.day, minutes: atTime(9) }), true);
  assert.equal(Object.keys(LESSONS).filter(isPractical).length, 14);
});
