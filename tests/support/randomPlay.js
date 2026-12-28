import { Topic, confide, meet, reviseProtagonist } from '../../src/domain/acquaintance.js';
import { GENDERS } from '../../src/domain/protagonist/gender.js';
import { PRONOUN_KINDS, PronounKind, createPronouns } from '../../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../../src/domain/protagonist/protagonist.js';
import { completePrologue } from '../../src/domain/prologue/prologueStatus.js';
import { createArableCheck } from '../../src/domain/property.js';
import { answerScene, mendScene } from '../../src/domain/bonds.js';
import { HOME_CHEST_ID, findChest, updateChest } from '../../src/domain/chests.js';
import { buyItem, sellItem } from '../../src/domain/commerce.js';
import { build, dismantle } from '../../src/domain/construction.js';
import { DISHES } from '../../src/domain/dining/dishes.js';
import { enjoyOrder, orderMeal, takeMeal } from '../../src/domain/dining/orders.js';
import { consumeAt } from '../../src/domain/consume.js';
import { craft } from '../../src/domain/crafting.js';
import { gather, inspectPoint } from '../../src/domain/exploration.js';
import { workLand } from '../../src/domain/farmActions.js';
import { askHint, attemptPuzzle } from '../../src/domain/inquiry/casework.js';
import { concludeCase, reconcile } from '../../src/domain/inquiry/inquiry.js';
import { createDraft, removeNote, saveNote } from '../../src/domain/journal/journal.js';
import { CASES, PUZZLES } from '../../src/domain/lore/inquiries/cases.js';
import { hearAccount, resolveEncounter, seeClue } from '../../src/domain/legends/folklore.js';
import { ACCOUNTS } from '../../src/domain/lore/legends/accounts.js';
import { CLUES } from '../../src/domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../../src/domain/lore/legends/encounters.js';
import { createTool, issueTools } from '../../src/domain/durability.js';
import { createGameState } from '../../src/domain/gameState.js';
import { Habitat, chooseFish, readMoment } from '../../src/domain/fish.js';
import { findGatherSpots } from '../../src/domain/gathering.js';
import { strikeNode } from '../../src/domain/harvesting.js';
import { adoptAnimal, collectProduct, fillTrough } from '../../src/domain/husbandry.js';
import { ItemId } from '../../src/domain/items.js';
import { resolveLand } from '../../src/domain/land.js';
import { pickUp } from '../../src/domain/load.js';
import { CHAPTERS } from '../../src/domain/lore/chapters.js';
import { CHOICES } from '../../src/domain/lore/choices.js';
import { SCENES } from '../../src/domain/lore/scenes.js';
import { NpcId } from '../../src/domain/npcs.js';
import { PointId } from '../../src/domain/points.js';
import { QuestId, acceptQuest, completeQuest } from '../../src/domain/quests.js';
import { RECIPES } from '../../src/domain/recipes.js';
import { RegionId } from '../../src/domain/regions.js';
import { regionMapOf } from '../../src/domain/regionMaps.js';
import { restUntil } from '../../src/domain/rest.js';
import { moveStack } from '../../src/domain/storage.js';
import { hearChapter, makeChoice } from '../../src/domain/story.js';
import { StructureKind } from '../../src/domain/structures.js';
import { advanceClock } from '../../src/domain/time/clock.js';
import { passTime } from '../../src/domain/time/passTime.js';
import { GAME_HOUR } from '../../src/domain/time/timeConfig.js';
import { wearTool } from '../../src/domain/toolUse.js';
import { refillCan } from '../../src/domain/wateringCan.js';
import { fillContainer } from '../../src/domain/waterActions.js';
import { BOOKS } from '../../src/domain/library/books.js';
import { openChapter, turnPage } from '../../src/domain/library/reading.js';
import { gatherEvidence, solutionOf } from './inquiryScenario.js';
import { readChapter, withPracticalLessons } from './learned.js';
import { TURNING_POINTS } from './turningPoints.js';

const DISCLOSED_AT_ONCE = PRONOUN_KINDS.filter((kind) => kind !== PronounKind.CUSTOM);
const FARM = RegionId.FARM;
const ALMOST_EMPTY = 2;
const FAR_AWAY = [{ column: 40, row: 17 }];
const SPOTS = Object.values(RegionId).flatMap((id) => findGatherSpots(id, regionMapOf(id)));

export const createRandom = (seed) => {
  let value = seed;
  return () => {
    value = (value * 1_664_525 + 1_013_904_223) % 2 ** 32;
    return value / 2 ** 32;
  };
};

const done = (state) => ({ ok: true, state });

const farm = (state, { any, index, tile }) => {
  const selectedSlot = index(24);
  const itemId = state.inventory[selectedSlot]?.itemId ?? null;
  const isTillable = createArableCheck(FARM, resolveLand(regionMapOf(FARM), FARM, state));
  const target = state.plots.size > 0 && any([true, false]) ? any(plotTiles(state)) : tile();
  return workLand(state, { itemId, selectedSlot, target, isTillable });
};

const plotTiles = ({ plots }) =>
  [...plots.keys()].map((key) => {
    const [column, row] = key.split(',').map(Number);
    return { column, row };
  });

const store = (state, { any, index }) => {
  const chestId = any([HOME_CHEST_ID, ...state.homestead.buildings.map((item) => item.buildingId)]);
  const { slots, capacity } = findChest(state, chestId);
  const result = moveStack(state.inventory, slots, index(24), capacity);
  if (!result.ok) return result;
  return done(updateChest({ ...state, inventory: result.from }, chestId, result.to));
};

const chop = (state, { any }) => {
  const map = resolveLand(regionMapOf(FARM), FARM, state);
  const { column, row } = any(map.props);
  const itemId = any([ItemId.AXE, ItemId.PICKAXE, ItemId.HOE]);
  const target = { column, row };
  return strikeNode(state, { regionId: FARM, map, target, itemId, strikes: 9 }) ?? { ok: false };
};

const study = (state, { any, index }) => {
  const bookId = any(Object.keys(BOOKS));
  const { chapterId } = any(BOOKS[bookId].chapters);
  const opened = openChapter(state, bookId, chapterId);
  if (!opened.ok) return opened;
  if (index(4) === 0) return readChapter(state, bookId, chapterId);
  const turned = turnPage(opened.state, { bookId, chapterId, page: opened.page + 1 });
  return turned.ok ? turned : opened;
};

const INQUIRY_OPERATIONS = Object.freeze({
  gatherEvidence: (state, { any }) => done(gatherEvidence(state, any(Object.keys(CASES)))),
  attempt: (state, { any }) => {
    const puzzleId = any(Object.keys(PUZZLES));
    return attemptPuzzle(state, puzzleId, solutionOf(any([puzzleId, puzzleId, ...Object.keys(PUZZLES)])));
  },
  askHint: (state, { any }) => done(askHint(state, any(Object.keys(PUZZLES)))),
  conclude: (state, { any }) => {
    const caseId = any(Object.keys(CASES));
    const { confidantId, endings } = CASES[caseId];
    if (!state.metNpcs.includes(confidantId)) return { ok: false };
    return done(concludeCase(state, caseId, any(Object.keys(endings))));
  },
  reconcile: (state, { any }) => done(reconcile(state, any(Object.keys(CASES)))),
  writeNote: (state, { any }) => saveNote(state, createDraft({ text: any(['', 'oi', '<b>🌽</b>']), title: any(['', 'Título']) })),
  removeNote: (state, { index }) => done(removeNote(state, index(20))),
});

export const OPERATIONS = Object.freeze({
  buy: (state, { any }) => buyItem(state, any(Object.values(ItemId))),
  sell: (state, { any }) => sellItem(state, any(Object.values(ItemId))),
  craft: (state, { any }) => craft(state, any(Object.keys(RECIPES))),
  accept: (state, { any }) => acceptQuest(state, any(Object.values(QuestId))),
  complete: (state, { any }) => completeQuest(state, any(Object.values(QuestId))),
  gather: (state, { any }) => gather(state, any(SPOTS)),
  catchFish: (state, { random }) => pickUpFish(state, random),
  farm,
  store,
  study,
  chop,
  wear: (state, { index }) => {
    let worn = state;
    const slot = index(24);
    for (let use = index(120); use >= 0; use -= 1) worn = wearTool(worn, slot).state;
    return worn === state ? { ok: false } : done(worn);
  },
  consume: (state, { index }) => consumeAt(state, index(24)),
  fillContainer,
  refillCan: (state) => {
    const held = state.inventory.findIndex((slot) => slot?.itemId === ItemId.WATERING_CAN);
    const result = refillCan({ ...state, selectedSlot: held });
    return result.ok ? done({ ...result.state, selectedSlot: state.selectedSlot }) : result;
  },
  build: (state, { any, tile }) =>
    build(state, {
      map: regionMapOf(FARM),
      kind: any(Object.values(StructureKind)),
      ...tile(),
      playerTiles: FAR_AWAY,
    }),
  dismantle: (state, { any }) => dismantle(state, any(state.homestead.buildings)?.buildingId),
  adopt: (state) => adoptAnimal(state, 'hen'),
  feed: (state, { any }) => fillTrough(state, any(state.homestead.buildings)?.buildingId),
  collect: (state, { any }) => collectProduct(state, any(state.homestead.animals)?.animalId),
  inspect: (state, { any }) => inspectPoint(state, any(Object.values(PointId))),
  hear: (state, { any }) => done(hearChapter(state, any(Object.keys(CHAPTERS)))),
  choose: (state, { any }) => {
    const choiceId = any(Object.keys(CHOICES));
    return done(makeChoice(state, choiceId, any(Object.keys(CHOICES[choiceId].answers))));
  },
  hearAccount: (state, { any }) => done(hearAccount(state, any(Object.keys(ACCOUNTS)))),
  seeClue: (state, { any }) => done(seeClue(state, any(Object.keys(CLUES)))),
  investigate: (state, chooser) => chooser.any(Object.values(INQUIRY_OPERATIONS))(state, chooser),
  meetLegend: (state, { any }) => {
    const encounterId = any(Object.keys(ENCOUNTERS));
    const answerId = any(Object.keys(ENCOUNTERS[encounterId].answers));
    return done(resolveEncounter(state, encounterId, answerId));
  },
  answer: (state, { any }) => {
    const sceneId = any(Object.keys(SCENES));
    return done(answerScene(state, sceneId, any(Object.keys(SCENES[sceneId].answers))));
  },
  mend: (state, { any }) => done(mendScene(state, any(Object.keys(SCENES)))),
  meet: (state, { any }) => done(meet(state, any(Object.values(NpcId)), [any(Object.values(Topic))])),
  confide: (state, { any }) =>
    done(confide(state, any(Object.values(NpcId)), any(Object.values(Topic)))),
  revise: (state, { any }) =>
    done(
      reviseProtagonist(
        state,
        createProtagonist({
          gender: any(GENDERS),
          pronouns: createPronouns(any(DISCLOSED_AT_ONCE)),
        }),
      ),
    ),
  watchPrologue: (state) => done(completePrologue(state)),
  wait: (state, { index }) => done(passTime(state, (index(8) + 0.37) * GAME_HOUR)),
  letDaysPass: (state) => done(passTime(state, 50.21 * GAME_HOUR)),
  orderMeal: (state, { any }) => orderMeal(state, any(Object.keys(DISHES))),
  takeMeal: (state, { any }) => takeMeal(state, any(Object.keys(DISHES))),
  enjoyOrder,
  ...TURNING_POINTS,
  sleep: (state) => done(restUntil(state, advanceClock(state.clock, 8 * GAME_HOUR))),
});

const pickUpFish = (state, random) => {
  const addition = pickUp(state, [{ itemId: chooseFish(Habitat.LAKE, readMoment(state), random), quantity: 1 }]);
  return addition.ok ? done({ ...state, inventory: addition.inventory }) : addition;
};

export const createChooser = (random) => {
  const index = (length) => Math.floor(random() * length);
  const any = (values) => values[index(values.length)];
  const tile = () => ({ column: index(48), row: index(36) });
  return { index, any, tile, random };
};

export const createWealthyState = () => {
  const state = withPracticalLessons(createGameState());
  const supplies = [ItemId.PLANK, ItemId.BRICK, ItemId.NAILS, ItemId.ROPE, ItemId.FEED];
  const inventory = state.inventory.map((slot, index) =>
    index > 3 && supplies[index - 4] ? { itemId: supplies[index - 4], quantity: 60 } : slot,
  );
  const supplied = {
    ...state,
    ...issueTools(
      inventory
        .with(1, { ...inventory[1], water: ALMOST_EMPTY })
        .with(9, { itemId: ItemId.CANTEEN, quantity: 1 })
        .with(10, createTool(ItemId.HAMMER)),
      state.lastToolId,
    ),
    metNpcs: Object.values(NpcId),
    economy: { ...state.economy, balance: 5_000 },
  };
  const coop = { kind: StructureKind.COOP, column: 22, row: 26, playerTiles: FAR_AWAY };
  return build(supplied, { map: regionMapOf(FARM), ...coop }).state;
};
