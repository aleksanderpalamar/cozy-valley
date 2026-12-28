import assert from 'node:assert/strict';
import { test } from 'node:test';
import { betweenPipelines } from '../src/illumination/gl/betweenPipelines.js';
import { createProgram } from '../src/illumination/gl/programs.js';
import { FAN } from '../src/illumination/gl/shaders.js';
import { Shelter, readMood } from '../src/domain/illumination/moods.js';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';

const at = (hour, weather = 'sunny') => {
  const state = createGameState();
  const block = { weather, intensity: 0.8 };
  const { today } = state.climate;
  return {
    ...state,
    clock: { ...state.clock, minutes: hour * 60 },
    climate: { ...state.climate, today: { ...today, blocks: today.blocks.map(() => block) } },
  };
};

const moodOf = (regionId, shelter, state) => {
  const map = regionMapOf(regionId);
  return readMood({ regionId, map, land: map, state, shelter, shade: [0.5, 0.45, 0.5] });
};

const bright = ({ tint }) => tint.reduce((sum, channel) => sum + channel, 0) / tint.length;

test('na vila os lampiões só ganham força quando escurece, e a noite não fica preta', () => {
  const [day, night] = [12, 22].map((hour) => moodOf(RegionId.VILLAGE, Shelter.OPEN, at(hour)));
  const strongest = ({ lights }) => Math.max(...lights.map(({ strength }) => strength));
  assert.equal(strongest(day), 0);
  assert.ok(strongest(night) > 0.4);
  assert.ok(bright(night) < bright(day) && bright(night) > 0.35);
});

test('a chuva quase apaga as sombras do sol', () => {
  const clear = moodOf(RegionId.FARM, Shelter.OPEN, at(10)).sky.strength;
  const rainy = moodOf(RegionId.FARM, Shelter.OPEN, at(10, 'rain')).sky.strength;
  assert.ok(clear > 0.2 && rainy < clear / 2);
});

test('dentro de casa entra um facho de janela e nenhuma sombra de sol', () => {
  const day = moodOf(RegionId.HOME, Shelter.ROOM, at(10));
  const night = moodOf(RegionId.HOME, Shelter.ROOM, at(23));
  assert.equal(day.sky.strength, 0);
  assert.ok(day.beam.strength > 0 && day.beam.color[0] > day.beam.color[2]);
  assert.ok(night.beam === null || night.beam.color[2] > night.beam.color[0]);
  assert.ok(bright(night) < bright(day));
});

test('na gruta os cristais iluminam a qualquer hora', () => {
  const moods = [12, 23].map((hour) => moodOf(RegionId.CAVE_CRYSTALS, Shelter.CAVE, at(hour)));
  assert.deepEqual(moods[0].tint, moods[1].tint);
  assert.ok(moods[0].lights.length > 0 && moods[0].lights.every(({ strength }) => strength > 0));
});

test('um shader recusado não deixa nada preso na placa de vídeo', () => {
  const alive = new Set();
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    createShader: (type) => {
      const shader = { type };
      alive.add(shader);
      return shader;
    },
    shaderSource: () => {},
    compileShader: () => {},
    getShaderParameter: ({ type }) => type === 1,
    getShaderInfoLog: () => 'erro',
    deleteShader: (shader) => alive.delete(shader),
  };
  assert.throws(() => createProgram(gl, FAN), /recusado/);
  assert.equal(alive.size, 0);
});

test('mexer na placa fora do desenho solta e religa as pipelines do Phaser, mesmo com erro', () => {
  const steps = [];
  const pipelines = { clear: () => steps.push('solta'), rebind: () => steps.push('religa') };
  assert.equal(betweenPipelines({ pipelines }, () => (steps.push('trabalha'), 7)), 7);
  assert.throws(() => betweenPipelines({ pipelines }, () => {
    throw new Error('falha');
  }), /falha/);
  assert.deepEqual(steps, ['solta', 'trabalha', 'religa', 'solta', 'religa']);
});
