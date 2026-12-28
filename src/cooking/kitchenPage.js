import { BagAction } from '../bag/bagPages.js';
import { cook, resolveIngredients } from '../domain/cooking/cook.js';
import { COOKBOOK } from '../domain/cooking/cookbook.js';
import { ANY_FISH } from '../domain/cooking/rawFoods.js';
import { cookingLevelOf, dishesUntil, knowsDish, nextLevelOf } from '../domain/cooking/skill.js';
import { describeIngredients } from '../domain/crafting.js';
import { FOODS } from '../domain/foods.js';
import { describeValues } from '../dining/dishText.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const LEVEL_NAMES = Object.freeze([
  'Primeiras panelas',
  'Comida de casa',
  'Mão boa',
  'Mesa de festa',
]);
const KNOWN_SECTION = 'Receitas que você sabe';
const FISH_CHOICE = 'Qualquer peixe';
const MUSHROOM_CHOICE = 'Qualquer cogumelo';

const countDishes = (dishes) => (dishes === 1 ? 'mais 1 prato' : `mais ${dishes} pratos`);

const nameChoice = (dishId, index) => {
  const { choices } = COOKBOOK[dishId].ingredients[index];
  if (choices === undefined) return {};
  return { name: choices === ANY_FISH ? FISH_CHOICE : MUSHROOM_CHOICE };
};

const listIngredients = (state, dishId) =>
  describeIngredients(state, resolveIngredients(state, dishId)).map((entry, index) => ({
    ...entry,
    ...nameChoice(dishId, index),
  }));

const labelDish = (dishId, servings) =>
  servings > 1 ? `${ITEM_CATALOG[dishId].name} ×${servings}` : ITEM_CATALOG[dishId].name;

const describeDish = (state, [dishId, { level, servings }]) => ({
  label: labelDish(dishId, servings),
  itemId: dishId,
  section: knowsDish(state, dishId) ? KNOWN_SECTION : `Para aprender: nível ${level}`,
  ingredients: listIngredients(state, dishId),
  detail: knowsDish(state, dishId)
    ? describeValues(FOODS[dishId])
    : `Prepare ${countDishes(dishesUntil(state, level))} para aprender.`,
  isAvailable: cook(state, dishId).ok,
  action: { type: BagAction.COOK, dishId },
});

export const describeSkill = (state) => {
  const level = cookingLevelOf(state);
  const next = nextLevelOf(state);
  const title = `Cozinha nível ${level}: ${LEVEL_NAMES[level - 1]}.`;
  return next === null
    ? `${title} Você já sabe todas as receitas.`
    : `${title} Prepare ${countDishes(dishesUntil(state, next))} para o nível ${next}.`;
};

export const describeCooked = ({ product, learned }) => {
  const made = `Pronto! +${product.quantity} ${ITEM_CATALOG[product.itemId].name}.`;
  if (learned.length === 0) return made;
  return `${made}\nVocê aprendeu: ${learned.map((dishId) => ITEM_CATALOG[dishId].name).join(', ')}.`;
};

export const describeKitchen = (state) => ({
  options: Object.entries(COOKBOOK).map((entry) => describeDish(state, entry)),
  text: `O que vamos cozinhar?\n${describeSkill(state)}`,
});
