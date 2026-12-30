import { BagPage } from '../bag/bagSession.js';
import { createBag } from '../bag/createBag.js';
import { createHammerUse } from '../building/hammerUse.js';
import { createDining } from '../dining/createDining.js';
import { createDrops } from '../drops/createDrops.js';
import { createEditor } from '../editor/createEditor.js';
import { createEating } from '../eating/createEating.js';
import { createExploration } from '../exploration/createExploration.js';
import { createFarming } from '../farming/createFarming.js';
import { createFestival } from '../festival/createFestival.js';
import { createFishing } from '../fishing/createFishing.js';
import { createHarvesting } from '../harvesting/createHarvesting.js';
import { createHomestead } from '../homestead/createHomestead.js';
import { createSeats } from '../home/createSeats.js';
import { createDialogs } from '../hud/dialogs.js';
import { createHydration } from '../hydration/createHydration.js';
import { createWaterEffects } from '../hydration/waterEffects.js';
import { createInquiries } from '../inquiry/createInquiries.js';
import { createJournalBook } from '../journal/createJournalBook.js';
import { createLegends } from '../legends/createLegends.js';
import { createReading } from '../library/createReading.js';
import { createCaveGuide } from '../mining/createCaveGuide.js';
import { createRest } from '../rest/createRest.js';
import { createSea } from '../sea/createSea.js';
import { createFatigueNotices } from '../stamina/fatigueNotices.js';
import { createVillage } from '../village/createVillage.js';
import { createDoorsView } from '../world/doorsView.js';

const createTools = (handlers) => ({
  use: () => handlers.some((handler) => handler.use()),
});

export const createGameplay = (scene, context) => {
  const { hud, gate } = context;
  let dialogs = null;
  const isBusy = () => gate.isLeaving() || editor.isOpen() || (dialogs?.isOpen() ?? false);

  const farming = createFarming(scene, { ...context, hotbar: hud.hotbar });
  const village = createVillage(scene, {
    ...context,
    isBusy,
    openDining: (page) => dining.open(page),
  });
  const exploration = createExploration(scene, context);
  const harvesting = createHarvesting(scene, context);
  const effects = createWaterEffects(scene, context.player);
  const eating = createEating(scene, { ...context, farming, effects });
  const hydration = createHydration(scene, { ...context, effects });
  const fishing = createFishing(scene, context);
  const editor = createEditor(scene, {
    ...context,
    openCatalog: () => bag.open(BagPage.BUILD),
    onExpand: context.onHomeGrown,
  });
  const bag = createBag(scene, {
    ...context,
    canOpen: () => !isBusy(),
    onConsume: eating.celebrate,
    onBuild: editor.open,
  });
  const hammer = createHammerUse({
    store: context.store,
    farming,
    openPlans: () => bag.open(BagPage.BUILD),
  });
  const rest = createRest(scene, context);
  const seats = createSeats(scene, context);
  const homestead = createHomestead(scene, { ...context, bag, rest, seats });
  const reading = createReading(scene, context);
  const dining = createDining(scene, { ...context, village });
  const inquiries = createInquiries(scene, context);
  const legends = createLegends(scene, { ...context, isBusy, inquiries });
  const festival = createFestival(scene, { ...context, village, isBusy });
  const journal = createJournalBook(scene, { ...context, canOpen: () => !isBusy() });
  const doors = createDoorsView(scene, context);
  const sea = createSea(scene, { ...context, isBusy, fishing });
  const drops = createDrops(scene, context);
  const caveGuide = createCaveGuide(scene, context);
  dialogs = createDialogs([
    village.session,
    exploration.session,
    bag,
    rest,
    seats,
    hydration.session,
    fishing.session,
    reading.session,
    legends.session,
    inquiries.session,
    festival.opening,
    festival.session,
    journal,
    ...dining.sessions,
    ...sea.sessions,
  ]);
  hud.panel.onChoose(dialogs.choose);
  const fatigue = createFatigueNotices({ ...context, isBusy });

  return {
    farming,
    village,
    exploration,
    fishing,
    editor,
    bag,
    homestead,
    hydration,
    reading,
    dining,
    legends,
    festival,
    journal,
    doors,
    sea,
    drops,
    caveGuide,
    dialogs,
    fatigue,
    gate,
    isBusy,
    tools: createTools([sea, fishing, harvesting, hydration, hammer, eating, farming]),
  };
};
