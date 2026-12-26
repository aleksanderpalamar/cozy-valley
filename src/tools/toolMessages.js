import { Condition, conditionOf, isTool, maxDurabilityOf } from '../domain/durability.js';
import { TOOL_DURABILITY } from '../domain/durabilityConfig.js';
import { ItemId } from '../domain/items.js';
import { WearEvent } from '../domain/toolUse.js';
import { WATERING_CAN_CAPACITY, isWateringCan } from '../domain/wateringCan.js';
import { waterIn } from '../domain/waterContainers.js';

const words = (title, ending, another) => Object.freeze({ title, ending, another });

const TOOL_WORDS = Object.freeze({
  [ItemId.HOE]: words('A enxada', 'a', 'outra'),
  [ItemId.WATERING_CAN]: words('O regador', 'o', 'outro'),
  [ItemId.AXE]: words('O machado', 'o', 'outro'),
  [ItemId.PICKAXE]: words('A picareta', 'a', 'outra'),
  [ItemId.HAMMER]: words('O martelo', 'o', 'outro'),
  [ItemId.FISHING_ROD]: words('A vara de pesca', 'a', 'outra'),
});

const CONDITION_LABELS = Object.freeze({
  [Condition.GOOD]: (ending) => `bem conservad${ending}`,
  [Condition.WORN]: (ending) => `desgastad${ending}`,
  [Condition.LOW]: () => 'perto de quebrar',
});

const describeLow = ({ itemId, durability }) => {
  const { title, ending } = TOOL_WORDS[itemId];
  const uses = Math.ceil(durability / TOOL_DURABILITY[itemId].wear);
  return `${title} está bem gast${ending}: ainda aguenta ${uses} usos.`;
};

const describeBreak = ({ itemId }) => {
  const { title, another } = TOOL_WORDS[itemId];
  return `${title} chegou ao fim da vida útil. Dá para fabricar ou comprar ${another}.`;
};

export const describeWear = (wear) => {
  switch (wear?.event) {
    case WearEvent.LOW:
      return describeLow(wear);
    case WearEvent.BROKEN:
      return describeBreak(wear);
    default:
      return null;
  }
};

export const describeCanWater = (slot) =>
  isWateringCan(slot.itemId) ? `água ${waterIn(slot)}/${WATERING_CAN_CAPACITY}` : null;

export const describeCondition = (slot) => {
  if (!isTool(slot.itemId)) return null;
  const label = CONDITION_LABELS[conditionOf(slot)](TOOL_WORDS[slot.itemId].ending);
  return `${slot.durability}/${maxDurabilityOf(slot.itemId)} · ${label}`;
};
