import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isMet } from '../src/domain/conditions.js';
import { createGameState } from '../src/domain/gameState.js';
import { ACCOUNTS } from '../src/domain/lore/legends/accounts.js';
import { CLUES } from '../src/domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../src/domain/lore/legends/encounters.js';
import { SOURCES } from '../src/domain/lore/legends/sources.js';
import { TRADITIONS } from '../src/domain/lore/legends/traditions.js';
import { LEGENDS, awaitsHabitat, findRegionsOf } from '../src/domain/legends/catalog.js';
import {
  hearAccount,
  knowsLegend,
  resolveEncounter,
  seeClue,
} from '../src/domain/legends/folklore.js';
import { REGION_HABITATS } from '../src/domain/legends/habitats.js';
import { ClueId, EncounterId, LegendId } from '../src/domain/legends/legendIds.js';
import { SignKind, findSigns } from '../src/domain/legends/signs.js';
import { listAccounts, tellAccount } from '../src/domain/legends/legendTalk.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { POINTS } from '../src/domain/points.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { Weather } from '../src/domain/climate/weatherConfig.js';
import { advanceClimate } from '../src/domain/climate/climate.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const legendIds = Object.values(LegendId);
const at = (state, day, hour) => ({ ...state, clock: { day, minutes: hour * 60 } });
const fresh = () => ({ ...createGameState(), metNpcs: Object.values(NpcId) });
const signIds = (state, regionId) => findSigns(state, regionId).map(({ signId }) => signId);
const placed = [...Object.values(CLUES), ...Object.values(ENCOUNTERS)].filter(({ place }) => place);

test('toda lenda tem definição, tradição com fonte, relatos divergentes e livro', () => {
  [LEGENDS, TRADITIONS].forEach((catalog) => assert.deepEqual(Object.keys(catalog).sort(), legendIds.toSorted()));
  legendIds.forEach((legendId) => {
    const { variants, valley, hint } = TRADITIONS[legendId];
    assert.ok(variants.length >= 2 && valley && hint, legendId);
    variants.forEach(({ sources }) => {
      assert.ok(sources.length > 0, legendId);
      sources.forEach((sourceId) => assert.ok(SOURCES[sourceId], sourceId));
    });
    const accounts = Object.values(ACCOUNTS).filter((account) => account.legendId === legendId);
    assert.ok(accounts.length >= 2, legendId);
    assert.ok(new Set(accounts.map(({ stance }) => stance)).size >= 2, legendId);
    assert.ok(Object.values(LessonId).includes(LEGENDS[legendId].lessonId), legendId);
  });
});

test('encontros só existem onde a lenda tem ambiente, e as demais esperam regiões futuras', () => {
  Object.values(ENCOUNTERS).forEach(({ legendId, place }) =>
    assert.ok(findRegionsOf(legendId).includes(place.regionId), legendId),
  );
  const waiting = legendIds.filter((legendId) => awaitsHabitat(legendId));
  assert.deepEqual(waiting.toSorted(), [LegendId.BOTO, LegendId.MATINTA, LegendId.NEGRINHO].toSorted());
  waiting.forEach((legendId) =>
    assert.ok(Object.values(ENCOUNTERS).every((encounter) => encounter.legendId !== legendId), legendId),
  );
  assert.deepEqual(REGION_HABITATS[RegionId.BEACH].filter((habitat) => /river|water/.test(habitat)), []);
  placed.forEach(({ place }) => assert.notEqual(place.regionId, RegionId.BEACH));
});

test('uma região nova basta para uma lenda futura encontrar seu ambiente', () => {
  const regions = { ...REGION_HABITATS, 'rio-amazonico': LEGENDS[LegendId.BOTO].habitats };
  assert.deepEqual(findRegionsOf(LegendId.BOTO, regions), ['rio-amazonico']);
  assert.equal(awaitsHabitat(LegendId.BOTO, regions), false);
});

test('todo sinal fica em chão livre, alcançável e longe de outros objetos', () => {
  placed.forEach(({ place, label }) => {
    const map = regionMapOf(place.regionId);
    assert.ok(reachableTiles(map).has(tileKey(place)), `${label} ${tileKey(place)}`);
    Object.values(POINTS)
      .filter(({ regionId }) => regionId === place.regionId)
      .forEach((point) =>
        assert.ok(Math.hypot(point.column - place.column, point.row - place.row) > 3, `${label} ${point.label}`),
      );
  });
  assert.equal(new Set(placed.map(({ place }) => `${place.regionId}:${tileKey(place)}`)).size, placed.length);
});

test('cada lugar mostra uma pista de lenda por vez', () => {
  Object.values(RegionId).forEach((regionId) =>
    [8, 14, 18, 23].forEach((hour) => {
      const clues = findSigns(at(createGameState(), 9, hour), regionId).filter(({ signKind }) => signKind === SignKind.CLUE);
      assert.ok(clues.length <= 1, `${regionId} ${hour}`);
    }),
  );
});

test('dá para conhecer uma lenda conversando, lendo ou observando', () => {
  const state = fresh();
  assert.equal(knowsLegend(state, LegendId.SACI), false);
  const [account] = Object.values(ACCOUNTS).filter(({ legendId }) => legendId === LegendId.SACI);
  const paths = [
    hearAccount(state, account.id),
    { ...state, library: { ...state.library, lessons: [LEGENDS[LegendId.SACI].lessonId] } },
    seeClue(state, ClueId.KNOTTED_STRING),
  ];
  paths.forEach((path) => {
    assert.equal(knowsLegend(path, LegendId.SACI), true);
    assert.equal(isMet(path, { legends: [LegendId.SACI] }), true);
  });
});

test('todo encontro é alcançável a partir de um sinal, sem conversa, livro ou espera longa', () => {
  let state = fresh();
  const found = new Set();
  const LONGEST_WAIT_DAYS = 8;
  for (let day = 1; day <= LONGEST_WAIT_DAYS; day += 1) {
    for (const hour of [1, 6, 9, 14, 18, 21]) {
      state = { ...at(state, day, hour), climate: advanceClimate(state.climate, state.calendar, day) };
      Object.values(RegionId).forEach((regionId) =>
        findSigns(state, regionId).forEach(({ signKind, signId }) => {
          if (signKind === SignKind.CLUE) state = seeClue(state, signId);
          if (signKind !== SignKind.ENCOUNTER) return;
          found.add(signId);
          state = resolveEncounter(state, signId, Object.keys(ENCOUNTERS[signId].answers)[0]);
        }),
      );
    }
  }
  assert.deepEqual([...found].sort(), Object.values(EncounterId).sort());
  assert.deepEqual(state.folklore.clues.toSorted(), Object.values(ClueId).sort());
});

test('hora e tempo decidem o encontro', () => {
  const known = seeClue(fresh(), ClueId.KNOTTED_STRING);
  const withWeather = (state, weather) => {
    const { today } = state.climate;
    const blocks = today.blocks.map((block) => ({ ...block, weather }));
    return { ...state, climate: { ...state.climate, today: { ...today, blocks } } };
  };
  const sunny = withWeather(known, Weather.SUNNY);
  assert.ok(signIds(at(sunny, 3, 14), RegionId.ROAD).includes(EncounterId.WHIRLWIND));
  assert.ok(!signIds(at(sunny, 3, 23), RegionId.ROAD).includes(EncounterId.WHIRLWIND));
  assert.ok(!signIds(at(withWeather(known, Weather.RAIN), 3, 14), RegionId.ROAD).includes(EncounterId.WHIRLWIND));
  assert.ok(!signIds(at(fresh(), 3, 14), RegionId.ROAD).includes(EncounterId.WHIRLWIND));
});

test('um encontro acontece uma vez, guarda a primeira resposta e deixa um rastro no dia seguinte', () => {
  const before = at(seeClue(fresh(), ClueId.KNOTTED_STRING), 3, 14);
  const after = resolveEncounter(before, EncounterId.WHIRLWIND, 'whistle');
  assert.deepEqual(after.folklore.encounters[EncounterId.WHIRLWIND], { answerId: 'whistle', day: 3 });
  assert.ok(after.folklore.clues.includes(ClueId.WIND_PAGE));
  assert.equal(resolveEncounter(after, EncounterId.WHIRLWIND, 'catch'), after);
  assert.equal(resolveEncounter(before, EncounterId.WHIRLWIND, 'inexistente'), before);
  assert.equal(resolveEncounter(before, 'constructor', 'whistle'), before);
  assert.ok(!signIds(after, RegionId.ROAD).includes(EncounterId.WHIRLWIND));
  const [trace] = findSigns(at(after, 4, 14), RegionId.ROAD).filter(({ signKind }) => signKind === SignKind.TRACE);
  assert.equal(trace.signId, EncounterId.WHIRLWIND);
  assert.equal(trace.text, ENCOUNTERS[EncounterId.WHIRLWIND].answers.whistle.trace);
});

test('encontros não mexem em plantação, itens, moedas, vigor nem caminhos', () => {
  const before = at(seeClue(fresh(), ClueId.KNOTTED_STRING), 3, 14);
  Object.entries(ENCOUNTERS).forEach(([encounterId, { answers }]) =>
    Object.keys(answers).forEach((answerId) => {
      const { folklore, ...after } = resolveEncounter(before, encounterId, answerId);
      const { folklore: _, ...untouched } = before;
      assert.notEqual(folklore, before.folklore);
      assert.deepEqual(after, untouched);
    }),
  );
});

test('relatos chegam aos poucos, mudam com o que você viveu e não se repetem no registro', () => {
  const state = fresh();
  const first = listAccounts(state, NpcId.TICO);
  assert.deepEqual(first.map(({ legendId }) => legendId), [LegendId.SACI]);
  const told = tellAccount(state, first[0].id);
  assert.equal(told.isNew, true);
  assert.equal(tellAccount(told.state, first[0].id).state, told.state);
  assert.ok(listAccounts(told.state, NpcId.TICO).length > 1);
  const met = resolveEncounter(told.state, EncounterId.WHIRLWIND, 'whistle');
  assert.notEqual(tellAccount(met, first[0].id).text, told.text);
});

test('quem mora aqui só fala do que é íntimo quando há amizade', () => {
  const intimate = Object.values(ACCOUNTS).filter(({ pages }) => pages.some(({ isIntimate }) => isIntimate));
  assert.ok(intimate.length >= 3);
  intimate.forEach(({ id, pages }) => {
    const { text } = tellAccount(fresh(), id);
    assert.ok(!pages.some((page) => page.isIntimate && page.text === text), id);
  });
});
