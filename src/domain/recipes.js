import { ItemId } from './items.js';

export const RecipeId = Object.freeze({
  HOE: 'hoe',
  WATERING_CAN: 'watering-can',
  AXE: 'axe',
  PICKAXE: 'pickaxe',
  HAMMER: 'hammer',
  FISHING_ROD: 'fishing-rod',
  PLANK: 'plank',
  BRICK: 'brick',
  ROPE: 'rope',
  NAILS: 'nails',
  IRON_NAILS: 'iron-nails',
  FEED: 'feed',
  CANTEEN: 'canteen',
  JAM: 'jam',
  WINTER_BROTH: 'winter-broth',
  AMETHYST_PENDANT: 'amethyst-pendant',
  TOURMALINE_BROOCH: 'tourmaline-brooch',
  GOLD_FILIGREE: 'gold-filigree',
});

export const RecipeSection = Object.freeze({
  TOOLS: 'Ferramentas',
  MATERIALS: 'Materiais de construção',
  ANIMALS: 'Criação',
  KITCHEN: 'Cozinha',
  JEWELRY: 'Ourivesaria',
});

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const recipe = (section, product, ...ingredients) =>
  Object.freeze({ section, product, ingredients: Object.freeze(ingredients) });

const { TOOLS, MATERIALS, ANIMALS, KITCHEN, JEWELRY } = RecipeSection;

export const RECIPES = Object.freeze({
  [RecipeId.HOE]: recipe(
    TOOLS,
    items(ItemId.HOE, 1),
    items(ItemId.STICK, 3),
    items(ItemId.STONE, 2),
    items(ItemId.FIBER, 2),
  ),
  [RecipeId.WATERING_CAN]: recipe(
    TOOLS,
    items(ItemId.WATERING_CAN, 1),
    items(ItemId.STICK, 4),
    items(ItemId.STONE, 2),
    items(ItemId.ROPE, 1),
  ),
  [RecipeId.AXE]: recipe(
    TOOLS,
    items(ItemId.AXE, 1),
    items(ItemId.STICK, 3),
    items(ItemId.STONE, 3),
    items(ItemId.FIBER, 2),
  ),
  [RecipeId.PICKAXE]: recipe(
    TOOLS,
    items(ItemId.PICKAXE, 1),
    items(ItemId.STICK, 3),
    items(ItemId.STONE, 4),
    items(ItemId.FIBER, 2),
  ),
  [RecipeId.HAMMER]: recipe(
    TOOLS,
    items(ItemId.HAMMER, 1),
    items(ItemId.STICK, 2),
    items(ItemId.STONE, 3),
    items(ItemId.FIBER, 1),
  ),
  [RecipeId.FISHING_ROD]: recipe(
    TOOLS,
    items(ItemId.FISHING_ROD, 1),
    items(ItemId.STICK, 4),
    items(ItemId.ROPE, 1),
  ),
  [RecipeId.CANTEEN]: recipe(
    TOOLS,
    items(ItemId.CANTEEN, 1),
    items(ItemId.PUMPKIN, 1),
    items(ItemId.FIBER, 4),
  ),
  [RecipeId.PLANK]: recipe(MATERIALS, items(ItemId.PLANK, 2), items(ItemId.WOOD, 1)),
  [RecipeId.BRICK]: recipe(MATERIALS, items(ItemId.BRICK, 1), items(ItemId.STONE, 2)),
  [RecipeId.ROPE]: recipe(MATERIALS, items(ItemId.ROPE, 1), items(ItemId.FIBER, 3)),
  [RecipeId.NAILS]: recipe(MATERIALS, items(ItemId.NAILS, 4), items(ItemId.COPPER_ORE, 1)),
  [RecipeId.IRON_NAILS]: recipe(MATERIALS, items(ItemId.NAILS, 8), items(ItemId.IRON_ORE, 1)),
  [RecipeId.FEED]: recipe(ANIMALS, items(ItemId.FEED, 4), items(ItemId.RADISH, 1)),
  [RecipeId.JAM]: recipe(
    KITCHEN,
    items(ItemId.JAM, 1),
    items(ItemId.STRAWBERRY, 2),
    items(ItemId.WILD_BERRY, 1),
  ),
  [RecipeId.WINTER_BROTH]: recipe(
    KITCHEN,
    items(ItemId.WINTER_BROTH, 1),
    items(ItemId.KALE, 1),
    items(ItemId.TURNIP, 1),
    items(ItemId.PINE_NUT, 2),
  ),
  [RecipeId.AMETHYST_PENDANT]: recipe(
    JEWELRY,
    items(ItemId.AMETHYST_PENDANT, 1),
    items(ItemId.AMETHYST, 1),
    items(ItemId.COPPER_ORE, 1),
    items(ItemId.FIBER, 1),
  ),
  [RecipeId.TOURMALINE_BROOCH]: recipe(
    JEWELRY,
    items(ItemId.TOURMALINE_BROOCH, 1),
    items(ItemId.TOURMALINE, 1),
    items(ItemId.SILVER_ORE, 1),
  ),
  [RecipeId.GOLD_FILIGREE]: recipe(
    JEWELRY,
    items(ItemId.GOLD_FILIGREE, 1),
    items(ItemId.GOLD_ORE, 1),
    items(ItemId.SILVER_ORE, 1),
  ),
});
