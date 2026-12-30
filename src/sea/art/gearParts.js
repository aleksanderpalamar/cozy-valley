import { Direction } from '../../domain/direction.js';
import { part } from '../../people/pixelGrid.js';

export const GEAR_INKS = Object.freeze({
  0: '#ef8354',
  1: '#24374f',
  2: '#365378',
  3: '#6289b8',
  4: '#ffe08a',
  5: '#9fe0ea',
  6: '#c9503d',
  7: '#efb74a',
  8: '#ffe08a',
  9: '#b0742b',
});

export const SUIT_DYE = Object.freeze({ t: '1', u: '2', v: '3', P: '1', Q: '2', S: '3', z: '3', y: '2', x: '1' });

export const MASKS = Object.freeze({
  [Direction.DOWN]: part(7, 13, [
    '66666666666666',
    '6.....66.....6',
    '6.....66.....6',
    '6.....66.....6',
    '65....66....56',
    '.66666..66666.',
  ]),
  [Direction.RIGHT]: part(8, 13, [
    '.....6666666666',
    '66666.........6',
    '.....6........6',
    '.....6........6',
    '.....65.......6',
    '......66666666.',
  ]),
  [Direction.UP]: part(7, 15, ['66666666666666', '66666666666666']),
});

export const GLASS = Object.freeze({
  [Direction.DOWN]: Object.freeze({ left: 8, right: 19, top: 14, bottom: 17 }),
  [Direction.RIGHT]: Object.freeze({ left: 14, right: 21, top: 14, bottom: 17 }),
});

export const TANKS = Object.freeze({
  [Direction.DOWN]: part(10, 22, ['9......9', '9......9', '9......9', '99999999']),
  [Direction.RIGHT]: part(4, 19, ['.kkk..', 'k999k.', 'k887k.', 'k8779k', 'k8779k', 'k8779k', 'k8779k', 'k8779k', 'k7799k', '.kkkk.']),
  [Direction.UP]: part(10, 18, ['..kkkk..', '..k99k..', '.k8877k.', 'k887779k', 'k887779k', 'k887779k', 'k887779k', 'k887779k', 'k877799k', '.kkkkkk.']),
});

export const LANTERNS = Object.freeze({
  [Direction.DOWN]: part(20, 14, ['kkkk', 'k44k', 'k48k', 'kkkk']),
  [Direction.RIGHT]: part(20, 17, ['kkkk', 'k44k', 'k48k', 'kkkk']),
  [Direction.UP]: part(20, 14, ['kkkk', 'k77k', 'k99k', 'kkkk']),
});

export const FIN = part(10, 26, ['ttt', 'ttt', 'ttt', '000', '000', '000', '0m0']);
export const RAISED_FIN = part(10, 26, ['ttt', 'ttt', '000', '000', '0m0']);
