import { describeIngredients } from '../domain/crafting.js';
import { HAMMER } from '../domain/construction.js';
import { checkFurnitureCosts } from '../domain/home/carpentry.js';
import { FURNITURE, isFurnitureItem } from '../domain/home/furniture.js';
import { nextResidence } from '../domain/home/residences.js';
import { countItem } from '../domain/inventory.js';
import { checkFurnitureLesson } from '../domain/library/learning.js';
import { PROPERTY_ID } from '../domain/property.js';
import { RegionId } from '../domain/regionIds.js';
import { EditRequest } from '../editor/editRequests.js';
import { FURNITURE_SECTIONS, FURNITURE_TEXTS, describeFurniturePiece } from '../home/furnitureTexts.js';
import { nameFurniture } from '../home/furnitureNames.js';
import { describeMissingLesson } from '../library/lessonGuide.js';
import { BagAction, listStructures } from './bagPages.js';

const EDIT_SECTION = 'Arrumar';
const BAG_SECTION = 'Na mochila, para colocar';
const { HOME } = RegionId;

const EDIT_LABELS = Object.freeze({
  [PROPERTY_ID]: 'Reorganizar a fazenda',
  [HOME]: 'Mover móveis',
});

const describeGrowth = ({ home }) => nextResidence(home)?.name ?? 'A casa já está do maior tamanho.';

const listEdits = (state, regionId) =>
  regionId in EDIT_LABELS
    ? [
        {
          label: EDIT_LABELS[regionId],
          section: EDIT_SECTION,
          detail: 'Mudar de lugar não gasta nada. O tempo para enquanto você arruma.',
          action: { type: EditRequest.BROWSE },
        },
        {
          label: 'Ampliar casa',
          section: EDIT_SECTION,
          detail: `Próxima obra: ${describeGrowth(state)}`,
          isAvailable: nextResidence(state.home) !== null,
          action: { type: EditRequest.EXPAND },
        },
      ]
    : [];

const listCarried = ({ inventory }, regionId) =>
  Object.keys(FURNITURE)
    .filter((kind) => countItem(inventory, kind) > 0)
    .map((kind) => ({
      label: `Colocar: ${nameFurniture({ kind })}`,
      itemId: kind,
      owned: countItem(inventory, kind),
      section: BAG_SECTION,
      detail: regionId === HOME ? null : 'Só dentro da sua casa.',
      isAvailable: regionId === HOME,
      action: { type: EditRequest.PLACE, kind },
    }));

const byCategory = (first, second) =>
  FURNITURE_SECTIONS.indexOf(FURNITURE_TEXTS[first].section) -
  FURNITURE_SECTIONS.indexOf(FURNITURE_TEXTS[second].section);

export const listFurniture = (state) =>
  Object.keys(FURNITURE)
    .filter(isFurnitureItem)
    .sort(byCategory)
    .map((kind) => ({
      label: nameFurniture({ kind }),
      itemId: kind,
      section: FURNITURE_TEXTS[kind].section,
      detail: describeMissingLesson(state, checkFurnitureLesson(state, kind).lessonId) ?? describeFurniturePiece(kind),
      ingredients: describeIngredients(state, [HAMMER, ...FURNITURE[kind].materials]),
      isAvailable: checkFurnitureCosts(state, kind).ok,
      action: { type: BagAction.FURNISH, kind },
    }));

export const listWorkshop = (state, regionId) => {
  const structures = listStructures(state, regionId);
  const furniture = listFurniture(state);
  return [
    ...listEdits(state, regionId),
    ...listCarried(state, regionId),
    ...(regionId === HOME ? [...furniture, ...structures] : [...structures, ...furniture]),
  ];
};
