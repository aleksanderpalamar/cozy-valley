import Phaser from 'phaser';
import { selectedItemOf } from '../domain/selection.js';
import { describeTouchActions } from '../input/touchActions.js';
import { describeInteraction } from '../world/describeInteraction.js';

export const createRegionHud = (scene, { hud, store, gameplay, interactions }) => {
  const { fishing, editor, farming, dialogs } = gameplay;

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    hud.prompt.render(null);
    hud.touchControls.clear();
  });

  const press = () => (dialogs.isOpen() ? dialogs.confirm() : interactions.interact());

  const renderPrompt = (interaction) => {
    const text = fishing.prompt ?? describeInteraction(interaction);
    hud.prompt.render(text && { text, onPress: press });
  };

  const renderTouchControls = (interaction) => {
    const { line } = fishing.session;
    hud.touchControls.showMenu(dialogs.isOpen() && line === null);
    hud.touchControls.render(
      describeTouchActions({
        fishingPhase: line?.phase ?? null,
        isEditing: editor.isOpen(),
        interaction,
        itemId: selectedItemOf(store.state),
        isRipe: farming.isFacingRipe(),
        isOvergrown: farming.isFacingWeed(),
      }),
    );
  };

  return {
    render(interaction) {
      renderPrompt(interaction);
      renderTouchControls(interaction);
    },
  };
};
