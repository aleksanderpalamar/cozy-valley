export const bindControls = (input, context) => {
  const { farming, dialogs, gate, bag, journal, building, tools, interact } = context;
  input.onUse(() => {
    if (gate.isLeaving()) return;
    if (dialogs.isOpen()) dialogs.confirm();
    else interact();
  });
  input.onTool(() => {
    if (!gate.isLeaving() && !dialogs.isOpen() && !building.isActive()) tools.use();
  });
  input.onSelectSlot((slot) => {
    if (!dialogs.isOpen()) farming.selectSlot(slot);
  });
  input.onConfirm(dialogs.confirm);
  input.onCancel(() => (dialogs.isOpen() ? dialogs.close() : building.cancel()));
  input.onNavigate(dialogs.navigate);
  input.onTurn(dialogs.turn);
  input.onNextPage(dialogs.nextPage);
  input.onEat(bag.eat);
  input.onJournal(() => {
    if (!gate.isLeaving()) journal.toggle();
  });
  input.onBag(() => {
    if (!gate.isLeaving()) bag.toggle();
  });
};
