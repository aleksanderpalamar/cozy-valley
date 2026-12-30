import { BELL_RECIPES } from './bellRecipes.js';
import { BIRD_RECIPES } from './birdRecipes.js';
import { FESTIVAL_RECIPES } from './festivalRecipes.js';
import { INTERFACE_RECIPES } from './interfaceRecipes.js';
import { ITEM_RECIPES } from './itemRecipes.js';
import { LEGEND_RECIPES } from './legendRecipes.js';
import { LIGHTHOUSE_RECIPES } from './lighthouseRecipes.js';
import { MEAL_RECIPES } from './mealRecipes.js';
import { NATURE_RECIPES } from './natureRecipes.js';
import { SEA_RECIPES } from './seaRecipes.js';
import { STEP_RECIPES } from './stepRecipes.js';
import { TOOL_RECIPES } from './toolRecipes.js';

const RECIPES = Object.freeze({
  ...STEP_RECIPES,
  ...TOOL_RECIPES,
  ...ITEM_RECIPES,
  ...MEAL_RECIPES,
  ...FESTIVAL_RECIPES,
  ...LIGHTHOUSE_RECIPES,
  ...INTERFACE_RECIPES,
  ...BELL_RECIPES,
  ...LEGEND_RECIPES,
  ...BIRD_RECIPES,
  ...NATURE_RECIPES,
  ...SEA_RECIPES,
});

export const recipeOf = (cue) => RECIPES[cue];
