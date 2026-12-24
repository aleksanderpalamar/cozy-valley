import { InteractionKind } from '../domain/interaction.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeInteraction = (interaction) => {
  switch (interaction?.kind) {
    case InteractionKind.DOOR:
      return interaction.label;
    case InteractionKind.INSPECT:
      return `Examinar: ${interaction.label}`;
    case InteractionKind.GATHER:
      return `Pegar: ${ITEM_CATALOG[interaction.itemId].name}`;
    default:
      return null;
  }
};
