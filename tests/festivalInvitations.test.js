import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DanceWay } from '../src/domain/festival/dance.js';
import { editionOf, involvementIn } from '../src/domain/festival/editions.js';
import { openFestival } from '../src/domain/festival/festivalClock.js';
import { ActivityId, FestivalId, Involvement } from '../src/domain/festival/festivalIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { joinFestival } from './support/festivalParty.js';

const { LIGHTS } = FestivalId;

test('dança-se na roda, só, em par ou olhando, e sair dela para a música', () => {
  const { session, pick, seen, store } = joinFestival(LIGHTS, { companions: [NpcId.TICO, NpcId.BREU] });
  session.open(ActivityId.DANCE);
  pick(/Aceitar a mão de Tico/);
  assert.deepEqual(seen.dances.at(-1), { way: DanceWay.PAIR, partner: NpcId.TICO, cast: [NpcId.TICO] });
  assert.equal(editionOf(store.state, openFestival(store.state)).partner, NpcId.TICO);
  pick(/meu canto/);
  assert.equal(seen.dances.at(-1).way, DanceWay.ALONE);
  pick(/Entrar na roda/);
  const stops = seen.stops;
  pick(/Descansar/);
  assert.ok(seen.stops > stops);
});

test('recusar é natural dos dois lados e não muda reputação nem laço', () => {
  const { session, pick, seen, store, view, has } = joinFestival(LIGHTS, { companions: [NpcId.TICO, NpcId.BREU] });
  const { story, quests } = store.state;
  session.open(ActivityId.DANCE);
  pick(/Agradecer/);
  assert.equal(seen.dances.at(-1).way, DanceWay.WATCH);
  assert.equal(involvementIn(store.state, ActivityId.DANCE), Involvement.WATCHED);
  session.open(ActivityId.DANCE);
  pick(/Convidar/);
  pick(/Breu/);
  assert.match(view().text, /Eu seguro a luz/);
  assert.equal(has(/Vamos/), false);
  pick(/Tudo bem/);
  assert.equal(store.state.story, story);
  assert.equal(store.state.quests, quests);
});

test('sem ninguém por perto a dança continua aberta', () => {
  const { session, pick, has, seen } = joinFestival(LIGHTS);
  session.open(ActivityId.DANCE);
  assert.equal(has(/Convidar/), false);
  pick(/Entrar na roda/);
  assert.deepEqual(seen.dances.at(-1).cast, []);
});
