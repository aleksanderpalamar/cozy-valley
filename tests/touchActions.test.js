import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FishingPhase } from '../src/domain/fishing.js';
import { InteractionKind } from '../src/domain/interaction.js';
import { ItemId } from '../src/domain/items.js';
import { TouchAction, describeTouchActions } from '../src/input/touchActions.js';

const describe = (context) =>
  describeTouchActions({
    fishingPhase: null,
    preview: null,
    isBuilding: false,
    interaction: null,
    itemId: null,
    isRipe: false,
    ...context,
  });

test('sem nada por perto, o botão principal usa o item da mão', () => {
  const labels = [
    [ItemId.HOE, 'Arar'],
    [ItemId.WATERING_CAN, 'Regar'],
    [ItemId.TURNIP_SEEDS, 'Plantar'],
    [ItemId.AXE, 'Cortar'],
    [ItemId.PICKAXE, 'Quebrar'],
    [ItemId.FISHING_ROD, 'Pescar'],
    [ItemId.TURNIP, 'Comer'],
    [ItemId.CANTEEN, 'Beber'],
    [ItemId.SHELL, 'Usar'],
    [null, 'Usar'],
  ];
  labels.forEach(([itemId, label]) => {
    const { primary, secondary } = describe({ itemId });
    assert.equal(primary.label, label);
    assert.equal(primary.action, TouchAction.USE);
    assert.equal(secondary, null);
  });
  assert.equal(describe({ itemId: ItemId.HOE, isRipe: true }).primary.label, 'Colher');
  assert.equal(describe({ itemId: ItemId.HOE, isOvergrown: true }).primary.label, 'Limpar');
  assert.equal(describe({ itemId: ItemId.AXE, isOvergrown: true }).primary.label, 'Cortar');
});

test('perto de algo, a interação é a principal e a ferramenta continua à mão', () => {
  const door = { kind: InteractionKind.DOOR, label: 'Entrar: Cantina' };
  const { primary, secondary } = describe({ interaction: door, itemId: ItemId.AXE });
  assert.equal(primary.label, 'Entrar');
  assert.equal(secondary.action, TouchAction.TOOL);
  assert.equal(secondary.label, 'Cortar');

  const labelOf = (interaction) => describe({ interaction }).primary.label;
  assert.equal(labelOf({ kind: InteractionKind.TALK }), 'Conversar');
  assert.equal(labelOf({ kind: InteractionKind.WATER, label: 'Poço da vila' }), 'Água');
  assert.equal(labelOf({ kind: InteractionKind.INSPECT, label: 'Mural' }), 'Examinar');
  assert.equal(
    labelOf({ kind: InteractionKind.INSPECT, label: 'Tronco na areia', isRestful: true }),
    'Sentar',
  );
  assert.equal(labelOf({ kind: InteractionKind.GATHER, itemId: ItemId.SHELL }), 'Pegar');
  assert.equal(labelOf({ kind: InteractionKind.FIXTURE, label: 'Abrir o baú' }), 'Abrir');
  assert.equal(labelOf({ kind: InteractionKind.ANIMAL, label: 'Fazer carinho: Pipoca' }), 'Carinho');
});

test('na pesca, o botão só puxa quando há peixe e dá para recolher a linha', () => {
  const waiting = describe({ fishingPhase: FishingPhase.WAITING });
  assert.equal(waiting.primary.action, null);
  assert.equal(waiting.secondary.action, TouchAction.CANCEL);

  const bite = describe({ fishingPhase: FishingPhase.BITE });
  assert.equal(bite.primary.action, TouchAction.USE);
  assert.equal(bite.primary.isUrgent, true);
  assert.equal(describe({ fishingPhase: FishingPhase.REELING }).primary.isUrgent, false);
});

test('na construção, dá para confirmar ou desistir, com aviso de lugar ruim', () => {
  const good = describe({ isBuilding: true, preview: { ok: true } });
  const bad = describe({ isBuilding: true, preview: { ok: false } });
  assert.equal(good.primary.label, 'Construir');
  assert.equal(good.primary.isReady, true);
  assert.equal(bad.primary.isReady, false);
  assert.equal(bad.secondary.action, TouchAction.CANCEL);
});
