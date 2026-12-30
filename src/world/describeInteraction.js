import { InteractionKind } from '../domain/interaction.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeInteraction = (interaction) => {
  switch (interaction?.kind) {
    case InteractionKind.DOOR:
      return interaction.label;
    case InteractionKind.INSPECT:
      return `${interaction.isRestful ? 'Parar um pouco' : 'Examinar'}: ${interaction.label}`;
    case InteractionKind.GATHER:
      return `Pegar: ${ITEM_CATALOG[interaction.itemId].name}`;
    case InteractionKind.FIXTURE:
    case InteractionKind.ANIMAL:
    case InteractionKind.BOOKS:
    case InteractionKind.MENU:
    case InteractionKind.FESTIVAL:
    case InteractionKind.SLEEPER:
    case InteractionKind.SEA:
    case InteractionKind.WILDLIFE:
    case InteractionKind.DROP:
      return interaction.label;
    case InteractionKind.SIGN:
      if (interaction.hostLabel) return `Procurar: ${interaction.hostLabel}`;
      return `${interaction.isTakeable ? 'Pegar' : 'Observar'}: ${interaction.label}`;
    case InteractionKind.WATER:
      return `${interaction.isRefill ? 'Encher o regador' : 'Água'}: ${interaction.label}`;
    default:
      return null;
  }
};
