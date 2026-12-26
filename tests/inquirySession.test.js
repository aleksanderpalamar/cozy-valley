import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind } from '../src/domain/interaction.js';
import { EvidenceId } from '../src/domain/inquiry/inquiryIds.js';
import { findInquirySigns } from '../src/domain/inquiry/inquirySigns.js';
import { RegionId } from '../src/domain/regionIds.js';
import { createGameStore } from '../src/gameStore.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { describeEvidence } from '../src/inquiry/describeInquiries.js';
import { createInquirySession } from '../src/inquiry/inquirySession.js';
import { findEntry } from '../src/journal/entries.js';
import { describeInteraction } from '../src/world/describeInteraction.js';

const setUp = () => {
  const store = createGameStore({ ...createGameState(), clock: { day: 3, minutes: 600 } });
  const panels = [];
  const notices = [];
  const session = createInquirySession({
    store,
    presenter: {
      renderPanel: (panel) => panels.push(panel),
      showEvidence: (evidenceId, details) => notices.push(describeEvidence(evidenceId, details)),
    },
  });
  const signOf = (signId, regionId = RegionId.FARM) =>
    findInquirySigns(store.state, regionId).find((sign) => sign.signId === signId);
  return { store, panels, notices, session, signOf };
};

test('pegar o papel mostra a letra do avô, tira do chão e guarda o texto no diário', () => {
  const { store, panels, notices, session, signOf } = setUp();
  const paper = signOf(EvidenceId.FOLDED_NOTE);
  session.observe(paper);
  assert.match(panels.at(-1).text, /seu avô/);
  assert.equal(panels.at(-1).options[0].label, 'Guardar no diário');
  assert.equal(signOf(EvidenceId.FOLDED_NOTE), undefined);
  assert.equal(session.isOpen(), true);
  assert.deepEqual(notices, ['Papel dobrado guardado no diário. Nova investigação: A escrita das pedras']);
  session.confirm();
  assert.equal(session.isOpen(), false);
  assert.equal(findEntry(store.state, `observed:${EvidenceId.FOLDED_NOTE}`).text, paper.text);
});

test('o que só se observa continua no lugar', () => {
  const { panels, session, signOf } = setUp();
  session.observe(signOf(EvidenceId.LOST_CARD));
  assert.equal(panels.at(-1).options[0].label, 'Seguir caminho');
  assert.ok(signOf(EvidenceId.LOST_CARD));
});

test('o convite diz pegar para o papel e observar para o resto', () => {
  const { signOf } = setUp();
  const invite = (signId) => {
    const interaction = { kind: InteractionKind.SIGN, ...signOf(signId) };
    return [describeInteraction(interaction), describeTouchActions({ fishingPhase: null, isBuilding: false, interaction, itemId: null }).primary.label];
  };
  assert.deepEqual(invite(EvidenceId.FOLDED_NOTE), ['Pegar: Papel dobrado', 'Pegar']);
  assert.deepEqual(invite(EvidenceId.LOST_CARD), ['Observar: Cartão fora do caminho', 'Observar']);
});
