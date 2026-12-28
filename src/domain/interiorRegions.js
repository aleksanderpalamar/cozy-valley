import { indoor } from './describeRegion.js';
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
import { LIGHTHOUSE_REGIONS } from './lighthouse/lighthouseRegions.js';
import { Prop } from './props.js';
import { InteriorTheme, RegionId } from './regionIds.js';
import { BEDROOM_REGIONS } from './sleep/bedroomRegions.js';

const leadingTo = (upstairsId) =>
  Object.freeze({ stairs: Object.freeze({ [Prop.HOUSE_STAIRS]: upstairsId }) });

export const INTERIOR_REGIONS = Object.freeze({
  [RegionId.HOME]: indoor('Casa da fazenda', HOME_ROWS, RegionId.FARM, InteriorTheme.HOME),
  [RegionId.CANTINA]: indoor(
    'Cantina da Dona Amora',
    CANTINA_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.CANTINA,
    leadingTo(RegionId.CANTINA_BEDROOM),
  ),
  [RegionId.EMPORIUM]: indoor(
    'Empório do Bento',
    EMPORIUM_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.EMPORIUM,
    leadingTo(RegionId.EMPORIUM_BEDROOM),
  ),
  [RegionId.POST_OFFICE]: indoor(
    'Correio do Tico',
    POST_OFFICE_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.POST_OFFICE,
    leadingTo(RegionId.POST_BEDROOM),
  ),
  [RegionId.LIBRARY]: indoor(
    'Biblioteca da vila',
    LIBRARY_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.LIBRARY,
    leadingTo(RegionId.LIBRARY_BEDROOM),
  ),
  [RegionId.FLOWER_SHOP]: indoor(
    'Ateliê das flores',
    FLOWER_SHOP_ROWS,
    RegionId.VILLAGE,
    InteriorTheme.FLOWER_SHOP,
    leadingTo(RegionId.FLOWER_BEDROOM),
  ),
  [RegionId.SHED]: indoor('Galpão', SHED_ROWS, RegionId.FARM, InteriorTheme.SHED),
  [RegionId.COOP]: indoor('Galinheiro', COOP_ROWS, RegionId.FARM, InteriorTheme.COOP),
  ...LIGHTHOUSE_REGIONS,
  ...BEDROOM_REGIONS,
});
