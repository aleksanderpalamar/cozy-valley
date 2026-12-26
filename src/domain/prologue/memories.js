import { CropId } from '../crops.js';
import { Direction } from '../direction.js';
import { NpcId } from '../npcs.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { Season } from '../time/calendar.js';
import { atTime } from '../time/timeConfig.js';
import { Cue } from './cue.js';
import { Business, Tone, at, createShot, grandfather, pan, villager } from './shotParts.js';

const memory = (shot) =>
  createShot({ tone: Tone.SEPIA, absentProps: [Prop.SCARECROW], ...shot });

export const MEMORY_SHOTS = Object.freeze([
  memory({
    id: 'field',
    regionId: RegionId.FARM,
    season: Season.SUMMER,
    minutes: atTime(7, 30),
    cue: Cue.MEMORY,
    camera: pan(at(25, 9), at(29, 9)),
    crops: [
      { cropId: CropId.TOMATO, row: 8, columns: [24, 33] },
      { cropId: CropId.PUMPKIN, row: 11, columns: [24, 33] },
    ],
    cast: [
      grandfather([at(23, 9), at(25, 9), at(27, 9), at(29, 9), at(31, 9)], Direction.DOWN, {
        business: Business.WATERING,
        restMs: 2_000,
      }),
    ],
    lines: [
      'Antes de ser sua, esta terra acordava com outra pessoa.',
      'Seu avô dava bom dia às sementes. Uma por uma, sem pular nenhuma.',
    ],
  }),
  memory({
    id: 'square',
    regionId: RegionId.VILLAGE,
    season: Season.SPRING,
    minutes: atTime(10),
    cue: Cue.MEMORY,
    camera: pan(at(26, 25), at(29, 25)),
    cast: [
      grandfather([at(24, 27), at(28, 27)], Direction.RIGHT),
      villager(NpcId.BENTO, at(30, 27), Direction.LEFT),
      villager(NpcId.CELINA, at(32, 27), Direction.LEFT),
    ],
    lines: [
      'Nos últimos anos, ele não passava pela vila sem parar.',
      'Trazia nabos, levava notícias, devolvia cada livro no dia certo.',
    ],
  }),
  memory({
    id: 'soup',
    regionId: RegionId.CANTINA,
    season: Season.WINTER,
    minutes: atTime(19),
    cue: Cue.MEMORY,
    camera: pan(at(19, 13), at(20, 12)),
    cast: [
      grandfather([at(20, 12)], Direction.RIGHT),
      villager(NpcId.AMORA, at(23, 12), Direction.LEFT),
    ],
    lines: [
      'Na cantina de Dona Amora, uma sopa podia durar a noite inteira.',
      'E, mais cedo ou mais tarde, a conversa chegava em você, {nome}.',
    ],
  }),
  memory({
    id: 'lantern',
    regionId: RegionId.FARM,
    season: Season.SUMMER,
    minutes: atTime(3, 40),
    brightness: 0.7,
    cue: Cue.ABSENCE,
    camera: pan(at(13, 12), at(15, 16)),
    cast: [
      grandfather([at(12, 10), at(12, 16), at(19, 16)], Direction.RIGHT, {
        business: Business.LANTERN,
      }),
    ],
    lines: [
      'Algumas noites, uma luzinha saía desta casa e só voltava com o sol.',
      'Se perguntavam, ele sorria. O vale sabe guardar o que é dos outros.',
    ],
  }),
  memory({
    id: 'last-autumn',
    regionId: RegionId.FARM,
    season: Season.AUTUMN,
    minutes: atTime(18, 40),
    brightness: 0.66,
    cue: Cue.ABSENCE,
    camera: pan(at(15, 11), at(12, 9)),
    isHearthCold: true,
    lines: [
      'Até que, num outono, a janela não acendeu.',
      'O mato cresceu devagar, como quem não quer incomodar.',
    ],
  }),
]);
