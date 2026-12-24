import { InteractionKind } from '../domain/interaction.js';

export const bindControls = (input, { farming, village, gate, findInteraction }) => {
  const interact = () => {
    const interaction = findInteraction();
    switch (interaction?.kind) {
      case InteractionKind.TALK:
        return village.greet(interaction.npcId);
      case InteractionKind.DOOR:
        return gate.leaveTo(interaction.destination);
      default:
        return farming.use();
    }
  };

  input.onUse(() => {
    if (gate.isLeaving()) return;
    if (village.isTalking()) village.confirm();
    else interact();
  });
  input.onSelectSlot((slot) => {
    if (!village.isTalking()) farming.selectSlot(slot);
  });
  input.onConfirm(village.confirm);
  input.onCancel(village.close);
  input.onNavigate(village.navigate);
};
