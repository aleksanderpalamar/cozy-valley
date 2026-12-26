import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { resolveTripArrival } from '../src/domain/doors.js';
import { isStandable } from '../src/domain/location.js';
import { FACTS } from '../src/domain/lore/facts.js';
import { NpcId } from '../src/domain/npcs.js';
import { PRONOUN_KINDS, PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';
import {
  DEFAULT_DURATION_MS,
  MAX_DURATION_MS,
  MIN_DURATION_MS,
  createTimeline,
  measureTimeline,
} from '../src/domain/prologue/pacing.js';
import { Business, Role, SHOTS, Tone, wateredTile } from '../src/domain/prologue/script.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { Season } from '../src/domain/time/calendar.js';
import { createClock } from '../src/domain/time/clock.js';

const LINES = SHOTS.flatMap(({ lines }) => lines);
const isMemory = ({ tone }) => tone === Tone.SEPIA;
const plain = (text) => text.toLocaleLowerCase('pt-BR');

test('a abertura vai das lembranças em sépia ao presente em cores, sem voltar', () => {
  const tones = SHOTS.map(({ tone }) => tone);
  const order = [Tone.SEPIA, Tone.WARMING, Tone.COLOR];
  assert.deepEqual([...new Set(tones)], order);
  assert.deepEqual([...tones].sort((a, b) => order.indexOf(a) - order.indexOf(b)), tones);
  assert.equal(tones.filter((tone) => tone === Tone.WARMING).length, 1);
});

test('o avô só vive nas lembranças, e a personagem só chega no presente', () => {
  SHOTS.forEach((shot) => {
    const roles = shot.cast.map(({ role }) => role);
    assert.equal(roles.includes(isMemory(shot) ? Role.PROTAGONIST : Role.GRANDFATHER), false, shot.id);
  });
  assert.ok(SHOTS.filter(isMemory).some(({ cast }) => cast.some(({ role }) => role === Role.GRANDFATHER)));
  const last = SHOTS.at(-1);
  assert.equal(last.cast[0].role, Role.PROTAGONIST);
  assert.equal(last.regionId, 'farm');
});

test('depois do último outono o avô não aparece mais, e o presente é primavera', () => {
  const autumn = SHOTS.findIndex(({ season }) => season === Season.AUTUMN);
  assert.ok(autumn > 0);
  const afterwards = SHOTS.slice(autumn + 1);
  assert.ok(afterwards.every(({ cast }) => cast.every(({ role }) => role !== Role.GRANDFATHER)));
  assert.ok(SHOTS.filter((shot) => !isMemory(shot)).every(({ season }) => season === Season.SPRING));
});

test('todo mundo pisa em chão livre, e a câmera fica dentro do mapa', () => {
  SHOTS.forEach(({ id, regionId, cast, camera }) => {
    const map = regionMapOf(regionId);
    cast.forEach(({ path }) =>
      path.forEach((spot) => assert.ok(isStandable(map, spot), `${id} ${spot.column},${spot.row}`)),
    );
    [camera.from, camera.to].forEach(({ column, row }) =>
      assert.ok(column > 0 && column < map.columns && row > 0 && row < map.rows, id),
    );
  });
});

test('a última cena termina onde a pessoa começa a jogar, no mesmo lugar e olhando para o mesmo lado', () => {
  const [{ path, turn }] = SHOTS.at(-1).cast;
  const { facing, ...spawn } = resolveTripArrival('farm', regionMapOf('farm'), {});
  assert.deepEqual(path.at(-1), spawn);
  assert.equal(turn.facing, facing);
  assert.equal(SHOTS.at(-1).minutes, createClock().minutes);
  assert.equal(turn.line, SHOTS.at(-1).lines.length - 1);
});

test('quem rega para diante de uma planta e vira para ela, longe dos próprios pés', () => {
  const watering = SHOTS.flatMap(({ cast, crops }) =>
    cast.filter(({ business }) => business === Business.WATERING).map((actor) => ({ actor, crops })),
  );
  assert.equal(watering.length, 1);
  const [{ actor, crops }] = watering;
  assert.equal(actor.facing, Direction.DOWN);
  assert.ok(actor.restMs > 0);
  actor.path.forEach((spot) => {
    const { column, row } = wateredTile(spot);
    assert.ok(column > spot.column && row > spot.row + 1);
    assert.ok(
      crops.some((crop) => crop.row === row && column >= crop.columns[0] && column <= crop.columns[1]),
      `${column},${row}`,
    );
  });
});

test('os moradores em cena existem no vale', () => {
  const villagers = SHOTS.flatMap(({ cast }) => cast).filter(({ role }) => role === Role.VILLAGER);
  assert.ok(villagers.length >= 3);
  villagers.forEach(({ npcId }) => assert.ok(Object.values(NpcId).includes(npcId)));
});

test('a narração não entrega as descobertas do jogo', () => {
  const text = plain(LINES.join(' '));
  ['vésper', 'badalo', 'sino', 'lumeiro', 'alto-lume', 'gruta', 'nascente', 'caderno', 'ano seco', 'terceiro prato', 'pó cinza', 'combinado', 'praia', 'morreu', 'sêneca'].forEach(
    (secret) => assert.equal(text.includes(secret), false, secret),
  );
  Object.values(FACTS).forEach(({ title, summary }) => {
    assert.equal(text.includes(plain(title)), false, title);
    assert.equal(text.includes(plain(summary)), false, title);
  });
});

test('as falas usam as escolhas da personagem, em qualquer combinação', () => {
  assert.ok(LINES.some((line) => line.includes('{nome}')));
  PRONOUN_KINDS.filter((kind) => kind !== PronounKind.CUSTOM).forEach((kind) => {
    const voice = narratorVoice(createProtagonist({ name: 'Lua', pronouns: createPronouns(kind) }));
    LINES.forEach((line) => assert.doesNotMatch(composeLine(line, voice), /[{}]|undefined/));
  });
  LINES.forEach((line) => assert.ok(line.length <= 110, line));
});

test('a duração pode ser ajustada, sempre entre um e dois minutos', () => {
  const durationOf = (targetMs) => measureTimeline(createTimeline(SHOTS, targetMs));
  const isClose = (value, expected) => assert.ok(Math.abs(value - expected) < 50, `${value} ${expected}`);
  isClose(durationOf(), DEFAULT_DURATION_MS);
  isClose(durationOf(1), MIN_DURATION_MS);
  isClose(durationOf(75_000), 75_000);
  isClose(durationOf(10 ** 9), MAX_DURATION_MS);
  assert.deepEqual([MIN_DURATION_MS, MAX_DURATION_MS], [60_000, 120_000]);
});

test('no ritmo padrão dá para ler cada texto com calma', () => {
  createTimeline(SHOTS).forEach(({ lineMs }, shot) =>
    lineMs.forEach((ms, line) => {
      const speed = SHOTS[shot].lines[line].length / (ms / 1000);
      assert.ok(speed <= 17, `${SHOTS[shot].id} ${speed.toFixed(1)} letras/s`);
    }),
  );
});
