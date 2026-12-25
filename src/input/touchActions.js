import { FishingPhase } from '../domain/fishing.js';
import { isFood } from '../domain/foods.js';
import { InteractionKind } from '../domain/interaction.js';
import { ItemId } from '../domain/items.js';

export const TouchAction = Object.freeze({
  USE: 'use',
  TOOL: 'tool',
  CANCEL: 'cancel',
});

const DEFAULT_VERB = 'Usar';
const FOOD_VERB = 'Comer';
const ITEM_VERBS = Object.freeze({
  [ItemId.HOE]: 'Arar',
  [ItemId.WATERING_CAN]: 'Regar',
  [ItemId.RADISH_SEEDS]: 'Plantar',
  [ItemId.TURNIP_SEEDS]: 'Plantar',
  [ItemId.PUMPKIN_SEEDS]: 'Plantar',
  [ItemId.AXE]: 'Cortar',
  [ItemId.PICKAXE]: 'Quebrar',
  [ItemId.FISHING_ROD]: 'Pescar',
});
const PULLING_PHASES = Object.freeze([FishingPhase.BITE, FishingPhase.REELING]);

const button = (action, label, details = {}) => ({
  action,
  label,
  itemId: null,
  isReady: action !== null,
  isUrgent: false,
  ...details,
});

const describeFishing = (phase) => ({
  primary: PULLING_PHASES.includes(phase)
    ? button(TouchAction.USE, 'Puxar', {
        itemId: ItemId.FISHING_ROD,
        isUrgent: phase === FishingPhase.BITE,
      })
    : button(null, 'Espere', { itemId: ItemId.FISHING_ROD }),
  secondary: button(TouchAction.CANCEL, 'Recolher'),
});

const describeBuilding = (preview) => ({
  primary: button(TouchAction.USE, 'Construir', { isReady: preview?.ok ?? false }),
  secondary: button(TouchAction.CANCEL, 'Desistir'),
});

const nameUse = (itemId, isRipe) => {
  if (isRipe) return 'Colher';
  return isFood(itemId) ? FOOD_VERB : (ITEM_VERBS[itemId] ?? DEFAULT_VERB);
};

const describeTool = (action, itemId, isRipe) =>
  button(action, nameUse(itemId, isRipe), { itemId });

const labelInteraction = ({ kind, label, isRestful }) => {
  switch (kind) {
    case InteractionKind.TALK:
      return 'Conversar';
    case InteractionKind.INSPECT:
      return isRestful ? 'Sentar' : 'Examinar';
    case InteractionKind.GATHER:
      return 'Pegar';
    case InteractionKind.ANIMAL:
      return 'Carinho';
    default:
      return label.match(/^[\p{L}]+/u)?.[0] ?? DEFAULT_VERB;
  }
};

export const describeTouchActions = (context) => {
  const { fishingPhase, isBuilding, preview, interaction, itemId, isRipe } = context;
  if (fishingPhase !== null) return describeFishing(fishingPhase);
  if (isBuilding) return describeBuilding(preview);
  if (interaction === null) {
    return { primary: describeTool(TouchAction.USE, itemId, isRipe), secondary: null };
  }
  return {
    primary: button(TouchAction.USE, labelInteraction(interaction), {
      itemId: interaction.itemId ?? null,
    }),
    secondary: itemId === null ? null : describeTool(TouchAction.TOOL, itemId, isRipe),
  };
};
