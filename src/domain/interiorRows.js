import { VOID_SYMBOL } from './interiorLegend.js';

const COLUMNS = 36;
const ROWS = 28;

export const surround = (room) => {
  const left = Math.floor((COLUMNS - room[0].length) / 2);
  const top = Math.floor((ROWS - room.length) / 2);
  const empty = VOID_SYMBOL.repeat(COLUMNS);
  const rows = room.map((row) => (VOID_SYMBOL.repeat(left) + row).padEnd(COLUMNS, VOID_SYMBOL));
  const below = ROWS - top - room.length;
  return Object.freeze([...Array(top).fill(empty), ...rows, ...Array(below).fill(empty)]);
};

export const HOME_ROWS = surround([
  'AAAAAAAAAAAAAA',
  'aaawaaaapaaawa',
  'kXoXfXX..qX..l',
  '............XX',
  '............XX',
  'x...r.......bX',
  '..............',
  '.ctXc.........',
  '......@......L',
  '......D.......',
]);

export const CANTINA_ROWS = surround([
  'AAAAAAAAAAAAAAAAAA',
  'ahaaaanawahaaaaaaa',
  'oXuKX.......fXX.ZX',
  '..................',
  'CXXCXX............',
  '..................',
  '..stXs.....stXs...',
  '..................',
  '..stXs.....stXs...',
  '..................',
  'ES.....@........Bl',
  '........D.........',
]);

export const EMPORIUM_ROWS = surround([
  'AAAAAAAAAAAAAA',
  'aaaaawanaaaaaa',
  'KXKX....KXKXZX',
  '..............',
  'EE..CXXCXX..SS',
  '..............',
  'B...........SE',
  '......@.......',
  '......D.......',
]);

export const POST_OFFICE_ROWS = surround([
  'AAAAAAAAAAAAAA',
  'aaaaavaaaaawaa',
  'PXPX.....PXlZX',
  '..............',
  '..dX.........G',
  '..c...r.....GG',
  '..............',
  'G.....@......B',
  '......D.......',
]);

export const LIBRARY_ROWS = surround([
  '##AAAAAAAAAAAAAAAAAA',
  '##aaaawaaaaaawaaaaaa',
  '##kXkX.kXkXkX.kXkXZX',
  '##..................',
  '##..................',
  '##..ctXc....ctXc....',
  '##......r..........l',
  '##kX...........g.l..',
  '##.......@..........',
  '##.......D..........',
]);

export const FLOWER_SHOP_ROWS = surround([
  'AAAAAAAAAAAAAA',
  'aahawaaahawaaa',
  'FXFX..KX..FXZX',
  '..............',
  '..............',
  '..FX......FX..',
  '..............',
  'lE....@.....Sl',
  '......D.......',
]);

export const SHED_ROWS = surround([
  'AAAAAAAAAAAA',
  'aa3aawaa3aaa',
  'x...2XX..4XS',
  '............',
  '............',
  '...........B',
  '4X.........E',
  '.....@......',
  '.....D......',
]);

export const COOP_ROWS = surround([
  'AAAAAAAAAAAA',
  'aawaaaaaawaa',
  '7X7X..7X7X.5',
  '............',
  '............',
  '5...........',
  '55......6XXS',
  '.....@......',
  '.....D......',
]);
