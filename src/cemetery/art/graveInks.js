import { Prop } from '../../domain/props.js';

const MOSS = Object.freeze({ g: '#6f9160' });
const OLD = Object.freeze({ ...MOSS, h: '#c9c3bd', a: '#a39da3', b: '#77728a', k: '#544f6b', c: '#8d8794', s: '#dcd6cc' });
const NEW = Object.freeze({ ...MOSS, h: '#d9d2c8', a: '#b7afae', b: '#8a8494', k: '#6d667c', s: '#ece5d8' });
const PETALS = Object.freeze({ i: '#e6a9b4', y: '#f2c866', o: '#d99a4a', p: '#c3a6d8' });

export const GRAVE_INKS = Object.freeze({
  [Prop.OLD_HEADSTONE]: OLD,
  [Prop.ROUND_HEADSTONE]: OLD,
  [Prop.NEW_HEADSTONE]: { ...NEW, ...PETALS },
  [Prop.FAMILY_WALL]: NEW,
  [Prop.STANDING_STONE]: { ...OLD, h: '#b9b8c4', a: '#8b8a9f', b: '#5f5d7a' },
  [Prop.STONE_BENCH]: OLD,
  [Prop.STONE_CHAIR]: { ...OLD, h: '#d5cabb', a: '#b3a59c', b: '#83768a' },
  [Prop.FLOWER_BED]: { ...MOSS, ...PETALS },
  [Prop.GARDEN_LANTERN]: { ...OLD, y: '#f6c660', w: '#fff6d0' },
  [Prop.GATE_POST]: OLD,
  [Prop.LOW_WALL]: OLD,
  [Prop.IPE_TREE]: { t: '#8d6a58', n: '#6d4e4a', u: '#4c3742', w: '#fff0a8', y: '#f4c94f', o: '#d59a3c' },
});
