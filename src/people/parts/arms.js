import { part } from '../pixelGrid.js';

const pair = (left, right) => Object.freeze([left, right]);

const HANGING = pair(
  part(7, 23, ['.v', 'vu', 'uu', 'cc', 'cb']),
  part(19, 23, ['u.', 'ut', 'ut', 'cb', 'bb']),
);

const SLEEVES = pair(part(7, 23, ['.v', 'vu', 'uu']), part(19, 23, ['u.', 'ut', 'ut']));

const RAISED = pair(
  part(4, 18, ['cc...', 'cb...', 'vuu..', '.vuu.', '..vuu', '...vu']),
  part(19, 18, ['...cc', '...cb', '..uut', '.uut.', 'uut..', 'ut...']),
);

const LOWERED = pair(
  part(8, 24, ['uu...', 'vuu..', '.uucc', '...cb']),
  part(15, 24, ['...ut', '..uut', 'ccut.', 'cb...']),
);

const HOLDING = pair(
  part(8, 24, ['vu.....', '.uuucc.', '..ttcb.']),
  part(17, 23, ['.uu..', '.uuu.', '..ucc', '...cb']),
);

const HOLDING_BACK = pair(HANGING[0], part(18, 23, ['uu..', '.uu.', '..cc', '..cb']));

export const RELAXED_ARMS = Object.freeze({
  front: HANGING,
  back: HANGING,
  side: part(12, 24, ['vut', 'uut', 'uut', 'ccb', 'cbb']),
});

export const TUCKED_ARMS = Object.freeze({
  front: SLEEVES,
  back: SLEEVES,
  side: part(12, 24, ['vut', 'uut']),
});

export const RAISED_ARMS = Object.freeze({
  front: RAISED,
  back: RAISED,
  side: part(14, 20, [
    '......ccc',
    '......ccb',
    '....uuut.',
    '..uuuut..',
    '.vuut....',
    '.vut.....',
  ]),
});

export const LOWERED_ARMS = Object.freeze({
  front: LOWERED,
  back: SLEEVES,
  side: part(13, 24, ['vuu....', '.uuuut.', '..uuucc', '.....cb']),
});

export const HOLDING_ARMS = Object.freeze({
  front: HOLDING,
  back: HOLDING_BACK,
  side: part(13, 23, ['vuuu.....', '.uuuuuccc', '..tttttcb']),
});
