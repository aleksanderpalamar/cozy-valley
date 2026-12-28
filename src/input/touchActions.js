import { UseKind, useKindOf } from '../domain/consume.js';
import { FishingPhase } from '../domain/fishing.js';
import { InteractionKind } from '../domain/interaction.js';
import { ItemId } from '../domain/items.js';

export const TouchAction = Object.freeze({
  USE: 'use',
  TOOL: 'tool',
  CANCEL: 'cancel',
});

const DEFAULT_VERB = 'Usar';
const USE_VERBS = Object.freeze({ [UseKind.EAT]: 'Comer', [UseKind.DRINK]: 'Beber', [UseKind.DISCARD]: 'Descartar' });
const ITEM_VERBS = Object.freeze({
  [ItemId.HOE]: 'Arar',
  [ItemId.WATERING_CAN]: 'Regar',
  [ItemId.RADISH_SEEDS]: 'Plantar',
  [ItemId.TURNIP_SEEDS]: 'Plantar',
  [ItemId.PUMPKIN_SEEDS]: 'Plantar',
  [ItemId.AXE]: 'Cortar',
  [ItemId.PICKAXE]: 'Quebrar',
  [ItemId.HAMMER]: 'Construir',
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

const nameUse = ({ itemId, isRipe, isOvergrown }) => {
  if (isRipe) return 'Colher';
  if (isOvergrown && itemId === ItemId.HOE) return 'Limpar';
  return USE_VERBS[useKindOf(itemId)] ?? ITEM_VERBS[itemId] ?? DEFAULT_VERB;
};

const describeTool = (action, context) =>
  button(action, nameUse(context), { itemId: context.itemId });

const labelInteraction = ({ kind, label, isRestful, isRefill, isTakeable }) => {
  switch (kind) {
    case InteractionKind.TALK:
      return 'Conversar';
    case InteractionKind.SLEEPER:
      return 'Espiar';
    case InteractionKind.INSPECT:
      return isRestful ? 'Sentar' : 'Examinar';
    case InteractionKind.GATHER:
      return 'Pegar';
    case InteractionKind.ANIMAL:
      return 'Carinho';
    case InteractionKind.BOOKS:
      return 'Ler';
    case InteractionKind.MENU:
      return 'Cardápio';
    case InteractionKind.SIGN:
      return isTakeable ? 'Pegar' : 'Observar';
    case InteractionKind.WATER:
      return isRefill ? 'Encher' : 'Água';
    default:
      return label.match(/^[\p{L}]+/u)?.[0] ?? DEFAULT_VERB;
  }
};

export const describeTouchActions = (context) => {
  const { fishingPhase, isBuilding, preview, interaction, itemId } = context;
  if (fishingPhase !== null) return describeFishing(fishingPhase);
  if (isBuilding) return describeBuilding(preview);
  if (interaction === null) {
    return { primary: describeTool(TouchAction.USE, context), secondary: null };
  }
  return {
    primary: button(TouchAction.USE, labelInteraction(interaction), {
      itemId: interaction.itemId ?? null,
    }),
    secondary: itemId === null ? null : describeTool(TouchAction.TOOL, context),
  };
};
