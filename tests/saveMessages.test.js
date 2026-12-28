import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SaveStatus } from '../src/saves/autosave.js';
import { labelMenu } from '../src/saves/saveMessages.js';

test('com o salvamento em dia, o botão é só Configurações', () => {
  [SaveStatus.READY, SaveStatus.SAVING, SaveStatus.SAVED].forEach((status) =>
    assert.deepEqual(labelMenu(status), { text: 'Configurações', hasProblem: false }),
  );
});

test('quando o progresso não está guardado, o botão Configurações avisa', () => {
  const { OFF, FAILED, CONFLICT, INVALID } = SaveStatus;
  assert.deepEqual(
    [OFF, FAILED, CONFLICT, INVALID].map(labelMenu),
    ['Sem salvar', 'Não salvo', 'Outra aba', 'Não salvo'].map((problem) => ({
      text: `Configurações · ${problem}`,
      hasProblem: true,
    })),
  );
});
