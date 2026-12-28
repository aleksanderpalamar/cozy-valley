import assert from 'node:assert/strict';
import { addItem, createInventory } from '../../src/domain/inventory.js';
import { createFestivalSession } from '../../src/festival/festivalSession.js';
import { INVENTORY_CAPACITY } from '../../src/domain/gameState.js';
import { createGameStore } from '../../src/gameStore.js';
import { festivalDay } from './festivalScenario.js';

export const PARTY_HOUR = 16;

export const joinFestival = (festivalId, { items = {}, companions = [], hour = PARTY_HOUR, year = 1 } = {}) => {
  const inventory = Object.entries(items).reduce(
    (bag, [itemId, quantity]) => addItem(bag, itemId, quantity).inventory,
    createInventory(INVENTORY_CAPACITY),
  );
  const store = createGameStore({ ...festivalDay(festivalId, { hour, year }), inventory });
  const seen = { views: [], moments: [], dances: [], stops: 0 };
  const session = createFestivalSession({
    store,
    render: (view) => seen.views.push(view),
    companions: () => companions,
    showMoment: (momentId) => seen.moments.push(momentId),
    announce: () => {},
    dance: {
      start(details) {
        seen.dances.push(details);
        return { canvas: null };
      },
      stop: () => (seen.stops += 1),
    },
  });
  const view = () => seen.views.at(-1);
  const pick = (pattern) => {
    const index = view().options.findIndex(({ label }) => pattern.test(label));
    assert.ok(index >= 0, `${pattern} em ${view().options.map(({ label }) => label).join(' | ')}`);
    session.choose(index);
  };
  const has = (pattern) => view().options.some(({ label }) => pattern.test(label));
  return { store, session, seen, view, pick, has };
};
