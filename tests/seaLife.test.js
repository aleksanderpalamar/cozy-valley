import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ItemId } from '../src/domain/items.js';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { Behavior } from '../src/domain/sea/fauna/behaviors.js';
import { Mood, createGroup, moveGroup } from '../src/domain/sea/fauna/animals.js';
import { energyOf } from '../src/domain/sea/fauna/daily.js';
import { isOpen } from '../src/domain/sea/fauna/steering.js';
import { SEA_LIFE, listLife } from '../src/domain/sea/seaLife.js';
import { countSightings, isSighted, observe } from '../src/domain/sea/sightings.js';
import { FLORA, SpeciesId } from '../src/domain/sea/speciesIds.js';
import { SPECIES } from '../src/sea/speciesCatalog.js';
import { ANIMAL_SPECIES } from '../src/sea/art/animalSheet.js';
import { createRandom } from './support/randomPlay.js';

const groups = Object.entries(SEA_LIFE).flatMap(([regionId, list]) => list.map((group) => ({ regionId, group })));
const run = (school, map, { seconds, diver = null, random }) => {
  for (let time = 0; time < seconds; time += 0.1) moveGroup(school, { map, diver, energy: 1, seconds: 0.1, random });
};
const isSchool = ({ group }) => group.behavior === Behavior.SCHOOL;

test('toda espécie tem ficha, desenho ou planta, e aparece em algum lugar', () => {
  const plants = Object.values(FLORA);
  const animals = new Set(groups.map(({ group }) => group.speciesId));
  Object.values(SpeciesId).forEach((speciesId) => {
    assert.ok(SPECIES[speciesId].name && SPECIES[speciesId].text, speciesId);
    assert.ok(plants.includes(speciesId) !== animals.has(speciesId), speciesId);
  });
  assert.deepEqual([...animals].sort(), [...ANIMAL_SPECIES].sort());
  const planted = new Set(Object.values(RegionId).flatMap((id) => regionMapOf(id).props.map(({ type }) => FLORA[type])));
  plants.forEach((speciesId) => assert.ok(planted.has(speciesId), speciesId));
});

test('nenhum bicho do mar vira item, criação ou missão de coleta', () => {
  const items = Object.values(ItemId);
  Object.values(SpeciesId).forEach((speciesId) => assert.ok(!items.includes(speciesId), speciesId));
});

test('cada fundo tem a sua mistura de bichos, com limite de quantidade', () => {
  const casts = Object.entries(SEA_LIFE).map(([regionId, list]) => {
    assert.ok(list.reduce((sum, { count }) => sum + count, 0) <= 50, regionId);
    return [...new Set(list.map(({ speciesId }) => speciesId))].sort().join();
  });
  assert.equal(new Set(casts).size, casts.length);
  assert.deepEqual(listLife(RegionId.FARM), []);
});

test('os bichos ficam sempre na água livre, mesmo depois de muito tempo', () => {
  const random = createRandom(5);
  groups.forEach(({ regionId, group }) => {
    const map = regionMapOf(regionId);
    const school = createGroup(group, map, random);
    run(school, map, { seconds: 40, random });
    school.animals.forEach((animal) => assert.ok(isOpen(map, animal), `${regionId} ${group.speciesId}`));
  });
});

test('o cardume anda junto', () => {
  const random = createRandom(9);
  groups.filter(isSchool).forEach(({ regionId, group }) => {
    const map = regionMapOf(regionId);
    const school = createGroup(group, map, random);
    run(school, map, { seconds: 30, random });
    const [leader, ...others] = school.animals;
    const near = others.filter(({ x, y }) => Math.hypot(x - leader.x, y - leader.y) < 130);
    assert.ok(near.length >= others.length * 0.7, `${regionId} ${group.speciesId} ${near.length}/${others.length}`);
  });
});

test('peixe foge de quem chega nadando, polvo se esconde, e quem fica parado não assusta', () => {
  const random = createRandom(3);
  const meet = ({ regionId, group }, isMoving) => {
    const map = regionMapOf(regionId);
    const school = createGroup(group, map, random);
    const [first] = school.animals;
    moveGroup(school, { map, diver: { x: first.x + 6, y: first.y, isMoving }, energy: 1, seconds: 0.1, random });
    return first.mood;
  };
  const octopus = groups.find(({ group }) => group.speciesId === SpeciesId.OCTOPUS);
  const school = groups.find(isSchool);
  assert.equal(meet(school, true), Mood.FLEE);
  assert.equal(meet(octopus, true), Mood.HIDE);
  assert.notEqual(meet(school, false), Mood.FLEE);
});

test('de noite, uns descansam e outros saem', () => {
  const [day, night] = [{ day: 1, minutes: 720 }, { day: 1, minutes: 1380 }];
  assert.ok(energyOf(SpeciesId.PARROTFISH, day) > energyOf(SpeciesId.PARROTFISH, night));
  assert.ok(energyOf(SpeciesId.OCTOPUS, day) < energyOf(SpeciesId.OCTOPUS, night));
  assert.equal(energyOf(SpeciesId.COMB_JELLY, day), energyOf(SpeciesId.COMB_JELLY, night));
});

test('observar anota uma vez só', () => {
  const first = observe(createGameState(), SpeciesId.OCTOPUS);
  assert.ok(first.isNew && isSighted(first.state, SpeciesId.OCTOPUS));
  const again = observe(first.state, SpeciesId.OCTOPUS);
  assert.deepEqual([again.isNew, again.state], [false, first.state]);
  assert.deepEqual(countSightings(first.state), { seen: 1, total: Object.keys(SpeciesId).length });
});
