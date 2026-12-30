import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FestiveProp } from '../src/domain/festival/festiveProps.js';
import { AnnexProp } from '../src/domain/home/residences.js';
import { Prop } from '../src/domain/props.js';
import { resolveLook } from '../src/scenes/propLooks.js';

const MEASURES = Object.freeze(['variants', 'columns', 'jitter', 'lift', 'behind']);

test('todo objeto tem medidas válidas, para a cena saber quem fica na frente', () => {
  [Prop, FestiveProp, AnnexProp].flatMap(Object.values).forEach((type) => {
    const look = resolveLook(type);
    MEASURES.forEach((measure) => assert.ok(Number.isFinite(look[measure]), `${type}: ${measure}`));
    assert.equal(typeof look.flat, 'boolean', type);
  });
});
