import { indoor } from '../describeRegion.js';
import { Prop } from '../props.js';
import { InteriorTheme, RegionId } from '../regionIds.js';
import {
  CANTINA_BEDROOM_ROWS,
  CAVE_TENT_ROWS,
  EMPORIUM_BEDROOM_ROWS,
  FLOWER_BEDROOM_ROWS,
  LIBRARY_BEDROOM_ROWS,
  POST_BEDROOM_ROWS,
  RUINS_TENT_ROWS,
} from './bedroomRows.js';

const upstairs = (name, rows, shopId, theme) =>
  indoor(name, rows, RegionId.VILLAGE, theme, { stairs: { [Prop.FLOOR_HATCH]: shopId } });

export const BEDROOM_REGIONS = Object.freeze({
  [RegionId.CANTINA_BEDROOM]: upstairs(
    'Quarto da Dona Amora',
    CANTINA_BEDROOM_ROWS,
    RegionId.CANTINA,
    InteriorTheme.CANTINA,
  ),
  [RegionId.EMPORIUM_BEDROOM]: upstairs(
    'Quarto do Bento',
    EMPORIUM_BEDROOM_ROWS,
    RegionId.EMPORIUM,
    InteriorTheme.EMPORIUM,
  ),
  [RegionId.POST_BEDROOM]: upstairs(
    'Quarto do Tico',
    POST_BEDROOM_ROWS,
    RegionId.POST_OFFICE,
    InteriorTheme.POST_OFFICE,
  ),
  [RegionId.LIBRARY_BEDROOM]: upstairs(
    'Quarto da Celina',
    LIBRARY_BEDROOM_ROWS,
    RegionId.LIBRARY,
    InteriorTheme.LIBRARY,
  ),
  [RegionId.FLOWER_BEDROOM]: upstairs(
    'Quarto da Jasmim',
    FLOWER_BEDROOM_ROWS,
    RegionId.FLOWER_SHOP,
    InteriorTheme.FLOWER_SHOP,
  ),
  [RegionId.RUINS_TENT]: indoor(
    'Tenda do Nilo',
    RUINS_TENT_ROWS,
    RegionId.RUINS,
    InteriorTheme.TENT,
  ),
  [RegionId.CAVE_TENT]: indoor('Tenda do Breu', CAVE_TENT_ROWS, RegionId.CAVE, InteriorTheme.TENT),
});
