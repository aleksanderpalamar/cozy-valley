import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { GroundState, readGround } from '../src/domain/ground.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { Prop } from '../src/domain/props.js';
import { tileKey } from '../src/domain/tiles.js';
import { tendTiles } from '../src/domain/wilds.js';
import { farm, passDays, strike, useItem, weedAt } from './support/wildScenario.js';

const FIELD = { column: 16, row: 12 };
const area = (left, top, width, height) =>
  Array.from({ length: width * height }, (_, index) => ({
    column: left + (index % width),
    row: top + Math.floor(index / width),
  }));
const block = [...area(24, 29, 9, 2), ...area(22, 26, 7, 2)];

const till = (state, tile = FIELD) => useItem(state, ItemId.HOE, tile).state;
const groundOf = (state, tile = FIELD) => readGround(state, farm)(tile);
const growUntil = (state, weed, tile = FIELD) => {
  let current = state;
  for (let day = 0; day < 60 && weedAt(current, tile) !== weed; day += 1) current = passDays(current, 1);
  assert.equal(weedAt(current, tile), weed);
  return current;
};
const thicketTile = () => {
  const start = createGameState();
  const tended = passDays({ ...start, wilds: tendTiles(start, block) }, 25);
  const isOpen = (tile) => weedAt(tended, tile) === Prop.WEED_THICKET;
  return block.find(isOpen);
};

test('a enxada tira brotos e grama, e o canteiro continua pronto', () => {
  const grown = growUntil(till(createGameState()), Prop.WEED_GRASS);
  assert.equal(strike(grown, ItemId.TURNIP_SEEDS, FIELD).reason, FailureReason.NEEDS_HOE);
  const cleaned = strike(grown, ItemId.HOE, FIELD);
  assert.equal(cleaned.remaining, 0);
  assert.equal(weedAt(cleaned.state, FIELD), null);
  assert.equal(groundOf(passDays(cleaned.state, 2.9)) === GroundState.REGROWING, false);
  assert.ok([GroundState.TILLED, GroundState.WATERED].includes(groundOf(cleaned.state)));
});

test('no mato alto o canteiro se desfaz, dá fibra e pode ser arado de novo', () => {
  const grown = growUntil(till(createGameState()), Prop.WEED_DENSE);
  assert.equal(grown.plots.has(tileKey(FIELD)), false);
  const cleaned = strike(grown, ItemId.HOE, FIELD).state;
  assert.equal(countItem(cleaned.inventory, ItemId.FIBER), 1);
  assert.equal(groundOf(cleaned), GroundState.CLEARED);
  assert.equal(groundOf(till(cleaned)), GroundState.TILLED);
});

test('a moita pede machado e respeita a mochila cheia', () => {
  const tile = thicketTile();
  const start = createGameState();
  const wild = passDays({ ...start, wilds: tendTiles(start, [tile]) }, 25);
  assert.equal(strike(wild, ItemId.HOE, tile).reason, FailureReason.NEEDS_AXE);
  assert.equal(strike(wild, ItemId.AXE, tile, 0).remaining, 1);
  const cut = strike(wild, ItemId.AXE, tile, 1);
  assert.equal(weedAt(cut.state, tile), null);
  assert.ok(countItem(cut.state.inventory, ItemId.FIBER) > 0);
  assert.equal(strike(cut.state, ItemId.AXE, tile), null);

  const inventory = wild.inventory.map((slot) => slot ?? { itemId: ItemId.PUMPKIN, quantity: 99 });
  assert.equal(strike({ ...wild, inventory }, ItemId.AXE, tile, 1).ok, false);
});
