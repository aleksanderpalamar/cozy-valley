import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { drawDish, DISH_SIZE } from '../src/dining/art/dishArt.js';
import { DISH_SPRITES, HOT_DISHES } from '../src/dining/art/dishSprites.js';
import { DiningPage } from '../src/dining/diningActions.js';
import { DISH_DESCRIPTIONS } from '../src/dining/dishDescriptions.js';
import { DISHES } from '../src/domain/dining/dishes.js';
import { describeCompany, greetGuest } from '../src/domain/dining/tableTalk.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { HONOR_GREETINGS, HOST_GREETINGS, TABLE_LINES } from '../src/domain/lore/tableLines.js';
import { NpcId } from '../src/domain/npcs.js';
import { RegionId } from '../src/domain/regionIds.js';
import { SoundCue } from '../src/domain/soundscape/soundCues.js';
import { SEASON_DAYS } from '../src/domain/time/calendar.js';
import { recipeOf } from '../src/audio/valley/recipes/recipeBook.js';
import { createGameStore } from '../src/gameStore.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { ITEM_CATALOG } from '../src/itemCatalog.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { createVillageSession } from '../src/village/villageSession.js';

const ICON_SIZE = 16;
const PNG_WIDTH_AT = 16;
const dishIds = Object.keys(DISHES).sort();

test('cada prato tem descrição, desenho e ícone próprios', () => {
  assert.deepEqual(Object.keys(DISH_DESCRIPTIONS).sort(), dishIds);
  assert.deepEqual(Object.keys(DISH_SPRITES).sort(), dishIds);
  assert.ok(HOT_DISHES.every((itemId) => itemId in DISHES));
  dishIds.forEach((itemId) => {
    const { width, height, cells } = drawDish(itemId);
    assert.deepEqual({ width, height }, DISH_SIZE);
    assert.ok(cells.every((ink) => ink in ART_PALETTE), itemId);
  });
});

test('a folha de ícones alcança todos os itens do catálogo, sem repetir', () => {
  const sheet = readFileSync(new URL('../public/assets/items.png', import.meta.url));
  const frames = sheet.readUInt32BE(PNG_WIDTH_AT) / ICON_SIZE;
  const icons = Object.values(ITEM_CATALOG).map(({ icon }) => icon);
  assert.ok(Math.max(...icons) < frames);
  assert.equal(new Set(icons).size, icons.length);
});

const everyVisit = (visit) => {
  for (let day = 1; day <= 4 * SEASON_DAYS; day += 5) {
    for (let hour = 6; hour <= 23; hour += 1) {
      visit({ ...createGameState(), clock: { day, minutes: hour * 60 } });
    }
  }
};

test('em qualquer hora, dia e companhia há uma fala completa, sem marcas soltas', () => {
  const companies = [[], [NpcId.AMORA], [NpcId.AMORA, NpcId.TICO], [NpcId.CELINA]];
  everyVisit((state) =>
    companies.forEach((companions) => {
      const scene = { regionId: RegionId.CANTINA, companions, itemId: ItemId.SOUP };
      [greetGuest(state, scene), describeCompany(state, scene)].forEach((text) => {
        assert.ok(text.length > 20);
        assert.doesNotMatch(text, /[{}|]/);
      });
    }),
  );
});

test('quem não está na cantina não aparece na cena da mesa', () => {
  const names = { [NpcId.BENTO]: /Bento/, [NpcId.TICO]: /O Tico/, [NpcId.NILO]: /Nilo/, [NpcId.AMORA]: /Dona Amora/ };
  everyVisit((state) => {
    const text = describeCompany(state, { companions: [], itemId: ItemId.HERB_TEA });
    Object.values(names).forEach((name) => assert.doesNotMatch(text, name));
  });
});

test('as falas acolhem sem prescrever dieta, cobrar nem julgar', () => {
  const texts = [...HOST_GREETINGS, ...HONOR_GREETINGS, ...TABLE_LINES].map(({ text }) => text);
  [...texts, ...Object.values(DISH_DESCRIPTIONS)].forEach((text) =>
    assert.doesNotMatch(text, /caloria|dieta|emagre|engord|saudável|culpa|reputação/i),
  );
});

test('prato, talher e copo têm receitas sonoras discretas', () => {
  [SoundCue.PLATE, SoundCue.CUTLERY, SoundCue.CUP].forEach((cue) => {
    const layers = recipeOf(cue).compose(() => 0.5);
    assert.ok(layers.length > 1);
    assert.ok(layers.every(({ gain }) => gain <= 0.2), cue);
  });
});

test('uma partida antiga ganha a mesa vazia, e um pedido em andamento sobrevive ao save', () => {
  const { dining, ...old } = captureSaveData(createGameState());
  assert.equal(SAVE_VERSION, 19);
  const migrated = SAVE_MIGRATIONS[18](old);
  assert.deepEqual(migrated.dining, { order: null });
  assert.deepEqual(findSaveIssues(migrated), []);
  assert.deepEqual(findSaveIssues({ ...migrated, dining: { order: { itemId: ItemId.SOUP } } }), []);
});

test('um pedido adulterado no save é recusado', () => {
  const data = captureSaveData(createGameState());
  const orders = [undefined, 'soup', {}, { itemId: 'constructor' }, { itemId: ItemId.STONE }, { itemId: ['soup'] }];
  orders.forEach((order) =>
    assert.ok(findSaveIssues({ ...data, dining: { order } }).length > 0, JSON.stringify(order)),
  );
  assert.ok(findSaveIssues({ ...data, dining: null }).length > 0);
});

test('pela conversa, a Dona Amora fecha o painel e abre a página pedida', () => {
  const store = createGameStore({
    ...createGameState(),
    clock: { day: 1, minutes: 12 * 60 },
    metNpcs: [NpcId.AMORA],
  });
  const seen = { panel: null, pages: [] };
  const session = createVillageSession({
    store,
    resolveScene: () => ({ regionId: RegionId.CANTINA }),
    presenter: {
      renderPanel: (panel) => (seen.panel = panel),
      openDining: (page) => seen.pages.push([page, session.isOpen()]),
    },
  });
  [/Fazer um pedido/, /Consultar o cardápio/].forEach((label) => {
    session.talk(NpcId.AMORA);
    session.choose(seen.panel.options.findIndex((option) => label.test(option.label)));
  });
  assert.deepEqual(seen.pages, [[DiningPage.ORDER, false], [DiningPage.MENU, false]]);
});
