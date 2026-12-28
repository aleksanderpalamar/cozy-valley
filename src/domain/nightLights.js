import { FestiveProp } from './festival/festiveProps.js';
import { FurnitureKind } from './home/furnitureKinds.js';
import { AnnexProp } from './home/residences.js';
import { Prop } from './props.js';
import { LightColor } from './regionLights.js';
import { TILE_SIZE } from './terrain.js';

export const LightSource = Object.freeze({ LAMPS: 'lamps', WINDOWS: 'windows' });

const lamp = (x, lift, radius) =>
  Object.freeze({ x, lift, radius, color: LightColor.FIRE, source: LightSource.LAMPS });

const pane = (x, lift, radius = 30) =>
  Object.freeze({ x, lift, radius, color: LightColor.FIRE, source: LightSource.WINDOWS });

const COTTAGE = Object.freeze([pane(20, 30), pane(77, 30), pane(48, 54, 24), pane(48, 34, 24)]);

const ANNEX = Object.freeze([pane(17, 26, 24), pane(36, 26, 24)]);

const OUTDOOR = Object.freeze({
  [Prop.LAMP]: Object.freeze([lamp(8, 34, 62)]),
  [Prop.IRON_LAMP]: Object.freeze([lamp(8, 28, 56)]),
  [Prop.GARDEN_LANTERN]: Object.freeze([lamp(8, 10, 40)]),
  [Prop.LIGHTHOUSE]: Object.freeze([pane(32, 50, 20)]),
  [Prop.HOUSE]: COTTAGE,
  [AnnexProp.KITCHEN]: ANNEX,
  [AnnexProp.BEDROOM]: ANNEX,
  [Prop.SHOP]: COTTAGE,
  [Prop.ROSE_COTTAGE]: COTTAGE,
  [Prop.TEAL_COTTAGE]: COTTAGE,
  [Prop.SLATE_COTTAGE]: COTTAGE,
  [Prop.LILAC_COTTAGE]: COTTAGE,
  [Prop.SHED]: Object.freeze([pane(13, 32), pane(76, 32)]),
  [Prop.COOP]: Object.freeze([pane(11, 25), pane(52, 25)]),
  [FestiveProp.LIGHT_STRING]: Object.freeze([lamp(2, 30, 26), lamp(16, 28, 30), lamp(30, 30, 26)]),
  [FestiveProp.LANTERN_RACK]: Object.freeze([lamp(16, 20, 34)]),
  [FestiveProp.LIT_RACK]: Object.freeze([lamp(16, 20, 70)]),
  [FestiveProp.SNOW_LANTERN]: Object.freeze([lamp(8, 14, 44)]),
  [FestiveProp.DANCE_FIRE]: Object.freeze([lamp(8, 10, 92)]),
});

const INDOOR = Object.freeze({
  [Prop.FIREPLACE]: Object.freeze([lamp(24, 14, 60)]),
  [Prop.STOVE]: Object.freeze([lamp(16, 14, 34)]),
  [Prop.FLOOR_LAMP]: Object.freeze([lamp(8, 28, 52)]),
  [FurnitureKind.TABLE_LAMP]: Object.freeze([lamp(8, 20, 40)]),
});

const collect = (catalog, map) =>
  map.props
    .filter(({ type }) => type in catalog)
    .flatMap(({ type, column, row, size }) =>
      catalog[type].map(({ x, lift, ...light }) => ({
        ...light,
        x: column * TILE_SIZE + (size === undefined ? x : (size.width * TILE_SIZE) / 2),
        y: (row + 1) * TILE_SIZE - lift,
        ground: (row + 1) * TILE_SIZE,
      })),
    );

export const findOutdoorLights = (map) => collect(OUTDOOR, map);

export const findIndoorLights = (map) => collect(INDOOR, map);
