import { isMet } from './conditions.js';
import { FactId } from './lore/factIds.js';
import { Prop } from './props.js';
import { QuestId } from './questIds.js';
import { TILE_SIZE } from './terrain.js';

export const LightColor = Object.freeze({
  DEW: 0x8fdcff,
  FIRE: 0xffb45e,
  LILAC: 0xc9a5ff,
  TIDE: 0x7ff0d8,
});

const MOONLIT_HALO = 0x9cc4ff;

const always = Object.freeze({});
const afterTunnel = Object.freeze({ completed: [QuestId.TUNNEL] });
const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });

const afterLight = Object.freeze({ facts: [FactId.GENTLE_LIGHT] });

const light = (radius, color, { width = 1, lift = 8, when = always, halo = null } = {}) =>
  Object.freeze({ radius, color, width, lift, when, halo });

const LIGHTS = Object.freeze({
  [Prop.CRYSTAL]: light(44, LightColor.DEW, { lift: 14 }),
  [Prop.DEW_CRYSTAL]: light(26, LightColor.DEW),
  [Prop.GLOW_CAP]: light(26, LightColor.DEW),
  [Prop.SPRING]: light(80, LightColor.DEW, { width: 3, lift: 16 }),
  [Prop.NAME_WALL]: light(46, LightColor.LILAC, { width: 3 }),
  [Prop.CAMPFIRE]: light(64, LightColor.FIRE),
  [Prop.CAVE_LAMP]: light(76, LightColor.FIRE, { lift: 22, when: afterTunnel }),
  [Prop.GIANT_CRYSTAL]: light(72, LightColor.DEW, { lift: 18 }),
  [Prop.GEODE]: light(40, LightColor.LILAC),
  [Prop.GLOW_WEED]: light(30, LightColor.TIDE, { lift: 12 }),
  [Prop.SEA_PEN]: light(26, LightColor.LILAC, { lift: 12 }),
  [Prop.BRAZIER]: light(44, LightColor.DEW, { lift: 28, when: afterBell }),
});

const STAGED_LIGHTS = Object.freeze({
  [Prop.LIGHTHOUSE]: Object.freeze([
    light(40, LightColor.DEW, { width: 4, lift: 98, halo: MOONLIT_HALO }),
    light(70, LightColor.DEW, { width: 4, lift: 98, when: afterBell, halo: MOONLIT_HALO }),
    light(104, LightColor.FIRE, { width: 4, lift: 98, when: afterLight }),
  ]),
  [Prop.GREAT_LENS]: Object.freeze([
    light(46, LightColor.DEW, { width: 4, lift: 36 }),
    light(150, LightColor.FIRE, { width: 4, lift: 40, when: afterLight }),
  ]),
});

const lightOf = (state, type) => {
  const stages = STAGED_LIGHTS[type] ?? [LIGHTS[type]];
  return stages.findLast((stage) => stage !== undefined && isMet(state, stage.when)) ?? null;
};

export const resolveLights = (map, state) =>
  map.props
    .map((prop) => ({ ...prop, shown: lightOf(state, prop.type) }))
    .filter(({ shown }) => shown !== null)
    .map(({ type, column, row, shown }) => {
      const { radius, color, width, lift, halo } = shown;
      return {
        type,
        column,
        row,
        radius,
        color,
        halo,
        x: (column + width / 2) * TILE_SIZE,
        y: (row + 1) * TILE_SIZE - lift,
        ground: (row + 1) * TILE_SIZE,
      };
    });
