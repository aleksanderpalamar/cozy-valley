import { HairStyle, Headwear, LookPart } from '../domain/protagonist/lookCatalog.js';
import { BASE_INKS } from './inks.js';

const paint = (keys) => (label, ...colors) =>
  Object.freeze({
    label,
    inks: Object.freeze(Object.fromEntries([...keys].map((key, index) => [key, colors[index]]))),
  });

const skin = paint('abcpr');
const hair = paint('def');
const shape = paint('');
const outfit = paint('tuv');
const scarf = paint('xyz');

export const WARDROBE = Object.freeze({
  [LookPart.SKIN]: Object.freeze({
    label: 'Pele',
    swatch: 'c',
    options: Object.freeze({
      rosy: skin('Clara rosada', '#cf8f86', '#efbda9', '#ffe2d1', '#f59f98', '#a8485a'),
      fair: skin('Clara', '#c98665', '#eab48c', '#fbd9b3', '#f0908a', '#a2464f'),
      golden: skin('Clara dourada', '#b97b4a', '#dfa569', '#f4c98f', '#e98a72', '#96403f'),
      olive: skin('Oliva', '#a0703f', '#c79a5e', '#e3bd82', '#d98468', '#85383a'),
      tan: skin('Morena clara', '#8f5a3a', '#bd8052', '#d9a072', '#d67460', '#7a2f38'),
      bronze: skin('Morena', '#74442f', '#9d6440', '#bf8357', '#c4614f', '#642833'),
      brown: skin('Negra', '#5c352c', '#87523c', '#ab7150', '#c05c4e', '#4d2030'),
      deep: skin('Negra retinta', '#48292a', '#6d4238', '#8d5b48', '#aa5049', '#361627'),
    }),
  }),
  [LookPart.HAIR_STYLE]: Object.freeze({
    label: 'Cabelo',
    swatch: null,
    options: Object.freeze({
      [HairStyle.BOB]: shape('Chanel'),
      [HairStyle.SHORT]: shape('Curtinho'),
      [HairStyle.LONG]: shape('Comprido'),
      [HairStyle.BRAIDS]: shape('Tranças'),
      [HairStyle.PONYTAIL]: shape('Rabo de cavalo'),
      [HairStyle.BUN]: shape('Coque'),
      [HairStyle.CURLY]: shape('Cacheado'),
      [HairStyle.AFRO]: shape('Black power'),
    }),
  }),
  [LookPart.HAIR_COLOR]: Object.freeze({
    label: 'Cor do cabelo',
    swatch: 'e',
    options: Object.freeze({
      copper: hair('Acobreado', '#a34d33', '#d9773f', '#f3a65c'),
      red: hair('Ruivo', '#7a2c35', '#b04339', '#d96d50'),
      honey: hair('Loiro', '#b57b38', '#e6b855', '#f8da88'),
      chestnut: hair('Castanho', '#5f3a32', '#8c5a42', '#b57f58'),
      coffee: hair('Castanho-escuro', '#40272c', '#60403a', '#85604f'),
      black: hair('Preto', '#2b2438', '#453d58', '#6b6384'),
      silver: hair('Grisalho', '#8b8ea6', '#bcc3d0', '#e6ebf0'),
      rose: hair('Rosa', '#a54f70', '#dc8299', '#f6b8ba'),
    }),
  }),
  [LookPart.OUTFIT]: Object.freeze({
    label: 'Roupinha',
    swatch: 'u',
    options: Object.freeze({
      lake: outfit('Lago', '#28526b', '#377f8c', '#58ab9f'),
      moss: outfit('Musgo', '#2f5a3c', '#4a7d45', '#79a857'),
      sky: outfit('Céu', '#2f5a8a', '#4b8fc4', '#86c5e0'),
      lavender: outfit('Lavanda', '#55508a', '#7f7bb8', '#aaa6d8'),
      plum: outfit('Ameixa', '#4f2a55', '#7c4a7d', '#a9719f'),
      berry: outfit('Amora', '#6b2740', '#a23c55', '#cf6a78'),
      navy: outfit('Marinho', '#2a3560', '#3f5189', '#6b80b8'),
      cream: outfit('Creme', '#a9845f', '#dcc096', '#f3e2bd'),
    }),
  }),
  [LookPart.SCARF]: Object.freeze({
    label: 'Cachecol',
    swatch: 'y',
    options: Object.freeze({
      sun: scarf('Sol', '#c0643a', '#f3bb5d', '#fbe08d'),
      cherry: scarf('Cereja', '#8a2f45', '#cf4f57', '#ee8a79'),
      pink: scarf('Rosa', '#b0506c', '#e78ea0', '#f9c3bf'),
      lilac: scarf('Lilás', '#6a5299', '#a78bcb', '#d3bfe8'),
      blue: scarf('Azul', '#3a6aa0', '#79b1dc', '#b5dcf0'),
      sea: scarf('Mar', '#2a6a82', '#4fa3ad', '#8fd3c6'),
      grass: scarf('Folha', '#3f7a45', '#7fb257', '#bddc74'),
      cloud: scarf('Nuvem', '#a39a9c', '#e6ddd0', '#fffaf0'),
    }),
  }),
  [LookPart.HEADWEAR]: Object.freeze({
    label: 'Enfeite',
    swatch: null,
    options: Object.freeze({
      [Headwear.LEAF]: shape('Com folhinha'),
      [Headwear.NONE]: shape('Sem folhinha'),
    }),
  }),
});

export const resolvePalette = (look) =>
  Object.entries(look).reduce(
    (inks, [part, option]) => ({ ...inks, ...WARDROBE[part].options[option].inks }),
    BASE_INKS,
  );
