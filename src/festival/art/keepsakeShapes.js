import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';
import { CENTER } from './festiveFrame.js';

const keepsakeStand = () => [
  part(CENTER - 7, 21, ['.b..........b.', 'b.b........b.b', 'b..bbbbbbbb..b']),
  part(CENTER - 8, 24, [
    'bybybybybybybyby',
    'ybybybybybybybyb',
    'bdbdbdbdbdbdbdbd',
    'dbdbdbdbdbdbdbdb',
    '.dddddddddddddd.',
  ]),
  part(CENTER - 5, 21, ['.ii..yy...', 'iiii.yoy..', '.rr..oo...']),
  block(CENTER - 7, 29, 14, 3, 'b'),
  block(CENTER - 6, 32, 2, 13, 'd'),
  block(CENTER + 4, 32, 2, 13, 'd'),
  block(CENTER - 4, 37, 8, 2, 'd'),
  part(CENTER - 4, 31, ['iiiiiiii', '.ii..ii.', 'ii....ii']),
];

const pressedFlowers = () => [
  part(CENTER - 6, 31, [
    'bbbbbbbbbbbb',
    'bppppppppppb',
    'bpp.i.pyppwb'.replaceAll('.', 'p'),
    'bpiyipyoywyb',
    'bppipppyppwb',
    'bppgpppgpgpb',
    'bpplgpglpgpb',
    'bppppgggpppb',
    'bppppppppppb',
    'bbbbbbbbbbbb',
  ]),
];

const sandJar = () => [
  part(CENTER - 4, 28, [
    '..bbbb..',
    '..dddd..',
    '.ssssss.',
    'shwppppu',
    'swiiiipu',
    'syyyyyyu',
    'sssuusss',
    'spppwppu',
    '.uuuuuu.',
  ]),
  block(CENTER - 7, 37, 14, 2, 'b'),
  block(CENTER - 7, 39, 14, 1, 'd'),
];

const leafWreath = () => [
  part(CENTER - 6, 30, [
    '...oyyro....',
    '..yorooyo...',
    '.oyo..royr..',
    'roy.....oyo.',
    'yo......roy.',
    'oy......yor.',
    'yor....oyo..',
    '.oyorroyo...',
    '..ryyoory...',
    '....rr......',
    '...r..r.....',
  ]),
];

const paperLantern = () => [
  block(CENTER - 1, 24, 1, 5, 'd'),
  part(CENTER - 5, 29, [
    '...dddd...',
    '..yyyyyy..',
    '.yywwwyyo.',
    'yywwwwwyoo',
    'yiwwwwwyio',
    'yywwwwyyoo',
    '.yyyyyyoo.',
    '..oooooo..',
    '...dddd...',
    '....rr....',
    '....rr....',
  ]),
];

export const KEEPSAKE_SHAPES = Object.freeze({
  'keepsake-stand': keepsakeStand,
  'pressed-flowers': pressedFlowers,
  'sand-jar': sandJar,
  'leaf-wreath': leafWreath,
  'paper-lantern': paperLantern,
});
