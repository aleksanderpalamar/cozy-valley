import { ItemId } from '../domain/items.js';
import { GAME_HOUR } from '../domain/time/timeConfig.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const FORMS = Object.freeze({
  [ItemId.PLANK]: ['tábua', 'tábuas'],
  [ItemId.BRICK]: ['tijolo de pedra', 'tijolos de pedra'],
  [ItemId.NAILS]: ['prego', 'pregos'],
  [ItemId.ROPE]: ['corda', 'cordas'],
  [ItemId.WOOD]: ['madeira', 'madeiras'],
  [ItemId.STICK]: ['graveto', 'gravetos'],
  [ItemId.STONE]: ['pedra', 'pedras'],
  [ItemId.FIBER]: ['fibra', 'fibras'],
  [ItemId.COPPER_ORE]: ['minério de cobre', 'minérios de cobre'],
  [ItemId.IRON_ORE]: ['minério de ferro', 'minérios de ferro'],
  [ItemId.QUARTZ]: ['quartzo', 'quartzos'],
  [ItemId.ROSE_QUARTZ]: ['quartzo-rosa', 'quartzos-rosa'],
  [ItemId.AMETHYST]: ['ametista', 'ametistas'],
  [ItemId.TOURMALINE]: ['turmalina', 'turmalinas'],
  [ItemId.SILVER_ORE]: ['minério de prata', 'minérios de prata'],
  [ItemId.GOLD_ORE]: ['minério de ouro', 'minérios de ouro'],
  [ItemId.IMPERIAL_TOPAZ]: ['topázio imperial', 'topázios imperiais'],
  [ItemId.AMETHYST_PENDANT]: ['pingente de ametista', 'pingentes de ametista'],
  [ItemId.TOURMALINE_BROOCH]: ['broche de turmalina', 'broches de turmalina'],
  [ItemId.GOLD_FILIGREE]: ['filigrana de ouro', 'filigranas de ouro'],
  [ItemId.RADISH]: ['rabanete', 'rabanetes'],
  [ItemId.FEED]: ['porção de ração', 'porções de ração'],
  [ItemId.PUMPKIN]: ['abóbora', 'abóboras'],
  [ItemId.SHELL]: ['concha', 'conchas'],
  [ItemId.GLOW_CAP]: ['cogumelo-lume', 'cogumelos-lume'],
});

export const nameItem = (itemId) => ITEM_CATALOG[itemId].name.toLowerCase();

export const countOf = (itemId, quantity) => {
  const [one, many] = FORMS[itemId];
  return `${quantity} ${quantity === 1 ? one : many}`;
};

export const joinWords = (words) =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} e ${words.at(-1)}`;

export const listItems = (items) =>
  joinWords(items.map(({ itemId, quantity }) => countOf(itemId, quantity)));

export const formatNumber = (value) => String(value).replace('.', ',');

export const hoursOf = (gameTime) => {
  const hours = gameTime / GAME_HOUR;
  return `${formatNumber(hours)} ${hours < 2 ? 'hora' : 'horas'}`;
};
