import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPerformance } from '../src/audio/performance.js';
import { hasVisited } from '../src/domain/festival/editions.js';
import { FestivalId } from '../src/domain/festival/festivalIds.js';
import { FestiveProp } from '../src/domain/festival/festiveProps.js';
import { openFestival } from '../src/domain/festival/festivalClock.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { bouquet } from '../src/domain/minigames/bouquet.js';
import { NatureCall } from '../src/domain/soundscape/soundCues.js';
import { composeSoundscape } from '../src/domain/soundscape/soundscape.js';
import { stepAside } from '../src/domain/stepAside.js';
import { drawFestive, isFestive } from '../src/festival/art/festiveSheet.js';
import { drawTableBouquet } from '../src/festival/art/tableBouquet.js';
import { createFestivalNotices } from '../src/festival/festivalNotices.js';
import { describeFestivalNews } from '../src/festival/festivalNews.js';
import { createGameStore } from '../src/gameStore.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { resolveLook } from '../src/scenes/propLooks.js';
import { describeInteraction } from '../src/world/describeInteraction.js';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { festivalDay, withForecast } from './support/festivalScenario.js';

const { FIRST_FLOWERS, SUN_ARRIVAL, LIGHTS } = FestivalId;

test('todo objeto de festa tem desenho, tamanho e tintas conhecidas', () => {
  const drawings = drawFestive();
  Object.values(FestiveProp).forEach((type) => {
    assert.ok(isFestive({ type }), type);
    assert.ok(resolveLook(type).columns >= 1, type);
    const drawing = drawings.find(({ name }) => name === `${type}-0`);
    assert.ok(drawing.grid.cells.some((ink) => ink !== null), type);
    drawing.grid.cells.forEach((ink) => assert.ok(ink === null || ink in ART_PALETTE, `${type} ${ink}`));
  });
  const { cells } = drawTableBouquet(bouquet.place(bouquet.start(1), 'rose'));
  assert.ok(cells.every((ink) => ink === null || ink in ART_PALETTE));
});

test('se uma mesa aparece onde a pessoa está, ela dá um passo para o lado livre', () => {
  const solid = [
    [true, true, true, true],
    [true, false, true, true],
    [true, false, false, true],
    [true, true, true, true],
  ];
  const standing = { column: 2, row: 0, facing: 'down' };
  assert.deepEqual(stepAside({ solid }, standing), { column: 2, row: 1, facing: 'down' });
  assert.equal(stepAside({ solid }, { ...standing, column: 1, row: 1 }), null);
});

const watchFrom = (state, regionId) => {
  const store = createGameStore(state);
  const seen = [];
  const notices = createFestivalNotices({
    store,
    regionId,
    isBusy: () => false,
    announcer: { isShowing: false, announce: (text) => seen.push(text) },
  });
  const pass = (changes = {}) => {
    store.update(changes);
    notices.update();
  };
  return { store, seen, pass };
};

test('cada edição se apresenta uma vez, e se despede só de quem está lá', () => {
  const { store, seen, pass } = watchFrom(festivalDay(FIRST_FLOWERS), 'village');
  pass();
  pass();
  assert.equal(seen.length, 1);
  assert.match(seen[0], /Festa das Primeiras Flores/);
  assert.ok(hasVisited(store.state, openFestival(store.state)));
  pass({ clock: { ...store.state.clock, minutes: 18 * 60 } });
  pass();
  assert.equal(seen.length, 2);
  assert.match(seen[1], /terminou/);
  const away = watchFrom(festivalDay(FIRST_FLOWERS), 'farm');
  away.pass();
  assert.deepEqual(away.seen, []);
});

test('com chuva, a praça avisa para onde a festa foi, uma vez só', () => {
  const { seen, pass } = watchFrom(withForecast(festivalDay(FIRST_FLOWERS), Weather.RAIN), 'village');
  pass();
  pass();
  assert.equal(seen.length, 1);
  assert.match(seen[0], /cantina/);
});

test('o quadro de avisos conta antes, durante e depois, sem cobrança', () => {
  const tell = (offset, hour = 9) => describeFestivalNews(festivalDay(SUN_ARRIVAL, { offset, hour }));
  assert.match(tell(-3), /daqui a 3 dias, das 14h às 20h, na praia/);
  assert.match(tell(-1), /amanhã/);
  assert.match(tell(0), /hoje/);
  assert.match(tell(0, 15), /Hoje tem Festa da Chegada do Sol, até as 20h/);
  assert.match(tell(1), /Próxima festa: Festa da Colheita/);
  assert.match(describeFestivalNews(withForecast(festivalDay(SUN_ARRIVAL, { offset: -1 }), Weather.RAIN)), /cantina/);
});

test('o som da comunidade só existe onde a festa está, enquanto ela está', () => {
  const callsAt = (regionId, details) =>
    composeSoundscape({ ...festivalDay(LIGHTS, details), location: { regionId, column: 30, row: 27 } })
      .calls.map(({ call }) => call);
  assert.ok(callsAt('village', { hour: 17 }).includes(NatureCall.BUNTING));
  assert.equal(callsAt('village', { hour: 21 }).includes(NatureCall.BUNTING), false);
  assert.equal(callsAt('farm', { hour: 17 }).includes(NatureCall.BUNTING), false);
});

test('a música da roda começa e termina com a dança', () => {
  const performance = createPerformance();
  assert.equal(performance.track, null);
  performance.start('community-dance');
  assert.equal(performance.track, 'community-dance');
  performance.stop();
  assert.equal(performance.track, null);
});

test('chegar perto de uma estação oferece a atividade pelo nome', () => {
  const station = { stationId: 'dance', label: 'Chegar perto da roda', x: 20, y: 20 };
  const interaction = resolveInteraction({ x: 24, y: 30 }, { stations: [station] });
  assert.equal(interaction.kind, InteractionKind.FESTIVAL);
  assert.equal(describeInteraction(interaction), 'Chegar perto da roda');
});
