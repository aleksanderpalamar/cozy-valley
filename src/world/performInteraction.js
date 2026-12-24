import { InteractionKind } from '../domain/interaction.js';

export const performInteraction = (interaction, { farming, village, exploration, gate }) => {
  switch (interaction?.kind) {
    case InteractionKind.TALK:
      return village.greet(interaction.npcId);
    case InteractionKind.DOOR:
      return gate.leaveTo(interaction.destination);
    case InteractionKind.INSPECT:
      return exploration.inspect(interaction.pointId);
    case InteractionKind.GATHER:
      return exploration.gather(interaction);
    default:
      return farming.use();
  }
};
