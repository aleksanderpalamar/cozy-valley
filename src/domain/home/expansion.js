import { earnCoins } from '../commerce.js';
import { HAMMER, findHammerSlot } from '../construction.js';
import { describeIngredients, hasIngredients } from '../crafting.js';
import { listEntrances } from '../entrances.js';
import { FailureReason, failure } from '../failureReason.js';
import { removeItems } from '../inventory.js';
import { resolveLand } from '../land.js';
import { checkLesson } from '../library/learning.js';
import { findTileProblem, keepsAccess } from '../placement.js';
import { PROPERTY_ID } from '../property.js';
import { regionMapOf } from '../regionMaps.js';
import { withEffort } from '../stamina.js';
import { Effort } from '../staminaConfig.js';
import { withWear } from '../toolUse.js';
import { listMisplaced } from './checkPiece.js';
import { isEasyToReach } from './homeAccess.js';
import { annexTiles, nextResidence } from './residences.js';

const grow = (state) => ({ ...state, home: { ...state.home, level: state.home.level + 1 } });

const listObstacles = (state, playerTiles) => {
  const land = resolveLand(regionMapOf(PROPERTY_ID), PROPERTY_ID, state);
  return annexTiles(nextResidence(state.home).annex)
    .map((tile) => ({ ...tile, reason: findTileProblem(state, land, [tile], playerTiles) }))
    .filter(({ reason }) => reason !== null);
};

const keepsFarmOpen = (state, playerTiles) => {
  const map = regionMapOf(PROPERTY_ID);
  const entrances = listEntrances(map, state.homestead.buildings);
  return keepsAccess(map, state, grow(state), { entrances, required: playerTiles });
};

const findCostProblem = (state, { lessonId, coins, materials }) => {
  const lesson = checkLesson(state, lessonId);
  if (!lesson.ok) return lesson;
  if (findHammerSlot(state) < 0) return failure(FailureReason.NEEDS_HAMMER);
  if (!hasIngredients(state, materials)) return failure(FailureReason.MISSING_INGREDIENTS);
  return state.economy.balance < coins ? failure(FailureReason.NOT_ENOUGH_COINS) : null;
};

const findSpaceProblem = (state, { obstacles, misplaced, playerTiles }) => {
  if (obstacles.length > 0) return failure(FailureReason.LAND_TAKEN);
  if (misplaced.length > 0) return failure(FailureReason.FURNITURE_IN_THE_WAY);
  if (!isEasyToReach(grow(state).home)) return failure(FailureReason.CUTS_ACCESS);
  return keepsFarmOpen(state, playerTiles) ? null : failure(FailureReason.CLOSES_PATH);
};

export const planExpansion = (state, playerTiles = []) => {
  const residence = nextResidence(state.home);
  if (residence === null) return { residence, check: failure(FailureReason.HOUSE_COMPLETE) };
  const { cost } = residence;
  const obstacles = listObstacles(state, playerTiles);
  const misplaced = listMisplaced(grow(state).home);
  const space = findSpaceProblem(state, { obstacles, misplaced, playerTiles });
  return {
    residence,
    obstacles,
    misplaced,
    ingredients: describeIngredients(state, [HAMMER, ...cost.materials]),
    check: space ?? findCostProblem(state, cost) ?? { ok: true },
  };
};

export const expandHome = (state, playerTiles = []) => {
  const { check, residence } = planExpansion(state, playerTiles);
  if (!check.ok) return check;
  const { coins, materials } = residence.cost;
  const removal = removeItems(state.inventory, materials);
  if (!removal.ok) return removal;
  const paid = {
    ...grow(state),
    inventory: removal.inventory,
    economy: earnCoins(state.economy, -coins),
  };
  const worn = withWear({ ok: true, residence, state: paid }, findHammerSlot(paid));
  return withEffort(state, worn, Effort.RAISE);
};
