import { ItemId } from '../items.js';
import { Season } from '../time/calendar.js';
import { MealTime } from './mealTimes.js';

export const Course = Object.freeze({ MEAL: 'meal', SNACK: 'snack', DRINK: 'drink' });

const { BREAKFAST, LUNCH, SNACK, DINNER } = MealTime;
const { SPRING, SUMMER, AUTUMN, WINTER } = Season;
const ALL_DAY = Object.freeze(Object.values(MealTime));
const ALL_YEAR = Object.freeze(Object.values(Season));

const dish = (course, price, ingredients, { times = ALL_DAY, seasons = ALL_YEAR } = {}) =>
  Object.freeze({
    course,
    price,
    ingredients: Object.freeze(ingredients),
    times: Object.freeze(times),
    seasons: Object.freeze(seasons),
  });

const {
  RADISH, TURNIP, BREAD, EGG, TOMATO, KALE, PUMPKIN, STRAWBERRY,
  WILD_BERRY, HONEY_BLOSSOM, GLOW_CAP, GOLDEN_CAP, PINE_NUT, WHISKER_FISH, SEA_LAVENDER,
} = ItemId;

export const DISHES = Object.freeze({
  [ItemId.SOUP]: dish(Course.MEAL, 22, [RADISH, TURNIP]),
  [ItemId.FISH_STEW]: dish(Course.MEAL, 44, [WHISKER_FISH, TOMATO], { times: [LUNCH, DINNER] }),
  [ItemId.STUFFED_PUMPKIN]: dish(Course.MEAL, 50, [PUMPKIN, EGG, KALE], { times: [LUNCH] }),
  [ItemId.MUSHROOM_PIE]: dish(Course.MEAL, 38, [GLOW_CAP, EGG], { times: [DINNER] }),
  [ItemId.STRAWBERRY_SALAD]: dish(Course.MEAL, 28, [STRAWBERRY, HONEY_BLOSSOM], { seasons: [SPRING] }),
  [ItemId.TOMATO_SALAD]: dish(Course.MEAL, 30, [TOMATO, BREAD], { seasons: [SUMMER] }),
  [ItemId.PUMPKIN_CREAM]: dish(Course.MEAL, 40, [PUMPKIN, GOLDEN_CAP], { seasons: [AUTUMN] }),
  [ItemId.WINTER_BROTH]: dish(Course.MEAL, 84, [KALE, TURNIP, PINE_NUT], { seasons: [WINTER] }),
  [ItemId.EGG_TOAST]: dish(Course.SNACK, 24, [BREAD, EGG], { times: [BREAKFAST, SNACK] }),
  [ItemId.MUFFIN]: dish(Course.SNACK, 14, [PUMPKIN, EGG], { times: [BREAKFAST, SNACK] }),
  [ItemId.JAM]: dish(Course.SNACK, 80, [STRAWBERRY, WILD_BERRY], { seasons: [SPRING] }),
  [ItemId.HERB_TEA]: dish(Course.DRINK, 7, [SEA_LAVENDER]),
  [ItemId.HONEY_TEA]: dish(Course.DRINK, 11, [HONEY_BLOSSOM], { seasons: [SPRING] }),
  [ItemId.BERRY_JUICE]: dish(Course.DRINK, 13, [WILD_BERRY], { seasons: [SUMMER] }),
  [ItemId.PINE_TEA]: dish(Course.DRINK, 13, [PINE_NUT], { seasons: [AUTUMN, WINTER] }),
});

export const DAILY_ROTATION = Object.freeze([
  ItemId.FISH_STEW,
  ItemId.STUFFED_PUMPKIN,
  ItemId.MUSHROOM_PIE,
]);

export const DAILY_DISCOUNT = 0.8;

export const findDish = (itemId) => (Object.hasOwn(DISHES, itemId ?? '') ? DISHES[itemId] : null);

export const isSeasonal = ({ seasons }) => seasons.length < ALL_YEAR.length;
