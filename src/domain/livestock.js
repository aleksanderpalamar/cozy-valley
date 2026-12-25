import { ItemId } from './items.js';
import { StructureKind } from './structures.js';
import { GAME_HOUR } from './time/timeConfig.js';

export const SpeciesId = Object.freeze({ HEN: 'hen' });

const species = ({ names, ...details }) =>
  Object.freeze({ ...details, names: Object.freeze(names) });

export const SPECIES = Object.freeze({
  [SpeciesId.HEN]: species({
    title: 'Galinha',
    home: StructureKind.COOP,
    price: 90,
    feed: ItemId.FEED,
    product: ItemId.EGG,
    productMs: 1.5 * GAME_HOUR,
    names: [
      'Pipoca',
      'Canjica',
      'Paçoca',
      'Farofa',
      'Tapioca',
      'Cocada',
      'Polenta',
      'Broa',
      'Rosquinha',
      'Mandioca',
      'Pamonha',
      'Geleia',
    ],
  }),
});
