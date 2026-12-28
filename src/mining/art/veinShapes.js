import { Prop } from '../../domain/props.js';
import { point, stand } from './stoneShapes.js';

const BOULDER = Object.freeze([
  '......hhhh........',
  '....hhhhaaaa......',
  '...hhhaaaaaaaa....',
  '..hhaaaaaaaaaab...',
  '.hhaaaaaaaaaaabb..',
  '.haaaaaaaaaaaabbb.',
  'haaaaaaaaaaabbbbb.',
  'haaaaaaaaaabbbbbbb',
  'aaaaaaabbbbbbbbbbb',
  'aaaabbbbbbbbbbbbbb',
  '.bbbbbbbbbbbbbbbb.',
]);
const IRON_BANDS = Object.freeze([
  '......rrrr........',
  '....rroorrr.......',
  '...rr.....rrr.....',
  '..................',
  '.....rrrooorr.....',
  '..rrroo....rrrr...',
  '.rr...........rr..',
  '..................',
  '...rrrrroorrrrr...',
]);
const LOW_STONE = Object.freeze(['..hhaaaaaaaaab..', '.haaaaaaabbbbbb.', 'aaaabbbbbbbbbbbb', '.bbbbbbbbbbbbbb.']);
const ROSE = Object.freeze([
  '.....wwll.......',
  '...wwwllllm.....',
  '..wwllllllmm....',
  '.wwllllllllmmm..',
  '.wllllllmllmmmd.',
  'wllllllmlllmmmdd',
  'wlllmllllllmmddd',
  'llllmlllmmmmmddd',
  '.lmmmmmmmmmdddd.',
  '..ddddddddddd...',
]);
const GEODE_SHELL = Object.freeze([
  '......bbbbbb......',
  '....bbaaaaaabb....',
  '...baaddddddaab...',
  '..baaddddddddaab..',
  '.baadddddddddddab.',
  '.baddddddddddddab.',
  'baaddddddddddddaab',
  'baaddddddddddddaab',
  'baaadddddddddddaab',
  '.baaaddddddddaaab.',
  '.bbaaaaaaaaaaaabb.',
  '..bbbbbbbbbbbbbb..',
]);
const GEODE_TEETH = Object.freeze([
  '.m..w..m..w..m..',
  'mlm.lm.lm.lm.ml.',
  '.m..m...m..m..m.',
  '................',
  '..w...w...w..w..',
  '.wlm.wlm.wlm.wl.',
  'wllmwllmwllmwllm',
]);
const SLATE = Object.freeze([
  '..........cc....',
  '........ccbbk...',
  '......ccbbbbkk..',
  '.....cbbbbbbbk..',
  '....cbbbbbbbbkk.',
  '...ccbbbbbbbbbk.',
  '..ccbbbbbbbbbkk.',
  '..cbbbbbbbbbbkkk',
  '.cbbbbbbbbbbkkkk',
  '.cbbbbbbbbbbkkkk',
  'cbbbbbbbbbkkkkkk',
  'cbbbbbbkkkkkkkkk',
  '.kkkkkkkkkkkkkk.',
]);
const SILVER_WIRES = Object.freeze([
  '.........ww.....',
  '........w..s....',
  '......w.w.ss....',
  '.....w.w.w......',
  '.....w...ss.....',
  '...w..w....s....',
  '..w.w..ss.ss....',
  '..w..w...s......',
  '...ss.s.........',
  '................',
]);
const MILKY = Object.freeze([
  '.....wwwww........',
  '...wwwwwwwwqq.....',
  '..wwwwwwwwwwqqq...',
  '.wwwwwwwwwwqqqqq..',
  '.wwwwwwwwwwwqqqqq.',
  'wwwwwwwwwwwqqqqqq.',
  'wwwwwwwwwqqqqqqqqq',
  'wwwwqqqqqqqqqqqqqq',
  '.qqqqqqqqqqqqqqqq.',
]);
const GOLD_THREADS = Object.freeze([
  '......y...........',
  '.....yy...y.......',
  '....y..yyyo.......',
  '...yo.....yy......',
  '..y.........yo....',
  '........yyo..yy...',
  '...yyyyyo.....y...',
  '..y....o..........',
]);
const LOOSE_STONES = Object.freeze([
  '.......hhhhh........',
  '......haaaaab.......',
  '......haaaabb..hhh..',
  '..hhhh.bbbbb..haaab.',
  '.haaaab...hhhhaaabb.',
  '.haaabb.hhaaaaabbb..',
  '..bbbb..haaaaaaab...',
  '.hhhhhh.haaaaaabb...',
  'haaaaaab.bbbbbbb.hh.',
  'haaaaabb.hhhhhh.haab',
  'haaaabbbhaaaaaabhabb',
  '.bbbbbb..bbbbbb..bb.',
]);

export const VEIN_SHAPES = Object.freeze({
  [Prop.IRON_VEIN]: [stand(BOULDER), stand(IRON_BANDS, 0, 1)],
  [Prop.QUARTZ_VEIN]: [
    stand(LOW_STONE),
    stand(point(4, 9), -6, 2),
    stand(point(4, 7), 6, 2),
    stand(point(5, 14), -2, 2),
    stand(point(4, 11), 2, 2),
  ],
  [Prop.ROSE_QUARTZ_VEIN]: [stand(ROSE)],
  [Prop.AMETHYST_VEIN]: [stand(GEODE_SHELL), stand(GEODE_TEETH, 0, 3)],
  [Prop.TOURMALINE_VEIN]: [
    stand(LOW_STONE),
    ...[[-6, 13], [-3, 18], [0, 15], [3, 20], [6, 12]].flatMap(([shift, height]) => [
      stand(['wld', ...Array(height).fill('lmd')], shift, 2),
      stand(['iip', 'ipp', 'ipp'], shift, 2),
    ]),
  ],
  [Prop.SILVER_VEIN]: [stand(SLATE), stand(SILVER_WIRES, 0, 1)],
  [Prop.GOLD_VEIN]: [stand(MILKY), stand(GOLD_THREADS, 0, 1)],
  [Prop.TOPAZ_VEIN]: [stand(LOW_STONE), stand(point(7, 20), 0, 2), stand(point(4, 8), 6, 1)],
  [Prop.RUBBLE]: [stand(LOOSE_STONES)],
});
