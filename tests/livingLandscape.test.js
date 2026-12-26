import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listWeedNotes, noteAboutWeeds } from '../src/harvesting/weedNotes.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { Prop } from '../src/domain/props.js';
import { RegionId } from '../src/domain/regions.js';
import { Season } from '../src/domain/time/calendar.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_MINUTE } from '../src/domain/time/timeConfig.js';
import { createFarmingSession } from '../src/farming/farmingSession.js';
import { WEED_SHEET, drawWeeds, weedPalette } from '../src/flora/weeds.js';
import { createGameStore } from '../src/gameStore.js';
import { createHarvestSession } from '../src/harvesting/harvestSession.js';
import { createLandscape } from '../src/world/landscape.js';
import { farm, passDays, useItem, weedAt } from './support/wildScenario.js';

const FIELD = { column: 16, row: 12 };
const WEEDS = [Prop.WEED_SPROUTS, Prop.WEED_GRASS, Prop.WEED_DENSE, Prop.WEED_THICKET];
const wildFarm = (days) => passDays(useItem(createGameState(), ItemId.HOE, FIELD).state, days);
const silent = { renderPlots() {}, renderInventory() {}, showResult() {} };

const watch = (state) => {
  const store = createGameStore(state);
  const landscape = createLandscape({ regionId: RegionId.FARM, map: farm, store });
  const changes = [];
  landscape.onChange((land) => changes.push(land));
  return { store, landscape, changes };
};

test('o terreno só é refeito quando a hora vira ou alguém mexe nele', () => {
  const { store, landscape, changes } = watch(wildFarm(1));
  for (let frame = 0; frame < 118; frame += 1) {
    store.update(passTime(store.state, GAME_MINUTE / 2));
    landscape.refresh();
  }
  assert.equal(changes.length, 0);
  store.update(passTime(store.state, 2 * GAME_MINUTE));
  landscape.refresh();
  landscape.refresh();
  assert.equal(changes.length, 1);
  store.update(useItem(store.state, ItemId.WATERING_CAN, FIELD).state);
  landscape.refresh();
  assert.equal(changes.length, 2);
});

test('com a pessoa na fazenda, o mato aparece sem trocar de mapa', () => {
  const { store, landscape } = watch(wildFarm(1));
  const hasWeed = () => landscape.current.props.some(({ type }) => WEEDS.includes(type));
  assert.equal(hasWeed(), false);
  store.update(passDays(store.state, 5));
  landscape.refresh();
  assert.equal(hasWeed(), true);
});

test('o marcador mostra que o mato sai, e com qual ferramenta', () => {
  const { store, landscape } = watch(wildFarm(6));
  const session = createFarmingSession({ store, landscape, presenter: silent });
  assert.equal(session.isWorkable(FIELD), true);
  session.selectSlot(0);
  assert.equal(session.canUse(FIELD), true);
  session.selectSlot(1);
  assert.equal(session.canUse(FIELD), false);
});

test('limpar o mato gasta fôlego e, sem energia, nada muda', () => {
  const clean = (stamina) => {
    const { store, landscape } = watch({ ...wildFarm(6), stamina, selectedSlot: 0 });
    const results = [];
    const session = createHarvestSession({
      regionId: RegionId.FARM,
      landscape,
      store,
      showResult: (result) => results.push(result),
    });
    session.use(FIELD);
    return { state: store.state, result: results[0] };
  };
  const rested = clean(50);
  assert.equal(rested.result.ok, true);
  assert.ok(rested.state.stamina < 50);
  assert.equal(weedAt(rested.state, FIELD), null);
  const tired = clean(1);
  assert.equal(tired.result.ok, false);
  assert.notEqual(weedAt(tired.state, FIELD), null);
});

test('cada estágio tem desenho próprio, que cabe no quadro e tem cor em toda estação', () => {
  const frames = drawWeeds();
  assert.equal(frames.length, WEED_SHEET.count);
  const sizes = WEEDS.map((type) => {
    const [{ grid }] = frames.filter((frame) => frame.type === type);
    assert.deepEqual([grid.width, grid.height], [WEED_SHEET.frame.width, WEED_SHEET.frame.height]);
    return grid.cells.filter((cell) => cell !== null).length;
  });
  assert.deepEqual(sizes, [...sizes].sort((a, b) => a - b));
  const palettes = Object.values(Season).map(weedPalette);
  assert.equal(new Set(palettes.map((palette) => JSON.stringify(palette))).size, 4);
  const inks = new Set(frames.flatMap(({ grid }) => grid.cells).filter((cell) => cell !== null));
  palettes.forEach((palette) => inks.forEach((ink) => assert.match(palette[ink], /^#[0-9a-f]{6}$/)));
});

test('as frases sobre o mato acolhem, sem cobrar nada', () => {
  const blame = /abandon|descuid|preguiç|culpa|deveria|precisa|tarde demais/i;
  listWeedNotes().forEach((note) => {
    assert.ok(note.length <= 90, note);
    assert.doesNotMatch(note, blame);
  });
  assert.equal(noteAboutWeeds({ type: Prop.WEED_SPROUTS, ...FIELD }, 3), null);
  assert.ok(listWeedNotes().includes(noteAboutWeeds({ type: Prop.WEED_DENSE, ...FIELD }, 3)));
});
