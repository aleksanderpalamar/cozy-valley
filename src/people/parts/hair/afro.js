import { part } from '../../pixelGrid.js';

const CLOUD = part(4, 3, [
  '......eeeeeeee......',
  '....eeefeefeeeee....',
  '...eefeeffeefeeeed..',
  '..eefeffeefeeeefeed.',
  '.eeeffeefeeefeeeeed.',
  '.eefeefeeefeeeefeedd',
  'eeefeeefeeeeefeeeedd',
  'eefeefeeeefeeeeefedd',
  'eeeeeeeefeeeefeeeedd',
  'eefeeeeeeeeeeeeefedd',
  'eeeeedededededeeeedd',
]);

const TEMPLES = part(4, 14, [
  'eefed..........defdd',
  'eeee............eedd',
  '.eee............eed.',
  '..ed............dd..',
]);

const SIDE_CLOUD = part(4, 14, [
  'eefeeefeeeed........',
  'eeefeeeefed.........',
  '.eeeefeeed..........',
  '.eefeeeed...........',
  '..eeeedd............',
  '...ddd..............',
]);

const BACK_CLOUD = part(4, 14, [
  'eefeefeeeefeeeefeedd',
  'eeeeeeefeeeeefeeeedd',
  '.eefeeeeeefeeeefedd.',
  '.eeeefeefeeeefeeedd.',
  '..deeeeeeefeeeeddd..',
  '....ddddddddddd.....',
]);

export const AFRO = Object.freeze({
  front: Object.freeze([CLOUD, TEMPLES]),
  side: Object.freeze([CLOUD, SIDE_CLOUD]),
  back: Object.freeze([CLOUD, BACK_CLOUD]),
});
