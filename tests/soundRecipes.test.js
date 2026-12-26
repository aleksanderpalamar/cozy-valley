import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LayerKind, endOf } from '../src/audio/valley/soundLayers.js';
import { recipeOf } from '../src/audio/valley/recipes/recipeBook.js';
import { Priority } from '../src/audio/valley/voiceLimit.js';
import { NatureCall, SoundCue } from '../src/domain/soundscape/soundCues.js';

const CUES = [...Object.values(SoundCue), ...Object.values(NatureCall)];
const LOUDEST = 0.56;
const HIGHEST_TONE = 4500;
const LONGEST_EFFECT = 1.2;
const LONGEST_TOLL = 5;
const limitOf = (cue) => (cue === SoundCue.BELL ? LONGEST_TOLL : LONGEST_EFFECT);

test('todo som tem receita, com limites confortáveis de volume, altura e duração', () => {
  CUES.forEach((cue) => {
    const { priority, compose } = recipeOf(cue);
    assert.ok(Object.values(Priority).includes(priority), cue);
    [0, 0.37, 0.999].forEach((draw) => {
      const layers = compose(() => draw);
      assert.ok(layers.length > 0 && layers.length <= 24, cue);
      layers.forEach((layer) => {
        assert.ok(layer.gain > 0 && layer.gain <= LOUDEST, `${cue}: ${layer.gain}`);
        assert.ok(layer.delay >= 0 && layer.seconds > 0, cue);
        if (layer.kind === LayerKind.NOTE) return;
        assert.ok(layer.attack < layer.seconds, cue);
        assert.ok(layer.from > 20 && layer.to > 20, cue);
        if (layer.kind === LayerKind.TONE) assert.ok(Math.max(layer.from, layer.to) <= HIGHEST_TONE, cue);
      });
      if (Object.values(SoundCue).includes(cue)) {
        assert.ok(Math.max(...layers.map(endOf)) <= limitOf(cue), cue);
      }
    });
  });
});

test('passos e cantos mudam a cada vez', () => {
  [SoundCue.STEP_GRASS, SoundCue.STEP_WOOD, NatureCall.SONGBIRD, NatureCall.DRIP].forEach((cue) => {
    const { compose } = recipeOf(cue);
    assert.notDeepEqual(compose(() => 0.1), compose(() => 0.8), cue);
  });
});

test('o trovão chega devagar, sem susto', () => {
  recipeOf(NatureCall.THUNDER)
    .compose(() => 0.5)
    .forEach(({ attack }) => assert.ok(attack >= 0.4));
});
