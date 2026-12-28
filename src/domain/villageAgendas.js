import { Doing, block, errand, home, placesIn } from './agendaBlocks.js';
import { DELIVERY_ROUTE } from './deliveryRoute.js';
import { Direction } from './direction.js';
import { NpcId } from './npcs.js';
import { RegionId } from './regionIds.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;
const { WORK, MEAL, LEISURE } = Doing;
const library = placesIn(RegionId.LIBRARY);
const cantina = placesIn(RegionId.CANTINA);
const atelier = placesIn(RegionId.FLOWER_SHOP);
const emporium = placesIn(RegionId.EMPORIUM);
const postOffice = placesIn(RegionId.POST_OFFICE);
const village = placesIn(RegionId.VILLAGE);
const beach = placesIn(RegionId.BEACH);

const COOKING = Object.freeze([
  cantina(10, 11, 4.5, UP),
  cantina(12, 11, 3.5, DOWN),
  cantina(13, 11, 2.6, UP),
  cantina(16, 13, 3.5, DOWN),
]);
const SHOPKEEPING = Object.freeze([emporium(17, 12, 14, DOWN), emporium(13, 12, 6, UP)]);
const LIBRARIANSHIP = Object.freeze([
  library(21, 13, 24, DOWN),
  library(13, 12, 7, UP),
  library(18, 12, 9, UP),
  library(21, 13, 30, DOWN),
  library(24, 12, 6, UP),
  library(21, 13, 26, LEFT),
]);
const GARDENING = Object.freeze([
  atelier(13, 12, 9, UP),
  atelier(12, 15, 7, RIGHT),
  atelier(21, 12, 8, UP),
]);

export const VILLAGE_AGENDAS = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    block(6.5, WORK, ...SHOPKEEPING),
    block(
      8,
      WORK,
      village(25, 22, 7, DOWN),
      village(25, 22, 2.6, UP),
      village(25, 22, 4, DOWN),
      village(25, 22, 1.6, LEFT),
      village(25, 22, 1.6, RIGHT),
    ),
    block(18, WORK, ...SHOPKEEPING),
    block(20, MEAL, cantina(15, 14, 20, LEFT)),
    home(21.5, placesIn(RegionId.EMPORIUM_BEDROOM), 21, 14),
  ]),
  [NpcId.AMORA]: Object.freeze([
    block(6, WORK, ...COOKING),
    block(15, LEISURE, village(28, 27, 16, UP), village(35, 27, 14, LEFT)),
    block(16, WORK, ...COOKING),
    home(22, placesIn(RegionId.CANTINA_BEDROOM), 14, 14),
  ]),
  [NpcId.TICO]: Object.freeze([
    block(7, WORK, postOffice(13, 12, 7, UP), postOffice(18, 12, 5, DOWN), postOffice(14, 15, 6, UP)),
    errand(8.5, WORK, DELIVERY_ROUTE),
    block(13, MEAL, cantina(19, 14, 20, RIGHT)),
    errand(14, WORK, DELIVERY_ROUTE),
    block(17, LEISURE, village(46, 18, 20, LEFT)),
    block(19, LEISURE, village(9, 5, 16, UP), village(14, 7, 10, RIGHT)),
    home(21, placesIn(RegionId.POST_BEDROOM), 21, 13),
  ]),
  [NpcId.CELINA]: Object.freeze([
    block(8, WORK, ...LIBRARIANSHIP),
    block(12.5, LEISURE, village(29, 27, 24, UP)),
    block(13.5, WORK, ...LIBRARIANSHIP),
    block(18.5, MEAL, cantina(24, 14, 22, LEFT)),
    block(20, LEISURE, library(16, 15, 22, DOWN), library(18, 12, 8, UP)),
    home(22, placesIn(RegionId.LIBRARY_BEDROOM), 14, 14),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    block(6, WORK, beach(8, 31, 12, LEFT), beach(39, 21, 14, RIGHT)),
    block(9, WORK, ...GARDENING),
    block(12, MEAL, cantina(18, 12, 22, LEFT)),
    block(14, WORK, ...GARDENING),
    block(17.5, LEISURE, village(25, 29, 12, UP), village(35, 28, 12, LEFT)),
    block(19.5, LEISURE, atelier(21, 12, 16, UP), atelier(14, 15, 12, DOWN)),
    home(21.5, placesIn(RegionId.FLOWER_BEDROOM), 21, 13),
  ]),
});
