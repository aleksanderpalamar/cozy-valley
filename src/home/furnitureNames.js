import { HeirloomKind } from '../domain/home/furnitureKinds.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const HEIRLOOM_NAMES = Object.freeze({
  [HeirloomKind.STOVE]: 'Fogão',
  [HeirloomKind.DRESSER]: 'Cômoda do avô',
});

export const nameFurniture = ({ kind }) => HEIRLOOM_NAMES[kind] ?? ITEM_CATALOG[kind].name;
