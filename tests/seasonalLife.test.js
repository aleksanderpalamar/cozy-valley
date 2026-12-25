import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEASON_WEATHER, Weather } from '../src/domain/climate/weatherConfig.js';
import { NO_TOLL, tollOf } from '../src/domain/climate/weatherToll.js';
import { resolveConversation } from '../src/domain/conversation.js';
import { gather } from '../src/domain/exploration.js';
import { FISH, Habitat, listActiveFish, readMoment } from '../src/domain/fish.js';
import { FOODS } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { findGatherSpots } from '../src/domain/gathering.js';
import { findHabits } from '../src/domain/habits.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { SEASON_LINES } from '../src/domain/lore/seasonLines.js';
import { placeNpc } from '../src/domain/npcDay.js';
import { NpcId } from '../src/domain/npcs.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { Effort } from '../src/domain/staminaConfig.js';
import { exert } from '../src/domain/stamina.js';
import { SEASON_DAYS, Season } from '../src/domain/time/calendar.js';
import { advanceClock, toGameTime } from '../src/domain/time/clock.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR, atTime } from '../src/domain/time/timeConfig.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const { SPRING, SUMMER, AUTUMN, WINTER } = Season;
const { SUNNY, RAIN, SNOW, CLOUDY } = Weather;
const SEASONS = Object.values(Season);
const skyOf = (day, weather) => ({
  day,
  blocks: Array.from({ length: 3 }, () => ({ weather, intensity: 0.8 })),
});
const scene = (season, weather, hours = 12, changes = {}) => {
  const day = 2 + SEASONS.indexOf(season) * SEASON_DAYS;
  return {
    ...createGameState(),
    clock: { day, minutes: atTime(hours) },
    climate: { seed: 1, today: skyOf(day, weather), tomorrow: skyOf(day + 1, weather) },
    ...changes,
  };
};
const isIndoors = (regionId) => REGIONS[regionId].interior !== null || REGIONS[regionId].isDark;
const placeIn = (npcId, state) => placeNpc(npcId, state.clock, findHabits(state));

test('o mesmo cantinho do mato dá uma coisa em cada estação', () => {
  const [spot] = findGatherSpots(RegionId.ROAD, regionMapOf(RegionId.ROAD)).filter(
    ({ prop }) => prop === Prop.MUSHROOM,
  );
  const found = SEASONS.map((season) => gather(scene(season, SUNNY), spot).itemId);
  assert.deepEqual(found, [ItemId.HONEY_BLOSSOM, ItemId.WILD_BERRY, ItemId.GOLDEN_CAP, ItemId.PINE_NUT]);
  assert.ok(found.every((itemId) => itemId in FOODS));
  const { state } = gather(scene(WINTER, SNOW), spot);
  assert.equal(countItem(state.inventory, ItemId.PINE_NUT), 1);
  assert.equal(gather(state, spot).ok, false);
});

test('há comida para colher, pescar e comprar em todas as estações', () => {
  SEASONS.forEach((season) => {
    const state = scene(season, CLOUDY);
    [Habitat.LAKE, Habitat.RIVER, Habitat.SEA, Habitat.GROTTO].forEach((habitat) =>
      assert.ok(listActiveFish(habitat, readMoment(state)).some((itemId) => itemId in FOODS)),
    );
  });
});

test('o peixe do inverno e o peixe da chuva só aparecem na hora deles', () => {
  const lakeIn = (season, weather) => listActiveFish(Habitat.LAKE, readMoment(scene(season, weather)));
  assert.ok(lakeIn(WINTER, SNOW).includes(ItemId.FROST_FISH));
  assert.equal(lakeIn(SUMMER, SUNNY).includes(ItemId.FROST_FISH), false);
  assert.ok(lakeIn(SPRING, RAIN).includes(ItemId.DRIZZLE_FISH));
  assert.equal(lakeIn(SPRING, SUNNY).includes(ItemId.DRIZZLE_FISH), false);
  assert.ok(FISH[ItemId.TIDE_SARDINE].seasons.length === 4 && FISH[ItemId.DEW_MINNOW].seasons.length === 4);
});

test('calor dá um pouco mais de sede e frio um pouco mais de fome, só ao ar livre', () => {
  const farm = { location: { regionId: RegionId.FARM, column: 9, row: 15 } };
  const home = { location: { regionId: RegionId.HOME, column: 9, row: 15 } };
  assert.ok(tollOf(scene(SUMMER, SUNNY, 13, farm)).hydration > 1);
  assert.ok(tollOf(scene(WINTER, SNOW, 13, farm)).satiety > 1);
  assert.deepEqual(tollOf(scene(SUMMER, SUNNY, 13, home)), NO_TOLL);
  assert.deepEqual(tollOf(scene(SUMMER, SUNNY, 22, farm)), NO_TOLL);
  assert.deepEqual(tollOf(scene(SPRING, RAIN, 13, farm)), NO_TOLL);
  assert.deepEqual(tollOf(scene(SUMMER, SUNNY, 13)), NO_TOLL);
  SEASONS.forEach((season) =>
    Object.keys(SEASON_WEATHER[season]).forEach((weather) =>
      Object.values(tollOf(scene(season, weather, 13, farm))).forEach((factor) =>
        assert.ok(factor >= 1 && factor <= 1.25),
      ),
    ),
  );
  const snowy = scene(WINTER, SNOW, 13, farm);
  assert.ok(exert(snowy, Effort.TILL).state.stamina < exert(scene(SPRING, SUNNY, 13, farm), Effort.TILL).state.stamina);
});

test('um dia inteiro no pior tempo não derruba ninguém nem tira progresso', () => {
  const farm = { location: { regionId: RegionId.FARM, column: 9, row: 15 } };
  const later = passTime(scene(WINTER, SNOW, 6, farm), 16 * GAME_HOUR);
  assert.ok(later.needs.satiety > 40 && later.needs.hydration > 40 && later.stamina > 60);
  assert.equal(later.economy.balance, 30);
});

test('na chuva e na neve quem fica na praça procura um teto', () => {
  const outings = [[NpcId.BENTO, 10], [NpcId.AMORA, 15.5], [NpcId.TICO, 17.5], [NpcId.CELINA, 13], [NpcId.JASMIM, 18], [NpcId.PINGO, 15]];
  outings.forEach(([npcId, hours]) => {
    assert.equal(isIndoors(placeIn(npcId, scene(SPRING, SUNNY, hours)).regionId), false, npcId);
    assert.equal(isIndoors(placeIn(npcId, scene(SPRING, RAIN, hours)).regionId), true, npcId);
    assert.equal(isIndoors(placeIn(npcId, scene(WINTER, SNOW, hours)).regionId), true, npcId);
  });
  assert.equal(placeIn(NpcId.CORA, scene(SPRING, RAIN, 15)).regionId, RegionId.BEACH);
});

test('cada estação muda um pedaço da rotina', () => {
  assert.equal(placeIn(NpcId.TICO, scene(SUMMER, SUNNY, 18)).regionId, RegionId.BEACH);
  assert.equal(placeIn(NpcId.JASMIM, scene(AUTUMN, SUNNY, 18)).regionId, RegionId.ROAD);
  assert.equal(placeIn(NpcId.CELINA, scene(WINTER, SUNNY, 13)).regionId, RegionId.LIBRARY);
});

test('quando a chuva começa, Bento caminha até o empório, e volta quando ela passa', () => {
  let clock = { day: 2, minutes: atTime(10) };
  let state = scene(SPRING, SUNNY, 10);
  const crowd = createVillagerCrowd({ regionId: RegionId.VILLAGE, clock, habits: () => findHabits(state) });
  const live = (seconds) => {
    const trail = [];
    for (let step = 0; step < seconds * 4; step += 1) {
      clock = advanceClock(clock, toGameTime(250));
      crowd.advance(clock, 250, null);
      const { regionId, x, y } = crowd.routines[NpcId.BENTO];
      trail.push({ regionId, x, y });
    }
    return trail;
  };
  const assertWalked = (trail) =>
    trail.slice(1).forEach((spot, index) => {
      const before = trail[index];
      const isSteady = spot.regionId !== before.regionId || Math.hypot(spot.x - before.x, spot.y - before.y) < 20;
      assert.ok(isSteady, 'ninguém se teletransporta');
    });
  live(5);
  assert.equal(crowd.routines[NpcId.BENTO].regionId, RegionId.VILLAGE);
  state = scene(SPRING, RAIN, 10);
  const inside = live(60);
  assertWalked(inside);
  assert.equal(inside.at(-1).regionId, RegionId.EMPORIUM);
  state = scene(SPRING, SUNNY, 10);
  const back = live(60);
  assertWalked(back);
  assert.equal(back.at(-1).regionId, RegionId.VILLAGE);
});

test('cada morador tem o que dizer de cada estação, da chuva e da neve', () => {
  Object.values(NpcId).forEach((npcId) => {
    assert.equal(SEASON_LINES[npcId].length, 6, npcId);
    const speak = (season, weather, line) => {
      const base = scene(season, weather, 10, { metNpcs: Object.values(NpcId), quests: {} });
      return Array.from({ length: 60 }, (_, index) => {
        const day = base.clock.day + (index % 26);
        const state = { ...base, clock: { day, minutes: atTime(index % 2 ? 9 : 15) } };
        return resolveConversation(state, npcId).text;
      }).includes(SEASON_LINES[npcId][line].text);
    };
    const hasQuest = resolveConversation(scene(SPRING, SUNNY, 10, { metNpcs: [npcId] }), npcId).options[0].label === 'Aceitar missão';
    if (hasQuest) return;
    assert.ok(speak(WINTER, CLOUDY, 3), `${npcId} no inverno`);
    assert.ok(speak(SPRING, RAIN, 4), `${npcId} na chuva`);
  });
});
