import { STRUCTURE_CATALOG } from '../building/structureCatalog.js';
import { checkCosts, countBuildings, listRequirements } from '../domain/construction.js';
import { canMake, describeIngredients } from '../domain/crafting.js';
import { PROPERTY_ID } from '../domain/property.js';
import { RECIPES } from '../domain/recipes.js';
import { STRUCTURES } from '../domain/structures.js';
import { describeToolLesson, describeMissingLesson } from '../library/lessonGuide.js';
import { checkStructureLesson } from '../domain/library/learning.js';
import { EditRequest } from '../editor/editRequests.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const BagAction = Object.freeze({ CRAFT: 'craft', COOK: 'cook', FURNISH: 'furnish' });

const BUILD_SECTION = 'Construir';
const MOVE_SECTION = 'Suas construções';

const describeProduct = ({ itemId, quantity }) =>
  quantity > 1 ? `${ITEM_CATALOG[itemId].name} ×${quantity}` : ITEM_CATALOG[itemId].name;

export const listRecipes = (state) =>
  Object.entries(RECIPES).map(([recipeId, { section, product, ingredients }]) => ({
    label: describeProduct(product),
    itemId: product.itemId,
    section,
    ingredients: describeIngredients(state, ingredients),
    detail: describeToolLesson(state, product.itemId),
    isAvailable: canMake(state, recipeId),
    action: { type: BagAction.CRAFT, recipeId },
  }));

const describeCount = ({ homestead }, kind) => {
  const { limit } = STRUCTURES[kind];
  return Number.isFinite(limit) ? ` (${countBuildings(homestead, kind)}/${limit})` : '';
};

const listPlans = (state, regionId) =>
  Object.entries(STRUCTURES).map(([kind, { coins }]) => ({
    label: `${STRUCTURE_CATALOG[kind].name}${describeCount(state, kind)}`,
    icon: STRUCTURE_CATALOG[kind].icon,
    section: BUILD_SECTION,
    ingredients: describeIngredients(state, listRequirements(kind)),
    detail: describeMissingLesson(state, checkStructureLesson(state, kind).lessonId),
    ...(coins > 0 && { price: coins }),
    isAvailable: regionId === PROPERTY_ID && checkCosts(state, kind).ok,
    action: { type: EditRequest.BUILD, kind },
  }));

const hasOwnContents = ({ kind }) =>
  STRUCTURES[kind].interiorId !== null || STRUCTURES[kind].storageSlots > 0;

const listMoves = ({ homestead }, regionId) =>
  homestead.buildings
    .filter(hasOwnContents)
    .map(({ buildingId, kind }, index) => ({
      label: `Mudar de lugar: ${STRUCTURE_CATALOG[kind].name} ${index + 1}`,
      icon: STRUCTURE_CATALOG[kind].icon,
      section: MOVE_SECTION,
      isAvailable: regionId === PROPERTY_ID,
      action: { type: EditRequest.MOVE, id: buildingId },
    }));

export const listStructures = (state, regionId) => [
  ...listPlans(state, regionId),
  ...listMoves(state, regionId),
];
