import { InteractionKind } from '../domain/interaction.js';

export const performInteraction = (interaction, context) => {
  const { tools, village, exploration, doors, homestead, hydration, reading, dining, legends, festival, sea, drops } = context;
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
      return hydration.open(interaction);
    case InteractionKind.BOOKS:
      return reading.open(interaction);
    case InteractionKind.MENU:
      return dining.open();
    case InteractionKind.SIGN:
      return legends.observe(interaction);
    case InteractionKind.FESTIVAL:
      return festival.open(interaction);
    case InteractionKind.SLEEPER:
      return village.tiptoe(interaction.npcId);
    case InteractionKind.SEA:
      return sea.perform(interaction);
    case InteractionKind.WILDLIFE:
      return sea.observe(interaction);
    case InteractionKind.DROP:
      return drops.take(interaction);
    default:
      return tools.use();
  }
};
