import { EditorAction } from '../editor/editRequests.js';

export const bindControls = (input, context) => {
  const { farming, dialogs, gate, bag, journal, editor, tools, interact } = context;
  const unlessEditing = (act) => () => {
    if (!editor.isOpen()) act();
  };
  const whenFree = (act) => unlessEditing(() => {
    if (!gate.isLeaving()) act();
  });

  input.onUse(() => {
    if (gate.isLeaving()) return;
    if (editor.isOpen()) editor.perform(EditorAction.CONFIRM);
    else if (dialogs.isOpen()) dialogs.confirm();
    else interact();
  });
  input.onTool(
    whenFree(() => {
      if (!dialogs.isOpen()) tools.use();
    }),
  );
  input.onSelectSlot((slot) => {
    if (!dialogs.isOpen() && !editor.isOpen()) farming.selectSlot(slot);
  });
  input.onConfirm(() => {
    if (editor.isOpen()) editor.perform(EditorAction.CONFIRM);
    else dialogs.confirm();
  });
  input.onCancel(() => {
    if (editor.isOpen()) editor.perform(EditorAction.CANCEL);
    else dialogs.close();
  });
  input.onNavigate(dialogs.navigate);
  input.onTurn(dialogs.turn);
  input.onNextPage(dialogs.nextPage);
  input.onEat(bag.eat);
  input.onEdit(editor.perform);
  input.onJournal(whenFree(journal.toggle));
  input.onBag(whenFree(bag.toggle));
};
