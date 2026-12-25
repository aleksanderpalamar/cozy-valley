import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Doing } from '../src/domain/agendaBlocks.js';
import { doingOf, findBlockIndex, routeOf } from '../src/domain/npcAgenda.js';
import {
  NpcMode,
  advanceNpc,
  isAtHome,
  isHandingLetter,
  locateNpc,
  placeNpc,
  resumeNpc,
} from '../src/domain/npcDay.js';
import { NPC_AGENDAS } from '../src/domain/npcSchedules.js';
import { NpcId } from '../src/domain/npcs.js';
import { RegionId } from '../src/domain/regions.js';
import { advanceClock, toGameTime } from '../src/domain/time/clock.js';
import { DAY_MINUTES, HOUR_MINUTES, atTime } from '../src/domain/time/timeConfig.js';

const at = (...time) => ({ day: 1, minutes: atTime(...time) });
const free = { isSolid: () => false, visitor: null };
const live = (npc, clock, realMs, frameMs = 50) => {
  let current = npc;
  let now = clock;
  for (let elapsed = 0; elapsed < realMs; elapsed += frameMs) {
    now = advanceClock(now, toGameTime(frameMs));
    current = advanceNpc(current, now, frameMs, free);
  }
  return { npc: current, clock: now };
};
const whereabouts = (hours) =>
  Object.fromEntries(
    Object.values(NpcId).map((npcId) => [npcId, locateNpc(npcId, { routines: {}, clock: at(hours) })]),
  );

test('cada morador tem uma agenda própria, em ordem, com trabalho, descanso e casa', () => {
  assert.deepEqual(Object.keys(NPC_AGENDAS).sort(), Object.values(NpcId).sort());
  const signatures = Object.values(NPC_AGENDAS).map((agenda) =>
    agenda.map(({ startsAt, doing }) => `${startsAt}${doing}`).join(),
  );
  assert.equal(new Set(signatures).size, signatures.length);
  Object.entries(NPC_AGENDAS).forEach(([npcId, agenda]) => {
    const starts = agenda.map(({ startsAt }) => startsAt);
    assert.deepEqual(starts, [...starts].sort((first, second) => first - second), npcId);
    assert.ok(starts.every((minutes) => minutes >= 0 && minutes < DAY_MINUTES), npcId);
    const doings = agenda.map(({ doing }) => doing);
    assert.ok(doings.includes(Doing.WORK) && doings.includes(Doing.HOME), npcId);
    assert.ok(doings.includes(Doing.LEISURE) || doings.includes(Doing.MEAL), npcId);
  });
});

test('antes do primeiro compromisso do dia vale o último da véspera', () => {
  assert.equal(findBlockIndex(NpcId.BENTO, at(3)), NPC_AGENDAS[NpcId.BENTO].length - 1);
});

test('cada hora encontra os moradores no lugar certo', () => {
  const morning = whereabouts(10);
  assert.equal(morning[NpcId.BENTO], RegionId.VILLAGE);
  assert.equal(morning[NpcId.AMORA], RegionId.CANTINA);
  assert.equal(morning[NpcId.CELINA], RegionId.LIBRARY);
  assert.equal(morning[NpcId.JASMIM], RegionId.FLOWER_SHOP);
  assert.equal(morning[NpcId.BREU], null);

  const lateNight = whereabouts(2);
  assert.deepEqual(
    Object.values(NpcId).filter((npcId) => lateNight[npcId] !== null),
    [NpcId.BREU],
  );
});

test('na troca de compromisso o morador vai andando, atravessa regiões e assume o novo posto', () => {
  const start = placeNpc(NpcId.JASMIM, at(5, 59));
  assert.equal(isAtHome(start), true);
  const leaving = live(start, at(5, 59), 5_000);
  assert.equal(leaving.npc.mode, NpcMode.COMMUTING);
  assert.equal(isAtHome(leaving.npc), false);
  assert.equal(doingOf(leaving.npc), Doing.WORK);

  const arrived = live(leaving.npc, leaving.clock, 90_000);
  assert.equal(arrived.npc.mode, NpcMode.SETTLED);
  assert.equal(arrived.npc.regionId, RegionId.BEACH);
});

test('todo deslocamento cabe com folga no compromisso', () => {
  const LONGEST_COMMUTE = 2 * HOUR_MINUTES;
  Object.entries(NPC_AGENDAS).forEach(([npcId, agenda]) =>
    agenda.forEach(({ startsAt }, index) => {
      const clock = { day: 1, minutes: startsAt };
      const next = agenda[(index + 1) % agenda.length];
      const available = (next.startsAt - startsAt + DAY_MINUTES) % DAY_MINUTES;
      let npc = advanceNpc(placeNpc(npcId, { day: 1, minutes: agenda.at(index - 1).startsAt }), clock, 0, free);
      let minutes = 0;
      while (npc.mode === NpcMode.COMMUTING && minutes < LONGEST_COMMUTE) {
        minutes += 1;
        npc = advanceNpc(npc, clock, 1000, free);
      }
      assert.equal(npc.mode, NpcMode.SETTLED, `${npcId} ${index}`);
      assert.ok(minutes < available / 2, `${npcId} ${index}: ${minutes} de ${available}`);
    }),
  );
});

test('uma rotina guardada no meio do caminho continua de onde parou', () => {
  const walking = live(placeNpc(NpcId.BENTO, at(7, 59)), at(7, 59), 6_000);
  const { route, npcId, ...saved } = walking.npc;
  const resumed = resumeNpc(NpcId.BENTO, saved, walking.clock);
  assert.equal(resumed.mode, NpcMode.COMMUTING);
  assert.equal(resumed.x, walking.npc.x);
  assert.equal(live(resumed, walking.clock, 60_000).npc.mode, NpcMode.SETTLED);
});

test('depois de um salto de horário, o morador já está no compromisso da hora', () => {
  const { route, npcId, ...saved } = placeNpc(NpcId.CELINA, at(10));
  assert.equal(resumeNpc(NpcId.CELINA, saved, at(2)).blockIndex, findBlockIndex(NpcId.CELINA, at(2)));
  assert.equal(isAtHome(resumeNpc(NpcId.CELINA, saved, at(2))), true);
  assert.equal(resumeNpc(NpcId.CELINA, { ...saved, y: saved.y + 40 }, at(10)).y, saved.y);
  assert.equal(resumeNpc(NpcId.CELINA, saved, at(12, 40)).blockIndex, saved.blockIndex);
});

test('o carteiro só carrega o aviso de carta durante a entrega', () => {
  const route = routeOf(NpcId.TICO, findBlockIndex(NpcId.TICO, at(10)));
  const stopIndex = route.findIndex(({ isDelivery }) => isDelivery);
  const npc = { ...placeNpc(NpcId.TICO, at(10)), stopIndex, restMs: 500 };
  assert.equal(isHandingLetter(npc), true);
  assert.equal(isHandingLetter({ ...npc, restMs: 0 }), false);
  assert.equal(isHandingLetter(placeNpc(NpcId.AMORA, at(10))), false);
});

test('um salto no relógio coloca o morador no lugar certo, sem viagem atrasada', () => {
  const surroundings = { isSolid: () => false, visitor: null, isEngaged: false };
  const noon = { day: 1, minutes: atTime(10) };
  Object.values(NpcId).forEach((npcId) => {
    const dawn = placeNpc(npcId, { day: 1, minutes: atTime(3) });
    const moved = advanceNpc(dawn, noon, 0, surroundings);
    const expected = placeNpc(npcId, noon);
    if (dawn.blockIndex === expected.blockIndex) return;
    assert.deepEqual([moved.mode, moved.x, moved.y], [NpcMode.SETTLED, expected.x, expected.y], npcId);
  });
});
