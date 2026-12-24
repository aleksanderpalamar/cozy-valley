export const bindControls = (input, { farming, dialogs, gate, interact }) => {
  input.onUse(() => {
    if (gate.isLeaving()) return;
    if (dialogs.isOpen()) dialogs.confirm();
    else interact();
  });
  input.onSelectSlot((slot) => {
    if (!dialogs.isOpen()) farming.selectSlot(slot);
  });
  input.onConfirm(dialogs.confirm);
  input.onCancel(dialogs.close);
  input.onNavigate(dialogs.navigate);
};
