import { Headwear, LookPart } from '../domain/protagonist/lookCatalog.js';

const BASE_INKS = Object.freeze({
  k: '#3a2a3d',
  p: '#f0908a',
  r: '#7c3350',
  m: '#83543f',
  n: '#cf9d62',
  h: '#1f4540',
  i: '#3f8049',
  j: '#5f9f4c',
  l: '#8abf57',
  o: '#bddc74',
  q: '#5f9f4c',
  w: '#8abf57',
  s: '#bddc74',
  A: '#fff8e2',
  B: '#f8e8c4',
  C: '#ebc98a',
});

const paint = (keys) => (label, ...colors) =>
  Object.freeze({
    label,
    inks: Object.freeze(Object.fromEntries([...keys].map((key, index) => [key, colors[index]]))),
  });

const fur = paint('abcdefg');
const outfit = paint('tuv');
const scarf = paint('xyz');
const hat = paint('');

export const WARDROBE = Object.freeze({
  [LookPart.FUR]: Object.freeze({
    label: 'Pelagem',
    swatch: 'c',
    options: Object.freeze({
      orange: fur('Laranja', '#8f4439', '#bf6540', '#e08b4c', '#f3b266', '#dcb48c', '#f8e2b8', '#fff5da'),
      red: fur('Ruiva', '#6e2f38', '#9c3f3f', '#c65a45', '#e28a60', '#dcb48c', '#f8e2b8', '#fff5da'),
      honey: fur('Mel', '#8a5a32', '#c08a3e', '#e6b855', '#f8da88', '#e0c08c', '#fdf0cf', '#fffbe8'),
      cocoa: fur('Cacau', '#4f2f33', '#754a42', '#9a6751', '#bf8c6b', '#d0a888', '#f3dcc0', '#fff3e0'),
      rose: fur('Rosé', '#8c4a5f', '#c27385', '#e39fa3', '#f6c6bf', '#dfb3a8', '#fdeae0', '#fff8f2'),
      snow: fur('Neve', '#7d7f9a', '#a9b4c6', '#d3dde6', '#eef4f6', '#b9c4d6', '#ffffff', '#ffffff'),
      silver: fur('Prata', '#4d4a63', '#777a92', '#9ba1b3', '#c3c8d2', '#c9b9a8', '#f2e6d6', '#fff8ec'),
      night: fur('Noite', '#2f2a40', '#4f4765', '#6a628a', '#8d86ab', '#b7aebf', '#e6deea', '#fbf7ff'),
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
    label: 'Chapeuzinho',
    swatch: null,
    options: Object.freeze({
      [Headwear.LEAF]: hat('Com folhinha'),
      [Headwear.NONE]: hat('Sem folhinha'),
    }),
  }),
});

export const resolvePalette = (look) =>
  Object.entries(look).reduce(
    (inks, [part, option]) => ({ ...inks, ...WARDROBE[part].options[option].inks }),
    BASE_INKS,
  );
