import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SaveStatus } from '../src/saves/autosave.js';
import { STATUS_LABELS } from '../src/saves/saveMessages.js';

test('com o salvamento em dia, o botão convida a salvar', () => {
  assert.equal(STATUS_LABELS[SaveStatus.READY], 'Salvar');
  assert.equal(STATUS_LABELS[SaveStatus.SAVED], 'Salvar');
});
