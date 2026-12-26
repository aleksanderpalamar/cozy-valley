import Phaser from 'phaser';
import { createJournalSession } from './journalSession.js';

export const createJournalBook = (scene, { store, hud, canOpen, building }) => {
  const session = createJournalSession({ store, render: hud.journal.render });
  const toggle = () => {
    if (building.isActive()) {
      building.cancel();
      return;
    }
    if (session.isOpen()) session.close();
    else if (canOpen()) session.open();
  };
  const keepDraft = () => {
    if (document.hidden) session.keepDraft();
  };

  hud.journal.bind({
    onToggle: toggle,
    onClose: session.close,
    onSection: session.openSection,
    onChoose: session.choose,
    onFilter: session.filter,
    onDraft: session.draft,
    onReference: session.addReference,
    onDrop: session.dropReference,
    onSave: session.saveDraft,
    onDiscard: session.discardDraft,
  });
  document.addEventListener('visibilitychange', keepDraft);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    document.removeEventListener('visibilitychange', keepDraft);
    session.leave();
  });
  return { ...session, toggle };
};
