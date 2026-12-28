import { Prop } from '../../domain/props.js';
import { lay, stand } from '../../mining/art/stoneShapes.js';

const rowsOf = (...groups) => groups.flatMap(([count, row]) => Array(count).fill(row));

const OLD_STONE = Object.freeze([
  '...hhhhhh...', '..haaaaaab..', '.haaaaaaaab.', '.hagaaaaaab.', 'hggaaaaaaaab', 'hgaakkkkaaab', 'haaaaaaaaaab',
  'haakkkkkkaab', 'haaaaaaaaaab', 'haaakkkkaaab', 'haaaaaaaagab', 'haaaaaaaggab', 'hgaaaaaagggb', 'ggaaaaaaaagb', 'ggaabbbbbbgg', '.gg..gg..gg.',
]);
const ROUND_STONE = Object.freeze([
  '...hhhhhh...', '.hhaaaaaabb.', '.haakkkkaab.', 'haakaaaakaab', 'haakaccakaab', 'haakaccakaab', 'haakaaaakaab',
  'haaakkkkaaab', 'haaaaaaaaaab', 'haakkkkkkaab', 'haaaaaaaaaab', '.haaaaaaaab.', '.gbbbbbbbbg.', 'gg.gg..gg.gg',
]);
const NEW_STONE = Object.freeze([
  '..ssssssssss..', '.shhhhhhhhhha.', '.shhhhhhhhhha.', '.shhkkkkkkhha.', '.shhhhhhhhhha.', '.shkkkkkkkkha.', '.shhhhhhhhhha.',
  '.shhkkkkkkhha.', '.shhhhhhhhhha.', '.shhhhiihhhha.', '.shhhiyyihhha.', '.shhhhiihhhha.', '.shhhhhhhhhha.', 'saaaaaaaaaaaab', 'bbbbbbbbbbbbbb',
]);
const POSY = Object.freeze(['i..y', 'pi.i', '.gg.', '.gg.']);
const WALL = Object.freeze([
  '..hhhhhhhhhhhhhhhhhhhhhhhhhh..', '.hsssssssssssssssssssssssssab.', '.haaaaaaaaaaaaaaaaaaaaaaaaaab.',
  '.haakkkkaaakkkkkaaaakaakaaaab.', '.haaakkaaaaakkkaaaaakkkkaaaab.', '.haaakkaaaaakakaaaaakaakaaaab.', '.haakkkkaaakaaakaaaakaakaaaab.',
  '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', '.haakkkkkkaakkkkkkaakkkkkkaab.', '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', '.haakkkkkaaakkkkkaaakkkkkaaab.',
  '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', '.haakkkkkkaakkkkaaaakkkkkkaab.', '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', '.haakkkkaaaakkkkkaaakkkaaaaab.',
  '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', '.haaaaaaaaaaaaaaaaaaaaaaaaaab.', 'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhb', 'haaaaaaaaaaaaaaaaaaaaaaaaaaabb', 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
]);
const STANDING = Object.freeze([
  '......hhh.....', '.....haaab....', '....haaaabb...', '....haaaaab...', '...hhaaaaabb..', '...haaaaaaab..', '...haaaaaaab..', '..hhaaagaaabb.',
  '..haaaggaaaab.', '..haaaaggaaab.', '..haaaaaaaaab.', '.hhaaaaaaaaabb', '.haaaaaaaaaaab', '.haaagaaaaaaab', '.hagggaaaaaaab', '.haagggaaaaaab',
  'hhaaaggaaaaaab', 'haaaaaaaaaaaab', 'haaaaaaaaagaab', 'haaaaaaaaggabb', 'hgaaaaaaagggab', 'ggaaaaaaaaggbb', 'gggaabbbbbbbgg', '.gg.ggg..gg.gg',
]);
const BENCH = Object.freeze([
  '.hhhhhhhhhhhhhhhh.', 'hssssssssssssssssb', 'haaaaaaaaaaaaaaaab', 'bbbbbbbbbbbbbbbbbb', '..haab......haab..', '..haab......haab..', '..haab......haab..', '.ghaabg....ghaabg.',
]);
const CHAIR = Object.freeze([
  'haaaaaab', 'hakaakab', 'hakaakab', 'hakaakab', 'hakaakab', 'haaaaaab', 'hakaakab', 'hssssssb', 'hssssssb', 'bbbbbbbb', 'hab..hab', 'hab..hab', 'hab..hab', 'gabg.gbg',
]);
const FLOWERS = Object.freeze([
  '..i....y....i.', '.ipi..yoy..ipi', '..i.p..y.p..i.', '.g.pyp..pyp.g.', '..g.p.y..p.g..', '.g.g.yoy.g.gi.', '..gg..y.g.gipi', '.g.gg.gg.gg.i.', '..gg.ggg.gg.g.',
]);
const LANTERN = Object.freeze([
  '..hhhh..', '.haaaab.', 'hhhhhhhb', '.bkkkkb.', '.bkyyyb.', '.bywwyb.', '.bywwyb.', '.bkyykb.', '.haaaab.', 'haaaaaab', 'bbbbbbbb', '.gg..gg.',
]);
const POST = Object.freeze([
  '....hhh....', '...hsssb...', '...hsaab...', '....bbb....', '.hhhhhhhhh.', 'hssssssssab', '.bbbbbbbbb.', '..haaaaab..',
  ...rowsOf([4, '..haaaaab..'], [1, '..hakkkab..'], [1, '..haaaaab..'], [1, '..hakkkab..'], [5, '..haaaaab..'], [1, '..haagaab..'], [1, '..hagggab..']),
  '.haaaagaab.', 'hhaaaaaaabb', 'gbbbbbbbbbg',
]);
const WALL_STONES = Object.freeze([
  'hhhhhhhhhhhhhhhh', 'saaassaaaassaaab', 'aaaabaaaaabaaaab', 'bbbbbbbbbbbbbbbb', 'aassaaabassaaaab', 'aaaaaaabaaaaaaab', 'bbbbbbbbbbbbbbbb', 'saaabgaaaaabsaab', 'aaabggaaaabgaaab', 'gbbgbgbbgbgbbgbb',
]);
const TRUNK = Object.freeze([
  '...ttnnnu...', '...ttnnnu...', '...ttnnnu...', '....tnnu....', '....tnnu....', '....tnnu....', '....tnnuu...', '...ttnnnu...', '...ttnnnuu..', '..tttnnnnuu.', '.ttt.nnn.uuu',
]);
const CROWN = Object.freeze([
  '............wwwwwwyw............', '........wwwwwwwwwwywwywyy.......', '.......wwwywyywyyyywyyyyyy......', '......wwwwyyyyyyyyyyyyyyyyy.....',
  '.....wwwyyyyyyyyyyyyyyyyyyyy....', '.....yyyyyyyyyyyyyyyyyyyyyyy....', '...wwwyyyyyyyyyyyyyyyyyyoyoyy...', '..wyyyyyyyyyyyyyyyyyyyoyyyyyyy..',
  '.wywyyyyyyyyyyyyyyoyyoyyyyyyyyy.', '.wyyyyyyyyyyyyyyyoooyyyyyyyyyyy.', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyoo', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyoo',
  'yyyyyyyyyyyyyyyyyyyyyyyyyyoooooo', 'yyyyyyyyyooyyyyyyyyoyyyooooooooo', '.yyyyooyooyyyyooooyoooooooooooo.', '.oyoooooooyyyyooooooooooooooooo.',
  '..oooooooyoooooooooooooooooooo..', '...oooooyoooooooooooooooooooo...', '.....ooyooooooooooooooooooo.....', '.......oooooooooooooooooo.......',
  '.........oooooooooooooo.........', '............oooooooo............',
]);
const PETALS = Object.freeze(['y....y..........o...y', '...o.....y..y......o.']);

export const GRAVE_SHAPES = Object.freeze({
  [Prop.OLD_HEADSTONE]: [stand(OLD_STONE)],
  [Prop.ROUND_HEADSTONE]: [stand(ROUND_STONE)],
  [Prop.NEW_HEADSTONE]: [stand(NEW_STONE), stand(POSY, 8)],
  [Prop.FAMILY_WALL]: [stand(WALL)],
  [Prop.STANDING_STONE]: [stand(STANDING)],
  [Prop.STONE_BENCH]: [stand(BENCH)],
  [Prop.STONE_CHAIR]: [stand(CHAIR)],
  [Prop.FLOWER_BED]: [stand(FLOWERS)],
  [Prop.GARDEN_LANTERN]: [stand(LANTERN)],
  [Prop.GATE_POST]: [stand(POST)],
  [Prop.LOW_WALL]: [stand(WALL_STONES)],
  [Prop.IPE_TREE]: [stand(TRUNK), stand(CROWN, 0, 9), lay(PETALS)],
});
