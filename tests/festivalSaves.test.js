import assert from 'node:assert/strict';
import { test } from 'node:test';
import { finishWork, keepDraft, visitFestival } from '../src/domain/festival/editions.js';
import { ActivityId, FestivalId } from '../src/domain/festival/festivalIds.js';
import { takeKeepsake } from '../src/domain/festival/keepsakes.js';
import { DanceWay, joinDance } from '../src/domain/festival/dance.js';
import { GAMES } from '../src/domain/minigames/games.js';
import { NpcId } from '../src/domain/npcs.js';
import { restUntil } from '../src/domain/rest.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_VERSION } from '../src/saves/saveMigrations.js';
import { findSaveIssues, isValidSaveData } from '../src/saves/saveSchema.js';
import { festivalDay } from './support/festivalScenario.js';
import { createAdvancedState } from './support/saveFixtures.js';
import { withOldCharacter } from './support/oldCharacter.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const { bouquet, lanterns } = GAMES;

const partying = () => {
  const spring = takeKeepsake(visitFestival(festivalDay(FestivalId.FIRST_FLOWERS))).state;
  const made = finishWork(spring, ActivityId.BOUQUET, bouquet.place(bouquet.start(0), 'rose'));
  const winter = { ...made, clock: festivalDay(FestivalId.LIGHTS, { hour: 18 }).clock };
  const dated = { ...winter, climate: festivalDay(FestivalId.LIGHTS).climate };
  const danced = joinDance(dated, DanceWay.PAIR, NpcId.BENTO);
  return keepDraft(danced, ActivityId.LANTERNS, lanterns.place(lanterns.start(1), 'amber'));
};

test('uma partida da versão 23 ganha festas vazias e mantém todo o resto', () => {
  const { festivals: _festivals, ...old } = captureSaveData(createAdvancedState());
  const codec = createSaveCodec({ version: 23, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(copy(codec.seal({ data: withOldCharacter(old, 23), revision: 4, savedAt: 7 })));
  assert.equal(ok, true);
  assert.equal(save.version, SAVE_VERSION);
  assert.deepEqual(save.data, { ...copy(old), festivals: { editions: {}, draft: null } });
});

test('participação, obra, par e jogo pela metade voltam iguais, inclusive depois de dormir', () => {
  const state = partying();
  const data = copy(captureSaveData(state));
  assert.deepEqual(findSaveIssues(data), []);
  const restored = restoreGameState(data);
  assert.deepEqual(restored.festivals, state.festivals);
  const slept = restUntil(restored, { day: state.clock.day + 1, minutes: 480 });
  assert.deepEqual(slept.festivals, state.festivals);
  assert.equal(takeKeepsake(slept).ok, false);
});

test('registros adulterados são recusados', () => {
  const data = copy(captureSaveData(partying()));
  const { editions, draft } = data.festivals;
  const [[springId, spring]] = Object.entries(editions);
  const withSpring = (changes) => ({ editions: { [springId]: { ...spring, ...changes } }, draft: null });
  [
    null,
    { editions: [], draft: null },
    { editions: { 'carnaval-1': spring }, draft: null },
    { editions: { 'first-flowers-0': spring }, draft: null },
    withSpring({ done: { dance: 'joined' } }),
    withSpring({ done: { bouquet: 'won' } }),
    withSpring({ works: { bouquet: { variant: 0, filled: ['dragon'], cursor: 0 } } }),
    withSpring({ hasKeepsake: 2 }),
    withSpring({ partner: 'bento' }),
    { editions, draft: { ...draft, editionId: springId } },
    { editions, draft: { ...draft, play: null } },
  ].forEach((festivals) => assert.equal(isValidSaveData({ ...data, festivals }), false, JSON.stringify(festivals)));
});
