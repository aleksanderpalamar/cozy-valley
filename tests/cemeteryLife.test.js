import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANCESTORS, AncestorId } from '../src/domain/cemetery/ancestors.js';
import { ageIn } from '../src/domain/cemetery/fountainYears.js';
import { CEMETERY_VISITS } from '../src/domain/cemetery/visits.js';
import { createGameState } from '../src/domain/gameState.js';
import { findHabits } from '../src/domain/habits.js';
import { hasEvidence } from '../src/domain/inquiry/casework.js';
import { noteEvidence } from '../src/domain/inquiry/inquiry.js';
import { CaseId, EvidenceId, PuzzleId } from '../src/domain/inquiry/inquiryIds.js';
import { CASES, PUZZLES } from '../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { placeNpc } from '../src/domain/npcDay.js';
import { NpcId } from '../src/domain/npcs.js';
import { MEMORY_POINTS } from '../src/domain/lore/cemetery/memoryPoints.js';
import { learnFacts } from '../src/domain/exploration.js';
import { FactId } from '../src/domain/lore/facts.js';
import { RegionId } from '../src/domain/regionIds.js';
import { BLOCKS_PER_DAY, Weather } from '../src/domain/climate/weatherConfig.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { finishCase } from './support/inquiryScenario.js';

const { CHAIR, BANKS } = CaseId;
const state = createGameState();
const onDay = (from, day, weather = Weather.SUNNY) => {
  const skyOf = (date) => ({ day: date, blocks: Array.from({ length: BLOCKS_PER_DAY }, () => ({ weather, intensity: 0.5 })) });
  const climate = { ...from.climate, today: skyOf(day), tomorrow: skyOf(day + 1) };
  return { ...from, clock: { ...from.clock, day }, climate };
};
const visitorsOn = (from, day, weather) => {
  const active = findHabits(onDay(from, day, weather));
  return CEMETERY_VISITS.filter((visit) => active.includes(visit)).map(({ npcId }) => npcId);
};

test('ler uma pedra vira pista uma vez só, antes ou depois de o caso começar', () => {
  assert.equal(hasEvidence(state, EvidenceId.MIDWIFE_STONE), false);
  const read = learnFacts(state, [FactId.MIDWIFE]);
  assert.ok(hasEvidence(read, EvidenceId.MIDWIFE_STONE));
  assert.deepEqual(learnFacts(read, [FactId.MIDWIFE]).exploration.facts, read.exploration.facts);
  const started = noteEvidence(read, EvidenceId.TWIG_CHAIRS);
  assert.ok(Object.hasOwn(started.inquiry.started, CHAIR));
  assert.equal(noteEvidence(started, EvidenceId.TWIG_CHAIRS), started);
  assert.equal(noteEvidence(started, EvidenceId.MIDWIFE_STONE), started);
});

test('datas e idades das investigações vêm das mesmas vidas do catálogo', () => {
  const { MIDWIFE_AGE } = PuzzleId;
  assert.deepEqual(PUZZLES[MIDWIFE_AGE].accepts, [ageIn(ANCESTORS[AncestorId.ROSALINA], 41)]);
  const lives = {
    [EvidenceId.MIDWIFE_STONE]: AncestorId.ROSALINA,
    [EvidenceId.WOODWORKER_STONE]: AncestorId.ANACLETO,
    [EvidenceId.MARKET_STONE]: AncestorId.ZEFERINO,
    [EvidenceId.BOAT_STONE]: AncestorId.DAMIANA,
  };
  Object.entries(lives).forEach(([evidenceId, ancestorId]) => {
    const { name, lastYear } = ANCESTORS[ancestorId];
    assert.ok(EVIDENCE[evidenceId].text.includes(name), evidenceId);
    assert.ok(EVIDENCE[evidenceId].text.includes(`Ano ${lastYear}`), evidenceId);
  });
  assert.doesNotMatch(PUZZLES[MIDWIFE_AGE].hints.join(' '), /57/);
});

test('cada caso cruza cemitério, registros e moradores', () => {
  [CHAIR, BANKS].forEach((caseId) => {
    const own = Object.values(EVIDENCE).filter((entry) => entry.caseId === caseId);
    assert.ok(own.filter(({ regionId }) => regionId === RegionId.CEMETERY).length >= 3, caseId);
    assert.ok(own.some(({ regionId }) => regionId === RegionId.LIBRARY), caseId);
    assert.ok(own.filter(({ npcId }) => npcId).length >= 2, caseId);
    assert.ok(own.some(({ lessonId }) => lessonId), caseId);
  });
});

test('as pedras continuam legíveis depois do fim de cada caso', () => {
  const labels = Object.values(MEMORY_POINTS).map(({ label }) => label);
  ['Pedra de Rosalina', 'Pedra de Anacleto', 'Pedra de Zeferino', 'Pedra de Damiana', 'Cadeira de pedra', 'Banco gasto nas pontas'].forEach(
    (label) => assert.ok(labels.includes(label), label),
  );
});

test('moradores visitam em dias diferentes, e ninguém é obrigado a ir', () => {
  assert.deepEqual(findHabits(state), []);
  const visitors = new Set(Array.from({ length: 60 }, (_, day) => visitorsOn(state, day + 1)).flat());
  assert.ok(visitors.has(NpcId.JASMIM) && visitors.has(NpcId.AMORA) && visitors.has(NpcId.CORA));
  Array.from({ length: 20 }, (_, day) => assert.deepEqual(visitorsOn(state, day + 1, Weather.RAIN), []));
  [NpcId.TICO, NpcId.PINGO, NpcId.BENTO].forEach((npcId) => assert.ok(!visitors.has(npcId), npcId));
});

test('juntar as duas famílias leva Bento e Cora ao mesmo banco', () => {
  const on = (endingId) => onDay(finishCase(state, BANKS, endingId), 6);
  const at19 = { day: 6, minutes: atTime(19) };
  const [bento, cora] = [NpcId.BENTO, NpcId.CORA].map((npcId) => placeNpc(npcId, at19, findHabits(on('together'))));
  assert.deepEqual([bento.regionId, cora.regionId], [RegionId.CEMETERY, RegionId.CEMETERY]);
  assert.notEqual(placeNpc(NpcId.BENTO, at19, findHabits(on('blame'))).regionId, RegionId.CEMETERY);
});

test('os dois casos têm quatro perguntas, três finais e um tropeço que se conserta', () => {
  [CHAIR, BANKS].forEach((caseId) => {
    const { puzzles, endings } = CASES[caseId];
    assert.equal(Object.keys(puzzles).length, 4);
    assert.equal(Object.values(endings).filter(({ strain }) => strain).length, 1);
    Object.keys(endings).forEach((endingId) => assert.ok(finishCase(state, caseId, endingId).inquiry.endings[caseId]));
  });
});

test('o formato novo aceita uma partida anterior sem mudar nada nela', () => {
  const before = captureSaveData(state);
  assert.deepEqual(SAVE_MIGRATIONS[22](before), before);
});
