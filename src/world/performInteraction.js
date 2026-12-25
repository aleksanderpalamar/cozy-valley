import { InteractionKind } from '../domain/interaction.js';

export const performInteraction = (interaction, context) => {
  const { tools, village, exploration, doors, homestead, hydration } = context;
  switch (interaction?.kind) {
    case InteractionKind.TALK:
      return village.greet(interaction.npcId);
    case InteractionKind.DOOR:
      return doors.enter(interaction);
    case InteractionKind.INSPECT:
      return exploration.inspect(interaction.pointId);
    case InteractionKind.GATHER:
      return exploration.gather(interaction);
    case InteractionKind.FIXTURE:
      return homestead.useFixture(interaction);
    case InteractionKind.ANIMAL:
      return homestead.pet(interaction);
    case InteractionKind.WATER:
      return hydration.session.open(interaction);
    default:
      return tools.use();
  }
};
