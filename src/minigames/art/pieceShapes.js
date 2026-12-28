import { Lantern } from '../../domain/minigames/lanterns.js';
import { Shell } from '../../domain/minigames/mosaic.js';
import { Produce } from '../../domain/minigames/baskets.js';
import { sprite } from '../../library/art/brushes.js';

export const SHELL_SHAPES = Object.freeze({
  [Shell.CREAM]: sprite('...www...', '.wpwpwpw.', 'wpwpwpwpw', 'wwpwpwpww', '.wpwpwpw.', '..wpppw..', '...ooo...'),
  [Shell.ROSE]: sprite('....i....', '...iri...', '...iiw...', '..irriw..', '..iiiiw..', '.irrrrii.', '.iiiiiii.'),
  [Shell.BLUE]: sprite('..uuuu...', '.ussssu..', 'ususssuu.', 'ussusssu.', 'usuussuu.', '.uusssuuu', '..uuuuuu.'),
});

export const LANTERN_SHAPES = Object.freeze({
  [Lantern.AMBER]: sprite('...dd...', '.yyyyyy.', 'yywwwyyo', 'ywwwwwyo', 'yywwwyoo', '.yyyyoo.', '...dd...'),
  [Lantern.ROSE]: sprite('...dd...', '...ii...', '.iiwwir.', 'iiwwwwrr', '.iiwwrr.', '...ir...', '...dd...'),
  [Lantern.BLUE]: sprite('..dddd..', '.ssssuu.', '.swwssu.', '.swwssu.', '.swwssu.', '.sssuuu.', '..dddd..'),
  [Lantern.GREEN]: sprite('...dd...', '..llgg..', '.llwwgg.', '.lwwwgg.', 'llwwwwgg', 'lllllggg', '.d.dd.d.'),
});

export const PRODUCE_SHAPES = Object.freeze({
  [Produce.PUMPKIN]: sprite('....g....', '.ooyooyo.', 'oyooyooyo', 'oyooyooyd', 'oyooyoodd', '.oooood..'),
  [Produce.TURNIP]: sprite('.l.g.l.', '..lgl..', '.wwwww.', 'iwwwwwi', '.iiiii.', '...i...'),
  [Produce.KALE]: sprite('.ll.ll..', 'lglllgl.', 'llgllllg', 'lgllglgt', '.ggttgt.', '...ww...'),
});

export const SHELL_NAMES = Object.freeze({
  [Shell.CREAM]: 'Concha creme, em leque',
  [Shell.ROSE]: 'Concha rosa, em cone',
  [Shell.BLUE]: 'Concha azul, em caracol',
});

export const LANTERN_NAMES = Object.freeze({
  [Lantern.AMBER]: 'Lanterna âmbar, redonda',
  [Lantern.ROSE]: 'Lanterna rosa, em losango',
  [Lantern.BLUE]: 'Lanterna azul, comprida',
  [Lantern.GREEN]: 'Lanterna verde, em sino',
});
