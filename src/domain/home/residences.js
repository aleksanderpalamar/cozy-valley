import { ItemId } from '../items.js';
import { LessonId } from '../library/libraryIds.js';

export const HOUSE = Object.freeze({ column: 9, row: 9, width: 6, depth: 4, windows: 2 });

export const AnnexProp = Object.freeze({ KITCHEN: 'kitchen-annex', BEDROOM: 'bedroom-annex' });

const tile = (column, row) => Object.freeze({ column, row });
const item = (itemId, quantity) => Object.freeze({ itemId, quantity });
const residence = (details) => Object.freeze({ annex: null, thresholds: Object.freeze([]), cost: null, ...details });
const annex = (prop, column, windows) =>
  Object.freeze({ prop, column, row: HOUSE.row, width: 3, depth: HOUSE.depth, windows });

const OLD_HOUSE = Object.freeze([
  'AAAAAAAAAAAAAA',
  'aaawaaaapaaawa',
  '....fXX.......',
  '..............',
  '..............',
  '..............',
  '..............',
  '..............',
  '......@.......',
  '......D.......',
]);

const KITCHEN = Object.freeze([
  'AAAAAA',
  'aawawa',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
  '......',
]);

const BEDROOM = Object.freeze([
  'AAAAAAAA#',
  'aawaawaa#',
  '........#',
  '........#',
  '........A',
  '........a',
  '.........',
  '.........',
  '........#',
  '........#',
]);

const joinRooms = (...rooms) =>
  Object.freeze(OLD_HOUSE.map((_, row) => rooms.map((room) => room[row]).join('')));

export const RESIDENCES = Object.freeze([
  residence({
    name: 'Casa do avô',
    text: 'Um cômodo só, com tudo ao alcance da mão.',
    room: OLD_HOUSE,
  }),
  residence({
    name: 'Casa com puxado',
    text: 'Sala e cozinha ganham um puxado para o lado do lago, com duas janelas.',
    room: joinRooms(KITCHEN, OLD_HOUSE),
    annex: annex(AnnexProp.KITCHEN, 6, 2),
    cost: Object.freeze({
      lessonId: LessonId.HOME_PLANNING,
      coins: 250,
      materials: Object.freeze([
        item(ItemId.PLANK, 30),
        item(ItemId.BRICK, 10),
        item(ItemId.NAILS, 12),
        item(ItemId.ROPE, 2),
      ]),
    }),
  }),
  residence({
    name: 'Casa com quarto novo',
    text: 'Um quarto separado por uma parede, livre para virar o que você quiser.',
    room: joinRooms(BEDROOM, KITCHEN, OLD_HOUSE),
    annex: annex(AnnexProp.BEDROOM, 3, 2),
    thresholds: Object.freeze([
      tile(8, 15),
      tile(9, 15),
      tile(10, 15),
      tile(8, 16),
      tile(9, 16),
      tile(10, 16),
    ]),
    cost: Object.freeze({
      lessonId: LessonId.HOME_PLANNING,
      coins: 500,
      materials: Object.freeze([
        item(ItemId.PLANK, 40),
        item(ItemId.BRICK, 14),
        item(ItemId.NAILS, 20),
        item(ItemId.ROPE, 4),
      ]),
    }),
  }),
]);

export const isResidenceLevel = (level) => Number.isInteger(level) && level in RESIDENCES;

export const residenceOf = ({ level }) => RESIDENCES[level];

export const nextResidence = ({ level }) => RESIDENCES[level + 1] ?? null;

export const listAnnexes = ({ level }) =>
  RESIDENCES.slice(0, level + 1).flatMap((home) => (home.annex === null ? [] : [home.annex]));

export const annexTiles = ({ column, row, width, depth }) =>
  Array.from({ length: width * depth }, (_, index) => ({
    column: column + (index % width),
    row: row - Math.floor(index / width),
  }));
