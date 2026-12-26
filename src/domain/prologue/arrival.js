import { Direction } from '../direction.js';
import { NpcId } from '../npcs.js';
import { RegionId } from '../regionIds.js';
import { Season } from '../time/calendar.js';
import { FIRST_MORNING } from '../time/timeConfig.js';
import { Cue } from './cue.js';
import { Tone, at, createShot, pan, protagonist, villager } from './shotParts.js';

const present = (shot) =>
  createShot({ season: Season.SPRING, minutes: FIRST_MORNING.minutes, ...shot });

export const ARRIVAL_SHOTS = Object.freeze([
  present({
    id: 'village-today',
    regionId: RegionId.VILLAGE,
    tone: Tone.WARMING,
    cue: Cue.ARRIVAL,
    camera: pan(at(44, 22), at(38, 22)),
    cast: [
      protagonist([at(51, 22), at(38, 22)], Direction.LEFT),
      villager(NpcId.TICO, at(35, 21), Direction.RIGHT),
      villager(NpcId.JASMIM, at(39, 24), Direction.UP),
      villager(NpcId.BENTO, at(40, 20), Direction.DOWN),
    ],
    lines: [
      'Então veio a primavera. E, com ela, {nome}.',
      'A vila seguia viva: portas novas, vozes novas, a mesma fonte no meio.',
    ],
  }),
  present({
    id: 'road-today',
    regionId: RegionId.ROAD,
    tone: Tone.COLOR,
    cue: Cue.ARRIVAL,
    camera: pan(at(44, 13), at(30, 13)),
    cast: [protagonist([at(48, 13), at(24, 13)], Direction.LEFT)],
    lines: [
      'A estrada tinha mato nas beiradas e pedras fora do lugar.',
      'Mas ainda lembrava o caminho de casa.',
    ],
  }),
  present({
    id: 'home',
    regionId: RegionId.FARM,
    tone: Tone.COLOR,
    cue: Cue.HOME,
    camera: pan(at(17, 13), at(13, 9)),
    isHearthCold: true,
    cast: [
      protagonist([at(24, 17), at(14, 17), at(14, 13)], Direction.UP, {
        turn: Object.freeze({ line: 2, facing: Direction.DOWN }),
      }),
    ],
    lines: [
      'A casa do seu avô. A chave ainda gira.',
      'Há histórias para encontrar, laços para refazer e um dia inteiro pela frente.',
      'Sem pressa, {nome}. A manhã é sua.',
    ],
  }),
]);
