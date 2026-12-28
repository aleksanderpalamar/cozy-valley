import { hasIngredients } from '../crafting.js';
import { learnFacts } from '../exploration.js';
import { FailureReason, failure } from '../failureReason.js';
import { removeItems } from '../inventory.js';
import { ItemId } from '../items.js';
import { FactId } from '../lore/factIds.js';
import { MomentId } from '../lore/storyIds.js';
import { QuestId, QuestStatus } from '../questIds.js';
import { keepMoment } from '../story.js';
import { RepairId } from './repairIds.js';

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

export const REPAIRS = Object.freeze({
  [RepairId.STAIRS]: Object.freeze([
    items(ItemId.PLANK, 6),
    items(ItemId.NAILS, 8),
    items(ItemId.ROPE, 2),
  ]),
  [RepairId.GEARS]: Object.freeze([items(ItemId.IRON_ORE, 3), items(ItemId.COPPER_ORE, 3)]),
  [RepairId.LENS]: Object.freeze([items(ItemId.QUARTZ, 3)]),
  [RepairId.LAMP]: Object.freeze([items(ItemId.TIDE_SARDINE, 4), items(ItemId.FIBER, 4)]),
});

const REPAIR_IDS = Object.freeze(Object.keys(REPAIRS));

export const createLighthouse = () => ({ repaired: [] });

export const isRepaired = ({ lighthouse }, repairId) => lighthouse.repaired.includes(repairId);

export const isRestored = (state) => REPAIR_IDS.every((repairId) => isRepaired(state, repairId));

export const isLit = ({ exploration }) => exploration.facts.includes(FactId.GENTLE_LIGHT);

export const canRepair = (state, repairId) => hasIngredients(state, REPAIRS[repairId]);

export const repair = (state, repairId) => {
  if (!Object.hasOwn(REPAIRS, repairId)) return failure(FailureReason.NOT_USABLE);
  if (isRepaired(state, repairId)) return failure(FailureReason.ALREADY_REPAIRED);
  if (!canRepair(state, repairId)) return failure(FailureReason.MISSING_INGREDIENTS);
  const removal = removeItems(state.inventory, REPAIRS[repairId]);
  if (!removal.ok) return removal;
  const repaired = [...state.lighthouse.repaired, repairId];
  return { ok: true, state: { ...state, inventory: removal.inventory, lighthouse: { ...state.lighthouse, repaired } } };
};

const awaitTelling = ({ quests }) => ({ ...quests, [QuestId.LIGHTHOUSE]: QuestStatus.ACTIVE });

export const kindle = (state) => {
  if (isLit(state)) return failure(FailureReason.ALREADY_REPAIRED);
  if (!isRestored(state)) return failure(FailureReason.NOT_RESTORED);
  const lit = learnFacts({ ...state, quests: awaitTelling(state) }, [FactId.SEA_LANTERN, FactId.GENTLE_LIGHT]);
  return { ok: true, state: keepMoment(lit, MomentId.FIRST_LIGHT) };
};
