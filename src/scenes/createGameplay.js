import { createBag } from '../bag/createBag.js';
import { createBuilding } from '../building/createBuilding.js';
import { createEating } from '../eating/createEating.js';
import { createExploration } from '../exploration/createExploration.js';
import { createFarming } from '../farming/createFarming.js';
import { createFishing } from '../fishing/createFishing.js';
import { createHarvesting } from '../harvesting/createHarvesting.js';
import { createHomestead } from '../homestead/createHomestead.js';
import { createDialogs } from '../hud/dialogs.js';
import { createRest } from '../rest/createRest.js';
import { createFatigueNotices } from '../stamina/fatigueNotices.js';
import { createVillage } from '../village/createVillage.js';
import { createDoorsView } from '../world/doorsView.js';

const createTools = (handlers) => ({
  use: () => handlers.some((handler) => handler.use()),
});

export const createGameplay = (scene, context) => {
  const { hud, gate } = context;
  let dialogs = null;
  const isBusy = () => gate.isLeaving() || (dialogs?.isOpen() ?? false);

  const farming = createFarming(scene, { ...context, hotbar: hud.hotbar });
  const village = createVillage(scene, { ...context, isBusy });
  const exploration = createExploration(scene, context);
  const harvesting = createHarvesting(scene, context);
  const eating = createEating(scene, { ...context, farming });
  const fishing = createFishing(scene, context);
  const building = createBuilding(scene, context);
  const bag = createBag(scene, {
    ...context,
    canOpen: () => !isBusy(),
    building,
    onBuild(kind) {
      context.announcer.clear();
      building.start(kind);
    },
  });
  const rest = createRest(scene, context);
  const homestead = createHomestead(scene, { ...context, bag, rest });
  const doors = createDoorsView(scene, context);
  dialogs = createDialogs([village.session, exploration.session, bag, rest, fishing.session]);
  hud.panel.onChoose(dialogs.choose);
  const fatigue = createFatigueNotices({ ...context, isBusy });

  return {
    farming,
    village,
    exploration,
    fishing,
    building,
    bag,
    homestead,
    doors,
    dialogs,
    fatigue,
    gate,
    isBusy,
    tools: createTools([fishing, harvesting, eating, farming]),
  };
};
