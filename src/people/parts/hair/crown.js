import { part } from '../../pixelGrid.js';

export const CROWN = part(5, 6, [
  '.....eeeeeeee.....',
  '...eeefffeeeeee...',
  '..eeefffffeeeeed..',
  '.eeefffffeeeeeeed.',
  '.eeffffeeeeeeeeed.',
  '.eefffeeeeeeeeeed.',
]);

export const FULL_FRINGE = part(5, 12, [
  '.eeeeefeeeeedeeed.',
  '.eeeeeedeeeedeeed.',
  '.eeeed.d.ed..eeed.',
]);

export const SWEPT_FRINGE = part(5, 12, [
  '.eeeeeeeefeeeeeed.',
  '.eeeeeeefd..eeeed.',
  '.eeeeeed......eed.',
]);

export const PARTED_FRINGE = part(5, 11, [
  '.eefffeedeefeeeed.',
  '.eeffeed..eefeeed.',
  '.eeeed......eeeed.',
  '.eed..........eed.',
]);

export const SIDE_CROWN = part(5, 6, [
  '....eeeeeeeee.....',
  '..eeefffeeeeeee...',
  '.eeefffffeeeeeee..',
  '.eefffffeeeeeeeed.',
  'eeefffeeeeeeeeeed.',
  'eeeffeeeeeeeeeeed.',
  'eeeeeeeeeeeeeeedd.',
]);

export const SIDE_FRINGE = part(5, 13, [
  'eeeeeeeeeeeeed.ed.',
  'eeeeeeeeeeed......',
]);

export const BACK_CROWN = part(5, 6, [
  '.....eeeeeeee.....',
  '...eeefffeeeeee...',
  '..eeefffffeeeeed..',
  '.eeefffffeeeeeeed.',
  '.eefffeeeeeeeeeed.',
  '.eeffeeeeeeeeeded.',
  '.eefeedeeeeeeeded.',
  '.eeeeedeeeeedeeed.',
  '.eefeedeeefedeeed.',
  '.eefeeeeeefedeedd.',
  '.eeeeedeeeeeeeedd.',
  '.eeeeedeeeeedeedd.',
]);
