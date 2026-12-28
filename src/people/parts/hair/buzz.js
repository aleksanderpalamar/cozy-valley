import { part } from '../../pixelGrid.js';

const STUBBLE = part(6, 8, [
  '....eeeeeeee....',
  '..eefeeeeeeedd..',
  '.eeedeeeedeeeed.',
  '.edeeedeeeedeed.',
  '.dedededededded.',
  '.dd..........dd.',
  '.d............d.',
]);

const SIDE_STUBBLE = part(6, 8, [
  '.....eeeeeeee...',
  '...eefeeeeeeed..',
  '..eeedeeeedeeed.',
  '..edeeedeeeedee.',
  '.eeedeeededededd',
  '.edeeeded.......',
  '.eedeeded.......',
  '..deeded........',
  '..dedded........',
  '...ddd..........',
]);

const BACK_STUBBLE = part(6, 8, [
  '....eeeeeeee....',
  '..eefeeeeeeedd..',
  '.eeedeeeedeeeed.',
  '.edeeedeeeedeed.',
  '.eeedeeeedeeedd.',
  '.edeeedeeeedeed.',
  '.eeedeeeedeeedd.',
  '.deeeedeeeedeed.',
  '..eedeeeedeeed..',
  '..dedeedeededd..',
  '...dddddddddd...',
]);

export const BUZZ = Object.freeze({
  front: Object.freeze([STUBBLE]),
  side: Object.freeze([SIDE_STUBBLE]),
  back: Object.freeze([BACK_STUBBLE]),
});
