import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerScene } from '../src/domain/bonds.js';
import { createGameState } from '../src/domain/gameState.js';
import { Virtue, listScenes } from '../src/domain/lore/scenes.js';
import { NpcId } from '../src/domain/npcs.js';
import { readBonds } from '../src/exploration/notebook.js';
import { describeBond, describeBondChange, describeHearts } from '../src/village/describeBond.js';

const start = { ...createGameState(), metNpcs: [NpcId.CORA] };
const [first, second] = listScenes(NpcId.CORA);

test('os corações mostram a reputação, e a mudança de nível vira aviso', () => {
  assert.equal(describeHearts(start, NpcId.CORA), '♡♡♡');
  const once = answerScene(start, first.id, Virtue.EMPATHY);
  assert.equal(describeBondChange(start, once, NpcId.CORA), null);
  const twice = answerScene(once, second.id, Virtue.LOVE);
  assert.equal(describeBondChange(once, twice, NpcId.CORA), 'Cora ♥♡♡ Boa vizinhança');
  assert.equal(describeBond(twice, NpcId.CORA), '♥♡♡ Boa vizinhança · Boas sementes');
});

test('um tropeço não vira aviso de punição, e o caderno mostra que há um nó', () => {
  const hurt = answerScene(start, first.id, Virtue.HASTE);
  assert.equal(describeBondChange(start, hurt, NpcId.CORA), null);
  const { text } = readBonds(hurt, {});
  assert.match(text, /Carisma: Recém-chegada/);
  assert.match(text, /Cora: ♡♡♡ Rosto conhecido · Um nó para desfazer/);
});
