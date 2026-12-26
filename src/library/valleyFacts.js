import { CROPS, isDormantIn, listBestSeasons } from '../domain/crops.js';
import { FISH } from '../domain/fish.js';
import { growingTimeOf } from '../domain/harvestEstimate.js';
import { RECIPES } from '../domain/recipes.js';
import { STRUCTURES } from '../domain/structures.js';
import { Season, listSeasonNames } from '../domain/time/calendar.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { hoursOf, joinWords, listItems, nameItem } from './wording.js';

export const recipeOf = (recipeId) => {
  const { product, ingredients } = RECIPES[recipeId];
  return { ingredients: listItems(ingredients), product: listItems([product]) };
};

export const ingredientsOf = (recipeId) => listItems(RECIPES[recipeId].ingredients);

export const materialsOf = (kind) => listItems(STRUCTURES[kind].materials);

export const amountIn = (items, itemId) =>
  items.find((entry) => entry.itemId === itemId)?.quantity ?? 0;

export const nameFish = (matches) =>
  joinWords(
    Object.keys(FISH)
      .filter((itemId) => matches(FISH[itemId]))
      .map(nameItem),
  );

const nameCrop = ({ produce }) => ITEM_CATALOG[produce].name;

export const listGrowingTimes = () =>
  Object.keys(CROPS)
    .map((cropId) => `${nameCrop(CROPS[cropId])}: ${hoursOf(growingTimeOf(cropId))}`)
    .join('\n');

export const listPlantingSeasons = () =>
  Object.keys(CROPS)
    .map((cropId) => `${nameCrop(CROPS[cropId])}: ${listSeasonNames(listBestSeasons(cropId))}`)
    .join('\n');

export const listSleepers = () =>
  joinWords(
    Object.keys(CROPS).flatMap((cropId) => {
      const seasons = Object.values(Season).filter((season) => isDormantIn(cropId, season));
      return seasons.length === 0
        ? []
        : [`${nameItem(CROPS[cropId].produce)} (${listSeasonNames(seasons)})`];
    }),
  );
