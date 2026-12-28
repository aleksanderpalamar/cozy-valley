import { GRAVE_INKS } from '../../cemetery/art/graveInks.js';
import { Prop } from '../../domain/props.js';

const EDGE = Object.freeze({ K: '#2d2740' });
const STONE = Object.freeze({ h: '#c3c4c9', a: '#959aab', b: '#686b86', k: '#373350', c: '#7d8299', s: '#d5dbe2' });
const WARM_STONE = Object.freeze({ h: '#d9c9b6', a: '#b09c93', b: '#7b6a73', k: '#453a50', c: '#8c7c80', s: '#eadfcd' });
const IRON = Object.freeze({ c: '#5c6379', k: '#363a52', s: '#b7c0cf' });
const TIMBER = Object.freeze({ t: '#a9764b', n: '#84573d', u: '#5c3d36' });

const crystal = (w, l, m, d) => Object.freeze({ ...STONE, w, l, m, d });

const DEW = crystal('#effffa', '#a5e3e6', '#6fb0d8', '#4a6fb5');

const INKS = Object.freeze({
  ...GRAVE_INKS,
  [Prop.IRON_VEIN]: { ...STONE, r: '#a5523c', o: '#d98350' },
  [Prop.QUARTZ_VEIN]: crystal('#fffdf2', '#dfe6ea', '#b0bccd', '#8089a8'),
  [Prop.ROSE_QUARTZ_VEIN]: crystal('#fff0ee', '#f4bfc6', '#dd8fa6', '#a9617f'),
  [Prop.AMETHYST_VEIN]: { ...crystal('#f0dcff', '#c49bea', '#9266c4', '#4b3476'), a: '#8b8494', b: '#5f576f' },
  [Prop.TOURMALINE_VEIN]: { ...crystal('#d4f5c4', '#7cc98e', '#3f9a76', '#23605b'), i: '#f2a6b8', p: '#c9688c' },
  [Prop.SILVER_VEIN]: { b: '#4d4f6c', c: '#6d7190', k: '#34334e', w: '#ffffff', s: '#b9c8da' },
  [Prop.GOLD_VEIN]: { w: '#f7f0e2', q: '#c9bdb8', y: '#f6c445', o: '#c98528' },
  [Prop.TOPAZ_VEIN]: crystal('#fff3c4', '#f9c264', '#e8924a', '#a95638'),
  [Prop.RUBBLE]: WARM_STONE,
  [Prop.STAIRS_UP]: { ...WARM_STONE, w: '#efe3c9' },
  [Prop.STAIRS_DOWN]: { ...WARM_STONE, w: '#e3d6c1' },
  [Prop.MINE_BEAM]: TIMBER,
  [Prop.ORE_CART]: { ...STONE, ...IRON, ...TIMBER },
  [Prop.GIANT_CRYSTAL]: DEW,
  [Prop.GEODE]: crystal('#f3e2ff', '#cfaaf0', '#9d74cf', '#5a4190'),
  [Prop.FLOWSTONE]: { ...WARM_STONE, w: '#f4ead8' },
  [Prop.STONE_PILLAR]: WARM_STONE,
  [Prop.CARVED_SLAB]: STONE,
  [Prop.IRON_LAMP]: { ...IRON, y: '#f6c660', w: '#fff6d0' },
  [Prop.CRYSTAL_BED]: crystal('#fff3f4', '#efc3d3', '#c593bd', '#7f5e92'),
  [Prop.SUNDIAL]: { ...WARM_STONE, w: '#f1e5cd', y: '#f0a94f', o: '#b56a3c' },
});

export const inksOf = (type) => ({ ...EDGE, ...INKS[type] });
