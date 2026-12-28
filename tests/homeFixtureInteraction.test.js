import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { FURNITURE, Use } from '../src/domain/home/furniture.js';
import { homeMapOf } from '../src/domain/home/homeMap.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { performInteraction } from '../src/world/performInteraction.js';
import { put, withBag } from './support/homeScenario.js';

const [COLUMN, ROW] = [25, 15];

const interactWith = (kind, facing) => {
  const placed = put(withBag([[kind, 1]]), kind, COLUMN, ROW, facing);
  assert.equal(placed.ok, true, `${kind} ${facing} ${placed.reason}`);
  const fixtures = findFixtures(homeMapOf(placed.state.home), 'home');
  const { area } = fixtures.find(({ column, row }) => column === COLUMN && row === ROW);
  const interaction = resolveInteraction({ x: (area.left + area.right) / 2, y: area.bottom + 8 }, { fixtures });
  const used = [];
  performInteraction(interaction, {
    homestead: { useFixture: (fixture) => used.push(fixture) },
    tools: { use: () => used.push(null) },
  });
  return { interaction, used };
};

const OFFERS = [
  [Use.SIT, FixtureId.SEAT],
  [Use.STUDY, FixtureId.STUDY],
];

OFFERS.forEach(([use, fixtureId]) =>
  test(`a tecla de interagir usa o móvel, e não a mochila, de qualquer lado: ${fixtureId}`, () => {
    const kinds = Object.keys(FURNITURE).filter((kind) => FURNITURE[kind].use === use);
    assert.ok(kinds.length > 0);
    kinds.forEach((kind) =>
      FURNITURE[kind].turns.forEach((facing) => {
        const { interaction, used } = interactWith(kind, facing);
        assert.equal(interaction.kind, InteractionKind.FIXTURE, `${kind} ${facing}`);
        assert.deepEqual([used.length, used[0]?.fixtureId, used[0]?.furnitureKind], [1, fixtureId, kind]);
      }),
    );
  }),
);
