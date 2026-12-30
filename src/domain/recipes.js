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
  AMETHYST_PENDANT: 'amethyst-pendant',
  TOURMALINE_BROOCH: 'tourmaline-brooch',
  GOLD_FILIGREE: 'gold-filigree',
  DIVING_MASK: 'diving-mask',
  DIVING_SUIT: 'diving-suit',
  FINS: 'fins',
  AIR_TANK: 'air-tank',
  SEA_LANTERN: 'sea-lantern',
});

export const RecipeSection = Object.freeze({
  TOOLS: 'Ferramentas',
  MATERIALS: 'Materiais de construção',
  ANIMALS: 'Criação',
  JEWELRY: 'Ourivesaria',
  DIVING: 'Mergulho',
});

const items = (itemId, quantity) => Object.freeze({ itemId, quantity });

const recipe = (section, product, ...ingredients) =>
  Object.freeze({ section, product, ingredients: Object.freeze(ingredients) });

const { TOOLS, MATERIALS, ANIMALS, JEWELRY, DIVING } = RecipeSection;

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
  [RecipeId.DIVING_MASK]: recipe(
    DIVING,
    items(ItemId.DIVING_MASK, 1),
    items(ItemId.QUARTZ, 1),
    items(ItemId.COPPER_ORE, 1),
    items(ItemId.ROPE, 1),
  ),
  [RecipeId.FINS]: recipe(
    DIVING,
    items(ItemId.FINS, 1),
    items(ItemId.PLANK, 2),
    items(ItemId.FIBER, 6),
    items(ItemId.ROPE, 1),
  ),
  [RecipeId.DIVING_SUIT]: recipe(
    DIVING,
    items(ItemId.DIVING_SUIT, 1),
    items(ItemId.FIBER, 16),
    items(ItemId.ROPE, 4),
    items(ItemId.SHELL, 2),
  ),
  [RecipeId.AIR_TANK]: recipe(
    DIVING,
    items(ItemId.AIR_TANK, 1),
    items(ItemId.IRON_ORE, 3),
    items(ItemId.COPPER_ORE, 2),
    items(ItemId.NAILS, 4),
  ),
  [RecipeId.SEA_LANTERN]: recipe(
    DIVING,
    items(ItemId.SEA_LANTERN, 1),
    items(ItemId.QUARTZ, 1),
    items(ItemId.COPPER_ORE, 1),
    items(ItemId.GLOW_CAP, 2),
  ),
});
