import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDoors, resolveTripArrival } from '../src/domain/doors.js';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { isAtHome, placeNpc } from '../src/domain/npcDay.js';
import { NpcId } from '../src/domain/npcs.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { BEDROOM_REGIONS } from '../src/domain/sleep/bedroomRegions.js';
import { listSleepers } from '../src/domain/sleep/sleepers.js';
import { composeSoundscape } from '../src/domain/soundscape/soundscape.js';
import { chooseTrack } from '../src/domain/soundscape/regionalMusic.js';
import { NatureCall } from '../src/domain/soundscape/soundCues.js';
import { Shelter } from '../src/domain/soundscape/surroundings.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { describeSleep, listBedsides } from '../src/sleep/bedsides.js';
import { SLEEPER_SHEET, drawSleepers, sleeperFrames } from '../src/sleep/sleeperSheet.js';
import { createVillagerCrowd } from '../src/village/villagerCrowd.js';

const everyone = Object.values(NpcId);
const at = (...time) => ({ day: 1, minutes: atTime(...time) });
const bedtimeOf = (npcId) => (npcId === NpcId.BREU ? at(8) : at(23, 30));
const asleep = everyone.map((npcId) => placeNpc(npcId, bedtimeOf(npcId)));
const bedrooms = Object.keys(BEDROOM_REGIONS);
const tents = [RegionId.RUINS_TENT, RegionId.CAVE_TENT];
const inside = (regionId) => ({ ...createGameState(), location: { regionId, column: 17, row: 15, facing: 'down' } });

test('cada morador dorme em uma cama só sua, e chega até ela andando', () => {
  const beds = asleep.map((npc) => {
    assert.equal(isAtHome(npc), true, npc.npcId);
    const [sleeper] = listSleepers([npc], npc.regionId);
    assert.equal(sleeper?.npcId, npc.npcId);
    const { column, row } = npc.route[0];
    const { solid } = regionMapOf(npc.regionId);
    assert.equal(solid[row][column], false, npc.npcId);
    const beside = column < sleeper.bed.column ? sleeper.bed.column - 1 : sleeper.bed.column + 2;
    assert.deepEqual([column, row], [beside, sleeper.bed.row], npc.npcId);
    return `${npc.regionId} ${sleeper.bed.column},${sleeper.bed.row}`;
  });
  assert.equal(new Set(beds).size, everyone.length);
});

test('quem dorme aparece na cama, não anda pela região e acorda no horário', () => {
  const regionId = RegionId.LIGHTHOUSE;
  const crowd = createVillagerCrowd({ regionId, clock: at(23, 30) });
  assert.deepEqual(crowd.sleepers.map(({ npcId }) => npcId), [NpcId.CORA, NpcId.PINGO]);
  assert.deepEqual(crowd.villagers, []);
  crowd.advance(at(6, 31), 50, null);
  assert.deepEqual(crowd.sleepers.map(({ npcId }) => npcId), [NpcId.PINGO]);
  assert.deepEqual(createVillagerCrowd({ regionId, clock: at(15) }).sleepers, []);
});

test('ao lado de qualquer cama dá para espiar, mas não para conversar', () => {
  asleep.forEach((npc) => {
    const { x, y, npcId, regionId } = npc;
    const sleepers = listBedsides(listSleepers(asleep, regionId));
    const interaction = resolveInteraction({ x, y }, { sleepers });
    assert.equal(interaction?.kind, InteractionKind.SLEEPER, npcId);
    assert.equal(interaction.npcId, npcId);
    const atTheFoot = { x, y: sleepers.find((one) => one.npcId === npcId).area.bottom + 21 };
    assert.equal(resolveInteraction(atTheFoot, { sleepers })?.npcId, npcId);
  });
  assert.match(describeSleep(NpcId.BENTO), /Bento está dormindo/);
});

test('todo quarto tem cama, e a passagem chega diante da outra nos dois sentidos', () => {
  bedrooms.forEach((regionId) => {
    const map = regionMapOf(regionId);
    assert.equal(map.props.filter(({ type }) => type === Prop.BED).length, 1, regionId);
    const [door, ...others] = findDoors(regionId, map);
    assert.equal(others.length, 0, regionId);
    const fromId = door.destination.regionId;
    const back = findDoors(fromId, regionMapOf(fromId)).find(({ destination }) => destination.regionId === regionId);
    assert.ok(back, regionId);
    const arrival = resolveTripArrival(regionId, map, back.destination);
    assert.deepEqual(arrival, door.arrival);
    [Math.floor(arrival.column), Math.ceil(arrival.column)].forEach((column) =>
      assert.equal(map.solid[arrival.row][column], false, regionId),
    );
  });
});

test('nas tendas fica o som do lugar, sem trilha, e a da gruta não ouve chuva', () => {
  tents.forEach((regionId) => {
    assert.equal(chooseTrack(inside(regionId)), null);
    const { beds } = composeSoundscape(inside(regionId));
    assert.ok(Object.values(beds).some(({ level }) => level > 0.1), regionId);
  });
  const cave = composeSoundscape(inside(RegionId.CAVE_TENT));
  assert.equal(cave.shelter, Shelter.UNDERGROUND);
  const ruins = composeSoundscape(inside(RegionId.RUINS_TENT));
  assert.ok(!ruins.calls.some(({ call }) => call === NatureCall.DRIP));
  assert.equal(REGIONS[RegionId.RUINS_TENT].interior.outsideId, RegionId.RUINS);
});

test('cada morador tem o próprio desenho dormindo, com respiração', () => {
  const drawings = drawSleepers();
  assert.ok(drawings.length <= SLEEPER_SHEET.count);
  const pictures = everyone.map((npcId) => {
    const [first, second] = sleeperFrames(npcId).map((frame) => drawings[frame]);
    assert.notDeepEqual(first.grid.cells, second.grid.cells);
    first.grid.cells.filter((ink) => ink !== null).forEach((ink) => assert.ok(ink in first.palette, `${npcId} ${ink}`));
    return JSON.stringify([first.grid.cells.map((ink) => first.palette[ink] ?? null)]);
  });
  assert.equal(new Set(pictures).size, everyone.length);
});
