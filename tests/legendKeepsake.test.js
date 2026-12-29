import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { ClueId, EncounterId } from '../src/domain/legends/legendIds.js';
import { SignKind } from '../src/domain/legends/signs.js';
import { ENCOUNTERS } from '../src/domain/lore/legends/encounters.js';
import { createLegendSession } from '../src/legends/legendSession.js';

const meet = (encounterId) => {
  const panels = [];
  const clues = [];
  const store = {
    state: createGameState(),
    update(state) {
      this.state = state;
    },
  };
  const presenter = { renderPanel: (panel) => panels.push(panel), showClue: (clueId) => clues.push(clueId) };
  const session = createLegendSession({ store, presenter });
  const { label, text } = ENCOUNTERS[encounterId];
  session.observe({ signKind: SignKind.ENCOUNTER, signId: encounterId, label, text });
  session.choose(0);
  const labels = panels.findLast((panel) => panel?.options)?.options.map((option) => option.label);
  return { labels, clues, state: store.state };
};

test('o pinhão riscado se olha de perto, e só as folhas do avô se leem', () => {
  const forest = meet(EncounterId.ROOT_KNOCKS);
  assert.deepEqual(forest.labels, ['Olhar de perto', 'Guardar com cuidado']);
  assert.deepEqual(forest.clues, [ClueId.SCORED_SEED]);
  assert.ok(forest.state.folklore.encounters[EncounterId.ROOT_KNOCKS]);
  assert.deepEqual(meet(EncounterId.WHIRLWIND).labels, ['Ler a folha', 'Guardar a folha']);
});
