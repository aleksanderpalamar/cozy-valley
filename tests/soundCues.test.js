import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { createTool } from '../src/domain/durability.js';
import { SoundCue, createFootsteps, listSoundCues } from '../src/domain/soundscape/soundCues.js';

const base = createGameState();
const withSlot = (index, slot, state = base) => ({ ...state, inventory: state.inventory.with(index, slot) });
const wear = (index, state = base) => {
  const slot = state.inventory[index];
  return withSlot(index, { ...slot, durability: slot.durability - 1 }, state);
};

test('usar a enxada bate, regar e encher o regador fazem som de água', () => {
  assert.deepEqual(listSoundCues(wear(0), base), [SoundCue.TOOL]);
  assert.deepEqual(listSoundCues(wear(1), base), [SoundCue.WATER]);
  const emptied = withSlot(1, { ...base.inventory[1], water: 0 });
  assert.deepEqual(listSoundCues(base, emptied), [SoundCue.WATER]);
});

test('a ferramenta que quebra também se ouve', () => {
  const fragile = withSlot(0, { ...base.inventory[0], durability: 1 });
  assert.deepEqual(listSoundCues(withSlot(0, null, fragile), fragile), [SoundCue.TOOL]);
});

test('pescar soa na água, e o peixe na mochila soa como achado', () => {
  const ready = withSlot(4, { ...createTool(ItemId.FISHING_ROD), toolId: 't9' });
  const caught = withSlot(5, { itemId: ItemId.DEW_MINNOW, quantity: 1 }, wear(4, ready));
  assert.deepEqual(listSoundCues(caught, ready), [SoundCue.WATER, SoundCue.PICKUP]);
});

test('guardar um item e mexer nas moedas têm o seu som, e gastar item não', () => {
  const found = withSlot(5, { itemId: ItemId.STONE, quantity: 1 });
  assert.deepEqual(listSoundCues(found, base), [SoundCue.PICKUP]);
  assert.deepEqual(listSoundCues(base, found), []);
  const paid = { ...base, economy: { ...base.economy, balance: base.economy.balance + 5 } };
  assert.deepEqual(listSoundCues(paid, base), [SoundCue.COIN]);
});

test('trocar itens de lugar, abrir outra partida e dormir não fazem barulho', () => {
  const swapped = withSlot(0, base.inventory[2], withSlot(2, base.inventory[0]));
  assert.deepEqual(listSoundCues(swapped, base), []);
  const other = { ...wear(0), protagonist: { ...base.protagonist } };
  assert.deepEqual(listSoundCues(other, base), []);
  const rested = { ...wear(0), clock: { ...base.clock, day: base.clock.day + 1 } };
  assert.deepEqual(listSoundCues(rested, base), []);
});

test('os passos seguem a distância, não os quadros, e ignoram saltos', () => {
  const footsteps = createFootsteps();
  const place = (column, regionId = 'farm') => ({ location: { regionId, column, row: 3 } });
  const walk = (from, to, count) =>
    Array.from({ length: count }, (_, index) => {
      const stride = (to - from) / count;
      return footsteps.follow(place(from + stride * (index + 1)), place(from + stride * index));
    }).filter(Boolean).length;
  const steps = walk(0, 11, 100);
  assert.equal(walk(0, 11, 1000), steps);
  assert.ok(steps >= 6 && steps <= 12);
  assert.equal(footsteps.follow(place(1), place(40)), false);
  assert.equal(footsteps.follow(place(1), place(1)), false);
  assert.equal(footsteps.follow(place(1), { location: null }), false);
});
