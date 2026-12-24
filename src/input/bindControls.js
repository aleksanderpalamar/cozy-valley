export const bindControls = (input, { farming, village }) => {
  input.onUse(() => {
    if (village.isTalking()) {
      village.confirm();
      return;
    }
    const npcId = village.findNearby();
    if (npcId) village.greet(npcId);
    else farming.use();
  });
  input.onSelectSlot((slot) => {
    if (!village.isTalking()) farming.selectSlot(slot);
  });
  input.onConfirm(village.confirm);
  input.onCancel(village.close);
  input.onNavigate(village.navigate);
};
