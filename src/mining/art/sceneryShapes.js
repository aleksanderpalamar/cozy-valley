import { Prop } from '../../domain/props.js';
import { lay, point, stand } from './stoneShapes.js';

const rowsOf = (...groups) => groups.flatMap(([count, row]) => Array(count).fill(row));

const STEPS_DOWN = Object.freeze([
  'hhhhhhhhhhhhhhhh', 'hwwwwwwwwwwwwwwh', 'haaaaaaaaaaaaaah', 'hkkkkkkkkkkkkkkh',
  'hkhhhhhhhhhhhhkh', 'hkaaaaaaaaaaaakh', 'hkkkkkkkkkkkkkkh', 'hkkaaaaaaaaaakkh',
  'hkkbbbbbbbbbbkkh', 'hkkkkkkkkkkkkkkh', 'hkkkbbbbbbbbkkkh', 'hkkkkkkkkkkkkkkh',
  'hkkkkkkkkkkkkkkh', 'hhkkkkkkkkkkkkhh', '.hhhhhhhhhhhhhh.',
]);
const STEPS_UP = Object.freeze([
  '.hhhhhhhhhhhhhh.', 'hwwwwwwwwwwwwwwh', 'hwwwwwwwwwwwwwwh', 'hbbbbbbbbbbbbbbh',
  'hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', 'hbbbbbbbbbbbbbbh', 'haaaaaaaaaaaaaah',
  'haaaaaaaaaaaaaah', 'hkkkkkkkkkkkkkkh', 'hbbbbbbbbbbbbbbh', 'hbbbbbbbbbbbbbbh',
  'hkkkkkkkkkkkkkkh', 'hcccccccccccccch', 'hcccccccccccccch', '.kkkkkkkkkkkkkk.',
]);
const BEAM = Object.freeze([
  'ttttttttttttttttttttt', 'tnnnnnnnnnnnnnnnnnnnu', 'uuuuuuuuuuuuuuuuuuuuu',
  ...rowsOf([3, '.tnu.............tnu.'], [1, '.tnuu...........utnu.'], [1, '.tnu.............tnu.'], [18, '.tnu.............tnu.'], [2, 'ttnuu...........ttnuu']),
]);
const CART = Object.freeze([
  't........................u',
  'tccccccccccccccccccccccccu',
  'tcssccccccccccccccccccckku',
  '.tcccccccccccccccccccckku.',
  '.tcccccccccccccccccccckku.',
  '..tccccccccccccccccckkku..',
  '..tcckkkkkkkkkkkkkkkkkku..',
  '...uuuuuuuuuuuuuuuuuuuu...',
  '.....ccc..........ccc.....',
  '....cskck........cskck....',
  '....ckkck........ckkck....',
  '.....ccc..........ccc.....',
  'nnnnnnnnnnnnnnnnnnnnnnnnnn',
]);
const CART_STONES = Object.freeze(['.....hhh....hhhh......', '..hhhaaabhhhaaaabhh...', '.haaaabbhaaaabbbaaab..']);
const GEODE = Object.freeze([
  '.....bbbbbbb.....', '...bbaaaaaaabb...', '..baaawwwwwaaab..', '.baawwllllmwwaab.',
  '.bawllmmmmmmlwab.', 'baawlmmddddmmlwab', 'bawlmmddddddmmlab', 'bawlmmddddddmmlab',
  'baawlmmddddmmlwab', '.bawllmmmmmmlwab.', '.baawwllllmwwaab.', '..bbaaawwwaaabb..', '....bbbbbbbbb....',
]);
const PILLAR = Object.freeze([
  '..hhaaaaaaaaaabb..', '..haaaaaaaaaabbb..', '...haaaaaaaaabb...', '....haaaaaaabb....',
  '....hhaaaaaabb....', '.....haaaaabb.....', '.....haaaaabb.....', '.....hhaaaabb.....',
  '......haaabb......', '......haaabb......', '......haaaab......', '......hhaaab......',
  '......haaabb......', '......haaabb......', '......haaabb......', '.....hhaaabb......',
  '.....haaaabbb.....', '.....haaaaabb.....', '.....haaaaabb.....', '....hhaaaaabbb....',
  '....haaaaaaabb....', '...hhaaaaaaabbb...', '...haaaaaaaaabb...', '..hhaaaaaaaaabbb..',
  '..haaaaaaaaaabbb..', '.hhaaaaaaaaaabbbb.', '.haaaaaaaaaaabbbb.', 'hhaaaaaaaaaabbbbbb',
  'haaaaaaaaaaabbbbbb', '.bbbbbbbbbbbbbbbb.',
]);
const CURTAIN = Object.freeze([
  '...hhhhhhhhhhhhhhhhhhhhhhh....', '..hwwhhhwwhhhhwwhhhhwwhhhab...', '.hwwhhaawwhhaahwwhhaawwhhaab..',
  '.hwhhaaahwhhaaahwhhaahwhhaab..', 'hwwhhaabhwhhaabhwhhaabhwhhaabb', 'hwhhaaabhwhhaabhwhhaabhwhhaabb',
  'hwhhaabbhwhhaabhwhhaabhwhhaabb', 'hwhhaabbhwhhabbhwhhabbhwhhaabb', 'hhhhaabbhhhaabbhhhaabbhhhaaabb',
  'hhhaaabbhhhaabbhhhaabbhhhaabbb', '.hhaabb.hhhaabbhhhaabb.hhaabb.', '.haaabb.hhaaabbhhaaabb.haaabb.',
  '.haabbb..haabbb.haabbb.haabbb.', '..bbbb....bbbb...bbbb...bbbb..',
]);
const SLAB = Object.freeze([
  '..hhhhhhhhhhhhhh..', '.haaaaaaaaaaaaaab.', '.haaaaaakkaaaaaab.', '.haaaaaaaaaaaaaab.', '.haaaaaakkaaaaaab.',
  '.haaaaaaaaaaaaaab.', '.haaaakkkkkkaaaab.', '.haaakaaaaaakaaab.', '.haaakaakkaakaaab.', '.haaakaaaaaakaaab.', '.haaaakkkkkkaaaab.',
  '.haaaaaaaaaaaaaab.', '.haaakaaaaaakaaab.', '.haaaakaaaakaaaab.', '.haaaaakkkkaaaaab.', '.haaaaaakkaaaaaab.',
  'hhaaaaaaaaaaaaaabb', 'bbbbbbbbbbbbbbbbbb',
]);
const LAMP = Object.freeze([
  '....cc....', '...cccc...', '..cccccc..', '..cyyyyk..', '..cywwyk..', '..cywwyk..', '..cyyyyk..', '..ckkkkk..', '...cckk...',
  ...rowsOf([14, '....ck....'], [1, '...cckk...'], [1, '..ccckkk..']),
]);
const BED_STONES = Object.freeze(['..hhhh...hhh..hhhh..', '.haaaabhhaaabhaaaab.', '.bbbbbbbbbbbbbbbbbb.']);
const DIAL = Object.freeze([
  '.........yy.....', '........yyo.....', '.......yyoo.....', '..hhhhyyooohhhh.', '.hwwwyywwwkwwwwb', '.haaaaaaaaaaaaab', '..bbbbbbbbbbbbb.',
  '....haaaaabb....', '....haaaaabb....', '....haaaaabb....', '....haaaaabb....', '....haaaaabb....', '...hhaaaaabbb...', '..haaaaaaaabbb..', '..bbbbbbbbbbbb..',
]);

export const SCENERY_SHAPES = Object.freeze({
  [Prop.STAIRS_DOWN]: [lay(STEPS_DOWN)],
  [Prop.STAIRS_UP]: [lay(STEPS_UP)],
  [Prop.MINE_BEAM]: [stand(BEAM)],
  [Prop.ORE_CART]: [stand(CART_STONES, 0, 12), stand(CART)],
  [Prop.GIANT_CRYSTAL]: [
    stand(point(7, 19), -9), stand(point(7, 15), 10), stand(point(9, 34), -2), stand(point(7, 26), 5), stand(point(5, 11), -5),
  ],
  [Prop.GEODE]: [stand(GEODE)],
  [Prop.FLOWSTONE]: [stand(CURTAIN)],
  [Prop.STONE_PILLAR]: [stand(PILLAR)],
  [Prop.CARVED_SLAB]: [stand(SLAB)],
  [Prop.IRON_LAMP]: [stand(LAMP)],
  [Prop.CRYSTAL_BED]: [stand(point(5, 13), -4, 2), stand(point(5, 9), 4, 2), stand(point(3, 7), 0, 2), stand(BED_STONES)],
  [Prop.SUNDIAL]: [stand(DIAL)],
});
