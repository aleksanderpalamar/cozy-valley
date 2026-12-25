import { placesIn } from './agendaBlocks.js';
import { Weather } from './climate/weatherConfig.js';
import { Direction } from './direction.js';
import { habit } from './habit.js';
import { NpcId } from './npcs.js';
import { RegionId } from './regionIds.js';
import { Season } from './time/calendar.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;
const cantina = placesIn(RegionId.CANTINA);
const emporium = placesIn(RegionId.EMPORIUM);
const library = placesIn(RegionId.LIBRARY);
const atelier = placesIn(RegionId.FLOWER_SHOP);
const postOffice = placesIn(RegionId.POST_OFFICE);
const beach = placesIn(RegionId.BEACH);
const cave = placesIn(RegionId.CAVE);
const road = placesIn(RegionId.ROAD);

const inWetWeather = Object.freeze({ weathers: Object.freeze([Weather.RAIN, Weather.SNOW]) });
const inSnow = Object.freeze({ weathers: Object.freeze([Weather.SNOW]) });
const during = (season) => Object.freeze({ seasons: Object.freeze([season]) });

const SHELTERS = Object.freeze([
  habit(NpcId.BENTO, 1, inWetWeather, emporium(17, 12, 14, DOWN), emporium(13, 12, 6, UP)),
  habit(NpcId.AMORA, 1, inWetWeather, cantina(16, 15, 26, UP)),
  habit(NpcId.TICO, 4, inWetWeather, cantina(13, 13, 22, RIGHT)),
  habit(NpcId.TICO, 5, inWetWeather, postOffice(14, 15, 18, UP), postOffice(18, 12, 9, UP)),
  habit(NpcId.CELINA, 1, inWetWeather, library(16, 15, 24, UP)),
  habit(NpcId.JASMIM, 0, inSnow, atelier(13, 12, 14, UP), atelier(21, 12, 9, UP)),
  habit(NpcId.JASMIM, 4, inWetWeather, atelier(21, 12, 20, UP), atelier(14, 15, 10, DOWN)),
  habit(NpcId.NILO, 2, inWetWeather, library(19, 13, 26, RIGHT)),
  habit(NpcId.NILO, 3, inSnow, cantina(20, 13, 24, LEFT)),
  habit(NpcId.CORA, 2, inSnow, beach(42, 22, 24, UP), beach(48, 17, 12, DOWN)),
  habit(NpcId.PINGO, 2, inWetWeather, cantina(20, 15, 22, LEFT)),
  habit(NpcId.PINGO, 3, inWetWeather, cantina(20, 15, 22, LEFT)),
  habit(NpcId.BREU, 2, inWetWeather, cave(44, 34, 20, DOWN), cave(32, 27, 9, LEFT)),
]);

const SEASONAL_PLEASURES = Object.freeze([
  habit(NpcId.TICO, 4, during(Season.SUMMER), beach(41, 25, 20, RIGHT)),
  habit(NpcId.JASMIM, 4, during(Season.AUTUMN), road(30, 11, 18, UP), road(26, 12, 12, LEFT)),
  habit(NpcId.CELINA, 1, during(Season.WINTER), library(16, 15, 24, UP)),
]);

export const WEATHER_HABITS = Object.freeze([...SHELTERS, ...SEASONAL_PLEASURES]);
