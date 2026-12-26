import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOOL_DURABILITY } from '../src/domain/durabilityConfig.js';
import { createTool } from '../src/domain/durability.js';
import { WearEvent } from '../src/domain/toolUse.js';
import { ItemId } from '../src/domain/items.js';
import { describeSlot } from '../src/hud/slotText.js';
import { describeCondition, describeWear } from '../src/tools/toolMessages.js';

const TOOLS = Object.keys(TOOL_DURABILITY);
const axe = (durability) => ({ ...createTool(ItemId.AXE), toolId: 't1', durability });

test('cada ferramenta avisa o desgaste e a despedida sem culpar ninguém', () => {
  TOOLS.forEach((itemId) => {
    const low = describeWear({ itemId, durability: 12, event: WearEvent.LOW });
    const broken = describeWear({ itemId, durability: 0, event: WearEvent.BROKEN });
    assert.match(low, /12 usos/);
    assert.match(broken, /fim da vida útil/);
    assert.ok(broken.length <= 110, broken);
    [low, broken].forEach((text) => assert.doesNotMatch(text, /culpa|descuid|deveria/i));
  });
  assert.equal(describeWear({ itemId: ItemId.AXE, durability: 50, event: null }), null);
  assert.equal(describeWear(null), null);
});

test('a descrição traz os números e o estado em palavras', () => {
  assert.match(describeCondition(axe(150)), /150\/150 · bem conservad/);
  assert.match(describeCondition(axe(60)), /60\/150 · desgastad/);
  assert.match(describeCondition(axe(9)), /9\/150 · perto de quebrar/);
  assert.equal(describeCondition({ itemId: ItemId.WOOD, quantity: 2 }), null);
  assert.equal(describeSlot(axe(9)), 'Machado: 9/150 · perto de quebrar');
  assert.equal(describeSlot({ itemId: ItemId.WOOD, quantity: 2 }), 'Madeira: 2');
  const can = { ...createTool(ItemId.WATERING_CAN), toolId: 't2', water: 12 };
  assert.equal(describeSlot(can), 'Regador: água 12/20 · 300/300 · bem conservado');
  assert.equal(describeSlot(null), 'Espaço vazio');
});
