import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { Gender } from '../src/domain/protagonist/gender.js';
import { PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { waterIn } from '../src/domain/waterContainers.js';
import { WaterSourceId } from '../src/domain/waterSources.js';
import { createGameStore } from '../src/gameStore.js';
import { createHydrationSession } from '../src/hydration/hydrationSession.js';

const setUp = (items = [{ itemId: ItemId.CANTEEN, quantity: 1 }]) => {
  const store = createGameStore({
    ...createGameState(),
    needs: { satiety: 80, hydration: 50 },
    inventory: createInventory(24, items),
  });
  const seen = { panel: null, said: [], drinks: 0, fills: 0 };
  const session = createHydrationSession({
    store,
    presenter: {
      announce: (text) => seen.said.push(text),
      renderPanel: (panel) => (seen.panel = panel),
      showDrink: () => (seen.drinks += 1),
      showFill: () => (seen.fills += 1),
    },
  });
  session.open({ sourceId: WaterSourceId.WELL });
  return { store, session, seen };
};

test('na fonte dá para beber, coletar ou seguir caminho', () => {
  const { store, session, seen } = setUp();
  assert.deepEqual(
    seen.panel.options.map(({ label }) => label),
    ['Beber água', 'Coletar água', 'Seguir caminho'],
  );
  session.choose(0);
  assert.ok(store.state.needs.hydration > 50);
  assert.equal(seen.drinks, 1);
  assert.match(seen.said[0], /hidratação/);
  assert.equal(session.isOpen(), false);
  session.open({ sourceId: WaterSourceId.WELL });
  session.choose(1);
  assert.equal(waterIn(store.state.inventory[0]), 5);
  assert.equal(seen.fills, 1);
  session.open({ sourceId: WaterSourceId.WELL });
  session.choose(2);
  assert.equal(session.isOpen(), false);
});

test('sem sede ou sem cantil, uma explicação gentil e nada muda', () => {
  const { store, session, seen } = setUp([]);
  store.update({ needs: { satiety: 80, hydration: 100 } });
  const before = store.state;
  session.choose(0);
  assert.equal(seen.panel.isError, true);
  session.choose(1);
  assert.match(seen.panel.text, /cantil/);
  assert.equal(store.state, before);
  assert.deepEqual([seen.drinks, seen.fills], [0, 0]);
});

test('o reflexo no lago acompanha os pronomes escolhidos, e não a identidade, sem marcas na tela', () => {
  const { store, session, seen } = setUp();
  const reflectionOf = (kind) => {
    const protagonist = createProtagonist({ gender: Gender.MAN, pronouns: createPronouns(kind) });
    store.update({ protagonist, clock: { day: 1, minutes: 720 } });
    session.open({ sourceId: WaterSourceId.LAKE });
    return seen.panel.text;
  };
  assert.match(reflectionOf(PronounKind.SHE), /que a menina do reflexo também/);
  assert.match(reflectionOf(PronounKind.HE), /que o menino do reflexo também/);
  assert.match(reflectionOf(PronounKind.THEY), /que quem olha do reflexo também/);
  assert.match(reflectionOf(PronounKind.UNDISCLOSED), /que quem olha do reflexo também/);
});
