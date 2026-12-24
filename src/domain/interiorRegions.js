import {
  CANTINA_ROWS,
  COOP_ROWS,
  EMPORIUM_ROWS,
  FLOWER_SHOP_ROWS,
  HOME_ROWS,
  LIBRARY_ROWS,
  POST_OFFICE_ROWS,
  SHED_ROWS,
} from './interiorRows.js';
import { INTERIOR_LEGEND } from './interiorLegend.js';
import { InteriorTheme, RegionId } from './regionIds.js';

const indoor = (name, rows, outsideId, theme) =>
  Object.freeze({
    name,
    rows,
    legend: INTERIOR_LEGEND,
    welcome: '',
    ground: null,
    isDark: false,
    buildings: Object.freeze({}),
    connections: Object.freeze({}),
    interior: Object.freeze({ outsideId, theme }),
  });

export const INTERIOR_REGIONS = Object.freeze({
  [RegionId.HOME]: indoor('Casa da raposinha', HOME_ROWS, RegionId.FARM, InteriorTheme.HOME),
  [RegionId.CANTINA]: indoor(
    'Cantina da Dona Amora',
    CANTINA_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.CANTINA,
  ),
  [RegionId.EMPORIUM]: indoor(
    'Empório do Bento',
    EMPORIUM_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.EMPORIUM,
  ),
  [RegionId.POST_OFFICE]: indoor(
    'Correio do Tico',
    POST_OFFICE_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.POST_OFFICE,
  ),
  [RegionId.LIBRARY]: indoor(
    'Biblioteca da vila',
    LIBRARY_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.LIBRARY,
  ),
  [RegionId.FLOWER_SHOP]: indoor(
    'Ateliê das flores',
    FLOWER_SHOP_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.FLOWER_SHOP,
  ),
  [RegionId.SHED]: indoor('Galpão', SHED_ROWS, RegionId.FARM, InteriorTheme.SHED),
  [RegionId.COOP]: indoor('Galinheiro', COOP_ROWS, RegionId.FARM, InteriorTheme.COOP),
});
