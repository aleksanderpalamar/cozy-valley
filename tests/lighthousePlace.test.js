import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { findDoors, resolveTripArrival } from '../src/domain/doors.js';
import { createGameState } from '../src/domain/gameState.js';
import { findHabits } from '../src/domain/habits.js';
import { RepairId } from '../src/domain/lighthouse/repairIds.js';
import { kindle } from '../src/domain/lighthouse/repairs.js';
import { describeObstacle } from '../src/domain/lighthouse/stairway.js';
import { LightSource, findOutdoorLights } from '../src/domain/nightLights.js';
import { isAtHome, placeNpc } from '../src/domain/npcDay.js';
import { NpcId } from '../src/domain/npcs.js';
import { findPoints } from '../src/domain/points.js';
import { Prop } from '../src/domain/props.js';
import { LightColor, resolveLights } from '../src/domain/regionLights.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { planTrip } from '../src/domain/routePlanner.js';
import { composeSoundscape } from '../src/domain/soundscape/soundscape.js';
import { chooseTrack } from '../src/domain/soundscape/regionalMusic.js';
import { NatureCall } from '../src/domain/soundscape/soundCues.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';
import { restoreLighthouse } from './support/lighthouseScenario.js';
import { createAdvancedState } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const { BEACH, LIGHTHOUSE, LIGHTHOUSE_WORKS, LANTERN_ROOM } = RegionId;
const FLOORS = [LIGHTHOUSE, LIGHTHOUSE_WORKS, LANTERN_ROOM];
const CLIMB = [[BEACH, LIGHTHOUSE], [LIGHTHOUSE, LIGHTHOUSE_WORKS], [LIGHTHOUSE_WORKS, LANTERN_ROOM]];
const doorTo = (fromId, toId) =>
  findDoors(fromId, regionMapOf(fromId)).find(({ destination }) => destination.regionId === toId);
const lit = kindle(restoreLighthouse(createGameState())).state;
const copy = (value) => JSON.parse(JSON.stringify(value));

test('da praia ao topo e de volta, cada passagem chega diante da outra', () => {
  CLIMB.flatMap(([low, high]) => [[low, high], [high, low]]).forEach(([fromId, toId]) => {
    const door = doorTo(fromId, toId);
    const back = doorTo(toId, fromId);
    assert.ok(door, `${fromId} → ${toId}`);
    const arrival = resolveTripArrival(toId, regionMapOf(toId), door.destination);
    assert.deepEqual(arrival, back.arrival);
    [Math.floor(arrival.column), Math.ceil(arrival.column)].forEach((column) =>
      assert.equal(regionMapOf(toId).solid[arrival.row][column], false, `${toId} ${column},${arrival.row}`),
    );
  });
  assert.equal(doorTo(BEACH, LIGHTHOUSE).arrival.facing, Direction.DOWN);
  assert.match(doorTo(LIGHTHOUSE, LIGHTHOUSE_WORKS).label, /^Subir/);
  assert.match(doorTo(LANTERN_ROOM, LIGHTHOUSE_WORKS).label, /^Descer/);
});

test('a escada quebrada segura só a subida, até ser consertada', () => {
  const broken = createGameState();
  assert.match(describeObstacle(broken, LIGHTHOUSE, LIGHTHOUSE_WORKS), /degraus/);
  assert.equal(describeObstacle(broken, LIGHTHOUSE, BEACH), null);
  assert.equal(describeObstacle(broken, LIGHTHOUSE_WORKS, LIGHTHOUSE), null);
  const climbed = restoreLighthouse(broken, [RepairId.STAIRS]);
  assert.equal(describeObstacle(climbed, LIGHTHOUSE, LIGHTHOUSE_WORKS), null);
});

test('cada ponto do farol pode ser alcançado e fica sobre um objeto do mapa', () => {
  FLOORS.forEach((regionId) => {
    const { props, solid } = regionMapOf(regionId);
    const points = findPoints(regionId);
    assert.ok(points.length >= 1, regionId);
    points.forEach(({ pointId, column, row }) => {
      assert.ok(props.some((prop) => prop.column === column && prop.row === row), pointId);
      assert.equal(solid[row + 1][column], false, pointId);
    });
    assert.ok(REGIONS[regionId].welcome.length > 0);
  });
});

test('o farol brilha azul bem fraco até alguém acender, e aí fica quente e mais forte', () => {
  const glowOf = (state) => resolveLights(regionMapOf(BEACH), state).find(({ type }) => type === Prop.LIGHTHOUSE);
  const before = glowOf(createGameState());
  const after = glowOf(lit);
  assert.equal(before.color, LightColor.DEW);
  assert.equal(after.color, LightColor.FIRE);
  assert.ok(after.radius > before.radius * 2);
  const lamps = findOutdoorLights({ props: [{ type: Prop.LIGHTHOUSE, column: 0, row: 9 }] });
  assert.ok(lamps.every(({ source }) => source === LightSource.WINDOWS));
});

test('dentro do farol não toca a trilha, mas sempre se ouvem mar, vento e madeira', () => {
  FLOORS.forEach((regionId) => {
    const state = { ...createGameState(), location: { regionId, column: 17, row: 15, facing: 'down' } };
    assert.equal(chooseTrack(state), null);
    const { beds, calls } = composeSoundscape(state);
    assert.ok(beds.sea.level >= 0.5, regionId);
    assert.ok(beds.wind.level >= 0.2, regionId);
    assert.ok(calls.some(({ call }) => call === NatureCall.TIMBER_CREAK));
    assert.ok(!calls.some(({ call }) => call === NatureCall.DRIP));
    const turning = composeSoundscape({ ...lit, location: state.location }).calls;
    assert.equal(turning.some(({ call }) => call === NatureCall.GEAR_TICK), regionId !== LIGHTHOUSE);
  });
  const beach = { ...createGameState(), location: { regionId: BEACH, column: 40, row: 20, facing: 'down' } };
  assert.notEqual(chooseTrack(beach), null);
});

test('Cora e Pingo dormem no farol, e Cora sobe ao topo em algumas noites depois da luz', () => {
  [NpcId.CORA, NpcId.PINGO].forEach((npcId) => {
    const npc = placeNpc(npcId, { day: 1, minutes: atTime(23) });
    assert.equal(npc.regionId, LIGHTHOUSE);
    assert.equal(isAtHome(npc), true);
    const { column, row } = npc.route[0];
    assert.equal(regionMapOf(LIGHTHOUSE).solid[row][column], false);
  });
  const visits = (state) =>
    findHabits(state).filter(({ npcId, stops, route }) =>
      npcId === NpcId.CORA && (stops ?? route).some(({ regionId }) => regionId === LANTERN_ROOM));
  const days = [1, 2, 3].map((day) => ({ day, minutes: atTime(19) }));
  assert.equal(days.flatMap((clock) => visits({ ...createGameState(), clock })).length, 0);
  assert.equal(days.flatMap((clock) => visits({ ...lit, clock })).length, 1);
});

test('o caminho da praia ao topo passa pelos três andares, sem atravessar móvel', () => {
  const trip = planTrip({ regionId: BEACH, column: 42, row: 22 }, { regionId: LANTERN_ROOM, column: 14, row: 11 });
  assert.deepEqual([...new Set(trip.map(({ regionId }) => regionId))], [BEACH, ...FLOORS]);
  trip.forEach(({ regionId, column, row }) =>
    assert.equal(regionMapOf(regionId).solid[row][column], false, `${regionId} ${column},${row}`),
  );
});

test('uma partida da versão 24 ganha o farol por consertar e mantém todo o resto', () => {
  const { lighthouse: _lighthouse, ...old } = captureSaveData(createAdvancedState());
  const codec = createSaveCodec({ version: 24, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 24), revision: 4, savedAt: 7 })));
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  assert.deepEqual(save.data, { ...copy(old), lighthouse: { repaired: [] } });
});

test('os consertos voltam iguais, e registros impossíveis são recusados', () => {
  const data = copy(captureSaveData(lit));
  assert.deepEqual(findSaveIssues(data), []);
  assert.deepEqual(restoreGameState(data).lighthouse, lit.lighthouse);
  [null, {}, { repaired: ['teto'] }, { repaired: ['stairs', 'stairs'] }, { repaired: [] }].forEach((lighthouse) =>
    assert.notDeepEqual(findSaveIssues({ ...data, lighthouse }), [], JSON.stringify(lighthouse)),
  );
});
