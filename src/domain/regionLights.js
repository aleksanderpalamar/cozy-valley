import { isMet } from './conditions.js';
import { FactId } from './lore/factIds.js';
import { Prop } from './props.js';
import { QuestId } from './questIds.js';
import { TILE_SIZE } from './terrain.js';

export const LightColor = Object.freeze({
  DEW: 0x8fdcff,
  FIRE: 0xffb45e,
  LILAC: 0xc9a5ff,
});

const always = Object.freeze({});
const afterTunnel = Object.freeze({ completed: [QuestId.TUNNEL] });
const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });

const light = (radius, color, { width = 1, lift = 8, when = always } = {}) =>
  Object.freeze({ radius, color, width, lift, when });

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
  [Prop.BRAZIER]: light(44, LightColor.DEW, { lift: 28, when: afterBell }),
  [Prop.LIGHTHOUSE]: light(70, LightColor.DEW, { width: 4, lift: 98, when: afterBell }),
});

export const resolveLights = (map, state) =>
  map.props
    .filter(({ type }) => type in LIGHTS && isMet(state, LIGHTS[type].when))
    .map(({ type, column, row }) => {
      const { radius, color, width, lift } = LIGHTS[type];
      return {
        type,
        column,
        row,
        radius,
        color,
        x: (column + width / 2) * TILE_SIZE,
        y: (row + 1) * TILE_SIZE - lift,
      };
    });
